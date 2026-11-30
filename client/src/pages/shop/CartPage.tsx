import Alert from '@mui/material/Alert';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Divider from '@mui/material/Divider';
import Grid from '@mui/material/Grid';
import Skeleton from '@mui/material/Skeleton';
import Stack from '@mui/material/Stack';
import ArrowForwardRoundedIcon from '@mui/icons-material/ArrowForwardRounded';
import LockOutlinedIcon from '@mui/icons-material/LockOutlined';
import ShoppingCartOutlinedIcon from '@mui/icons-material/ShoppingCartOutlined';
import { Link as RouterLink } from 'react-router';
import { PageTitle } from '../../components/atoms/PageTitle';
import { EmptyState } from '../../components/molecules/EmptyState';
import { OrderSummaryCard } from '../../components/molecules/OrderSummaryCard';
import { CartLineItem } from '../../components/molecules/shop/CartLineItem';
import { useCart } from '../../hooks/useCart';
import { useAuth } from '../../hooks/useAuth';
import { useNotify } from '../../hooks/useNotify';
import { useRemoveCartItemMutation, useUpdateCartQuantityMutation } from '../../services/cartApi';
import { getErrorMessage } from '../../lib/errors';
import { priceOrder } from '../../lib/pricing';

export default function CartPage() {
  const { status } = useAuth();
  const { items, count, isLoading, error, refetch } = useCart();
  const [updateQuantity] = useUpdateCartQuantityMutation();
  const [removeItem] = useRemoveCartItemMutation();
  const notify = useNotify();

  if (status === 'anonymous') {
    return (
      <EmptyState
        icon={<LockOutlinedIcon />}
        title="Sign in to see your cart"
        description="Your cart is saved to your account, so it follows you across devices."
        action={
          <Button variant="contained" component={RouterLink} to="/login?redirect=%2Fcart">
            Sign in
          </Button>
        }
      />
    );
  }

  if (isLoading || status === 'unknown') {
    return (
      <>
        <PageTitle title="Your cart" />
        <Grid container spacing={4}>
          <Grid size={{ xs: 12, md: 8 }}>
            {Array.from({ length: 3 }, (_, i) => (
              <Skeleton key={i} variant="rounded" height={104} sx={{ mb: 2 }} />
            ))}
          </Grid>
          <Grid size={{ xs: 12, md: 4 }}>
            <Skeleton variant="rounded" height={240} />
          </Grid>
        </Grid>
      </>
    );
  }

  if (error) {
    return (
      <Alert severity="error" action={<Button color="inherit" onClick={refetch}>Retry</Button>}>
        {getErrorMessage(error)}
      </Alert>
    );
  }

  if (items.length === 0) {
    return (
      <EmptyState
        icon={<ShoppingCartOutlinedIcon />}
        title="Your cart is empty"
        description="Find something you like and it will show up here."
        action={
          <Button variant="contained" component={RouterLink} to="/products">
            Start shopping
          </Button>
        }
      />
    );
  }

  const change = (productId: string, quantity: number) =>
    updateQuantity({ productId, quantity })
      .unwrap()
      .catch((e) => notify(getErrorMessage(e), 'error'));

  const remove = (productId: string, name: string) =>
    removeItem({ productId })
      .unwrap()
      .then(() => notify(`Removed ${name}`, 'info'))
      .catch((e) => notify(getErrorMessage(e), 'error'));

  return (
    <>
      <PageTitle title="Your cart" subtitle={`${count} ${count === 1 ? 'item' : 'items'}`} />
      <Grid container spacing={4}>
        <Grid size={{ xs: 12, md: 8 }}>
          <Card>
            <CardContent sx={{ py: 0 }}>
              <Stack divider={<Divider flexItem />}>
                {items.map((item) => (
                  <CartLineItem
                    key={item.productId}
                    item={item}
                    onQuantityChange={(q) => change(item.productId, q)}
                    onRemove={() => remove(item.productId, item.name)}
                  />
                ))}
              </Stack>
            </CardContent>
          </Card>
          <Button component={RouterLink} to="/products" sx={{ mt: 2 }}>
            Continue shopping
          </Button>
        </Grid>
        <Grid size={{ xs: 12, md: 4 }}>
          <Stack sx={{ position: { md: 'sticky' }, top: 88 }}>
            <OrderSummaryCard prices={priceOrder(items)} itemCount={count} showFreeShippingHint>
              <Button
                variant="contained"
                size="large"
                endIcon={<ArrowForwardRoundedIcon />}
                component={RouterLink}
                to="/checkout/shipping"
              >
                Checkout
              </Button>
            </OrderSummaryCard>
          </Stack>
        </Grid>
      </Grid>
    </>
  );
}
