import { resolve } from 'node:path';
import { test, expect } from '../../fixtures/pageFixtures';
import { DataProvider } from '../../utils/DataReader';
import { Helper } from '../../utils/helper';

/** Each fixture row supplies the login inputs and the expected authentication outcome. */
type LoginRow = {
    testName?: string;
    TestName?: string;
    email: string;
    password: string;
    expected: 'success' | 'failure';
};

const rows: LoginRow[] = DataProvider.readJson(resolve(__dirname, '../../testdata/opencart_logindata.json'));

test.describe('OpenCart data-driven login', () => {
    // Register a separate test for every row so Playwright gives each case a fresh browser context.
    for (const [index, row] of rows.entries()) {
        const scenarioName = row.testName ?? row.TestName;

        test(`Row ${index + 1} - ${scenarioName} @master @regression @datadriven @web`, async ({
            homePage, loginPage, myAccountPage,
        }) => {
            // The success row uses .env placeholders. Blank fields from the failure rows go to the login form.
            const { email, password } = row.email === '${APP_EMAIL}' && row.password === '${APP_PASSWORD}'
                ? Helper.getLoginDetails()
                : row;

            await test.step('1) Open the OpenCart login page', async () => {
                await homePage.openLogin();
                await expect(loginPage.heading).toBeVisible();
            });

            await test.step('2) Submit the credentials from the data row', async () => {
                await loginPage.login(email, password);
            });

            await test.step('3) Verify the expected login result', async () => {
                if (row.expected === 'success') {
                    await expect(myAccountPage.heading).toBeVisible();
                    await expect(myAccountPage.editAccountOption).toBeVisible();
                } else {
                    expect(row.expected).toBe('failure');
                    // OpenCart can return its attempt-limit warning after repeated submissions of the same inputs.
                    await expect(loginPage.invalidCredentialsWarning.or(loginPage.loginAttemptLimitWarning)).toBeVisible();
                    await expect(loginPage.heading).toBeVisible();
                    await expect(myAccountPage.heading).toBeHidden();
                }
            });

            console.log(`✅ Login data row ${index + 1} matched the expected result.`);
        });
    }
});
