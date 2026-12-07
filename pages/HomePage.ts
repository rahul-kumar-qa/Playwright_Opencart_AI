import type { Locator, Page } from '@playwright/test';

/** Represents the storefront homepage and the header shared across OpenCart pages. */
export class HomePage {
    private readonly page: Page;

    // Locators
    private readonly accountMenu: Locator;
    private readonly registerLink: Locator;
    private readonly loginLink: Locator;
    private readonly logoutLink: Locator;
    private readonly shoppingCartLink: Locator;
    private readonly searchField: Locator;
    private readonly featuredHeading: Locator;

    constructor(page: Page) {
        this.page = page;

        // Initialize locators
        const navigation = this.page.getByRole('navigation');
        // The title identifies the header dropdown among the other My Account links.
        this.accountMenu = navigation.getByTitle('My Account', { exact: true });
        this.registerLink = navigation.getByRole('link', { name: 'Register', exact: true });
        this.loginLink = navigation.getByRole('link', { name: 'Login', exact: true });
        this.logoutLink = navigation.getByRole('link', { name: 'Logout', exact: true });
        this.shoppingCartLink = navigation.getByRole('link', { name: /Shopping Cart/ });
        this.searchField = this.page.getByRole('banner').getByRole('textbox', { name: 'Search', exact: true });
        this.featuredHeading = this.page.getByRole('heading', { name: 'Featured', exact: true });
    }

    /** The Featured heading on the storefront homepage. */
    get featuredProducts(): Locator {
        return this.featuredHeading;
    }

    /** The Login option in the expanded My Account menu. */
    get loginOption(): Locator {
        return this.loginLink;
    }

    /** The Register option in the expanded My Account menu. */
    get registerOption(): Locator {
        return this.registerLink;
    }

    /** The Logout option in the expanded My Account menu. */
    get logoutOption(): Locator {
        return this.logoutLink;
    }

    /** Opens the storefront's My Account menu. */
    async openAccountMenu(): Promise<void> {
        await this.accountMenu.click();
    }

    /** Opens the registration page from the My Account menu. */
    async openRegistration(): Promise<void> {
        await this.openAccountMenu();
        await this.registerLink.click();
    }

    /** Opens the login page from the My Account menu. */
    async openLogin(): Promise<void> {
        await this.openAccountMenu();
        await this.loginLink.click();
    }

    /** Logs out from the My Account menu. */
    async openLogout(): Promise<void> {
        await this.openAccountMenu();
        await this.logoutLink.click();
    }

    /**
     * Submits a product search from the shared storefront header.
     * @param productName - Product name to search for.
     */
    async searchForProduct(productName: string): Promise<void> {
        await this.searchField.fill(productName);
        await this.searchField.press('Enter');
    }

    /** Opens the shopping cart from the storefront navigation. */
    async openShoppingCart(): Promise<void> {
        await this.shoppingCartLink.click();
    }
}
