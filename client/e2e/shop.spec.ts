import { expect, test } from '@playwright/test';
import { findProduct } from './helpers';

test('a visitor browses, searches and filters the catalogue', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { name: /Everything you need/ })).toBeVisible();
  await expect(page.getByTestId('product-card').first()).toBeVisible();

  const search = page.getByRole('searchbox', { name: 'Search products' }).first();
  await search.fill('laptop');
  await search.press('Enter');
  await expect(page).toHaveURL(/\/products\?keyword=laptop/);
  await expect(page.getByRole('heading', { name: 'Search results' })).toBeVisible();
  await expect(page.getByTestId('product-card').first()).toContainText(/laptop/i);

  await page.goto('/products');
  await page.getByRole('complementary', { name: 'Filters' }).getByRole('button', { name: 'Laptops' }).click();
  await expect(page.getByRole('heading', { name: 'Laptops', level: 1 })).toBeVisible();
  await expect(page).toHaveURL(/category=Laptops/);
  const cards = page.getByTestId('product-card');
  await expect(cards.first()).toBeVisible();
  for (const text of await cards.allInnerTexts()) expect(text).toMatch(/LAPTOPS/i);

  await cards.first().getByRole('link').click();
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Add to cart' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Customer reviews' })).toBeVisible();
});

test('a visitor who adds to cart is asked to sign in and comes back', async ({ page }) => {
  const product = await findProduct(page, { minStock: 1 });
  const productUrl = `/products/${product._id}`;
  await page.goto(productUrl);
  await page.getByRole('button', { name: 'Add to cart' }).click();
  await expect(page).toHaveURL(new RegExp(`/login\\?redirect=${encodeURIComponent(productUrl)}`));
});

test('signed-in pages send visitors to sign in', async ({ page }) => {
  await page.goto('/orders');
  await expect(page).toHaveURL(/\/login\?redirect=%2Forders/);
  await page.goto('/admin');
  await expect(page).toHaveURL(/\/login\?redirect=%2Fadmin/);
});

test('an unknown page shows a friendly 404', async ({ page }) => {
  await page.goto('/no-such-page');
  await expect(page.getByRole('heading', { name: 'Page not found' })).toBeVisible();
});
