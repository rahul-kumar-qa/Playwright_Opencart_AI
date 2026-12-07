import { test, expect } from '../../fixtures/pageFixtures';
import { Helper } from '../../utils/helper';

test.describe('OpenCart product search and shopping cart', () => {
    test('Find a product by its name @master @sanity @web', async ({ homePage, searchResultsPage }) => {
        const { productName } = Helper.getProductDetails();

        await test.step('1) Submit a product search from the storefront header', async () => {
            await homePage.searchForProduct(productName);
        });

        await test.step('2) Verify the results heading and exact product name', async () => {
            await expect(searchResultsPage.heading).toHaveText(`Search - ${productName}`);
            const result = searchResultsPage.productResult(productName);
            await expect(result).toBeVisible();
            await expect(result).toHaveText(productName);
        });

        console.log('✅ Product search returned the expected product.');
    });
});
