import { afterEach, describe, expect, it } from 'vitest';
import { loadCheckout } from '../checkout/checkoutSlice';

describe('saved checkout', () => {
  afterEach(() => localStorage.clear());

  it('keeps a saved online payment choice', () => {
    localStorage.setItem('shopnest-checkout', JSON.stringify({ shippingInfo: null, paymentMethod: 'razorpay' }));
    expect(loadCheckout().paymentMethod).toBe('razorpay');
  });

  it('turns the retired demo card into cash on delivery', () => {
    localStorage.setItem('shopnest-checkout', JSON.stringify({ shippingInfo: null, paymentMethod: 'card' }));
    expect(loadCheckout().paymentMethod).toBe('cod');
  });
});
