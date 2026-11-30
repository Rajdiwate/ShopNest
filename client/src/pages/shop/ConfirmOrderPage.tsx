import { useEffect, useState } from 'react';
import Alert from '@mui/material/Alert';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Grid from '@mui/material/Grid';
import RadioGroup from '@mui/material/RadioGroup';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import CreditCardRoundedIcon from '@mui/icons-material/CreditCardRounded';
import PaymentsRoundedIcon from '@mui/icons-material/PaymentsRounded';
import { Link as RouterLink, Navigate, useNavigate } from 'react-router';
import { CheckoutStepper } from '../../components/molecules/shop/CheckoutStepper';
import { AddressCard } from '../../components/molecules/shop/AddressCard';
import { PaymentOption } from '../../components/molecules/shop/PaymentOption';
import { OrderSummaryCard } from '../../components/molecules/OrderSummaryCard';
import { OrderItemsList } from '../../components/organisms/shop/OrderItemsList';
import { PageLoader } from '../../components/atoms/PageLoader';
import { useAppDispatch, useAppSelector } from '../../app/hooks';
import { paymentMethodChosen, selectPaymentMethod, selectShippingInfo } from '../../features/checkout/checkoutSlice';
import { useCreateOrderMutation, useGetPaymentConfigQuery } from '../../services/ordersApi';
import { useAuth } from '../../hooks/useAuth';
import { useCart } from '../../hooks/useCart';
import { useNotify } from '../../hooks/useNotify';
import { useOnlinePayment } from '../../hooks/useOnlinePayment';
import { getErrorMessage } from '../../lib/errors';
import { formatPrice } from '../../lib/format';
import { priceOrder } from '../../lib/pricing';
import { loadRazorpay } from '../../lib/razorpay';
import type { PaymentMethod } from '../../types';

export default function ConfirmOrderPage() {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const notify = useNotify();
  const { user } = useAuth();
  const shippingInfo = useAppSelector(selectShippingInfo);
  const chosenMethod = useAppSelector(selectPaymentMethod);
  const { data: paymentConfig } = useGetPaymentConfigQuery();
  // The server may not offer online payment (no Razorpay keys); then it's cash on delivery.
  // Until it says, assume it does: the API checks again when the order is placed.
  const onlineEnabled = paymentConfig?.razorpay.enabled ?? true;
  const paymentMethod: PaymentMethod = chosenMethod === 'razorpay' && !onlineEnabled ? 'cod' : chosenMethod;
  const { items: cartItems, isLoading } = useCart();
  const [createOrder, { isLoading: placing, error }] = useCreateOrderMutation();
  const { pay, busy: paying } = useOnlinePayment();
  // The cart empties as soon as the order exists. Keep showing what was ordered (behind the
  // Razorpay window too), and don't bounce back to the empty cart.
  const [placedItems, setPlacedItems] = useState<typeof cartItems | null>(null);
  const items = placedItems ?? cartItems;
  const count = items.reduce((sum, item) => sum + item.quantity, 0);

  // Fetch Checkout before the click, so it opens straight away.
  useEffect(() => {
    if (paymentMethod === 'razorpay' && onlineEnabled) loadRazorpay().catch(() => {});
  }, [paymentMethod, onlineEnabled]);

  if (!shippingInfo) return <Navigate to="/checkout/shipping" replace />;
  if (isLoading) return <PageLoader />;
  if (items.length === 0) return <Navigate to="/cart" replace />;

  const prices = priceOrder(items);

  const placeOrder = async () => {
    setPlacedItems(cartItems);
    let orderId: string | undefined;
    try {
      const { order, payment } = await createOrder({
        shippingInfo,
        paymentMethod,
        orderItems: cartItems.map((item) => ({ product: item.productId, quantity: item.quantity })),
      }).unwrap();
      orderId = order._id;
      if (!payment) {
        notify('Order placed');
        navigate(`/orders/${order._id}/success`, { replace: true });
      } else if ((await pay(order, payment)) === 'paid') {
        notify('Payment received');
        navigate(`/orders/${order._id}/success`, { replace: true });
      } else {
        notify("Payment not completed. Your order is saved: pay for it here when you're ready.", 'info');
        navigate(`/orders/${order._id}`, { replace: true });
      }
    } catch (e) {
      notify(getErrorMessage(e), 'error');
      // Once the order exists, it's paid for from its own page.
      if (orderId) navigate(`/orders/${orderId}`, { replace: true });
      else setPlacedItems(null);
    }
  };

  return (
    <>
      <CheckoutStepper active={2} />
      <Grid container spacing={4}>
        <Grid size={{ xs: 12, md: 8 }}>
          <Stack spacing={2.5}>
            {error && <Alert severity="error">{getErrorMessage(error)}</Alert>}
            <AddressCard
              info={shippingInfo}
              name={user?.name}
              action={
                <Button component={RouterLink} to="/checkout/shipping" size="small">
                  Edit
                </Button>
              }
            />
            <Card>
              <CardContent>
                <Typography variant="h6" component="h2" sx={{ mb: 1.5 }}>
                  Payment
                </Typography>
                <RadioGroup
                  aria-label="Payment method"
                  value={paymentMethod}
                  onChange={(e) => dispatch(paymentMethodChosen(e.target.value as PaymentMethod))}
                  sx={{ gap: 1.5 }}
                >
                  <PaymentOption
                    value="razorpay"
                    title="Pay online"
                    icon={<CreditCardRoundedIcon />}
                    description={onlineEnabled ? 'UPI, cards, netbanking and wallets, through Razorpay' : "Online payment isn't available right now"}
                    disabled={!onlineEnabled}
                    selected={paymentMethod === 'razorpay'}
                  />
                  <PaymentOption
                    value="cod"
                    title="Cash on delivery"
                    icon={<PaymentsRoundedIcon />}
                    description="Pay when your order arrives"
                    selected={paymentMethod === 'cod'}
                  />
                </RadioGroup>
              </CardContent>
            </Card>
            <OrderItemsList items={items} title={`Items (${count})`} />
          </Stack>
        </Grid>
        <Grid size={{ xs: 12, md: 4 }}>
          <Stack sx={{ position: { md: 'sticky' }, top: 88 }}>
            <OrderSummaryCard prices={prices} itemCount={count}>
              <Button variant="contained" size="large" onClick={placeOrder} loading={placing || paying}>
                {paymentMethod === 'razorpay' ? `Pay ${formatPrice(prices.totalPrice)}` : 'Place order'}
              </Button>
              <Typography variant="caption" color="textSecondary" sx={{ textAlign: 'center' }}>
                {paymentMethod === 'razorpay'
                  ? "Your order is saved first. If the payment doesn't go through, you can pay from your orders."
                  : 'Prices and stock are checked again when you place the order.'}
              </Typography>
            </OrderSummaryCard>
          </Stack>
        </Grid>
      </Grid>
    </>
  );
}
