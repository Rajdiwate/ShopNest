import Alert from '@mui/material/Alert';
import AvatarGroup from '@mui/material/AvatarGroup';
import Avatar from '@mui/material/Avatar';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import CardActionArea from '@mui/material/CardActionArea';
import CardContent from '@mui/material/CardContent';
import Skeleton from '@mui/material/Skeleton';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import ChevronRightRoundedIcon from '@mui/icons-material/ChevronRightRounded';
import ReceiptLongOutlinedIcon from '@mui/icons-material/ReceiptLongOutlined';
import { Link as RouterLink } from 'react-router';
import { PageTitle } from '../../components/atoms/PageTitle';
import { Price } from '../../components/atoms/Price';
import Chip from '@mui/material/Chip';
import { StatusChip } from '../../components/atoms/StatusChip';
import { isAwaitingPayment } from '../../lib/payments';
import { EmptyState } from '../../components/molecules/EmptyState';
import { useGetMyOrdersQuery } from '../../services/ordersApi';
import { formatDate, shortId } from '../../lib/format';
import { getErrorMessage } from '../../lib/errors';

export default function MyOrdersPage() {
  const { data: orders, isLoading, error, refetch } = useGetMyOrdersQuery();

  if (error) {
    return (
      <Alert severity="error" action={<Button color="inherit" onClick={refetch}>Retry</Button>}>
        {getErrorMessage(error)}
      </Alert>
    );
  }

  return (
    <>
      <PageTitle title="My orders" subtitle={orders ? `${orders.length} ${orders.length === 1 ? 'order' : 'orders'}` : undefined} />
      {isLoading ? (
        <Stack spacing={2}>
          {Array.from({ length: 3 }, (_, i) => (
            <Skeleton key={i} variant="rounded" height={96} />
          ))}
        </Stack>
      ) : orders?.length === 0 ? (
        <EmptyState
          icon={<ReceiptLongOutlinedIcon />}
          title="No orders yet"
          description="When you place an order, you can follow it here."
          action={
            <Button variant="contained" component={RouterLink} to="/products">
              Start shopping
            </Button>
          }
        />
      ) : (
        <Stack spacing={2}>
          {orders?.map((order) => {
            const count = order.orderItems.reduce((sum, item) => sum + item.quantity, 0);
            return (
              <Card key={order._id} data-testid="order-row">
                <CardActionArea component={RouterLink} to={`/orders/${order._id}`}>
                  <CardContent>
                    <Stack direction="row" spacing={2} sx={{ alignItems: 'center' }}>
                      <AvatarGroup max={3} sx={{ display: { xs: 'none', sm: 'flex' }, '& .MuiAvatar-root': { width: 48, height: 48, bgcolor: 'action.hover' } }}>
                        {order.orderItems.map((item) => (
                          <Avatar key={item.product} src={item.image} alt={item.name} variant="rounded" slotProps={{ img: { style: { objectFit: 'contain' } } }} />
                        ))}
                      </AvatarGroup>
                      <Stack sx={{ flex: 1, minWidth: 0 }} spacing={0.5}>
                        <Stack direction="row" spacing={1} useFlexGap sx={{ alignItems: 'center', flexWrap: 'wrap' }}>
                          <Typography sx={{ fontWeight: 600 }}>{shortId(order._id)}</Typography>
                          <StatusChip status={order.orderStatus} />
                          {isAwaitingPayment(order) && <Chip label="Payment pending" size="small" color="warning" />}
                        </Stack>
                        <Typography variant="body2" color="textSecondary" noWrap>
                          {formatDate(order.createdAt)} · {count} {count === 1 ? 'item' : 'items'} · {order.orderItems.map((i) => i.name).join(', ')}
                        </Typography>
                      </Stack>
                      <Price value={order.totalPrice} />
                      <ChevronRightRoundedIcon sx={{ color: 'text.secondary' }} />
                    </Stack>
                  </CardContent>
                </CardActionArea>
              </Card>
            );
          })}
        </Stack>
      )}
    </>
  );
}
