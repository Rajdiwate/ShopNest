import { useCallback, useState } from 'react';
import { openRazorpayCheckout } from '../lib/razorpay';
import { shortId } from '../lib/format';
import { useVerifyPaymentMutation } from '../services/ordersApi';
import { useAuth } from './useAuth';
import type { Order, RazorpayCheckout } from '../types';

export type PaymentOutcome = 'paid' | 'cancelled';

/** Checkout fills the mobile number only with the country code; addresses are in India. */
const toContact = (phone: number | string) => {
  const digits = String(phone).replace(/\D/g, '');
  return digits.length === 10 ? `+91${digits}` : digits;
};

/**
 * Takes an online payment for an order: opens Razorpay Checkout, then has the API verify the
 * result. `busy` stays true from loading Checkout until the order is confirmed. Throws if the
 * payment can't be verified.
 */
export function useOnlinePayment() {
  const { user } = useAuth();
  const [verifyPayment] = useVerifyPaymentMutation();
  const [busy, setBusy] = useState(false);

  const pay = useCallback(
    async (order: Order, payment: RazorpayCheckout): Promise<PaymentOutcome> => {
      setBusy(true);
      try {
        const result = await openRazorpayCheckout({
          payment,
          orderId: order._id,
          description: `Order ${shortId(order._id)}`,
          prefill: { name: user?.name, email: user?.email, contact: toContact(order.shippingInfo.phoneNo) },
        });
        if (!result) return 'cancelled';
        await verifyPayment({ id: order._id, ...result }).unwrap();
        return 'paid';
      } finally {
        setBusy(false);
      }
    },
    [user, verifyPayment],
  );

  return { pay, busy };
}
