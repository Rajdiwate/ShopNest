// Mirrors server/utils/pricing.js. The server recomputes every order, so these numbers are only
// what the shopper sees before placing it.
export const TAX_RATE = 0.18;
export const FREE_SHIPPING_FROM = 1000;
export const SHIPPING_FEE = 99;

const round2 = (n: number) => Math.round(n * 100) / 100;

export interface OrderPrices {
  itemsPrice: number;
  shippingPrice: number;
  taxPrice: number;
  totalPrice: number;
}

export function priceOrder(items: { price: number; quantity: number }[]): OrderPrices {
  const itemsPrice = round2(items.reduce((sum, item) => sum + item.price * item.quantity, 0));
  const shippingPrice = itemsPrice === 0 || itemsPrice >= FREE_SHIPPING_FROM ? 0 : SHIPPING_FEE;
  const taxPrice = round2(itemsPrice * TAX_RATE);
  return { itemsPrice, shippingPrice, taxPrice, totalPrice: round2(itemsPrice + shippingPrice + taxPrice) };
}
