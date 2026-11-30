import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import LinearProgress from '@mui/material/LinearProgress';
import Skeleton from '@mui/material/Skeleton';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { ORDER_STATUSES } from '../../../lib/constants';
import { formatPrice } from '../../../lib/format';
import { normalizeStatus } from './orderHelpers';
import type { Order, OrderStatus } from '../../../types';

const COLORS: Record<OrderStatus, 'warning' | 'info' | 'success'> = {
  Processing: 'warning',
  Shipped: 'info',
  Delivered: 'success',
};

export function OrdersByStatus({ orders, loading }: { orders?: Order[]; loading?: boolean }) {
  const total = orders?.length ?? 0;
  const rows = ORDER_STATUSES.map((status) => {
    const matching = orders?.filter((o) => normalizeStatus(o.orderStatus) === status) ?? [];
    return { status, count: matching.length, amount: matching.reduce((sum, o) => sum + o.totalPrice, 0) };
  });

  return (
    <Card sx={{ height: '100%' }}>
      <CardContent>
        <Typography variant="h6" component="h2" gutterBottom>
          Orders by status
        </Typography>
        <Stack spacing={2.5} sx={{ mt: 2 }}>
          {rows.map(({ status, count, amount }) => (
            <div key={status}>
              <Stack direction="row" sx={{ justifyContent: 'space-between', mb: 0.75 }}>
                <Typography sx={{ fontWeight: 500 }}>{status}</Typography>
                {loading ? (
                  <Skeleton width={90} />
                ) : (
                  <Typography color="textSecondary" sx={{ fontVariantNumeric: 'tabular-nums' }}>
                    {count} · {formatPrice(amount)}
                  </Typography>
                )}
              </Stack>
              <LinearProgress
                variant={loading ? 'indeterminate' : 'determinate'}
                value={total ? (count / total) * 100 : 0}
                color={COLORS[status]}
                aria-label={`${status} orders`}
                sx={{ height: 8, borderRadius: 999 }}
              />
            </div>
          ))}
        </Stack>
      </CardContent>
    </Card>
  );
}
