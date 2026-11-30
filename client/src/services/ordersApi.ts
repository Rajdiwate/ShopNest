import { api } from './api';
import { cartApi } from './cartApi';
import type { Order, OrderStatus, PaymentMethod, ShippingInfo } from '../types';

export interface NewOrder {
  shippingInfo: ShippingInfo;
  orderItems: { product: string; quantity: number }[];
  paymentMethod: PaymentMethod;
}

const toOrder = (response: { order: Order }) => response.order;

export const ordersApi = api.injectEndpoints({
  endpoints: (build) => ({
    createOrder: build.mutation<Order, NewOrder>({
      query: ({ shippingInfo, orderItems, paymentMethod }) => ({
        url: '/order/new',
        method: 'POST',
        body: {
          shippingInfo: {
            ...shippingInfo,
            pinCode: Number(shippingInfo.pinCode),
            phoneNo: Number(shippingInfo.phoneNo),
          },
          orderItems,
          // No payment gateway yet: card payments are simulated (see NOTES.md).
          paymentInfo:
            paymentMethod === 'card'
              ? { id: `DEMO-CARD-${Date.now()}`, status: 'Paid' }
              : { id: `COD-${Date.now()}`, status: 'Pending' },
        },
      }),
      transformResponse: toOrder,
      invalidatesTags: ['Orders', 'AdminOrders'],
      async onQueryStarted(_, { dispatch, queryFulfilled }) {
        const { data } = await queryFulfilled;
        // The server empties the cart once the order exists.
        dispatch(
          cartApi.util.updateQueryData('getCart', undefined, (cart) => {
            cart.products = [];
            cart.totalPrice = 0;
          }),
        );
        dispatch(ordersApi.util.upsertQueryData('getOrder', data._id, data));
      },
    }),
    getMyOrders: build.query<Order[], void>({
      query: () => '/orders/me',
      transformResponse: (response: { orders: Order[] }) => response.orders,
      providesTags: ['Orders'],
    }),
    getOrder: build.query<Order, string>({
      query: (id) => `/order/${id}`,
      transformResponse: toOrder,
      providesTags: (_result, _error, id) => [{ type: 'Order', id }],
    }),
    getAllOrders: build.query<{ orders: Order[]; totalAmount: number }, void>({
      query: () => '/admin/orders',
      providesTags: ['AdminOrders'],
    }),
    updateOrderStatus: build.mutation<Order, { id: string; status: OrderStatus }>({
      query: ({ id, status }) => ({ url: `/admin/order/${id}`, method: 'PUT', body: { status } }),
      transformResponse: toOrder,
      invalidatesTags: (_result, _error, { id }) => ['AdminOrders', 'Orders', 'Products', { type: 'Order', id }],
    }),
    deleteOrder: build.mutation<void, string>({
      query: (id) => ({ url: `/admin/order/${id}`, method: 'DELETE' }),
      invalidatesTags: ['AdminOrders', 'Orders'],
    }),
  }),
});

export const {
  useCreateOrderMutation,
  useGetMyOrdersQuery,
  useGetOrderQuery,
  useGetAllOrdersQuery,
  useUpdateOrderStatusMutation,
  useDeleteOrderMutation,
} = ordersApi;
