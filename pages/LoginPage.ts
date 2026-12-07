import type { Locator, Page } from '@playwright/test';

/** Submits customer credentials and exposes the login form and its rejection messages to tests. */
export class LoginPage {
    private readonly page: Page;

    // Locators
    private readonly returningCustomerHeading: Locator;
    private readonly emailField: Locator;
    private readonly passwordField: Locator;
    private readonly loginButton: Locator;
    private readonly invalidCredentialsMessage: Locator;
    private readonly attemptLimitMessage: Locator;

    constructor(page: Page) {
        this.page = page;

        // Initialize locators
        this.returningCustomerHeading = this.page.getByRole('heading', { name: 'Returning Customer', exact: true });
        this.emailField = this.page.getByRole('textbox', { name: 'E-Mail Address', exact: true });
        this.passwordField = this.page.getByLabel('Password', { exact: true });
        this.loginButton = this.page.getByRole('button', { name: 'Login', exact: true });
        this.invalidCredentialsMessage = this.page.getByText(
            'Warning: No match for E-Mail Address and/or Password.', { exact: true },
        );
        this.attemptLimitMessage = this.page.getByText(
            'Warning: Your account has exceeded allowed number of login attempts. Please try again in 1 hour.',
            { exact: true },
        );
    }

    /** The heading above the login form. */
    get heading(): Locator {
        return this.returningCustomerHeading;
    }

    /** The warning OpenCart displays for unmatched credentials. */
    get invalidCredentialsWarning(): Locator {
        return this.invalidCredentialsMessage;
    }

    /** The warning OpenCart displays when it rejects an attempt after repeated failures. */
    get loginAttemptLimitWarning(): Locator {
        return this.attemptLimitMessage;
    }

    /**
     * Submits the login form, leaving whitespace-only inputs empty.
     * @param email - Customer email.
     * @param password - Customer password.
     */
    async login(email: string, password: string): Promise<void> {
        try {
            // Treat whitespace-only fixture values as empty and keep all other credential text as supplied.
            await this.emailField.fill(email.trim() ? email : '');
            await this.passwordField.fill(password.trim() ? password : '');
            await this.loginButton.click();
        } catch (error) {
            console.log('Could not submit the OpenCart login form.');
            throw error;
        }
    }
}
