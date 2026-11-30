import { expect, type Page } from '@playwright/test';

export const DEMO_USER = { email: 'user@example.com', password: 'User@12345' };
export const ADMIN = { email: 'admin@example.com', password: 'Admin@12345' };

type Product = { _id: string; name: string; price: number; stock: number; category: string };

/** Signs in through the form and waits until the app has left the sign-in page. */
export async function signIn(page: Page, { email, password }: { email: string; password: string }, redirect = '/') {
  await page.goto(`/login?redirect=${encodeURIComponent(redirect)}`);
  await page.getByLabel('Email').fill(email);
  await page.getByLabel(/^Password/).fill(password);
  await page.getByRole('button', { name: 'Sign in' }).click();
  await page.waitForURL((url) => url.pathname === redirect);
  await expect(page.getByRole('button', { name: 'Account menu' })).toBeVisible();
}

/**
 * Registers a fresh customer through the API (its cookies land in this browser context) and
 * marks the browser as having a session, as the app does after signing in.
 */
export async function newCustomer(page: Page) {
  const email = `e2e-${Date.now()}-${Math.random().toString(36).slice(2, 7)}@example.com`;
  const password = 'Secret@123';
  const response = await page.request.post('/api/register', {
    multipart: { name: 'E2E Shopper', email, password },
  });
  expect(response.ok()).toBeTruthy();
  await page.addInitScript(() => localStorage.setItem('shopnest-session', '1'));
  return { email, password, name: 'E2E Shopper' };
}

/** A product with at least `minStock` units, read straight from the API. */
export async function findProduct(
  page: Page,
  { minStock = 3, category, maxPrice }: { minStock?: number; category?: string; maxPrice?: number } = {},
) {
  const query = new URLSearchParams({ limit: '100', 'stock[gte]': String(minStock) });
  if (category) query.set('category', category);
  if (maxPrice != null) query.set('price[lte]', String(maxPrice));
  const response = await page.request.get(`/api/product?${query}`);
  const { products } = (await response.json()) as { products: Product[] };
  const product = products[0];
  if (!product) throw new Error('No product with enough stock; run `npm run seed` in server/');
  return product;
}

/** Same rules as src/lib/pricing.ts and the server. */
export function expectedTotal(itemsPrice: number) {
  const shipping = itemsPrice >= 1000 ? 0 : 99;
  const tax = Math.round(itemsPrice * 0.18 * 100) / 100;
  return Math.round((itemsPrice + shipping + tax) * 100) / 100;
}

/** Puts `quantity` of a product in the cart and goes through the address step to the review page. */
export async function goToConfirm(page: Page, product: Product, quantity = 1) {
  const added = await page.request.post('/api/add-item', { data: { productId: product._id, quantity } });
  expect(added.ok()).toBeTruthy();
  await page.goto('/checkout/shipping');
  await page.getByLabel('Street address').fill('12 MG Road');
  await page.getByLabel('City').fill('Pune');
  await page.getByLabel('State').fill('Maharashtra');
  await page.getByLabel('PIN code').fill('411001');
  await page.getByLabel('Mobile number').fill('9876543210');
  await page.getByRole('button', { name: 'Continue to review' }).click();
  await expect(page).toHaveURL(/\/checkout\/confirm/);
}
