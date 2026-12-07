import { test, expect } from '../../fixtures/pageFixtures';
import { RandomDataUtil } from '../../utils/dataGenerator';

test.describe('OpenCart customer account', () => {
    test('Register a new customer @master @sanity @web', async ({
        homePage, registrationPage, registrationSuccessPage, myAccountPage,
    }) => {
        await test.step('1) Open the registration page from My Account', async () => {
            await homePage.openRegistration();
            await expect(registrationPage.heading).toBeVisible();
        });

        await test.step('2) Register a customer with a unique email and accept the privacy policy', async () => {
            await registrationPage.register(RandomDataUtil.generateRegistrationDetails());
            await expect(registrationSuccessPage.heading).toBeVisible();
        });

        await test.step('3) Continue to the new customer account dashboard', async () => {
            await registrationSuccessPage.continueToAccount();
            await expect(myAccountPage.heading).toBeVisible();
            // The edit link confirms the newly registered customer can use the authenticated dashboard.
            await expect(myAccountPage.editAccountOption).toBeVisible();
        });

        console.log('✅ Customer registration completed.');
    });
});
