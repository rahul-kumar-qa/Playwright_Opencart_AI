import dotenv from 'dotenv';
import type { RowDataPacket } from 'mysql2';
import { test, expect } from '../../fixtures/pageFixtures';
import { RandomDataUtil } from '../../utils/dataGenerator';
import { executeQuery } from '../../utils/dbClient';

dotenv.config({ quiet: true });

// Keep the configured administrator credentials out of Playwright traces.
test.use({ trace: 'off' });

interface CustomerRow extends RowDataPacket {
    firstname: string;
    lastname: string;
    email: string;
    status: number;
    date_added?: Date | null;
}

// OpenCart displays status 1 as Enabled in the Admin customer record.
const enabledStatus = { label: 'Enabled', value: 1 };

test('Verify a new OpenCart customer in the storefront, Admin, and MySQL @master @regression @end-to-end @db', async ({
    homePage, registrationPage, registrationSuccessPage, adminLoginPage, adminCustomersPage, adminCustomerDetailsPage,
}) => {
    const { WEB_APP_URL, ADMIN_USERNAME, ADMIN_PASSWORD } = process.env;
    if (!WEB_APP_URL || !ADMIN_USERNAME || !ADMIN_PASSWORD) {
        throw new Error('Set WEB_APP_URL, ADMIN_USERNAME, and ADMIN_PASSWORD in the OpenCart test environment.');
    }

    let registrationEmail: string | undefined;
    try {
        const customer = await test.step('1) Register a unique customer through the storefront', async () => {
            await homePage.openRegistration();
            await expect(registrationPage.heading, 'Storefront registration form should be visible').toBeVisible();

            const details = RandomDataUtil.generateRegistrationDetails();
            // Save the email before submitting so cleanup can run if the confirmation check fails.
            registrationEmail = details.email;
            await registrationPage.register(details);
            await expect(registrationSuccessPage.heading, 'Storefront should confirm account creation').toBeVisible();
            return details;
        });

        await test.step('2) Find the customer in OpenCart Admin and verify the record', async () => {
            await adminLoginPage.open(WEB_APP_URL);
            await expect(adminLoginPage.heading, 'Admin sign-in page should be visible').toBeVisible();
            await adminLoginPage.login(ADMIN_USERNAME, ADMIN_PASSWORD);
            await expect(adminLoginPage.dashboard, 'Admin sign-in should reach the dashboard').toBeVisible();

            await adminCustomersPage.open();
            await expect(adminCustomersPage.heading, 'Admin Customers page should be visible').toBeVisible();
            await adminCustomersPage.filterByEmail(customer.email);
            const result = adminCustomersPage.customerRow(customer.email);
            await expect(result, 'Admin should list exactly one customer with the registered email').toHaveCount(1);
            await expect(result, 'The matching Admin customer row should be visible').toBeVisible();

            await adminCustomersPage.openCustomer(customer.email);
            await expect(adminCustomerDetailsPage.heading, 'Admin should open the customer edit form').toBeVisible();
            await expect(adminCustomerDetailsPage.firstName, 'Admin first name should match registration')
                .toHaveValue(customer.firstName);
            await expect(adminCustomerDetailsPage.lastName, 'Admin last name should match registration')
                .toHaveValue(customer.lastName);
            await expect(adminCustomerDetailsPage.email, 'Admin email should match registration')
                .toHaveValue(customer.email);
            await expect(adminCustomerDetailsPage.status, 'Admin customer status should be Enabled')
                .toHaveText(enabledStatus.label);
        });

        await test.step('3) Verify the same customer in MySQL', async () => {
            // Check the schema first because date_added is optional in the test prompt.
            const dateColumns = await executeQuery(
                `SELECT 1 FROM information_schema.COLUMNS
                 WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = ? AND COLUMN_NAME = ?`,
                ['oc_customer', 'date_added'],
            ) as RowDataPacket[];
            const hasDateAdded = dateColumns.length > 0;

            // executeQuery releases its connection before these assertions run.
            const rows = await executeQuery(
                `SELECT firstname, lastname, email, status${hasDateAdded ? ', date_added' : ''}
                 FROM oc_customer WHERE email = ?`,
                [customer.email],
            ) as CustomerRow[];

            expect(rows, 'MySQL should contain exactly one customer with the registered email').toHaveLength(1);
            const [row] = rows;
            expect(row.firstname, 'MySQL firstname should match registration').toBe(customer.firstName);
            expect(row.lastname, 'MySQL lastname should match registration').toBe(customer.lastName);
            expect(row.email, 'MySQL email should match registration').toBe(customer.email);
            expect(row.status, 'MySQL status should represent an enabled customer').toBe(enabledStatus.value);
            if (hasDateAdded) {
                expect(row.date_added, 'MySQL date_added should be populated').toBeInstanceOf(Date);
                expect(Number.isFinite(row.date_added?.getTime()), 'MySQL date_added should be a valid date').toBe(true);
            }
        });
    } finally {
        if (registrationEmail) {
            const email = registrationEmail;
            await test.step('Remove the generated customer and registration records', async () => {
                // Registration can create IP or approval records for this customer ID.
                await executeQuery(
                    `DELETE customer, ip, approval
                     FROM oc_customer AS customer
                     LEFT JOIN oc_customer_ip AS ip ON ip.customer_id = customer.customer_id
                     LEFT JOIN oc_customer_approval AS approval ON approval.customer_id = customer.customer_id
                     WHERE customer.email = ?`,
                    [email],
                );
            });
        }
    }
});
