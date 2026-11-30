import { expect, test } from '@playwright/test';
import { ADMIN, findProduct, signIn } from './helpers';

test('customers cannot open the admin area', async ({ page }) => {
  await page.request.post('/api/register', {
    multipart: { name: 'Not Admin', email: `e2e-${Date.now()}@example.com`, password: 'Secret@123' },
  });
  await page.addInitScript(() => localStorage.setItem('shopnest-session', '1'));
  await page.goto('/admin');
  await expect(page).toHaveURL('/');
});

test('an admin creates, edits and deletes a product', async ({ page }) => {
  const name = `E2E Lamp ${Date.now()}`;
  await signIn(page, ADMIN, '/admin');
  await expect(page.getByRole('heading', { name: 'Dashboard' })).toBeVisible();

  await page.goto('/admin/products/new');
  await page.getByLabel(/^Name/).fill(name);
  await page.getByLabel(/^Description/).fill('A warm desk lamp made for end-to-end tests.');
  await page.getByLabel(/^Category/).fill('Home');
  await page.getByLabel(/^Price/).fill('799');
  await page.getByLabel(/^Stock/).fill('12');
  await page.getByLabel('Image URL').fill('https://cdn.dummyjson.com/product-images/home-decoration/table-lamp/1.webp');
  await page.getByRole('button', { name: 'Add image' }).click();
  await page.getByRole('button', { name: 'Create product' }).click();
  await expect(page).toHaveURL('/admin/products');
  await expect(page.getByText('Product created')).toBeVisible();

  await page.getByPlaceholder('Search products by name').fill(name);
  await expect(page.getByRole('row').filter({ hasText: name })).toBeVisible();
  await page.getByRole('link', { name: `Edit ${name}` }).click();
  await expect(page.getByLabel(/^Price/)).toHaveValue('799');
  await page.getByLabel(/^Price/).fill('899');
  await page.getByRole('button', { name: 'Save changes' }).click();
  await expect(page.getByText('Product saved')).toBeVisible();

  // The store shows the new price.
  const { products } = await (await page.request.get(`/api/product?keyword=${encodeURIComponent(name)}`)).json();
  expect(products[0].price).toBe(899);
  await page.goto(`/products/${products[0]._id}`);
  await expect(page.getByRole('heading', { name })).toBeVisible();
  await expect(page.getByText('₹899').first()).toBeVisible();

  await page.goto('/admin/products');
  await page.getByPlaceholder('Search products by name').fill(name);
  await page.getByRole('button', { name: `Delete ${name}` }).click();
  await page.getByRole('dialog').getByRole('button', { name: /delete/i }).click();
  await expect(page.getByText(`Deleted ${name}`)).toBeVisible();
  const after = await (await page.request.get(`/api/product?keyword=${encodeURIComponent(name)}`)).json();
  expect(after.products).toHaveLength(0);
});

test('an admin ships an order and the stock goes down once', async ({ page, request }) => {
  // A customer places an order through the API, in its own cookie jar.
  const email = `e2e-${Date.now()}@example.com`;
  await request.post('/api/register', { multipart: { name: 'Order Customer', email, password: 'Secret@123' } });
  const product = await findProduct(page, { minStock: 5 });
  const created = await request.post('/api/order/new', {
    data: {
      shippingInfo: { address: '1 Test Street', city: 'Pune', state: 'MH', country: 'India', pinCode: 411001, phoneNo: 9876543210 },
      orderItems: [{ product: product._id, quantity: 2 }],
    },
  });
  expect(created.ok()).toBeTruthy();
  const { order } = await created.json();

  await signIn(page, ADMIN, '/admin');
  await page.goto(`/admin/orders/${order._id}`);
  await expect(page.getByText('Order Customer').first()).toBeVisible();
  await page.getByRole('button', { name: 'Mark as shipped' }).click();
  await page.getByRole('dialog').getByRole('button', { name: 'Mark as shipped' }).click();
  await expect(page.getByRole('button', { name: 'Mark as delivered' })).toBeVisible();

  const shipped = (await (await page.request.get(`/api/product/${product._id}`)).json()).product;
  expect(shipped.stock).toBe(product.stock - 2);

  await page.getByRole('button', { name: 'Mark as delivered' }).click();
  await page.getByRole('dialog').getByRole('button', { name: 'Mark as delivered' }).click();
  await expect(page.getByText(/^Delivered on/)).toBeVisible();
  const delivered = (await (await page.request.get(`/api/product/${product._id}`)).json()).product;
  expect(delivered.stock).toBe(product.stock - 2);

  // The customer sees the new status.
  const mine = (await (await request.get(`/api/order/${order._id}`)).json()).order;
  expect(mine.orderStatus).toBe('Delivered');
});

test('an admin sees every user', async ({ page }) => {
  await signIn(page, ADMIN, '/admin');
  await page.goto('/admin/users');
  await expect(page.getByRole('heading', { name: 'Users' })).toBeVisible();
  // The list pages at 10 newest-first, and test runs keep adding customers: search instead.
  await page.getByPlaceholder('Search by name or email').fill('user@example.com');
  await expect(page.getByRole('cell', { name: 'user@example.com', exact: true })).toBeVisible();
});
