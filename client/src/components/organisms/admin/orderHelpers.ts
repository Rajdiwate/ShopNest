import { ORDER_STATUSES } from '../../../lib/constants';
import type { Order, OrderStatus } from '../../../types';

/** Stored statuses may be lowercase ("processing" was the API's old default). */
export function normalizeStatus(status: string): OrderStatus {
  return ORDER_STATUSES.find((s) => s.toLowerCase() === status.toLowerCase()) ?? 'Processing';
}

/** The statuses an order may still move to; the API only allows forward moves. */
export function nextStatuses(status: string): OrderStatus[] {
  return ORDER_STATUSES.slice(ORDER_STATUSES.indexOf(normalizeStatus(status)) + 1);
}

/** The ordering customer, when the API populated it and the account still exists. */
export function orderCustomer(order: Order): { name: string; email: string } | null {
  const user = order.user as Order['user'] | null;
  return user && typeof user === 'object' ? { name: user.name, email: user.email } : null;
}

export const itemCount = (order: Order) => order.orderItems.reduce((sum, item) => sum + item.quantity, 0);

/** "Card (demo)" or "Cash on delivery", read from the payment id the client creates. */
export const paymentMethodLabel = (order: Order) =>
  order.paymentInfo.id.startsWith('DEMO-CARD') ? 'Card (demo)' : 'Cash on delivery';
