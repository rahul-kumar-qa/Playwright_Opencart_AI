import { test, expect } from '../../fixtures/pageFixtures';
import { RandomDataUtil } from '../../utils/dataGenerator';
import { Helper } from '../../utils/helper';

test.describe('OpenCart product search and shopping cart', () => {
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
