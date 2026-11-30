import { useState, type ReactNode } from 'react';
import Alert from '@mui/material/Alert';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Divider from '@mui/material/Divider';
import Grid from '@mui/material/Grid';
import Link from '@mui/material/Link';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import ArrowBackRoundedIcon from '@mui/icons-material/ArrowBackRounded';
import DeleteOutlineRoundedIcon from '@mui/icons-material/DeleteOutlineRounded';
import { Link as RouterLink, useNavigate, useParams } from 'react-router';
import { PageLoader } from '../../components/atoms/PageLoader';
import { PageTitle } from '../../components/atoms/PageTitle';
import { ProductImage } from '../../components/atoms/ProductImage';
import { StatusChip } from '../../components/atoms/StatusChip';
import { PaymentChip } from '../../components/atoms/admin/PaymentChip';
import { ConfirmDialog } from '../../components/molecules/ConfirmDialog';
import { OrderStatusControl } from '../../components/molecules/admin/OrderStatusControl';
import { itemCount, orderCustomer } from '../../components/organisms/admin/orderHelpers';
import { paymentMethodLabel } from '../../lib/payments';
import { useDeleteOrderMutation, useGetOrderQuery, useUpdateOrderStatusMutation } from '../../services/ordersApi';
import { useNotify } from '../../hooks/useNotify';
import { formatDateTime, formatPrice, shortId } from '../../lib/format';
import { getErrorMessage } from '../../lib/errors';
import type { OrderStatus } from '../../types';

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <Card>
      <CardContent>
        <Typography variant="h6" component="h2" sx={{ mb: 1.5 }}>
          {title}
        </Typography>
        {children}
      </CardContent>
    </Card>
  );
}

function Row({ label, value, strong }: { label: string; value: ReactNode; strong?: boolean }) {
  return (
    <Stack direction="row" spacing={2} sx={{ justifyContent: 'space-between', alignItems: 'center' }}>
      <Typography color={strong ? 'textPrimary' : 'textSecondary'} sx={{ fontWeight: strong ? 700 : 400 }}>
        {label}
      </Typography>
      <Typography component="div" sx={{ fontWeight: strong ? 700 : 500, fontVariantNumeric: 'tabular-nums', textAlign: 'right' }}>
        {value}
      </Typography>
    </Stack>
  );
}

export default function AdminOrderDetailPage() {
  const { id = '' } = useParams();
  const navigate = useNavigate();
  const notify = useNotify();
  const { data: order, isLoading, error } = useGetOrderQuery(id);
  const [updateStatus, { isLoading: updating }] = useUpdateOrderStatusMutation();
  const [deleteOrder, { isLoading: deleting }] = useDeleteOrderMutation();
  const [confirmingDelete, setConfirmingDelete] = useState(false);

  const back = (
    <Button component={RouterLink} to="/admin/orders" startIcon={<ArrowBackRoundedIcon />} color="inherit" sx={{ mb: 1 }}>
      Orders
    </Button>
  );

  if (isLoading) return <PageLoader />;
  if (error || !order) {
    return (
      <>
        {back}
        <Alert severity="error">{getErrorMessage(error, 'This order could not be found.')}</Alert>
      </>
    );
  }

  const customer = orderCustomer(order);
  const { shippingInfo: ship } = order;

  const changeStatus = async (status: OrderStatus) => {
    try {
      await updateStatus({ id: order._id, status }).unwrap();
      notify(`Order marked as ${status.toLowerCase()}`);
    } catch (err) {
      notify(getErrorMessage(err), 'error');
    }
  };

  const remove = async () => {
    try {
      await deleteOrder(order._id).unwrap();
      notify(`Deleted order ${shortId(order._id)}`);
      navigate('/admin/orders', { replace: true });
    } catch (err) {
      notify(getErrorMessage(err), 'error');
      setConfirmingDelete(false);
    }
  };

  return (
    <>
      {back}
      <PageTitle
        title={
          <Stack direction="row" spacing={1.5} component="span" sx={{ alignItems: 'center', flexWrap: 'wrap' }}>
            <span>Order {shortId(order._id)}</span>
            <StatusChip status={order.orderStatus} size="medium" />
          </Stack>
        }
        subtitle={`Placed ${formatDateTime(order.createdAt)}`}
        action={
          <Button color="error" variant="outlined" startIcon={<DeleteOutlineRoundedIcon />} onClick={() => setConfirmingDelete(true)}>
            Delete order
          </Button>
        }
      />

      <Grid container spacing={2.5}>
        <Grid size={{ xs: 12, md: 7, lg: 8 }}>
          <Stack spacing={2.5}>
            <Section title={`Items (${itemCount(order)})`}>
              <Stack divider={<Divider flexItem />}>
                {order.orderItems.map((item) => (
                  <Stack key={item._id ?? item.product} direction="row" spacing={2} sx={{ py: 1.5, alignItems: 'center' }}>
                    <ProductImage src={item.image} alt="" sx={{ width: 64, flexShrink: 0 }} />
                    <Stack sx={{ flex: 1, minWidth: 0 }}>
                      <Link component={RouterLink} to={`/products/${item.product}`} color="textPrimary" sx={{ fontWeight: 600 }}>
                        {item.name}
                      </Link>
                      <Typography variant="body2" color="textSecondary">
                        {item.quantity} × {formatPrice(item.price)}
                      </Typography>
                    </Stack>
                    <Typography sx={{ fontWeight: 600, fontVariantNumeric: 'tabular-nums' }}>
                      {formatPrice(item.price * item.quantity)}
                    </Typography>
                  </Stack>
                ))}
              </Stack>
              <Divider sx={{ my: 1.5 }} />
              <Stack spacing={1}>
                <Row label="Items" value={formatPrice(order.itemsPrice)} />
                <Row label="Shipping" value={order.shippingPrice === 0 ? 'Free' : formatPrice(order.shippingPrice)} />
                <Row label="GST" value={formatPrice(order.taxPrice)} />
                <Divider />
                <Row label="Total" value={formatPrice(order.totalPrice)} strong />
              </Stack>
            </Section>
          </Stack>
        </Grid>

        <Grid size={{ xs: 12, md: 5, lg: 4 }}>
          <Stack spacing={2.5}>
            <Section title="Status">
              <OrderStatusControl order={order} saving={updating} onChange={changeStatus} />
            </Section>

            <Section title="Customer">
              {customer ? (
                <>
                  <Typography sx={{ fontWeight: 600 }}>{customer.name}</Typography>
                  <Link href={`mailto:${customer.email}`} color="textSecondary">
                    {customer.email}
                  </Link>
                </>
              ) : (
                <Typography color="textSecondary">This customer's account was deleted.</Typography>
              )}
            </Section>

            <Section title="Shipping address">
              <Typography>{ship.address}</Typography>
              <Typography>
                {ship.city}, {ship.state} {ship.pinCode}
              </Typography>
              <Typography>{ship.country}</Typography>
              <Typography color="textSecondary" sx={{ mt: 1 }}>
                Phone: {ship.phoneNo}
              </Typography>
            </Section>

            <Section title="Payment">
              <Stack spacing={1}>
                <Row label="Method" value={paymentMethodLabel(order)} />
                <Row label="Status" value={<PaymentChip status={order.paymentInfo.status} />} />
                <Row
                  label="Reference"
                  value={
                    <Typography variant="body2" sx={{ wordBreak: 'break-all' }}>
                      {order.paymentInfo.id}
                    </Typography>
                  }
                />
                {order.paidAt && <Row label="Paid" value={formatDateTime(order.paidAt)} />}
                {order.deliveredAt && <Row label="Delivered" value={formatDateTime(order.deliveredAt)} />}
              </Stack>
            </Section>
          </Stack>
        </Grid>
      </Grid>

      <ConfirmDialog
        open={confirmingDelete}
        title="Delete order?"
        description={`Order ${shortId(order._id)} will be removed for the customer too. Stock is not given back. This can't be undone.`}
        confirmLabel="Delete"
        destructive
        loading={deleting}
        onConfirm={remove}
        onClose={() => setConfirmingDelete(false)}
      />
    </>
  );
}
