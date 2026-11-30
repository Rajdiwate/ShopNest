import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { PaymentMethod, ShippingInfo } from '../../types';

export interface CheckoutState {
  shippingInfo: ShippingInfo | null;
  paymentMethod: PaymentMethod;
}

const STORAGE_KEY = 'shopnest-checkout';

/** Saved between visits, so a returning shopper doesn't retype the address. */
export function loadCheckout(): CheckoutState {
  const fallback: CheckoutState = { shippingInfo: null, paymentMethod: 'cod' };
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? 'null') as Partial<CheckoutState> | null;
    if (!saved) return fallback;
    // "card" was the demo method before Razorpay.
    return { ...fallback, ...saved, paymentMethod: saved.paymentMethod === 'razorpay' ? 'razorpay' : 'cod' };
  } catch {
    return fallback;
  }
}

export function saveCheckout(state: CheckoutState) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Storage is optional.
  }
}

const checkoutSlice = createSlice({
  name: 'checkout',
  initialState: loadCheckout,
  reducers: {
    shippingInfoSaved: (state, action: PayloadAction<ShippingInfo>) => {
      state.shippingInfo = action.payload;
    },
    paymentMethodChosen: (state, action: PayloadAction<PaymentMethod>) => {
      state.paymentMethod = action.payload;
    },
  },
  selectors: {
    selectShippingInfo: (state) => state.shippingInfo,
    selectPaymentMethod: (state) => state.paymentMethod,
  },
});

export const { shippingInfoSaved, paymentMethodChosen } = checkoutSlice.actions;
export const { selectShippingInfo, selectPaymentMethod } = checkoutSlice.selectors;
export default checkoutSlice.reducer;
