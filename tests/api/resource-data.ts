import { cart, product, user } from '../../testdata/fakestore_api_data.json';

export type Cart = {
    id: number;
    userId: number;
    date: string;
    products: { productId: number; quantity: number }[];
};

// The API adds an ID to the product fields sent by the test.
export type Product = typeof product.create & { id: number };

export function createCartPayload(userId: number, productId: number) {
    return {
        userId,
        date: cart.date,
        products: [{ productId, quantity: cart.quantity }],
    };
}

export const productPayloads = {
    create: product.create,
    update: { ...product.create, ...product.update },
};

// Derive a repeatable password for the synthetic user payload.
const createUser = {
    ...user.create,
    password: `${user.create.username}-synthetic`,
};

export const userPayloads = {
    create: createUser,
    update: { ...createUser, ...user.update },
};
