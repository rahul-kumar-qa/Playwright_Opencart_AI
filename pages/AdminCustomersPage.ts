import type { Locator, Page } from '@playwright/test';

/** Opens the Admin Customers list and finds records by their exact email address. */
export class AdminCustomersPage {
    private readonly page: Page;

    // Locators
    private readonly customerMenu: Locator;
    private readonly customersLink: Locator;
    private readonly customersHeading: Locator;
    private readonly emailFilter: Locator;
    private readonly filterButton: Locator;
    private readonly customerRows: Locator;

    constructor(page: Page) {
        this.page = page;

        // The menu and its Customers entry use the same text with different icons.
        const menu = this.page.locator('#menu-customer');
        this.customerMenu = menu.locator('a[data-toggle="collapse"]');
        this.customersLink = menu.getByRole('list').getByRole('link', { name: /Customers$/ });
        this.customersHeading = this.page.getByRole('heading', { name: 'Customers', exact: true, level: 1 });
        this.emailFilter = this.page.getByLabel('E-Mail', { exact: true });
        this.filterButton = this.page.getByRole('button', { name: /Filter$/ });
        this.customerRows = this.page.getByRole('row');
    }

    /** The heading on the Admin Customers list. */
    get heading(): Locator {
        return this.customersHeading;
    }

    /** Opens the Customers screen using the Admin sidebar. */
    async open(): Promise<void> {
        if (!(await this.customersLink.isVisible())) {
            await this.customerMenu.click();
        }
        await this.customersLink.click();
    }

    /**
     * Filters the Customers list by email.
     * @param email - Email address to search for.
     */
    async filterByEmail(email: string): Promise<void> {
        await this.emailFilter.fill(email);
        await this.filterButton.click();
    }

    /**
     * Finds the result with an exact email match, even if the filter returns partial matches.
     * @param email - Email address of the registered customer.
     * @returns The matching row locator.
     */
    customerRow(email: string): Locator {
        const emailCell = this.page.getByRole('cell', { name: email, exact: true });
        return this.customerRows.filter({ has: emailCell });
    }

    /**
     * Opens the selected customer record using its row's edit action.
     * @param email - Email address of the registered customer.
     */
    async openCustomer(email: string): Promise<void> {
        // The edit link is an icon with a Bootstrap tooltip. Its route identifies the action.
        await this.customerRow(email).locator('a[href*="route=customer/customer/edit"]').click();
    }
}
