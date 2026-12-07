import type { Locator, Page } from '@playwright/test';

/** Customer details supplied by the registration data generator. */
export type RegistrationDetails = {
    firstName: string;
    lastName: string;
    email: string;
    telephone: string;
    password: string;
};

/** Completes the OpenCart account creation form, including privacy policy consent. */
export class RegistrationPage {
    private readonly page: Page;

    // Locators
    private readonly registrationHeading: Locator;
    private readonly firstNameField: Locator;
    private readonly lastNameField: Locator;
    private readonly emailField: Locator;
    private readonly telephoneField: Locator;
    private readonly passwordField: Locator;
    private readonly confirmationField: Locator;
    private readonly privacyPolicyCheckbox: Locator;
    private readonly continueButton: Locator;

    constructor(page: Page) {
        this.page = page;

        // Initialize locators
        this.registrationHeading = this.page.getByRole('heading', { name: 'Register Account', exact: true });
        this.firstNameField = this.page.getByPlaceholder('First Name', { exact: true });
        this.lastNameField = this.page.getByPlaceholder('Last Name', { exact: true });
        this.emailField = this.page.getByPlaceholder('E-Mail', { exact: true });
        this.telephoneField = this.page.getByPlaceholder('Telephone', { exact: true });
        this.passwordField = this.page.getByPlaceholder('Password', { exact: true });
        this.confirmationField = this.page.getByPlaceholder('Password Confirm', { exact: true });
        // The privacy consent is the form's only checkbox and has no accessible name.
        this.privacyPolicyCheckbox = this.page.getByRole('checkbox');
        this.continueButton = this.page.getByRole('button', { name: 'Continue', exact: true });
    }

    /** The Register Account heading above the form. */
    get heading(): Locator {
        return this.registrationHeading;
    }

    /**
     * Fills the customer registration form, accepts the privacy policy, and submits it.
     * @param details - The customer details and password to register.
     */
    async register(details: RegistrationDetails): Promise<void> {
        try {
            await this.firstNameField.fill(details.firstName);
            await this.lastNameField.fill(details.lastName);
            await this.emailField.fill(details.email);
            await this.telephoneField.fill(details.telephone);
            await this.passwordField.fill(details.password);
            await this.confirmationField.fill(details.password);
            await this.privacyPolicyCheckbox.check();
            await this.continueButton.click();
            // Wait for the response document to finish parsing before checking registration results.
            await this.page.waitForLoadState('domcontentloaded');
        } catch (error) {
            console.log('Could not submit the OpenCart registration form.');
            throw error;
        }
    }
}
