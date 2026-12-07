import { test, expect } from '../../fixtures/pageFixtures';
import { RandomDataUtil } from '../../utils/dataGenerator';
import { Helper } from '../../utils/helper';

/** Uses the configured catalog product for search, cart, and the full customer journey. */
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

    test('Register, sign back in, and verify the shopping cart @master @regression @end-to-end @web', async ({
        homePage, registrationPage, registrationSuccessPage, logoutPage, loginPage, myAccountPage,
        searchResultsPage, productPage, shoppingCartPage,
    }) => {
        // Keep the generated credentials so the same customer can sign back in after logout.
        const customer = RandomDataUtil.generateRegistrationDetails();
        const { productName, productQuantity, totalPrice } = Helper.getProductDetails();

        await test.step('1) Create a customer account and open the dashboard', async () => {
            await homePage.openRegistration();
            await expect(registrationPage.heading).toBeVisible();
            await registrationPage.register(customer);
            await expect(registrationSuccessPage.heading).toBeVisible();
            await registrationSuccessPage.continueToAccount();
            await expect(myAccountPage.heading).toBeVisible();
        });

        await test.step('2) Log out and sign back in with the new customer credentials', async () => {
            await homePage.openLogout();
            await expect(logoutPage.confirmation).toBeVisible();
            await logoutPage.continueToHome();
            await homePage.openLogin();
            await expect(loginPage.heading).toBeVisible();
            await loginPage.login(customer.email, customer.password);
            await expect(myAccountPage.heading).toBeVisible();
            await expect(myAccountPage.editAccountOption).toBeVisible();
        });

        const displayedPrice = await test.step('3) Find the product and add it to the cart', async () => {
            await homePage.searchForProduct(productName);
            await expect(searchResultsPage.heading).toHaveText(`Search - ${productName}`);
            await searchResultsPage.openProduct(productName);
            await expect(productPage.heading).toHaveText(productName);
            await expect(productPage.price).toBeVisible();
            // Capture the product page price for comparison after navigating to the cart.
            const price = await productPage.price.innerText();
            await productPage.addToCart(productQuantity);
            await expect(productPage.addedToCartMessage)
                .toContainText(`Success: You have added ${productName} to your shopping cart!`);
            return price;
        });

        await test.step('4) Verify the cart product, quantity, unit price, and total', async () => {
            await homePage.openShoppingCart();
            await expect(shoppingCartPage.heading).toBeVisible();
            await expect(shoppingCartPage.productRow(productName)).toBeVisible();
            await expect(shoppingCartPage.quantityFor(productName)).toHaveValue(productQuantity);
            await expect(shoppingCartPage.unitPriceFor(productName)).toHaveText(displayedPrice);
            // This cart contains one product line, so its expected line total also applies to the cart summary.
            await expect(shoppingCartPage.lineTotalFor(productName)).toHaveText(totalPrice);
            await expect(shoppingCartPage.total).toHaveText(totalPrice);
            expect(Helper.convertPriceToNumber(displayedPrice) * Number(productQuantity))
                .toBeCloseTo(Helper.convertPriceToNumber(totalPrice), 2);
        });

        console.log('✅ The end-to-end shopping journey completed.');
    });
});
