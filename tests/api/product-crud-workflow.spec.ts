import { test, expect } from '@playwright/test';
import dotenv from 'dotenv';
import { Routes } from '../../api/endpoints/routes';
import { expectApiStatus, expectPositiveId } from '../../utils/apiAssertions';
import { productPayloads, type Product } from './resource-data';

dotenv.config({ quiet: true });

test.describe('Fake Store Products API Tests', () => {
    test.use({ baseURL: process.env.API_BASE_URL || Routes.BASE_URL });
    const { create: createPayload, update: updatePayload } = productPayloads;

    // Fake Store simulates writes. This workflow uses the generated ID for its update and delete requests.
    test('Product create, update, and delete workflow @master @regression @end-to-end @api', async ({ request }) => {
        const createdId = await test.step('Create a product and capture its ID', async () => {
            const response = await request.post(Routes.CREATE_PRODUCT, { data: createPayload });
            await expectApiStatus(response, 201, 'Product creation should return HTTP 201');

            const product: Product = await response.json();
            expect(product, 'Created product should echo the submitted fields').toMatchObject(createPayload);
            expectPositiveId(product.id, 'Generated product ID');
            return product.id;
        });

        await test.step('Update the product using the generated ID', async () => {
            const route = Routes.UPDATE_PRODUCT.replace('{id}', String(createdId));
            const response = await request.put(route, { data: updatePayload });
            await expectApiStatus(response, 200, `Updating generated product ${createdId} should return HTTP 200`);
            expect(await response.json(), 'Updated product should retain its ID and reflect the submitted changes')
                .toMatchObject({ id: createdId, ...updatePayload });
        });

        await test.step('Delete the product using the generated ID', async () => {
            const response = await request.delete(Routes.DELETE_PRODUCT.replace('{id}', String(createdId)));
            await expectApiStatus(response, 200, `Deleting generated product ${createdId} should return HTTP 200`);
        });
    });
});
