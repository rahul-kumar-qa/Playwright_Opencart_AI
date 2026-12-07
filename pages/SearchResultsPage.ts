import type { Locator, Page } from '@playwright/test';

/** Provides access to the search heading and the product links in the result cards. */
export class SearchResultsPage {
    private readonly page: Page;

    // Locators
    private readonly searchHeading: Locator;
    private readonly productHeadings: Locator;

    constructor(page: Page) {
        this.page = page;

        // Initialize locators
        this.searchHeading = this.page.getByRole('heading', { name: /^Search - /, level: 1 });
        // Result cards place product links inside level-four headings.
        this.productHeadings = this.page.getByRole('heading', { level: 4 });
    }

    /** The results heading containing the search term. */
    get heading(): Locator {
        return this.searchHeading;
    }

    /**
     * Locates the result with an exact product name.
     * @param productName - Name as displayed in the search results.
     * @returns The matching product link.
     */
    productResult(productName: string): Locator {
        return this.productHeadings.getByRole('link', { name: productName, exact: true });
    }

    /**
     * Opens the selected product from the search results.
     * @param productName - Name as displayed in the search results.
     */
    async openProduct(productName: string): Promise<void> {
        await this.productResult(productName).click();
    }
}
