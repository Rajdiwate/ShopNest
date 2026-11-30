import { lazy } from 'react';
import { createBrowserRouter } from 'react-router';
import { MainLayout } from '../components/templates/MainLayout';
import { AuthLayout } from '../components/templates/AuthLayout';
import { GuestOnly, RequireAuth } from './guards';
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

const AccountPage = lazy(() => import('../pages/account/AccountPage'));

const LoginPage = lazy(() => import('../pages/auth/LoginPage'));
const RegisterPage = lazy(() => import('../pages/auth/RegisterPage'));
const ForgotPasswordPage = lazy(() => import('../pages/auth/ForgotPasswordPage'));
const ResetPasswordPage = lazy(() => import('../pages/auth/ResetPasswordPage'));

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
              { path: 'account', element: <AccountPage /> },
            ],
          },
          { path: '*', element: <NotFoundPage /> },
        ],
      },
      {
        element: <AuthLayout />,
        children: [
          {
            element: <GuestOnly />,
            children: [
              { path: 'login', element: <LoginPage /> },
              { path: 'register', element: <RegisterPage /> },
              { path: 'password/forgot', element: <ForgotPasswordPage /> },
            ],
          },
          // The emailed link works whether or not someone is signed in.
          { path: 'password/reset/:token', element: <ResetPasswordPage /> },
        ],
      },
    ],
  },
]);
