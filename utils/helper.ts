export class Helper {
    /** Converts the storefront's formatted price to a number for cart calculations. */
    static convertPriceToNumber(price: string): number {
        return parseFloat(price.replace(/[^0-9.]/g, ''));
    }

    /** Loads the product, quantity, and expected total for the web shopping tests. */
    static getProductDetails() {
        return {
            productName: process.env.PRODUCT_NAME || 'MacBook',
            productQuantity: process.env.PRODUCT_QUANTITY || '1',
            totalPrice: process.env.TOTAL_PRICE || '$602.00',
        };
    }

    /** Reads the configured OpenCart test customer's credentials for sign-in. */
    static getLoginDetails() {
        const { APP_EMAIL: email, APP_PASSWORD: password } = process.env;
        if (!email?.trim() || !password?.trim()) {
            throw new Error('Set APP_EMAIL and APP_PASSWORD for the existing OpenCart test customer.');
        }

        return { email, password };
    }
}
