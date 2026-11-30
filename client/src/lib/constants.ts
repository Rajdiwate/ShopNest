import type { OrderStatus, ProductSort } from '../types';

export const APP_NAME = 'ShopNest';

export const ORDER_STATUSES: OrderStatus[] = ['Processing', 'Shipped', 'Delivered'];

export const SORT_OPTIONS: { value: ProductSort; label: string }[] = [
  { value: 'newest', label: 'Newest' },
  { value: 'price_asc', label: 'Price: low to high' },
  { value: 'price_desc', label: 'Price: high to low' },
  { value: 'rating', label: 'Top rated' },
];

/** Price bands offered in the filters, in rupees. */
export const PRICE_RANGES: { label: string; min?: number; max?: number }[] = [
  { label: 'Under ₹1,000', max: 1000 },
  { label: '₹1,000 – ₹5,000', min: 1000, max: 5000 },
  { label: '₹5,000 – ₹20,000', min: 5000, max: 20000 },
  { label: '₹20,000 – ₹50,000', min: 20000, max: 50000 },
  { label: 'Over ₹50,000', min: 50000 },
];

export const LOW_STOCK = 5;
