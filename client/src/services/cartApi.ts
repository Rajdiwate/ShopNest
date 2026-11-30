import { api } from './api';
import type { Cart } from '../types';

type CartResponse = { success: boolean; cart: Cart };
const toCart = (response: CartResponse) => response.cart;

const recalc = (cart: Cart) => {
  cart.totalPrice = cart.products.reduce((sum, item) => sum + item.price * item.quantity, 0);
};

export const cartApi = api.injectEndpoints({
  endpoints: (build) => ({
    getCart: build.query<Cart, void>({
      query: () => '/get-cart',
      transformResponse: toCart,
      providesTags: ['Cart'],
    }),
    addToCart: build.mutation<Cart, { productId: string; quantity: number }>({
      query: (body) => ({ url: '/add-item', method: 'POST', body }),
      transformResponse: toCart,
      async onQueryStarted(_, { dispatch, queryFulfilled }) {
        const { data } = await queryFulfilled;
        dispatch(cartApi.util.upsertQueryData('getCart', undefined, data));
      },
    }),
    // Quantity changes and removals show at once, and roll back if the server refuses.
    updateCartQuantity: build.mutation<Cart, { productId: string; quantity: number }>({
      query: (body) => ({ url: '/update-quantity', method: 'PUT', body }),
      transformResponse: toCart,
      async onQueryStarted({ productId, quantity }, { dispatch, queryFulfilled }) {
        const patch = dispatch(
          cartApi.util.updateQueryData('getCart', undefined, (cart) => {
            const item = cart.products.find((p) => p.productId === productId);
            if (item) item.quantity = quantity;
            recalc(cart);
          }),
        );
        try {
          const { data } = await queryFulfilled;
          dispatch(cartApi.util.upsertQueryData('getCart', undefined, data));
        } catch {
          patch.undo();
        }
      },
    }),
    removeCartItem: build.mutation<Cart, { productId: string }>({
      query: (body) => ({ url: '/remove-item', method: 'PUT', body }),
      transformResponse: toCart,
      async onQueryStarted({ productId }, { dispatch, queryFulfilled }) {
        const patch = dispatch(
          cartApi.util.updateQueryData('getCart', undefined, (cart) => {
            cart.products = cart.products.filter((p) => p.productId !== productId);
            recalc(cart);
          }),
        );
        try {
          await queryFulfilled;
        } catch {
          patch.undo();
        }
      },
    }),
  }),
});

export const { useGetCartQuery, useAddToCartMutation, useUpdateCartQuantityMutation, useRemoveCartItemMutation } =
  cartApi;
