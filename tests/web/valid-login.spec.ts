import { test, expect } from '../../fixtures/pageFixtures';
import { Helper } from '../../utils/helper';

test.describe('OpenCart customer account', () => {
    test('Log in with valid credentials @master @sanity @web', async ({ homePage, loginPage, myAccountPage }) => {
        const { email, password } = Helper.getLoginDetails();

        await test.step('1) Open the login page from My Account', async () => {
            await homePage.openLogin();
            await expect(loginPage.heading).toBeVisible();
        });

        await test.step('2) Sign in and verify the account dashboard', async () => {
            await loginPage.login(email, password);
            await expect(myAccountPage.heading).toBeVisible();
            await expect(myAccountPage.editAccountOption).toBeVisible();
        });

        console.log('✅ Valid customer login completed.');
    });
});
