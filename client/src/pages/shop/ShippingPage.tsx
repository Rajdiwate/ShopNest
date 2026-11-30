import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Grid from '@mui/material/Grid';
import Typography from '@mui/material/Typography';
import { Navigate, useNavigate } from 'react-router';
import { CheckoutStepper } from '../../components/molecules/shop/CheckoutStepper';
import { OrderSummaryCard } from '../../components/molecules/OrderSummaryCard';
import { ShippingForm } from '../../components/organisms/shop/ShippingForm';
import { PageLoader } from '../../components/atoms/PageLoader';
import { useAppDispatch, useAppSelector } from '../../app/hooks';
import { selectShippingInfo, shippingInfoSaved } from '../../features/checkout/checkoutSlice';
import { useCart } from '../../hooks/useCart';
import { priceOrder } from '../../lib/pricing';

export default function ShippingPage() {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const saved = useAppSelector(selectShippingInfo);
  const { items, count, isLoading } = useCart();

  if (isLoading) return <PageLoader />;
  if (items.length === 0) return <Navigate to="/cart" replace />;

  return (
    <>
      <CheckoutStepper active={1} />
      <Grid container spacing={4}>
        <Grid size={{ xs: 12, md: 8 }}>
          <Card>
            <CardContent sx={{ p: { sm: 3 } }}>
              <Typography variant="h5" component="h1" gutterBottom>
                Where should we deliver?
              </Typography>
              <ShippingForm
                initial={saved}
                onSubmit={(info) => {
                  dispatch(shippingInfoSaved(info));
                  navigate('/checkout/confirm');
                }}
              />
            </CardContent>
          </Card>
        </Grid>
        <Grid size={{ xs: 12, md: 4 }}>
          <OrderSummaryCard prices={priceOrder(items)} itemCount={count} />
        </Grid>
      </Grid>
    </>
  );
}
