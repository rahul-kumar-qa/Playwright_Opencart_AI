import { test } from '@playwright/test';
import dotenv from 'dotenv';
import { Routes } from '../../api/endpoints/routes';
import { expectApiStatus, expectResponseSchema } from '../../utils/apiAssertions';

dotenv.config({ quiet: true });

test.use({ baseURL: process.env.API_BASE_URL || Routes.BASE_URL });

test.describe('Fake Store Carts API Tests', () => {
    const cartId = Number(process.env.CART_ID);

    // Validate the full GET response, including each item in the products array.
    test('GET - Validate cart response schema @master @regression @api', async ({ request }) => {
        const response = await request.get(Routes.GET_CART_BY_ID.replace('{id}', String(cartId)));
        await expectApiStatus(response, 200, 'Cart schema request should return HTTP 200');
        expectResponseSchema('cart', await response.json());
    });
});

test.describe('Fake Store Products API Tests', () => {
    const productId = Number(process.env.PRODUCT_ID);

    // Validate the full GET response against the existing product schema.
    test('GET - Validate product response schema @master @regression @api', async ({ request }) => {
        const response = await request.get(Routes.GET_PRODUCT_BY_ID.replace('{id}', String(productId)));
        await expectApiStatus(response, 200, 'Product schema request should return HTTP 200');
        expectResponseSchema('product', await response.json());
    });
});

test.describe('Fake Store Users API Tests', () => {
    const userId = Number(process.env.USER_ID);

    // Validate the complete GET response, including the nested name and address.
    test('GET - Validate user response schema @master @regression @api', async ({ request }) => {
        const response = await request.get(Routes.GET_USER_BY_ID.replace('{id}', String(userId)));
        await expectApiStatus(response, 200, 'User schema request should return HTTP 200');
        expectResponseSchema('user', await response.json());
    });
});
