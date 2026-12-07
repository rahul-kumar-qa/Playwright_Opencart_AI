import type { Locator, Page } from '@playwright/test';

/** Represents the confirmation page before the new customer continues to My Account. */
export class RegistrationSuccessPage {
    private readonly page: Page;

    // Locators
    private readonly confirmationHeading: Locator;
    private readonly continueLink: Locator;

    constructor(page: Page) {
        this.page = page;

        // Initialize locators
        this.confirmationHeading = this.page.getByRole('heading', { name: 'Your Account Has Been Created!', exact: true });
        this.continueLink = this.page.getByRole('link', { name: 'Continue', exact: true });
    }

    /** The confirmation heading shown after the account is created. */
    get heading(): Locator {
        return this.confirmationHeading;
    }

    /** Continues to the newly created customer's account dashboard. */
    async continueToAccount(): Promise<void> {
        await this.continueLink.click();
    }
}
