import Alert from '@mui/material/Alert';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Grid from '@mui/material/Grid';
import Skeleton from '@mui/material/Skeleton';
import Stack from '@mui/material/Stack';
import Step from '@mui/material/Step';
import StepLabel from '@mui/material/StepLabel';
import Stepper from '@mui/material/Stepper';
import Typography from '@mui/material/Typography';
import ArrowBackRoundedIcon from '@mui/icons-material/ArrowBackRounded';
import SearchOffRoundedIcon from '@mui/icons-material/SearchOffRounded';
import { Link as RouterLink, useParams } from 'react-router';
import { StatusChip } from '../../components/atoms/StatusChip';
import { EmptyState } from '../../components/molecules/EmptyState';
import { AddressCard } from '../../components/molecules/shop/AddressCard';
import { OrderSummaryCard } from '../../components/molecules/OrderSummaryCard';
import { OrderItemsList } from '../../components/organisms/shop/OrderItemsList';
import { useGetOrderQuery } from '../../services/ordersApi';
import { formatDateTime, shortId } from '../../lib/format';
import { getErrorMessage, isStatus } from '../../lib/errors';
import { ORDER_STATUSES } from '../../lib/constants';

export default function OrderDetailPage() {
  const { id = '' } = useParams();
  const { data: order, isLoading, error, refetch } = useGetOrderQuery(id);

  if (isLoading) {
    return (
      <Stack spacing={2}>
        <Skeleton width={240} height={48} />
        <Skeleton variant="rounded" height={80} />
        <Skeleton variant="rounded" height={240} />
      </Stack>
    );
  }

  if (error || !order) {
    if (isStatus(error, 404) || isStatus(error, 400)) {
      return (
        <EmptyState
          icon={<SearchOffRoundedIcon />}
          title="Order not found"
          action={
            <Button variant="contained" component={RouterLink} to="/orders">
              My orders
            </Button>
          }
        />
      );
    }
    return (
      <Alert severity="error" action={<Button color="inherit" onClick={refetch}>Retry</Button>}>
        {getErrorMessage(error)}
      </Alert>
    );
  }

  const step = ORDER_STATUSES.findIndex((s) => s.toLowerCase() === order.orderStatus.toLowerCase());
  const delivered = step === ORDER_STATUSES.length - 1;

  return (
    <>
      <Button component={RouterLink} to="/orders" startIcon={<ArrowBackRoundedIcon />} color="inherit" sx={{ mb: 2 }}>
        My orders
      </Button>
      <Stack direction="row" spacing={1.5} sx={{ alignItems: 'center', mb: 0.5 }}>
        <Typography variant="h4" component="h1">
          Order {shortId(order._id)}
        </Typography>
        <StatusChip status={order.orderStatus} size="medium" />
      </Stack>
      <Typography color="textSecondary" sx={{ mb: 3 }}>
        Placed {formatDateTime(order.createdAt)}
        {order.deliveredAt ? ` · Delivered ${formatDateTime(order.deliveredAt)}` : ''}
      </Typography>

      <Card sx={{ mb: 3 }}>
        <CardContent sx={{ py: 3 }}>
          <Stepper activeStep={delivered ? ORDER_STATUSES.length : step} alternativeLabel>
            {ORDER_STATUSES.map((status) => (
              <Step key={status}>
                <StepLabel>{status}</StepLabel>
              </Step>
            ))}
          </Stepper>
        </CardContent>
      </Card>

      <Grid container spacing={3}>
        <Grid size={{ xs: 12, md: 8 }}>
          <OrderItemsList items={order.orderItems} />
        </Grid>
        <Grid size={{ xs: 12, md: 4 }}>
          <Stack spacing={3}>
            <OrderSummaryCard prices={order} title="Payment summary">
              <Typography variant="body2" color="textSecondary">
                {order.paymentInfo.id.startsWith('COD') ? 'Cash on delivery' : 'Card (demo)'} · {order.paymentInfo.status}
              </Typography>
            </OrderSummaryCard>
            <AddressCard info={order.shippingInfo} />
          </Stack>
        </Grid>
      </Grid>
    </>
  );
}
