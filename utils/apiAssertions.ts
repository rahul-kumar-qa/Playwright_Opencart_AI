import { resolve } from 'node:path';
import { expect, type APIResponse } from '@playwright/test';
import Ajv from 'ajv';
import { DataProvider } from './DataReader';

// Collect all schema errors so a single test failure can point to several invalid fields.
const ajv = new Ajv({ allErrors: true });

const diagnosticHeaders = {
    'content-type': /^(?:text\/(?:plain|html)|application\/(?:json|problem\+json|octet-stream))(?:;\s*charset=[a-z0-9-]{1,20})?$/i,
    server: /^(?:cloudflare|nginx|apache|envoy|microsoft-iis)(?:\/[\d.]{1,12})?$/i,
    'cf-mitigated': /^challenge$/i,
    'cf-ray': /^[a-f0-9]{16,32}(?:-[a-z]{3})?$/i,
    'cf-cache-status': /^(?:bypass|dynamic|expired|hit|miss|revalidated|stale|updating)$/i,
    'retry-after': /^\d{1,10}$/,
};

const bodyMarkers = [
    'Cloudflare', 'Just a moment', 'challenge-platform', 'Enable JavaScript and cookies to continue',
    'Sorry, you have been blocked', 'Error 1010', 'Error 1020', 'Access denied', 'Forbidden',
    'Too many requests', 'Service unavailable', 'Internal server error', 'Invalid request',
];

/** Adds failure diagnostics while keeping the expected HTTP status assertion. */
export async function expectApiStatus(response: APIResponse, expectedStatus: number, message: string): Promise<void> {
    const status = response.status();
    if (status !== expectedStatus) {
        const headers = response.headers();
        const safeHeaders = Object.fromEntries(Object.entries(diagnosticHeaders).flatMap(([name, rule]) => {
            const value = headers[name];
            if (value === undefined) return [];
            return [[name, rule.test(value) ? value : '[omitted]']];
        }));

        let body: { bytes: number; markers: string[] } | string = '[unavailable]';
        try {
            const responseBody = await response.body();
            const sample = responseBody.subarray(0, 16_384).toString('utf8').toLowerCase();
            // Emit only known phrases. Error pages and JSON can echo credentials, cookies, or personal data.
            body = { bytes: responseBody.byteLength, markers: bodyMarkers.filter(marker => sample.includes(marker.toLowerCase())) };
        } catch {
            // A body read error must not obscure the status mismatch.
        }

        message += `\nHTTP response diagnostics: ${JSON.stringify({ status, expectedStatus, headers: safeHeaders, body })}`;
    }

    expect(status, message).toBe(expectedStatus);
}

/** Confirms a resource ID is a positive integer as returned by Fake Store. */
export function expectPositiveId(id: number, message: string): void {
    expect(Number.isInteger(id), `${message}: expected an integer, received ${id}`).toBe(true);
    expect(id, `${message}: expected a positive ID`).toBeGreaterThan(0);
}

/** Verifies the order of the returned IDs against the requested numeric sort. */
export function expectSortedIds(items: { id: number }[], order: 'asc' | 'desc', resource: string): void {
    expect(Array.isArray(items), `Sorted ${resource} response should be an array`).toBe(true);
    expect(items.length, `The ${resource} sort requires at least two records`).toBeGreaterThan(1);
    const ids = items.map(({ id }, index) => {
        expectPositiveId(id, `${resource} ID at index ${index}`);
        return id;
    });

    // Sort a copy so the assertion can compare it with the original API order.
    const expected = [...ids].sort((left, right) => order === 'asc' ? left - right : right - left);
    expect(ids, `${resource} IDs should follow the requested ${order} order`).toEqual(expected);
}

/** Loads the existing schema for the resource and includes AJV's errors when validation fails. */
export function expectResponseSchema(resource: 'product' | 'user' | 'cart', body: unknown): void {
    const schema = DataProvider.readJson(resolve(__dirname, '../api/schemas', `${resource}_api_schema.json`));
    const validate = ajv.compile(schema);
    const isValid = validate(body);

    expect(isValid, `Invalid ${resource} response schema: ${ajv.errorsText(validate.errors)}`).toBe(true);
}
