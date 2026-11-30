import IconButton from '@mui/material/IconButton';
import Stack from '@mui/material/Stack';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import Tooltip from '@mui/material/Tooltip';
import Typography from '@mui/material/Typography';
import DeleteOutlineRoundedIcon from '@mui/icons-material/DeleteOutlineRounded';
import VisibilityOutlinedIcon from '@mui/icons-material/VisibilityOutlined';
import { Link as RouterLink, useNavigate } from 'react-router';
import { StatusChip } from '../../atoms/StatusChip';
import { PaymentChip } from '../../atoms/admin/PaymentChip';
import { formatDate, formatPrice, shortId } from '../../../lib/format';
import { itemCount, orderCustomer } from './orderHelpers';
import type { Order } from '../../../types';

type Props = { orders: Order[]; onDelete?: (order: Order) => void; compact?: boolean };

/** Orders as rows; a row opens the order. With `onDelete`, rows get view and delete actions. */
export function OrdersTable({ orders, onDelete, compact }: Props) {
  const navigate = useNavigate();
  const hideOnSmall = { display: { xs: 'none', md: 'table-cell' } };

  return (
    <TableContainer>
      <Table size={compact ? 'small' : 'medium'}>
        <TableHead>
          <TableRow>
            <TableCell>Order</TableCell>
            <TableCell>Customer</TableCell>
            <TableCell sx={hideOnSmall}>Date</TableCell>
            {!compact && <TableCell sx={hideOnSmall} align="right">Items</TableCell>}
            <TableCell align="right">Total</TableCell>
            {!compact && <TableCell sx={hideOnSmall}>Payment</TableCell>}
            <TableCell>Status</TableCell>
            {onDelete && <TableCell align="right">Actions</TableCell>}
          </TableRow>
        </TableHead>
        <TableBody>
          {orders.map((order) => {
            const customer = orderCustomer(order);
            return (
              <TableRow
                key={order._id}
                hover
                onClick={() => navigate(`/admin/orders/${order._id}`)}
                sx={{ cursor: 'pointer', '&:last-child td': { borderBottom: 0 } }}
              >
                <TableCell sx={{ fontWeight: 600, fontVariantNumeric: 'tabular-nums', whiteSpace: 'nowrap' }}>{shortId(order._id)}</TableCell>
                <TableCell sx={{ maxWidth: 220 }}>
                  <Typography variant="body2" noWrap sx={{ fontWeight: 500 }}>
                    {customer?.name ?? 'Deleted account'}
                  </Typography>
                  {customer && (
                    <Typography variant="caption" color="textSecondary" noWrap component="p">
                      {customer.email}
                    </Typography>
                  )}
                </TableCell>
                <TableCell sx={{ ...hideOnSmall, whiteSpace: 'nowrap' }}>{formatDate(order.createdAt)}</TableCell>
                {!compact && <TableCell sx={hideOnSmall} align="right">{itemCount(order)}</TableCell>}
                <TableCell align="right" sx={{ fontWeight: 600, whiteSpace: 'nowrap', fontVariantNumeric: 'tabular-nums' }}>
                  {formatPrice(order.totalPrice)}
                </TableCell>
                {!compact && (
                  <TableCell sx={hideOnSmall}>
                    <PaymentChip status={order.paymentInfo.status} />
                  </TableCell>
                )}
                <TableCell>
                  <StatusChip status={order.orderStatus} />
                </TableCell>
                {onDelete && (
                  <TableCell align="right" onClick={(e) => e.stopPropagation()} sx={{ whiteSpace: 'nowrap' }}>
                    <Stack direction="row" sx={{ justifyContent: 'flex-end' }}>
                      <Tooltip title="View order">
                        <IconButton component={RouterLink} to={`/admin/orders/${order._id}`} aria-label={`View order ${shortId(order._id)}`} size="small">
                          <VisibilityOutlinedIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>
                      <Tooltip title="Delete order">
                        <IconButton onClick={() => onDelete(order)} aria-label={`Delete order ${shortId(order._id)}`} size="small" color="error">
                          <DeleteOutlineRoundedIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>
                    </Stack>
                  </TableCell>
                )}
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </TableContainer>
  );
}
