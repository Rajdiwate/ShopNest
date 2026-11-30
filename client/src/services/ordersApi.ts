import { api } from './api';
import { cartApi } from './cartApi';
import type { RazorpaySuccess } from '../lib/razorpay';
import type { Order, OrderStatus, OrderWithPayment, PaymentConfig, PaymentMethod, ShippingInfo } from '../types';

export interface NewOrder {
  shippingInfo: ShippingInfo;
  orderItems: { product: string; quantity: number }[];
  paymentMethod: PaymentMethod;
}

const toOrder = (response: { order: Order }) => response.order;

export const ordersApi = api.injectEndpoints({
  endpoints: (build) => ({
    /** For a Razorpay order the response also carries `payment`, to open Checkout with. */
    createOrder: build.mutation<OrderWithPayment, NewOrder>({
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
          paymentMethod,
        },
      }),
      transformResponse: ({ order, payment }: OrderWithPayment) => ({ order, payment }),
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
        dispatch(ordersApi.util.upsertQueryData('getOrder', data.order._id, data.order));
      },
    }),
    getPaymentConfig: build.query<PaymentConfig, void>({
      query: () => '/payment/config',
    }),
    /** Checkout details to pay for an unpaid online order; no `payment` if it turned out paid. */
    startPayment: build.mutation<OrderWithPayment, string>({
      query: (id) => ({ url: `/order/${id}/pay`, method: 'POST' }),
      transformResponse: ({ order, payment }: OrderWithPayment) => ({ order, payment }),
      async onQueryStarted(id, { dispatch, queryFulfilled }) {
        const { data } = await queryFulfilled;
        if (!data.payment) dispatch(ordersApi.util.invalidateTags(['Orders', 'AdminOrders', { type: 'Order', id }]));
      },
    }),
    /** Sends what Checkout returned; the API checks the signature and marks the order paid. */
    verifyPayment: build.mutation<Order, RazorpaySuccess & { id: string }>({
      query: ({ id, ...body }) => ({ url: `/order/${id}/pay/verify`, method: 'POST', body }),
      transformResponse: toOrder,
      async onQueryStarted({ id }, { dispatch, queryFulfilled }) {
        const { data } = await queryFulfilled;
        dispatch(ordersApi.util.upsertQueryData('getOrder', id, data));
        dispatch(ordersApi.util.invalidateTags(['Orders', 'AdminOrders']));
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
  useGetPaymentConfigQuery,
  useStartPaymentMutation,
  useVerifyPaymentMutation,
  useGetMyOrdersQuery,
  useGetOrderQuery,
  useGetAllOrdersQuery,
  useUpdateOrderStatusMutation,
  useDeleteOrderMutation,
} = ordersApi;
