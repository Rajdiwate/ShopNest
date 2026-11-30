import { createHmac } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import { expect, test, type Page } from '@playwright/test';
import { expectedTotal, findProduct, goToConfirm, newCustomer } from './helpers';

// Online payments. Razorpay's own window can't be driven reliably in a test, so it is replaced by
// a stand-in that "pays" and signs the result with the key secret, exactly as Razorpay would. The
// API still creates a real Razorpay order and checks the signature. These tests need the keys:
// RAZORPAY_KEY_SECRET in the environment or in server/.env.

function keySecret() {
  if (process.env.RAZORPAY_KEY_SECRET) return process.env.RAZORPAY_KEY_SECRET;
  const envFile = new URL('../../server/.env', import.meta.url);
  if (!existsSync(envFile)) return undefined;
  const value = readFileSync(envFile, 'utf8').match(/^RAZORPAY_KEY_SECRET[ \t]*=[ \t]*(.*)$/m)?.[1]?.trim();
  return value?.replace(/^(['"])(.*)\1$/, '$2') || undefined;
}

const formatRupees = (value: number) =>
  new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 2, minimumFractionDigits: 0 }).format(value);

type CheckoutOptions = { key: string; order_id: string; amount: number; currency: string; prefill?: { email?: string } };

/** Replaces Razorpay Checkout. `outcome` "pay" completes the payment; "close" shuts the window. */
async function fakeCheckout(page: Page, secret: string, outcome: 'pay' | 'close') {
  await page.exposeFunction('signRazorpayPayment', (orderId: string, paymentId: string) =>
    createHmac('sha256', secret).update(`${orderId}|${paymentId}`).digest('hex'),
  );
  await page.addInitScript((initial) => {
    const w = window as unknown as Record<string, unknown>;
    w.checkoutOutcome = initial;
    w.Razorpay = class {
      constructor(private options: Record<string, unknown> & { handler: (r: unknown) => void; modal: { ondismiss: () => void } }) {
        w.lastCheckout = options;
      }
      on() {}
      async open() {
        if (w.checkoutOutcome === 'close') return setTimeout(() => this.options.modal.ondismiss(), 100);
        const paymentId = `pay_e2e${Date.now()}`;
        const sign = w.signRazorpayPayment as (o: string, p: string) => Promise<string>;
        const signature = await sign(this.options.order_id as string, paymentId);
        this.options.handler({ razorpay_order_id: this.options.order_id, razorpay_payment_id: paymentId, razorpay_signature: signature });
      }
    };
  }, outcome);
}

const lastCheckout = (page: Page) => page.evaluate(() => (window as unknown as { lastCheckout: CheckoutOptions }).lastCheckout);

test.describe('online payment', () => {
  test.beforeEach(async ({ request }) => {
    const config = await (await request.get('/api/payment/config')).json();
    test.skip(!config.razorpay.enabled || !keySecret(), 'Razorpay keys are not set (RAZORPAY_KEY_ID, RAZORPAY_KEY_SECRET)');
  });

  test('a customer pays online and the order is confirmed', async ({ page }) => {
    const customer = await newCustomer(page);
    await fakeCheckout(page, keySecret()!, 'pay');
    // Razorpay accounts cap a single payment (₹5 lakh on a new test account), so stay well under.
    const product = await findProduct(page, { minStock: 2, maxPrice: 20_000 });
    await goToConfirm(page, product, 2);

    const total = expectedTotal(product.price * 2);
    await page.getByLabel(/Pay online/).check();
    await page.getByRole('button', { name: `Pay ${formatRupees(total)}` }).click();

    await expect(page.getByRole('heading', { name: 'Thank you for your order!' })).toBeVisible();
    const checkout = await lastCheckout(page);
    expect(checkout.amount).toBe(Math.round(total * 100));
    expect(checkout.currency).toBe('INR');
    expect(checkout.key).toMatch(/^rzp_/);
    expect(checkout.prefill?.email).toBe(customer.email);

    const orderId = page.url().split('/orders/')[1]!.split('/')[0]!;
    const order = (await (await page.request.get(`/api/order/${orderId}`)).json()).order;
    expect(order.paymentInfo).toMatchObject({ method: 'razorpay', status: 'Paid', razorpayOrderId: checkout.order_id });
    expect(order.totalPrice).toBe(total);

    await page.getByRole('link', { name: 'View order' }).click();
    await expect(page.getByText('Online (Razorpay) · Paid')).toBeVisible();
    await expect(page.getByText('Payment pending')).toHaveCount(0);
  });

  test('closing the payment window keeps the order, which can be paid later', async ({ page }) => {
    await newCustomer(page);
    await fakeCheckout(page, keySecret()!, 'close');
    const product = await findProduct(page, { minStock: 1, maxPrice: 20_000 });
    await goToConfirm(page, product);

    await page.getByLabel(/Pay online/).check();
    await page.getByRole('button', { name: /^Pay ₹/ }).click();

    await expect(page).toHaveURL(/\/orders\/[a-f0-9]{24}$/);
    await expect(page.getByText('Payment not completed')).toBeVisible();
    const pending = page.getByRole('alert').filter({ hasText: 'Payment pending' });
    await expect(pending).toBeVisible();
    await expect(page.getByRole('link', { name: 'Cart, 0 items' })).toBeVisible();
    const firstRazorpayOrder = (await lastCheckout(page)).order_id;

    await page.goto('/orders');
    await expect(page.getByTestId('order-row').first()).toContainText('Payment pending');
    await page.getByTestId('order-row').first().click();

    // Second try goes through, on the same Razorpay order.
    await page.evaluate(() => ((window as unknown as Record<string, unknown>).checkoutOutcome = 'pay'));
    await page.getByRole('button', { name: /^Pay ₹/ }).click();
    await expect(page.getByText('Payment received. Thank you!')).toBeVisible();
    await expect(pending).toHaveCount(0);
    await expect(page.getByText('Online (Razorpay) · Paid')).toBeVisible();
    expect((await lastCheckout(page)).order_id).toBe(firstRazorpayOrder);
  });
});

test('without Razorpay keys, checkout offers cash on delivery only', async ({ page, request }) => {
  const config = await (await request.get('/api/payment/config')).json();
  test.skip(config.razorpay.enabled, 'Razorpay is set up');

  await newCustomer(page);
  await goToConfirm(page, await findProduct(page, { minStock: 1 }));
  await expect(page.getByLabel(/Pay online/)).toBeDisabled();
  await expect(page.getByText("Online payment isn't available right now")).toBeVisible();
  await expect(page.getByLabel(/Cash on delivery/)).toBeChecked();
  await expect(page.getByRole('button', { name: 'Place order' })).toBeEnabled();
});
