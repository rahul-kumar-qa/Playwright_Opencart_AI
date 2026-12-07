import type { Locator, Page } from '@playwright/test';

/** Represents the confirmation page shown between signing out and returning to the storefront. */
export class LogoutPage {
    private readonly page: Page;

    // Locators
    private readonly logoutHeading: Locator;
    private readonly logoutMessage: Locator;
    private readonly continueLink: Locator;

    constructor(page: Page) {
        this.page = page;

        // Initialize locators
        this.logoutHeading = this.page.getByRole('heading', { name: 'Account Logout', exact: true });
        this.logoutMessage = this.page.getByText('You have been logged off your account. It is now safe to leave the computer.', { exact: true });
        this.continueLink = this.page.getByRole('link', { name: 'Continue', exact: true });
    }

    /** The Account Logout heading. */
    get heading(): Locator {
        return this.logoutHeading;
    }

    /** The message confirming the customer was logged out. */
    get confirmation(): Locator {
        return this.logoutMessage;
    }

    /** Continues from the logout confirmation to the storefront homepage. */
    async continueToHome(): Promise<void> {
        await this.continueLink.click();
    }
}
