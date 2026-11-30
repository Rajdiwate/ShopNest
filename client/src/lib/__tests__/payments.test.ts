import { describe, expect, it } from 'vitest';
import { isAwaitingPayment, paymentMethodLabel, paymentStatusLabel } from '../payments';
import type { Order } from '../../types';

const order = (paymentInfo: Order['paymentInfo']) => ({ paymentInfo });

describe('payment helpers', () => {
  it('names the method, reading old orders by their id', () => {
    expect(paymentMethodLabel(order({ method: 'razorpay', id: 'pay_1', status: 'Paid' }))).toBe('Online (Razorpay)');
    expect(paymentMethodLabel(order({ method: 'cod', id: 'COD-1', status: 'Pending' }))).toBe('Cash on delivery');
    expect(paymentMethodLabel(order({ id: 'COD-1', status: 'Pending' }))).toBe('Cash on delivery');
    expect(paymentMethodLabel(order({ id: 'DEMO-CARD-1', status: 'Paid' }))).toBe('Card (demo)');
  });

  it('describes the status in plain words', () => {
    expect(paymentStatusLabel(order({ method: 'cod', id: 'COD-1', status: 'Pending' }))).toBe('Pay on delivery');
    expect(paymentStatusLabel(order({ method: 'razorpay', id: 'order_1', status: 'Awaiting payment' }))).toBe('Payment pending');
    expect(paymentStatusLabel(order({ method: 'razorpay', id: 'pay_1', status: 'Paid' }))).toBe('Paid');
  });

  it('flags only unpaid online orders as awaiting payment', () => {
    expect(isAwaitingPayment(order({ method: 'razorpay', id: 'order_1', status: 'Awaiting payment' }))).toBe(true);
    expect(isAwaitingPayment(order({ method: 'cod', id: 'COD-1', status: 'Pending' }))).toBe(false);
  });
});
