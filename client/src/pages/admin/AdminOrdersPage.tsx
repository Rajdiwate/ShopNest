import { useState } from 'react';
import Alert from '@mui/material/Alert';
import Card from '@mui/material/Card';
import Skeleton from '@mui/material/Skeleton';
import Stack from '@mui/material/Stack';
import Tab from '@mui/material/Tab';
import TablePagination from '@mui/material/TablePagination';
import Tabs from '@mui/material/Tabs';
import ReceiptLongOutlinedIcon from '@mui/icons-material/ReceiptLongOutlined';
import { PageTitle } from '../../components/atoms/PageTitle';
import { ConfirmDialog } from '../../components/molecules/ConfirmDialog';
import { EmptyState } from '../../components/molecules/EmptyState';
import { OrdersTable } from '../../components/organisms/admin/OrdersTable';
import { normalizeStatus } from '../../components/organisms/admin/orderHelpers';
import { useDeleteOrderMutation, useGetAllOrdersQuery } from '../../services/ordersApi';
import { useNotify } from '../../hooks/useNotify';
import { ORDER_STATUSES } from '../../lib/constants';
import { formatPrice, shortId } from '../../lib/format';
import { getErrorMessage } from '../../lib/errors';
import type { Order, OrderStatus } from '../../types';

type Filter = 'All' | OrderStatus;

export default function AdminOrdersPage() {
  const notify = useNotify();
  const { data, isLoading, error } = useGetAllOrdersQuery();
  const [deleteOrder, { isLoading: deleting }] = useDeleteOrderMutation();
  const [filter, setFilter] = useState<Filter>('All');
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [toDelete, setToDelete] = useState<Order | null>(null);

  const orders = data?.orders ?? [];
  const countOf = (status: Filter) =>
    status === 'All' ? orders.length : orders.filter((o) => normalizeStatus(o.orderStatus) === status).length;
  const visible = filter === 'All' ? orders : orders.filter((o) => normalizeStatus(o.orderStatus) === filter);
  const lastPage = Math.max(0, Math.ceil(visible.length / rowsPerPage) - 1);
  const currentPage = Math.min(page, lastPage);
  const rows = visible.slice(currentPage * rowsPerPage, currentPage * rowsPerPage + rowsPerPage);

  const confirmDelete = async () => {
    if (!toDelete) return;
    try {
      await deleteOrder(toDelete._id).unwrap();
      notify(`Deleted order ${shortId(toDelete._id)}`);
      setToDelete(null);
    } catch (err) {
      notify(getErrorMessage(err), 'error');
    }
  };

  return (
    <>
      <PageTitle
        title="Orders"
        subtitle={data ? `${orders.length} orders · ${formatPrice(data.totalAmount)} in total` : 'Every order placed in the store'}
      />

      <Card>
        <Tabs
          value={filter}
          onChange={(_, value: Filter) => {
            setFilter(value);
            setPage(0);
          }}
          variant="scrollable"
          allowScrollButtonsMobile
          sx={{ px: 1, borderBottom: 1, borderColor: 'divider' }}
        >
          {(['All', ...ORDER_STATUSES] as Filter[]).map((status) => (
            <Tab key={status} value={status} label={isLoading ? status : `${status} (${countOf(status)})`} />
          ))}
        </Tabs>

        {error ? (
          <Alert severity="error" sx={{ m: 2 }}>
            {getErrorMessage(error)}
          </Alert>
        ) : isLoading ? (
          <Stack spacing={1} sx={{ p: 2 }}>
            {Array.from({ length: 6 }, (_, i) => (
              <Skeleton key={i} height={44} />
            ))}
          </Stack>
        ) : visible.length === 0 ? (
          <EmptyState
            icon={<ReceiptLongOutlinedIcon />}
            title={filter === 'All' ? 'No orders yet' : `No ${filter.toLowerCase()} orders`}
            description={filter === 'All' ? 'Orders appear here as soon as customers check out.' : undefined}
          />
        ) : (
          <>
            <OrdersTable orders={rows} onDelete={setToDelete} />
            <TablePagination
              component="div"
              count={visible.length}
              page={currentPage}
              onPageChange={(_, next) => setPage(next)}
              rowsPerPage={rowsPerPage}
              onRowsPerPageChange={(e) => {
                setRowsPerPage(Number(e.target.value));
                setPage(0);
              }}
              rowsPerPageOptions={[10, 25, 50]}
            />
          </>
        )}
      </Card>

      <ConfirmDialog
        open={toDelete != null}
        title="Delete order?"
        description={`Order ${toDelete ? shortId(toDelete._id) : ''} will be removed for the customer too. Stock is not given back. This can't be undone.`}
        confirmLabel="Delete"
        destructive
        loading={deleting}
        onConfirm={confirmDelete}
        onClose={() => setToDelete(null)}
      />
    </>
  );
}
