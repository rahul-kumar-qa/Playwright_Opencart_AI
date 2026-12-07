import type { Locator, Page } from '@playwright/test';

/** Exposes product rows and the summary total in OpenCart's shopping cart. */
export class ShoppingCartPage {
    private readonly page: Page;

    // Locators
    private readonly cartHeading: Locator;
    private readonly cartRows: Locator;
    private readonly totalAmount: Locator;

    constructor(page: Page) {
        this.page = page;

        // Initialize locators
        this.cartHeading = this.page.getByRole('heading', { name: /^Shopping Cart(?:\s|$)/, level: 1 });
        this.cartRows = this.page.getByRole('row');
        // The exact label selects the final summary row alongside entries such as Sub-Total.
        this.totalAmount = this.cartRows
            .filter({ has: this.page.getByRole('cell', { name: 'Total:', exact: true }) })
            .getByRole('cell').last();
    }

    /** The Shopping Cart heading, which can include the shipment weight. */
    get heading(): Locator {
        return this.cartHeading;
    }

    /** The final amount in the cart summary, including applicable taxes. */
    get total(): Locator {
        return this.totalAmount;
    }

    /**
     * Locates a cart row by its product name.
     * @param productName - Name of the added product.
     * @returns The matching shopping cart row.
     */
    productRow(productName: string): Locator {
        return this.cartRows.filter({ has: this.page.getByRole('link', { name: productName, exact: true }) });
    }

    /**
     * Locates the quantity control for a cart item.
     * @param productName - Name of the added product.
     * @returns The quantity textbox in the matching row.
     */
    quantityFor(productName: string): Locator {
        return this.productRow(productName).getByRole('textbox');
    }

    /**
     * Locates the item price in the Unit Price column.
     * @param productName - Name of the added product.
     * @returns The Unit Price cell in the matching row.
     */
    unitPriceFor(productName: string): Locator {
        // The first four cells contain the image, product name, model, and quantity.
        return this.productRow(productName).getByRole('cell').nth(4);
    }

    /**
     * Locates the item total in the Total column.
     * @param productName - Name of the added product.
     * @returns The Total cell in the matching row.
     */
    lineTotalFor(productName: string): Locator {
        return this.productRow(productName).getByRole('cell').last();
    }
}
