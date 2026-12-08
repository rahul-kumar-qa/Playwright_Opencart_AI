import { test, expect } from '@playwright/test';
import dotenv from 'dotenv';
import { Routes } from '../../api/endpoints/routes';
import { expectApiStatus, expectPositiveId } from '../../utils/apiAssertions';
import { cart as cartData } from '../../testdata/fakestore_api_data.json';
import { createCartPayload, type Cart } from './resource-data';

dotenv.config({ quiet: true });

test.describe('Fake Store Carts API Tests', () => {
    test.use({ baseURL: process.env.API_BASE_URL || Routes.BASE_URL });
    const userId = Number(process.env.USER_ID);
    const productId = Number(process.env.PRODUCT_ID);
    const createPayload = createCartPayload(userId, productId);

    // Carry the created cart's ID and returned product lines through the simulated workflow.
    test('Cart create, update, and delete workflow @master @regression @end-to-end @api', async ({ request }) => {
        const createdCart = await test.step('Create a cart and capture its details', async () => {
            const response = await request.post(Routes.CREATE_CART, { data: createPayload });
            await expectApiStatus(response, 201, 'Cart creation should return HTTP 201');

            const cart: Cart = await response.json();
            expect(cart, 'Created cart should echo the submitted user ID and products').toMatchObject(createPayload);
            expectPositiveId(cart.id, 'Generated cart ID');
            return cart;
        });

        await test.step('Update the product quantity using the generated cart ID', async () => {
            // Keep the returned cart details and change the quantity for the selected product.
            const updatedCart = {
                userId: createdCart.userId,
                date: createdCart.date,
                products: createdCart.products.map((item) => item.productId === productId
                    ? { ...item, quantity: cartData.updatedQuantity }
                    : item),
            };
            const route = Routes.UPDATE_CART.replace('{id}', String(createdCart.id));
            const response = await request.put(route, { data: updatedCart });
            await expectApiStatus(response, 200, `Updating generated cart ${createdCart.id} should return HTTP 200`);
            expect(await response.json(), 'Updated cart should echo the changed quantity')
                .toMatchObject({ id: createdCart.id, ...updatedCart });
        });

        await test.step('Delete the cart using the generated ID', async () => {
            const response = await request.delete(Routes.DELETE_CART.replace('{id}', String(createdCart.id)));
            await expectApiStatus(response, 200, `Deleting generated cart ${createdCart.id} should return HTTP 200`);
        });
    });
});
