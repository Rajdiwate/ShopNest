import { describe, expect, it } from 'vitest';
import { priceOrder } from '../pricing';

describe('priceOrder', () => {
  it('charges shipping below ₹1,000 and adds 18% GST', () => {
    expect(priceOrder([{ price: 499, quantity: 1 }])).toEqual({
      itemsPrice: 499,
      shippingPrice: 99,
      taxPrice: 89.82,
      totalPrice: 687.82,
    });
  });

  it('ships free from ₹1,000', () => {
    expect(priceOrder([{ price: 500, quantity: 2 }]).shippingPrice).toBe(0);
  });

  it('is all zeros for an empty cart', () => {
    expect(priceOrder([])).toEqual({ itemsPrice: 0, shippingPrice: 0, taxPrice: 0, totalPrice: 0 });
  });
});
