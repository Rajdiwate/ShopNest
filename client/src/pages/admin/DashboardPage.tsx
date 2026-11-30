import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Grid from '@mui/material/Grid';
import Skeleton from '@mui/material/Skeleton';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import Alert from '@mui/material/Alert';
import CurrencyRupeeRoundedIcon from '@mui/icons-material/CurrencyRupeeRounded';
import Inventory2OutlinedIcon from '@mui/icons-material/Inventory2Outlined';
import PeopleOutlineRoundedIcon from '@mui/icons-material/PeopleOutlineRounded';
import ReceiptLongOutlinedIcon from '@mui/icons-material/ReceiptLongOutlined';
import WarningAmberRoundedIcon from '@mui/icons-material/WarningAmberRounded';
import { Link as RouterLink } from 'react-router';
import { PageTitle } from '../../components/atoms/PageTitle';
import { StatCard } from '../../components/molecules/admin/StatCard';
import { OrdersByStatus } from '../../components/organisms/admin/OrdersByStatus';
import { OrdersTable } from '../../components/organisms/admin/OrdersTable';
import { normalizeStatus } from '../../components/organisms/admin/orderHelpers';
import { useGetAllOrdersQuery } from '../../services/ordersApi';
import { useGetProductsQuery } from '../../services/productsApi';
import { useGetUsersQuery } from '../../services/usersApi';
import { useAuth } from '../../hooks/useAuth';
import { formatPrice } from '../../lib/format';
import { getErrorMessage } from '../../lib/errors';

export default function DashboardPage() {
  const { user } = useAuth();
  const orders = useGetAllOrdersQuery();
  const products = useGetProductsQuery({ limit: 1 });
  const outOfStock = useGetProductsQuery({ maxStock: 0, limit: 1 });
  const users = useGetUsersQuery();

  const allOrders = orders.data?.orders ?? [];
  const processing = allOrders.filter((o) => normalizeStatus(o.orderStatus) === 'Processing').length;
  const firstError = orders.error ?? products.error ?? users.error;

  return (
    <>
      <PageTitle title="Dashboard" subtitle={`Welcome back${user ? `, ${user.name.split(' ')[0]}` : ''}. Here's how the store is doing.`} />

      {firstError && (
        <Alert severity="error" sx={{ mb: 3 }}>
          {getErrorMessage(firstError)}
        </Alert>
      )}

      <Box
        sx={{
          display: 'grid',
          gap: 2,
          gridTemplateColumns: { xs: '1fr 1fr', md: 'repeat(3, 1fr)', lg: '1.4fr repeat(4, 1fr)' },
          '& > :first-of-type': { gridColumn: { xs: '1 / -1', md: 'auto' } },
        }}
      >
        <StatCard
          label="Revenue"
          value={formatPrice(orders.data?.totalAmount ?? 0)}
          icon={<CurrencyRupeeRoundedIcon />}
          loading={orders.isLoading}
          hint="All orders, incl. tax"
        />
        <StatCard
          label="Orders"
          value={allOrders.length}
          icon={<ReceiptLongOutlinedIcon />}
          loading={orders.isLoading}
          to="/admin/orders"
          hint={orders.isLoading ? undefined : `${processing} to process`}
        />
        <StatCard
          label="Products"
          value={products.data?.productCount ?? 0}
          icon={<Inventory2OutlinedIcon />}
          loading={products.isLoading}
          to="/admin/products"
        />
        <StatCard
          label="Users"
          value={users.data?.length ?? 0}
          icon={<PeopleOutlineRoundedIcon />}
          loading={users.isLoading}
          to="/admin/users"
        />
        <StatCard
          label="Out of stock"
          value={outOfStock.data?.filteredProductsCount ?? 0}
          icon={<WarningAmberRoundedIcon />}
          loading={outOfStock.isLoading}
          tone="warning"
          to="/admin/products"
        />
      </Box>

      <Grid container spacing={2} sx={{ mt: 1 }}>
        <Grid size={{ xs: 12, lg: 4 }}>
          <OrdersByStatus orders={orders.data?.orders} loading={orders.isLoading} />
        </Grid>
        <Grid size={{ xs: 12, lg: 8 }}>
          <Card sx={{ height: '100%' }}>
            <CardContent sx={{ pb: 1 }}>
              <Stack direction="row" sx={{ justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
                <Typography variant="h6" component="h2">
                  Recent orders
                </Typography>
                <Button component={RouterLink} to="/admin/orders" size="small">
                  View all
                </Button>
              </Stack>
              {orders.isLoading ? (
                <Stack spacing={1}>
                  {Array.from({ length: 5 }, (_, i) => (
                    <Skeleton key={i} height={40} />
                  ))}
                </Stack>
              ) : allOrders.length === 0 ? (
                <Typography color="textSecondary" sx={{ py: 4, textAlign: 'center' }}>
                  No orders yet.
                </Typography>
              ) : (
                <OrdersTable orders={allOrders.slice(0, 5)} compact />
              )}
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </>
  );
}
