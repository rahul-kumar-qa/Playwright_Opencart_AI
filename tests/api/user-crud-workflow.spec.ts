import { test, expect } from '@playwright/test';
import dotenv from 'dotenv';
import { Routes } from '../../api/endpoints/routes';
import { expectApiStatus, expectPositiveId } from '../../utils/apiAssertions';
import { userPayloads } from './resource-data';

dotenv.config({ quiet: true });

test.describe('Fake Store Users API Tests', () => {
    test.use({ baseURL: process.env.API_BASE_URL || Routes.BASE_URL });
    const { create: createPayload, update: updatePayload } = userPayloads;

    // Keep create, update, and delete in one test so the generated ID stays within this workflow.
    test('User create, update, and delete workflow @master @regression @end-to-end @api', async ({ request }) => {
        const createdId = await test.step('Create a user and capture its ID', async () => {
            const response = await request.post(Routes.CREATE_USER, { data: createPayload });
            await expectApiStatus(response, 201, 'User creation should return HTTP 201');

            const user: { id: number } = await response.json();
            expectPositiveId(user?.id, 'Generated user ID');
            return user.id;
        });

        await test.step('Update the user using the generated ID', async () => {
            const route = Routes.UPDATE_USER.replace('{id}', String(createdId));
            const response = await request.put(route, { data: updatePayload });
            await expectApiStatus(response, 200, `Updating generated user ${createdId} should return HTTP 200`);
            expect(await response.json(), 'Updated user should contain the submitted information')
                .toMatchObject(updatePayload);
        });

        await test.step('Delete the user using the generated ID', async () => {
            // The update response echoes the submitted user fields. The ID comes from the create response.
            const response = await request.delete(Routes.DELETE_USER.replace('{id}', String(createdId)));
            await expectApiStatus(response, 200, `Deleting generated user ${createdId} should return HTTP 200`);
        });
    });
});
