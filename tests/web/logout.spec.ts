import { test, expect } from '../../fixtures/pageFixtures';
import { Helper } from '../../utils/helper';

test.describe('OpenCart customer account', () => {
    test('Log out and return to the storefront @master @regression @web', async ({
        homePage, loginPage, myAccountPage, logoutPage,
    }) => {
        // Sign in within this test so it can run independently of the successful login test.
        const { email, password } = Helper.getLoginDetails();

        await test.step('1) Sign in with the configured customer credentials', async () => {
            await homePage.openLogin();
            await loginPage.login(email, password);
            await expect(myAccountPage.heading).toBeVisible();
        });

        await test.step('2) Log out from My Account and verify the confirmation', async () => {
            await homePage.openLogout();
            await expect(logoutPage.heading).toBeVisible();
            await expect(logoutPage.confirmation).toBeVisible();
        });

        await test.step('3) Continue to the homepage and verify signed-out account navigation', async () => {
            await logoutPage.continueToHome();
            await expect(homePage.featuredProducts).toBeVisible();
            await homePage.openAccountMenu();
            await expect(homePage.loginOption).toBeVisible();
            await expect(homePage.registerOption).toBeVisible();
            await expect(homePage.logoutOption).toBeHidden();
        });

        console.log('✅ Customer logout completed.');
    });
});
