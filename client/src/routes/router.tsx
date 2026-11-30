import { lazy } from 'react';
import { createBrowserRouter } from 'react-router';
import { MainLayout } from '../components/templates/MainLayout';
import { RootLayout } from './RootLayout';
import ErrorPage from '../pages/ErrorPage';

// Pages load on demand, so the first visit only downloads what it shows.
const HomePage = lazy(() => import('../pages/shop/HomePage'));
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
          { path: '*', element: <NotFoundPage /> },
        ],
      },
    ],
  },
]);
