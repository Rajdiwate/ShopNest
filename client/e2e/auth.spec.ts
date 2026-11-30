import { expect, test } from '@playwright/test';
import { DEMO_USER, signIn } from './helpers';

test('someone signs up, signs out and signs back in', async ({ page }) => {
  const email = `e2e-${Date.now()}@example.com`;
  await page.goto('/register');
  await page.getByLabel('Full name').fill('Priya Sharma');
  await page.getByLabel('Email').fill(email);
  await page.getByLabel(/^Password/).fill('Secret@123');
  await page.getByLabel(/^Confirm password/).fill('Secret@123');
  await page.getByRole('button', { name: 'Create account' }).click();
  await expect(page).toHaveURL('/');

  await page.getByRole('button', { name: 'Account menu' }).click();
  await expect(page.getByRole('menu')).toContainText(email);
  await page.getByRole('menuitem', { name: 'Sign out' }).click();
  await expect(page.getByRole('link', { name: 'Sign in' })).toBeVisible();

  await signIn(page, { email, password: 'Secret@123' }, '/account');
  await expect(page.getByText('Priya Sharma').first()).toBeVisible();

  // The session survives a reload.
  await page.reload();
  await expect(page.getByRole('button', { name: 'Account menu' })).toBeVisible();
});

test('a wrong password shows the error and keeps the person on the form', async ({ page }) => {
  await page.goto('/login');
  await page.getByLabel('Email').fill(DEMO_USER.email);
  await page.getByLabel(/^Password/).fill('wrong-password');
  await page.getByRole('button', { name: 'Sign in' }).click();
  await expect(page.getByRole('form', { name: 'Sign in' }).getByRole('alert')).toContainText('Invalid Password');
  await expect(page).toHaveURL(/\/login/);
});
