import type { Locator, Page } from '@playwright/test';

/** Exposes the account fields on the Admin customer record for verification. */
export class AdminCustomerDetailsPage {
    private readonly page: Page;

    // Locators
    private readonly editHeading: Locator;
    private readonly firstNameField: Locator;
    private readonly lastNameField: Locator;
    private readonly emailField: Locator;
    private readonly selectedStatus: Locator;

    constructor(page: Page) {
        this.page = page;

        // Initialize locators
        this.editHeading = this.page.getByRole('heading', { name: /Edit Customer$/ });
        this.firstNameField = this.page.getByLabel('First Name', { exact: true });
        this.lastNameField = this.page.getByLabel('Last Name', { exact: true });
        this.emailField = this.page.getByLabel('E-Mail', { exact: true });
        const status = this.page.getByRole('combobox', { name: 'Status', exact: true });
        this.selectedStatus = status.locator('option:checked');
    }

    /** The heading that identifies an existing customer record. */
    get heading(): Locator {
        return this.editHeading;
    }

    /** The customer's saved first name field. */
    get firstName(): Locator {
        return this.firstNameField;
    }

    /** The customer's saved last name field. */
    get lastName(): Locator {
        return this.lastNameField;
    }

    /** The customer's saved email address field. */
    get email(): Locator {
        return this.emailField;
    }

    /** The status label currently shown in the dropdown. */
    get status(): Locator {
        return this.selectedStatus;
    }
}
