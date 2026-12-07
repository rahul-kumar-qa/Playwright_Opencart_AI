import { test as base } from '@playwright/test';
import dotenv from 'dotenv';
import { AdminCustomerDetailsPage } from '../pages/AdminCustomerDetailsPage';
import { AdminCustomersPage } from '../pages/AdminCustomersPage';
import { AdminLoginPage } from '../pages/AdminLoginPage';
import { HomePage } from '../pages/HomePage';
import { LoginPage } from '../pages/LoginPage';
import { LogoutPage } from '../pages/LogoutPage';
import { MyAccountPage } from '../pages/MyAccountPage';
import { ProductPage } from '../pages/ProductPage';
import { RegistrationPage } from '../pages/RegistrationPage';
import { RegistrationSuccessPage } from '../pages/RegistrationSuccessPage';
import { SearchResultsPage } from '../pages/SearchResultsPage';
import { ShoppingCartPage } from '../pages/ShoppingCartPage';

dotenv.config({ quiet: true });

/** The names web specs can request when they need a page object. */
type PageFixtures = {
    adminCustomerDetailsPage: AdminCustomerDetailsPage;
    adminCustomersPage: AdminCustomersPage;
    adminLoginPage: AdminLoginPage;
    homePage: HomePage;
    loginPage: LoginPage;
    logoutPage: LogoutPage;
    myAccountPage: MyAccountPage;
    productPage: ProductPage;
    registrationPage: RegistrationPage;
    registrationSuccessPage: RegistrationSuccessPage;
    searchResultsPage: SearchResultsPage;
    shoppingCartPage: ShoppingCartPage;
};

/** Every page object wraps the same Playwright page for the current test. */
export const test = base.extend<PageFixtures>({
    adminCustomerDetailsPage: async ({ page }, use) => {
        await use(new AdminCustomerDetailsPage(page));
    },
    adminCustomersPage: async ({ page }, use) => {
        await use(new AdminCustomersPage(page));
    },
    adminLoginPage: async ({ page }, use) => {
        await use(new AdminLoginPage(page));
    },
    homePage: async ({ page }, use) => {
        const appUrl = process.env.WEB_APP_URL;
        if (!appUrl) {
            throw new Error('Set WEB_APP_URL to the OpenCart storefront URL.');
        }

        // Open the storefront before handing the home page fixture to the test.
        await page.goto(appUrl);
        await use(new HomePage(page));
    },
    loginPage: async ({ page }, use) => {
        await use(new LoginPage(page));
    },
    logoutPage: async ({ page }, use) => {
        await use(new LogoutPage(page));
    },
    myAccountPage: async ({ page }, use) => {
        await use(new MyAccountPage(page));
    },
    productPage: async ({ page }, use) => {
        await use(new ProductPage(page));
    },
    registrationPage: async ({ page }, use) => {
        await use(new RegistrationPage(page));
    },
    registrationSuccessPage: async ({ page }, use) => {
        await use(new RegistrationSuccessPage(page));
    },
    searchResultsPage: async ({ page }, use) => {
        await use(new SearchResultsPage(page));
    },
    shoppingCartPage: async ({ page }, use) => {
        await use(new ShoppingCartPage(page));
    },
});

// Close the test's page and context if they are still open at the end of the test.
test.afterEach(async ({ page, context, browser }) => {
    if (!page.isClosed()) {
        await page.close();
    }
    if (browser.contexts().includes(context)) {
        await context.close();
    }
});

export { expect } from '@playwright/test';
