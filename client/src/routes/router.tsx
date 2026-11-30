import { lazy } from 'react';
import { createBrowserRouter } from 'react-router';
import { MainLayout } from '../components/templates/MainLayout';
import { RequireAuth } from './guards';
import { RootLayout } from './RootLayout';
import ErrorPage from '../pages/ErrorPage';

// Pages load on demand, so the first visit only downloads what it shows.
const HomePage = lazy(() => import('../pages/shop/HomePage'));
const ProductsPage = lazy(() => import('../pages/shop/ProductsPage'));
const ProductDetailPage = lazy(() => import('../pages/shop/ProductDetailPage'));
const CartPage = lazy(() => import('../pages/shop/CartPage'));
const ShippingPage = lazy(() => import('../pages/shop/ShippingPage'));
const ConfirmOrderPage = lazy(() => import('../pages/shop/ConfirmOrderPage'));
const OrderSuccessPage = lazy(() => import('../pages/shop/OrderSuccessPage'));
const MyOrdersPage = lazy(() => import('../pages/shop/MyOrdersPage'));
const OrderDetailPage = lazy(() => import('../pages/shop/OrderDetailPage'));
const NotFoundPage = lazy(() => import('../pages/shop/NotFoundPage'));

export const router = createBrowserRouter([
  {
    element: <RootLayout />,
    errorElement: <ErrorPage />,
    children: [
      {
        element: <MainLayout />,
        children: [
          { index: true, element: <HomePage /> },
          { path: 'products', element: <ProductsPage /> },
          { path: 'products/:id', element: <ProductDetailPage /> },
          { path: 'cart', element: <CartPage /> },
          {
            element: <RequireAuth />,
            children: [
              { path: 'checkout/shipping', element: <ShippingPage /> },
              { path: 'checkout/confirm', element: <ConfirmOrderPage /> },
              { path: 'orders', element: <MyOrdersPage /> },
              { path: 'orders/:id', element: <OrderDetailPage /> },
              { path: 'orders/:id/success', element: <OrderSuccessPage /> },
            ],
          },
          { path: '*', element: <NotFoundPage /> },
        ],
      },
    ],
  },
]);
