// Razorpay Checkout: the payment window from checkout.razorpay.com. Loaded only when a shopper
// pays online, so the script never weighs on other pages.
import { APP_NAME } from './constants';
import { orange } from '../theme/theme';
import type { RazorpayCheckout } from '../types';

const SCRIPT_URL = 'https://checkout.razorpay.com/v1/checkout.js';

/** What Checkout hands back after a successful payment; the API verifies the signature. */
export interface RazorpaySuccess {
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
}

interface RazorpayOptions {
  key: string;
  order_id: string;
  amount: number;
  currency: string;
  name: string;
  description: string;
  prefill?: { name?: string; email?: string; contact?: string };
  notes?: Record<string, string>;
  theme?: { color?: string };
  handler: (response: RazorpaySuccess) => void;
  modal?: { ondismiss?: () => void; confirm_close?: boolean };
}

interface RazorpayInstance {
  open(): void;
  on(event: 'payment.failed', listener: (response: { error?: { description?: string } }) => void): void;
}

declare global {
  interface Window {
    Razorpay?: new (options: RazorpayOptions) => RazorpayInstance;
  }
}

let loading: Promise<void> | null = null;

/** Adds the Checkout script once. Safe to call early (for example when "Pay online" is picked). */
export function loadRazorpay(): Promise<void> {
  if (window.Razorpay) return Promise.resolve();
  loading ??= new Promise<void>((resolve, reject) => {
    const script = document.createElement('script');
    script.src = SCRIPT_URL;
    script.async = true;
    script.onload = () => resolve();
    script.onerror = () => {
      loading = null;
      script.remove();
      reject(new Error("Couldn't reach Razorpay. Check your connection and try again."));
    };
    document.body.appendChild(script);
  });
  return loading;
}

export interface CheckoutRequest {
  payment: RazorpayCheckout;
  description: string;
  prefill?: RazorpayOptions['prefill'];
  orderId: string;
}

/**
 * Opens Checkout and resolves with the payment once it succeeds, or null if the shopper closes
 * it. A failed attempt doesn't end it: Checkout shows the error and lets them try again.
 */
export async function openRazorpayCheckout({ payment, description, prefill, orderId }: CheckoutRequest): Promise<RazorpaySuccess | null> {
  await loadRazorpay();
  const Razorpay = window.Razorpay;
  if (!Razorpay) throw new Error("Razorpay didn't load. Try again.");

  return new Promise((resolve) => {
    const checkout = new Razorpay({
      key: payment.keyId,
      order_id: payment.razorpayOrderId,
      amount: payment.amount,
      currency: payment.currency,
      name: APP_NAME,
      description,
      prefill,
      notes: { orderId },
      theme: { color: orange[500] },
      handler: (response) => resolve(response),
      modal: { ondismiss: () => resolve(null), confirm_close: true },
    });
    checkout.open();
  });
}
