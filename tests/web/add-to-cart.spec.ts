import { test, expect } from '../../fixtures/pageFixtures';
import { Helper } from '../../utils/helper';

test.describe('OpenCart product search and shopping cart', () => {
    test('Add the requested product quantity to the cart @master @sanity @web', async ({
        homePage, searchResultsPage, productPage, shoppingCartPage,
    }) => {
        const { productName, productQuantity } = Helper.getProductDetails();

        await test.step('1) Search for the product and open its details', async () => {
            await homePage.searchForProduct(productName);
            await expect(searchResultsPage.heading).toHaveText(`Search - ${productName}`);
            await searchResultsPage.openProduct(productName);
            await expect(productPage.heading).toHaveText(productName);
            await expect(productPage.price).toBeVisible();
        });

        await test.step('2) Add the requested quantity and verify the confirmation', async () => {
            await productPage.addToCart(productQuantity);
            await expect(productPage.addedToCartMessage)
                .toContainText(`Success: You have added ${productName} to your shopping cart!`);
        });

        await test.step('3) Verify the product and quantity in the shopping cart', async () => {
            await homePage.openShoppingCart();
            await expect(shoppingCartPage.heading).toBeVisible();
            await expect(shoppingCartPage.productRow(productName)).toBeVisible();
            await expect(shoppingCartPage.quantityFor(productName)).toHaveValue(productQuantity);
        });

        console.log('✅ The cart contains the requested product and quantity.');
    });
});
