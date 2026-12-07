import { test, expect } from '@playwright/test';
import dotenv from 'dotenv';
import { Routes } from '../../api/endpoints/routes';
import { user as userData } from '../../testdata/fakestore_api_data.json';
import { expectPositiveId, expectResponseSchema, expectSortedIds } from '../../utils/apiAssertions';

dotenv.config({ quiet: true });

/** Fields used for user identity checks in list, detail, and delete responses. */
type User = {
    id: number;
    email: string;
    username: string;
};

function expectUserFields(user: User, label: string): void {
    expect(user, `${label} should contain an email and username`).toMatchObject({
        email: expect.stringMatching(/\S+@\S+/),
        username: expect.stringMatching(/\S/),
    });
    expectPositiveId(user.id, `${label} ID`);
}

test.describe('Fake Store Users API Tests', () => {
    // Resolve the user routes against the configured API host.
    test.use({ baseURL: process.env.API_BASE_URL || Routes.BASE_URL });
    const userId = Number(process.env.USER_ID);
    const limit = Number(process.env.LIMIT);
    // Derive a repeatable password for the synthetic user payload.
    const createPayload = {
        ...userData.create,
        password: `${userData.create.username}-synthetic`,
    };
    const updatePayload = { ...createPayload, ...userData.update };

    // GET
    test('GET - All users @master @sanity @api', async ({ request }) => {
        const response = await request.get(Routes.GET_ALL_USERS);
        expect(response.status(), 'User list should return HTTP 200').toBe(200);

        const users: User[] = await response.json();
        expect(Array.isArray(users), 'Users should be returned as an array').toBe(true);
        expect(users.length, 'User list should contain at least one user').toBeGreaterThan(0);
        users.forEach((user, index) => expectUserFields(user, `User at index ${index}`));
    });

    test('GET - User by ID @master @regression @api', async ({ request }) => {
        const response = await request.get(Routes.GET_USER_BY_ID.replace('{id}', String(userId)));
        expect(response.status(), `User ${userId} should return HTTP 200`).toBe(200);

        const user: User = await response.json();
        expect(user, 'The returned user should match the requested ID').toMatchObject({ id: userId });
        expectUserFields(user, `User ${userId}`);
    });

    test('GET - Users with a limit @master @regression @api', async ({ request }) => {
        const response = await request.get(Routes.GET_USERS_WITH_LIMIT.replace('{limit}', String(limit)));
        expect(response.status(), 'User limit request should return HTTP 200').toBe(200);

        const users: User[] = await response.json();
        expect(Array.isArray(users), 'Limited users response should be an array').toBe(true);
        expect(users, `User list should contain ${limit} records`).toHaveLength(limit);
    });

    for (const order of ['asc', 'desc'] as const) {
        const direction = order === 'asc' ? 'ascending' : 'descending';
        test(`GET - Users sorted in ${direction} order @master @regression @api`, async ({ request }) => {
            const response = await request.get(Routes.GET_USERS_SORTED.replace('{order}', order));
            expect(response.status(), `User sort request (${order}) should return HTTP 200`).toBe(200);

            const users: User[] = await response.json();
            expectSortedIds(users, order, 'user');
        });
    }

    // POST
    test('POST - Create a user @master @regression @api', async ({ request }) => {
        const response = await request.post(Routes.CREATE_USER, { data: createPayload });
        expect(response.status(), 'User creation should return HTTP 201').toBe(201);

        // The simulated create endpoint returns a generated ID as its only response field.
        const user: { id: number } = await response.json();
        expectPositiveId(user?.id, 'Generated user ID');
    });

    // PUT
    test('PUT - Update a user @master @regression @api', async ({ request }) => {
        const route = Routes.UPDATE_USER.replace('{id}', String(userId));
        const response = await request.put(route, { data: updatePayload });
        expect(response.status(), `Updating user ${userId} should return HTTP 200`).toBe(200);
        expect(await response.json(), 'User update should echo the submitted information').toMatchObject(updatePayload);
    });

    // DELETE
    test('DELETE - Delete a user @master @regression @api', async ({ request }) => {
        const response = await request.delete(Routes.DELETE_USER.replace('{id}', String(userId)));
        expect(response.status(), `Deleting user ${userId} should return HTTP 200`).toBe(200);

        const user: User = await response.json();
        expect(user, 'Delete response should identify the requested user').toMatchObject({ id: userId });
        expectUserFields(user, 'Deleted user');
    });

    // Validate the complete GET response, including the nested name and address.
    test('GET - Validate user response schema @master @regression @api', async ({ request }) => {
        const response = await request.get(Routes.GET_USER_BY_ID.replace('{id}', String(userId)));
        expect(response.status(), 'User schema request should return HTTP 200').toBe(200);
        expectResponseSchema('user', await response.json());
    });

    // Keep create, update, and delete in one test so the generated ID stays within this workflow.
    test('User create, update, and delete workflow @master @regression @end-to-end @api', async ({ request }) => {
        const createdId = await test.step('Create a user and capture its ID', async () => {
            const response = await request.post(Routes.CREATE_USER, { data: createPayload });
            expect(response.status(), 'User creation should return HTTP 201').toBe(201);

            const user: { id: number } = await response.json();
            expectPositiveId(user?.id, 'Generated user ID');
            return user.id;
        });

        await test.step('Update the user using the generated ID', async () => {
            const route = Routes.UPDATE_USER.replace('{id}', String(createdId));
            const response = await request.put(route, { data: updatePayload });
            expect(response.status(), `Updating generated user ${createdId} should return HTTP 200`).toBe(200);
            expect(await response.json(), 'Updated user should contain the submitted information')
                .toMatchObject(updatePayload);
        });

        await test.step('Delete the user using the generated ID', async () => {
            // The update response echoes the submitted user fields. The ID comes from the create response.
            const response = await request.delete(Routes.DELETE_USER.replace('{id}', String(createdId)));
            expect(response.status(), `Deleting generated user ${createdId} should return HTTP 200`).toBe(200);
        });
    });
});
