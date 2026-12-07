import { test, expect } from '../../fixtures/pageFixtures';
import { RandomDataUtil } from '../../utils/dataGenerator';
import { Helper } from '../../utils/helper';

/** Exercises registration and authentication through the storefront's My Account menu. */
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
