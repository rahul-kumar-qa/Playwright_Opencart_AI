import { test, expect } from '@playwright/test';
import dotenv from 'dotenv';
import { Routes } from '../../api/endpoints/routes';
import { RandomDataUtil } from '../../utils/dataGenerator';
import { expectApiStatus } from '../../utils/apiAssertions';

const { parsed } = dotenv.config({ quiet: true });

// Keep login credentials and returned tokens out of request traces.
test.use({ trace: 'off' });

/** Verifies the token contract and the error response from Fake Store's login endpoint. */
test.describe('Fake Store Authentication API Tests', () => {
    // Configuration
    test.use({ baseURL: process.env.API_BASE_URL || Routes.BASE_URL });
    // Windows sets USERNAME to the OS account, so take the API username from .env first.
    const username = parsed?.USERNAME ?? process.env.USERNAME;
    const password = process.env.PASSWORD;

    // POST
    test('POST - Login with valid credentials @master @sanity @api', async ({ request }) => {
        if (!username || !password) {
            throw new Error('Configure USERNAME and PASSWORD for Fake Store authentication.');
        }

        const response = await request.post(Routes.AUTH_LOGIN, { data: { username, password } });
        await expectApiStatus(response, 201, 'Valid login should return HTTP 201');

        const body: { token?: unknown } = await response.json();
        const token = body?.token;
        expect(typeof token === 'string' && token.trim().length > 0, 'Login should return a non-empty token string')
            .toBe(true);
    });

    test('POST - Reject invalid credentials @master @regression @api', async ({ request }) => {
        const response = await request.post(Routes.AUTH_LOGIN, { data: RandomDataUtil.generateInvalidLoginPayload() });
        await expectApiStatus(response, 401, 'Invalid login should return HTTP 401');
        // The 401 body is the error message itself.
        expect(await response.text(), 'Invalid login should return the documented error message')
            .toBe('username or password is incorrect');
    });
});
