import { useCallback } from 'react';
import { useLocation, useNavigate } from 'react-router';
import { useAddToCartMutation, useGetCartQuery } from '../services/cartApi';
import { getErrorMessage } from '../lib/errors';
import { useAuth } from './useAuth';
import { useNotify } from './useNotify';

/** The signed-in shopper's cart (empty for visitors). */
export function useCart() {
  const { isAuthenticated } = useAuth();
  const query = useGetCartQuery(undefined, { skip: !isAuthenticated });
  const items = isAuthenticated ? (query.data?.products ?? []) : [];
  const count = items.reduce((sum, item) => sum + item.quantity, 0);
  return { ...query, items, count, total: isAuthenticated ? (query.data?.totalPrice ?? 0) : 0 };
}

/**
 * Adds a product to the cart. Visitors are sent to sign in first and brought back afterwards.
 * Resolves true when the item was added.
 */
export function useAddToCart() {
  const { isAuthenticated } = useAuth();
  const [addToCart, state] = useAddToCartMutation();
  const navigate = useNavigate();
  const location = useLocation();
  const notify = useNotify();

  const add = useCallback(
    async (productId: string, quantity = 1, { silent = false } = {}) => {
      if (!isAuthenticated) {
        notify('Sign in to add items to your cart', 'info');
        navigate(`/login?redirect=${encodeURIComponent(location.pathname + location.search)}`);
        return false;
      }
      try {
        await addToCart({ productId, quantity }).unwrap();
        if (!silent) notify('Added to cart');
        return true;
      } catch (error) {
        notify(getErrorMessage(error), 'error');
        return false;
      }
    },
    [addToCart, isAuthenticated, location.pathname, location.search, navigate, notify],
  );

  return [add, state] as const;
}
