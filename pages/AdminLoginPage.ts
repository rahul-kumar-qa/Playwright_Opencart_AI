import type { Locator, Page } from '@playwright/test';

/** Signs in to the OpenCart Admin Portal and handles its optional dashboard notice. */
export class AdminLoginPage {
    private readonly page: Page;

    // Locators
    private readonly loginHeading: Locator;
    private readonly usernameField: Locator;
    private readonly passwordField: Locator;
    private readonly loginButton: Locator;
    private readonly dashboardHeading: Locator;
    private readonly securityNotice: Locator;

    constructor(page: Page) {
        this.page = page;

        // Initialize locators
        this.loginHeading = this.page.getByRole('heading', { name: /Please enter your login details\./ });
        this.usernameField = this.page.getByRole('textbox', { name: 'Username', exact: true });
        this.passwordField = this.page.getByLabel('Password', { exact: true });
        this.loginButton = this.page.getByRole('button', { name: /Login$/ });
        this.dashboardHeading = this.page.getByRole('heading', { name: 'Dashboard', exact: true, level: 1 });
        this.securityNotice = this.page.locator('#modal-security');
    }

    /** The heading on the Admin login form. */
    get heading(): Locator {
        return this.loginHeading;
    }

    /** The dashboard heading displayed after successful administrator sign-in. */
    get dashboard(): Locator {
        return this.dashboardHeading;
    }

    /**
     * Opens the Admin Portal for the configured storefront installation.
     * @param storefrontUrl - The base URL of the OpenCart storefront.
     */
    async open(storefrontUrl: string): Promise<void> {
        await this.page.goto(new URL('admin/index.php', storefrontUrl).href);
    }

    /**
     * Submits the configured administrator credentials.
     * @param username - Administrator username.
     * @param password - Administrator password.
     */
    async login(username: string, password: string): Promise<void> {
        // The notice loads asynchronously after login and can cover the sidebar.
        await this.page.addLocatorHandler(this.securityNotice, async (notice) => {
            await notice.locator('button[data-dismiss="modal"]').click();
        }, { times: 1 });

        try {
            await this.usernameField.fill(username);
            await this.passwordField.fill(password);
            await this.loginButton.click();
        } catch (error) {
            console.log('Could not submit the OpenCart Admin login form.');
            throw error;
        }
    }
}
