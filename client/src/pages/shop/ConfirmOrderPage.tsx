import { useState } from 'react';
import Alert from '@mui/material/Alert';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import FormControlLabel from '@mui/material/FormControlLabel';
import Grid from '@mui/material/Grid';
import Radio from '@mui/material/Radio';
import RadioGroup from '@mui/material/RadioGroup';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { Link as RouterLink, Navigate, useNavigate } from 'react-router';
import { CheckoutStepper } from '../../components/molecules/shop/CheckoutStepper';
import { AddressCard } from '../../components/molecules/shop/AddressCard';
import { OrderSummaryCard } from '../../components/molecules/OrderSummaryCard';
import { OrderItemsList } from '../../components/organisms/shop/OrderItemsList';
import { PageLoader } from '../../components/atoms/PageLoader';
import { useAppDispatch, useAppSelector } from '../../app/hooks';
import { paymentMethodChosen, selectPaymentMethod, selectShippingInfo } from '../../features/checkout/checkoutSlice';
import { useCreateOrderMutation } from '../../services/ordersApi';
import { useAuth } from '../../hooks/useAuth';
import { useCart } from '../../hooks/useCart';
import { useNotify } from '../../hooks/useNotify';
import { getErrorMessage } from '../../lib/errors';
import { priceOrder } from '../../lib/pricing';
import type { PaymentMethod } from '../../types';

export default function ConfirmOrderPage() {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const notify = useNotify();
  const { user } = useAuth();
  const shippingInfo = useAppSelector(selectShippingInfo);
  const paymentMethod = useAppSelector(selectPaymentMethod);
  const { items, count, isLoading } = useCart();
  const [createOrder, { isLoading: placing, error }] = useCreateOrderMutation();
  // Once the order is placed the cart empties; this keeps the page from bouncing back to /cart.
  const [placed, setPlaced] = useState(false);

  if (!shippingInfo) return <Navigate to="/checkout/shipping" replace />;
  if (isLoading) return <PageLoader />;
  if (items.length === 0 && !placed && !placing) return <Navigate to="/cart" replace />;

  const placeOrder = async () => {
    try {
      setPlaced(true);
      const order = await createOrder({
        shippingInfo,
        paymentMethod,
        orderItems: items.map((item) => ({ product: item.productId, quantity: item.quantity })),
      }).unwrap();
      notify('Order placed');
      navigate(`/orders/${order._id}/success`, { replace: true });
    } catch (e) {
      setPlaced(false);
      notify(getErrorMessage(e), 'error');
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
                <Typography variant="h6" component="h2">
                  Payment
                </Typography>
                <RadioGroup
                  value={paymentMethod}
                  onChange={(e) => dispatch(paymentMethodChosen(e.target.value as PaymentMethod))}
                >
                  <FormControlLabel value="cod" control={<Radio />} label="Cash on delivery" />
                  <FormControlLabel
                    value="card"
                    control={<Radio />}
                    label={
                      <span>
                        Card <Typography component="span" variant="body2" color="textSecondary">(demo: no real charge)</Typography>
                      </span>
                    }
                  />
                </RadioGroup>
              </CardContent>
            </Card>
            <OrderItemsList items={items} title={`Items (${count})`} />
          </Stack>
        </Grid>
        <Grid size={{ xs: 12, md: 4 }}>
          <Stack sx={{ position: { md: 'sticky' }, top: 88 }}>
            <OrderSummaryCard prices={priceOrder(items)} itemCount={count}>
              <Button variant="contained" size="large" onClick={placeOrder} loading={placing} disabled={items.length === 0}>
                Place order
              </Button>
              <Typography variant="caption" color="textSecondary" sx={{ textAlign: 'center' }}>
                Prices and stock are checked again when you place the order.
              </Typography>
            </OrderSummaryCard>
          </Stack>
        </Grid>
      </Grid>
    </>
  );
}
