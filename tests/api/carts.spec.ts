import { test, expect } from '@playwright/test';
import dotenv from 'dotenv';
import { Routes } from '../../api/endpoints/routes';
import { cart as cartData } from '../../testdata/fakestore_api_data.json';
import { expectApiStatus, expectPositiveId, expectSortedIds } from '../../utils/apiAssertions';
import { createCartPayload, type Cart } from './resource-data';

dotenv.config({ quiet: true });

function expectCartFields(cart: Cart, label: string): void {
    expect(cart, `${label} should include a date and products array`).toMatchObject({
        date: expect.stringMatching(/\S/),
        products: expect.any(Array),
    });
    expectPositiveId(cart.id, `${label} ID`);
    expectPositiveId(cart.userId, `${label} user ID`);
}

test.describe('Fake Store Carts API Tests', () => {
    // The API host, resource IDs, and filter settings come from the project configuration.
    test.use({ baseURL: process.env.API_BASE_URL || Routes.BASE_URL });
    const cartId = Number(process.env.CART_ID);
    const userId = Number(process.env.USER_ID);
    const productId = Number(process.env.PRODUCT_ID);
    const limit = Number(process.env.LIMIT);
    const startDate = process.env.START_DATE;
    const endDate = process.env.END_DATE;
    // Pair the configured IDs with the fixture's fixed date and quantities for repeatable requests.
    const createPayload = createCartPayload(userId, productId);
    const updatePayload = {
        ...createPayload,
        products: [{ productId, quantity: cartData.updatedQuantity }],
    };

    // GET
    test('GET - All carts @master @sanity @api', async ({ request }) => {
        const response = await request.get(Routes.GET_ALL_CARTS);
        await expectApiStatus(response, 200, 'Cart list should return HTTP 200');

        const carts: Cart[] = await response.json();
        expect(Array.isArray(carts), 'Carts should be returned as an array').toBe(true);
        expect(carts.length, 'Cart list should contain at least one cart').toBeGreaterThan(0);
        carts.forEach((cart, index) => expectCartFields(cart, `Cart at index ${index}`));
    });

    test('GET - Cart by ID @master @regression @api', async ({ request }) => {
        const response = await request.get(Routes.GET_CART_BY_ID.replace('{id}', String(cartId)));
        await expectApiStatus(response, 200, `Cart ${cartId} should return HTTP 200`);

        const cart: Cart = await response.json();
        expect(cart, 'The returned cart should match the requested ID').toMatchObject({ id: cartId });
        expectCartFields(cart, `Cart ${cartId}`);
    });

    test('GET - Carts by date range @master @regression @api', async ({ request }) => {
        if (!startDate || !endDate) {
            throw new Error('Configure START_DATE and END_DATE for the Fake Store cart date filter.');
        }
        // Use inclusive UTC day boundaries when comparing the API's cart timestamps.
        const startTime = Date.parse(`${startDate}T00:00:00.000Z`);
        const endTime = Date.parse(`${endDate}T23:59:59.999Z`);
        expect(Number.isFinite(startTime) && Number.isFinite(endTime) && startTime <= endTime,
            'Cart date filter should have valid YYYY-MM-DD dates in chronological order').toBe(true);

        const route = Routes.GET_CARTS_BY_DATE_RANGE
            .replace('{startdate}', encodeURIComponent(startDate))
            .replace('{enddate}', encodeURIComponent(endDate));
        const response = await request.get(route);
        await expectApiStatus(response, 200, 'Cart date-range request should return HTTP 200');

        const carts: Cart[] = await response.json();
        expect(Array.isArray(carts), 'Date-filtered carts should be returned as an array').toBe(true);
        carts.forEach((cart) => {
            const cartTime = Date.parse(cart.date);
            expect(cartTime, `Cart ${cart.id} date ${cart.date} should be on or after ${startDate}`)
                .toBeGreaterThanOrEqual(startTime);
            expect(cartTime, `Cart ${cart.id} date ${cart.date} should be on or before ${endDate}`)
                .toBeLessThanOrEqual(endTime);
        });
    });

    test('GET - Carts belonging to a user @master @regression @api', async ({ request }) => {
        const route = Routes.GET_USER_CART.replace('{userId}', String(userId));
        const response = await request.get(route);
        await expectApiStatus(response, 200, `Carts for user ${userId} should return HTTP 200`);

        const carts: Cart[] = await response.json();
        expect(Array.isArray(carts), 'User carts should be returned as an array').toBe(true);
        carts.forEach((cart) => {
            expect(cart.userId, `Cart ${cart.id} should belong to user ${userId}`).toBe(userId);
        });
    });

    test('GET - Carts with a limit @master @regression @api', async ({ request }) => {
        const response = await request.get(Routes.GET_CARTS_WITH_LIMIT.replace('{limit}', String(limit)));
        await expectApiStatus(response, 200, 'Cart limit request should return HTTP 200');

        const carts: Cart[] = await response.json();
        expect(Array.isArray(carts), 'Limited carts response should be an array').toBe(true);
        expect(carts, `Cart list should contain ${limit} records`).toHaveLength(limit);
    });

    for (const order of ['asc', 'desc'] as const) {
        const direction = order === 'asc' ? 'ascending' : 'descending';
        test(`GET - Carts sorted in ${direction} order @master @regression @api`, async ({ request }) => {
            const response = await request.get(Routes.GET_CARTS_SORTED.replace('{order}', order));
            await expectApiStatus(response, 200, `Cart sort request (${order}) should return HTTP 200`);

            const carts: Cart[] = await response.json();
            expectSortedIds(carts, order, 'cart');
        });
    }

    // POST
    test('POST - Create a cart @master @regression @api', async ({ request }) => {
        const response = await request.post(Routes.CREATE_CART, { data: createPayload });
        await expectApiStatus(response, 201, 'Cart creation should return HTTP 201');

        const cart: Cart = await response.json();
        expect(cart, 'Created cart should match the submitted user ID and products').toMatchObject(createPayload);
        expectPositiveId(cart.id, 'Generated cart ID');
    });

    // PUT
    test('PUT - Update the quantity in a cart @master @regression @api', async ({ request }) => {
        const route = Routes.UPDATE_CART.replace('{id}', String(cartId));
        const response = await request.put(route, { data: updatePayload });
        await expectApiStatus(response, 200, `Updating cart ${cartId} should return HTTP 200`);

        expect(await response.json(), 'Updated cart should reflect the requested product quantity')
            .toMatchObject({ id: cartId, ...updatePayload });
    });

    // DELETE
    test('DELETE - Delete a cart @master @regression @api', async ({ request }) => {
        const response = await request.delete(Routes.DELETE_CART.replace('{id}', String(cartId)));
        await expectApiStatus(response, 200, `Deleting cart ${cartId} should return HTTP 200`);

        const cart: Cart = await response.json();
        expect(cart, 'Delete response should identify the requested cart').toMatchObject({ id: cartId });
        expectCartFields(cart, 'Deleted cart');
    });
});
