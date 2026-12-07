import { resolve } from 'node:path';
import { expect } from '@playwright/test';
import Ajv from 'ajv';
import { DataProvider } from './DataReader';

// Collect all schema errors so a single test failure can point to several invalid fields.
const ajv = new Ajv({ allErrors: true });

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
