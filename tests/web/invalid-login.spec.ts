import { test, expect } from '../../fixtures/pageFixtures';
import { RandomDataUtil } from '../../utils/dataGenerator';

test.describe('OpenCart customer account', () => {
    test('Reject invalid login credentials @master @regression @web', async ({ homePage, loginPage, myAccountPage }) => {
        await test.step('1) Open the login page from My Account', async () => {
            await homePage.openLogin();
            await expect(loginPage.heading).toBeVisible();
        });

        await test.step('2) Submit invalid credentials and verify the warning and signed-out state', async () => {
            // Generate credentials for this attempt so the test exercises the invalid-credentials warning.
            await loginPage.login(RandomDataUtil.getEmail(), RandomDataUtil.getPassword());
            await expect(loginPage.invalidCredentialsWarning).toBeVisible();
            await expect(loginPage.heading).toBeVisible();
            await expect(myAccountPage.heading).toBeHidden();
        });

        console.log('✅ Invalid customer login was rejected.');
    });
});
