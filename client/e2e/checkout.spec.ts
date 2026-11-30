import { expect, test } from '@playwright/test';
import { expectedTotal, findProduct, newCustomer } from './helpers';

test('a customer adds to cart, checks out and sees the order', async ({ page }) => {
  await newCustomer(page);
  const product = await findProduct(page, { minStock: 3 });

  await page.goto(`/products/${product._id}`);
  await page.getByRole('button', { name: 'Add to cart' }).click();
  await expect(page.getByText('Added to cart')).toBeVisible();
  await expect(page.getByRole('link', { name: 'Cart, 1 items' })).toBeVisible();

  await page.goto('/cart');
  const item = page.getByTestId('cart-item');
  await expect(item).toContainText(product.name);
  await item.getByRole('button', { name: 'Increase quantity' }).click();
  await expect(page.getByRole('link', { name: 'Cart, 2 items' })).toBeVisible();

  await page.getByRole('link', { name: 'Checkout' }).click();
  await expect(page).toHaveURL(/\/checkout\/shipping/);
  await page.getByRole('button', { name: 'Continue to review' }).click();
  await expect(page.getByText('PIN code has 6 digits')).toBeVisible();

  await page.getByLabel('Street address').fill('12 MG Road');
  await page.getByLabel('City').fill('Pune');
  await page.getByLabel('State').fill('Maharashtra');
  await page.getByLabel('PIN code').fill('411001');
  await page.getByLabel('Mobile number').fill('9876543210');
  await page.getByRole('button', { name: 'Continue to review' }).click();

  await expect(page).toHaveURL(/\/checkout\/confirm/);
  await expect(page.getByText('12 MG Road')).toBeVisible();
  await page.getByLabel('Cash on delivery').check();
  await page.getByRole('button', { name: 'Place order' }).click();

  await expect(page.getByRole('heading', { name: 'Thank you for your order!' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Cart, 0 items' })).toBeVisible();
  const orderId = page.url().split('/orders/')[1]!.split('/')[0]!;

  // The server priced the order from the database.
  const order = (await (await page.request.get(`/api/order/${orderId}`)).json()).order;
  expect(order.itemsPrice).toBe(product.price * 2);
  expect(order.totalPrice).toBe(expectedTotal(product.price * 2));

  await page.getByRole('link', { name: 'View order' }).click();
  await expect(page.getByRole('heading', { name: /^Order #/ })).toBeVisible();
  await expect(page.getByText(product.name)).toBeVisible();
  await expect(page.getByText('Processing').first()).toBeVisible();

  await page.goto('/orders');
  await expect(page.getByTestId('order-row')).toHaveCount(1);
});

test('cart quantities and removals update straight away', async ({ page }) => {
  await newCustomer(page);
  const product = await findProduct(page, { minStock: 3 });
  await page.request.post('/api/add-item', { data: { productId: product._id, quantity: 2 } });

  await page.goto('/cart');
  const item = page.getByTestId('cart-item');
  await expect(item).toContainText(product.name);
  await item.getByRole('button', { name: 'Decrease quantity' }).click();
  await expect(page.getByRole('link', { name: 'Cart, 1 items' })).toBeVisible();
  await item.getByRole('button', { name: `Remove ${product.name}` }).click();
  await expect(page.getByRole('heading', { name: 'Your cart is empty' })).toBeVisible();

  const cart = (await (await page.request.get('/api/get-cart')).json()).cart;
  expect(cart.products).toHaveLength(0);
});
