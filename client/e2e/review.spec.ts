import { expect, test } from '@playwright/test';
import { findProduct, newCustomer } from './helpers';

test('a customer writes a review and then edits it', async ({ page }) => {
  await newCustomer(page);
  const product = await findProduct(page, { minStock: 0 });
  // Unique per run: earlier runs leave their reviews on the same product.
  const run = Date.now();
  const first = `Solid build and quick delivery (${run}).`;
  const edited = `Even better after a week (${run}).`;

  await page.goto(`/products/${product._id}`);
  await page.getByRole('button', { name: 'Write a review' }).click();
  const dialog = page.getByRole('dialog');
  await dialog.getByRole('button', { name: 'Submit review' }).click();
  await expect(dialog.getByText('Choose a rating')).toBeVisible();

  // MUI's star inputs are visually hidden; people click the star's label.
  await dialog.locator('label', { hasText: '4 Stars' }).click();
  await dialog.getByLabel('Your review').fill(first);
  await dialog.getByRole('button', { name: 'Submit review' }).click();
  await expect(page.getByText('Thanks for your review!')).toBeVisible();
  await expect(page.getByText(first)).toBeVisible();
  await expect(page.getByText('Your review', { exact: true })).toBeVisible();

  await page.getByRole('button', { name: 'Edit your review' }).click();
  await expect(dialog.getByLabel('Your review')).toHaveValue(first);
  await dialog.getByLabel('Your review').fill(edited);
  await dialog.getByRole('button', { name: 'Update review' }).click();
  await expect(page.getByText(edited)).toBeVisible();
  await expect(page.getByText(first)).toHaveCount(0);
});
