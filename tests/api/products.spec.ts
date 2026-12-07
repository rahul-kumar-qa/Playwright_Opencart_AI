import { test, expect } from '@playwright/test';
import dotenv from 'dotenv';
import { Routes } from '../../api/endpoints/routes';
import { product as productData } from '../../testdata/fakestore_api_data.json';
import { expectPositiveId, expectResponseSchema, expectSortedIds } from '../../utils/apiAssertions';

dotenv.config({ quiet: true });

// The API adds an ID to the product fields sent by the test.
type Product = typeof productData.create & { id: number };

/** Checks the common catalog fields used by the list, detail, and delete tests. */
function expectProductFields(product: Product, label: string): void {
    expect(product, `${label} should include the key product fields`).toMatchObject({
        title: expect.stringMatching(/\S/),
        price: expect.any(Number),
        category: expect.stringMatching(/\S/),
        image: expect.stringMatching(/\S/),
    });
    expectPositiveId(product.id, `${label} ID`);
    expect(product.price, `${label} price should be non-negative`).toBeGreaterThanOrEqual(0);
}

test.describe('Fake Store Products API Tests', () => {
    // The built-in request fixture resolves relative routes against this base URL.
    test.use({ baseURL: process.env.API_BASE_URL || Routes.BASE_URL });
    const productId = Number(process.env.PRODUCT_ID);
    const limit = Number(process.env.LIMIT);
    // Use the fixed product fixture for both standalone writes and the workflow.
    const createPayload = productData.create;
    const updatePayload = { ...createPayload, ...productData.update };

    // GET
    test('GET - All products @master @sanity @api', async ({ request }) => {
        const response = await request.get(Routes.GET_ALL_PRODUCTS);
        expect(response.status(), 'Product list should return HTTP 200').toBe(200);

        const products: Product[] = await response.json();
        expect(Array.isArray(products), 'Products should be returned as an array').toBe(true);
        expect(products.length, 'Product list should contain at least one product').toBeGreaterThan(0);
        products.forEach((product, index) => expectProductFields(product, `Product at index ${index}`));
    });

    test('GET - Product by ID @master @regression @api', async ({ request }) => {
        const response = await request.get(Routes.GET_PRODUCT_BY_ID.replace('{id}', String(productId)));
        expect(response.status(), `Product ${productId} should return HTTP 200`).toBe(200);

        const product: Product = await response.json();
        expect(product, 'The returned product should match the requested ID').toMatchObject({ id: productId });
        expectProductFields(product, `Product ${productId}`);
    });

    test('GET - Products with a limit @master @regression @api', async ({ request }) => {
        const response = await request.get(Routes.GET_PRODUCTS_WITH_LIMIT.replace('{limit}', String(limit)));
        expect(response.status(), 'Product limit request should return HTTP 200').toBe(200);

        const products: Product[] = await response.json();
        expect(Array.isArray(products), 'Limited products response should be an array').toBe(true);
        expect(products, `Product list should contain ${limit} records`).toHaveLength(limit);
    });

    // Register one test for each direction so the report identifies the failing sort order.
    for (const order of ['asc', 'desc'] as const) {
        const direction = order === 'asc' ? 'ascending' : 'descending';
        test(`GET - Products sorted in ${direction} order @master @regression @api`, async ({ request }) => {
            const response = await request.get(Routes.GET_PRODUCTS_SORTED.replace('{order}', order));
            expect(response.status(), `Product sort request (${order}) should return HTTP 200`).toBe(200);

            const products: Product[] = await response.json();
            expectSortedIds(products, order, 'product');
        });
    }

    test('GET - All product categories @master @regression @api', async ({ request }) => {
        const response = await request.get(Routes.GET_ALL_CATEGORIES);
        expect(response.status(), 'Product categories request should return HTTP 200').toBe(200);

        const categories: string[] = await response.json();
        expect(Array.isArray(categories), 'Categories should be returned as an array').toBe(true);
        expect(categories.length, 'Category list should contain at least one category').toBeGreaterThan(0);
        categories.forEach((category, index) => {
            expect(category, `Category at index ${index} should be a non-empty string`).toMatch(/\S/);
        });
    });

    test('GET - Products by category @master @regression @api', async ({ request }) => {
        const category = createPayload.category;
        // Encode the category as one URL path segment.
        const route = Routes.GET_PRODUCTS_BY_CATEGORY.replace('{category}', encodeURIComponent(category));
        const response = await request.get(route);
        expect(response.status(), `Products in category "${category}" should return HTTP 200`).toBe(200);

        const products: Product[] = await response.json();
        expect(Array.isArray(products), 'Products by category should be returned as an array').toBe(true);
        expect(products.length, `Catalog should contain products in "${category}"`).toBeGreaterThan(0);
        products.forEach((product) => {
            expect(product.category, `Product ${product.id} should belong to "${category}"`).toBe(category);
        });
    });

    // POST
    test('POST - Create a product @master @regression @api', async ({ request }) => {
        const response = await request.post(Routes.CREATE_PRODUCT, { data: createPayload });
        expect(response.status(), 'Product creation should return HTTP 201').toBe(201);

        const product: Product = await response.json();
        expect(product, 'Created product should contain the submitted fields').toMatchObject(createPayload);
        expectPositiveId(product.id, 'Generated product ID');
    });

    // PUT
    test('PUT - Update a product @master @regression @api', async ({ request }) => {
        const route = Routes.UPDATE_PRODUCT.replace('{id}', String(productId));
        const response = await request.put(route, { data: updatePayload });
        expect(response.status(), `Updating product ${productId} should return HTTP 200`).toBe(200);

        const product: Product = await response.json();
        expect(product, 'Update should echo the requested product ID and updated fields')
            .toMatchObject({ id: productId, ...updatePayload });
    });

    // DELETE
    test('DELETE - Delete a product @master @regression @api', async ({ request }) => {
        const response = await request.delete(Routes.DELETE_PRODUCT.replace('{id}', String(productId)));
        expect(response.status(), `Deleting product ${productId} should return HTTP 200`).toBe(200);

        const product: Product = await response.json();
        expect(product, 'Delete response should identify the requested product').toMatchObject({ id: productId });
        expectProductFields(product, 'Deleted product');
    });

    // Validate the full GET response against the existing product schema.
    test('GET - Validate product response schema @master @regression @api', async ({ request }) => {
        const response = await request.get(Routes.GET_PRODUCT_BY_ID.replace('{id}', String(productId)));
        expect(response.status(), 'Product schema request should return HTTP 200').toBe(200);
        expectResponseSchema('product', await response.json());
    });

    // Fake Store simulates writes. This workflow uses the generated ID for its update and delete requests.
    test('Product create, update, and delete workflow @master @regression @end-to-end @api', async ({ request }) => {
        const createdId = await test.step('Create a product and capture its ID', async () => {
            const response = await request.post(Routes.CREATE_PRODUCT, { data: createPayload });
            expect(response.status(), 'Product creation should return HTTP 201').toBe(201);

            const product: Product = await response.json();
            expect(product, 'Created product should echo the submitted fields').toMatchObject(createPayload);
            expectPositiveId(product.id, 'Generated product ID');
            return product.id;
        });

        await test.step('Update the product using the generated ID', async () => {
            const route = Routes.UPDATE_PRODUCT.replace('{id}', String(createdId));
            const response = await request.put(route, { data: updatePayload });
            expect(response.status(), `Updating generated product ${createdId} should return HTTP 200`).toBe(200);
            expect(await response.json(), 'Updated product should retain its ID and reflect the submitted changes')
                .toMatchObject({ id: createdId, ...updatePayload });
        });

        await test.step('Delete the product using the generated ID', async () => {
            const response = await request.delete(Routes.DELETE_PRODUCT.replace('{id}', String(createdId)));
            expect(response.status(), `Deleting generated product ${createdId} should return HTTP 200`).toBe(200);
        });
    });
});
