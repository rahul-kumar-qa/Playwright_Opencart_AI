import type { Locator, Page } from '@playwright/test';

/** Exposes the My Account dashboard and the edit link available to signed-in customers. */
export class MyAccountPage {
    private readonly page: Page;

    // Locators
    private readonly accountHeading: Locator;
    private readonly editAccountLink: Locator;

    constructor(page: Page) {
        this.page = page;

        // The level-two heading distinguishes the dashboard from the My Account footer heading.
        this.accountHeading = this.page.getByRole('heading', { name: 'My Account', exact: true, level: 2 });
        this.editAccountLink = this.page.getByRole('link', { name: 'Edit your account information', exact: true });
    }

    /** The authenticated dashboard's My Account heading. */
    get heading(): Locator {
        return this.accountHeading;
    }

    /** The dashboard's link to edit the authenticated customer's information. */
    get editAccountOption(): Locator {
        return this.editAccountLink;
    }
}
