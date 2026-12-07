import type { Locator, Page } from '@playwright/test';

/** Represents a product's detail page and the controls for adding it to the cart. */
export class ProductPage {
    private readonly page: Page;

    // Locators
    private readonly productHeading: Locator;
    private readonly priceHeading: Locator;
    private readonly quantityField: Locator;
    private readonly addToCartButton: Locator;
    private readonly successMessage: Locator;

    constructor(page: Page) {
        this.page = page;

        // Initialize locators
        this.productHeading = this.page.getByRole('heading', { level: 1 });
        // The storefront displays the tax-inclusive price as a dollar amount in a level-two heading.
        this.priceHeading = this.page.getByRole('heading', { level: 2, name: /^\$/ });
        this.quantityField = this.page.getByRole('textbox', { name: 'Qty', exact: true });
        this.addToCartButton = this.page.getByRole('button', { name: 'Add to Cart', exact: true });
        this.successMessage = this.page.getByText(/^Success: You have added/);
    }

    /** The name heading on the product details page. */
    get heading(): Locator {
        return this.productHeading;
    }

    /** The displayed price including applicable taxes. */
    get price(): Locator {
        return this.priceHeading;
    }

    /** The notification displayed after a product is added to the cart. */
    get addedToCartMessage(): Locator {
        return this.successMessage;
    }

    /**
     * Sets the requested quantity and adds the product to the cart.
     * @param quantity - Quantity as entered in the product form.
     */
    async addToCart(quantity: string): Promise<void> {
        await this.quantityField.fill(quantity);
        await this.addToCartButton.click();
    }
}
