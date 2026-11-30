import type { Order, PaymentMethod } from '../types';

/** How the order is paid. Orders from before Razorpay have no method; their id tells. */
export function paymentMethodOf(order: Pick<Order, 'paymentInfo'>): PaymentMethod | 'demo-card' {
  const { method, id } = order.paymentInfo;
  if (method) return method;
  return id.startsWith('DEMO-CARD') ? 'demo-card' : 'cod';
}

const METHOD_LABELS = { cod: 'Cash on delivery', razorpay: 'Online (Razorpay)', 'demo-card': 'Card (demo)' } as const;

export const paymentMethodLabel = (order: Pick<Order, 'paymentInfo'>) => METHOD_LABELS[paymentMethodOf(order)];

/** An online order that hasn't been paid yet. It can't ship until it is. */
export const isAwaitingPayment = (order: Pick<Order, 'paymentInfo'>) => order.paymentInfo.status === 'Awaiting payment';

/** The payment status in words a shopper understands. */
export function paymentStatusLabel(order: Pick<Order, 'paymentInfo'>): string {
  switch (order.paymentInfo.status) {
    case 'Pending':
      return 'Pay on delivery';
    case 'Awaiting payment':
      return 'Payment pending';
    default:
      return order.paymentInfo.status || 'Unknown';
  }
}
