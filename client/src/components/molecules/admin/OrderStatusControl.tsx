import { useState } from 'react';
import Alert from '@mui/material/Alert';
import Button from '@mui/material/Button';
import Stack from '@mui/material/Stack';
import Step from '@mui/material/Step';
import StepLabel from '@mui/material/StepLabel';
import Stepper from '@mui/material/Stepper';
import Typography from '@mui/material/Typography';
import { ConfirmDialog } from '../ConfirmDialog';
import { ORDER_STATUSES } from '../../../lib/constants';
import { formatDateTime } from '../../../lib/format';
import { isAwaitingPayment } from '../../../lib/payments';
import { nextStatuses, normalizeStatus } from '../../organisms/admin/orderHelpers';
import type { Order, OrderStatus } from '../../../types';

type Props = { order: Order; saving?: boolean; onChange: (status: OrderStatus) => Promise<unknown> };

/** Shows where the order is and offers only forward moves, each confirmed (they can't be undone). */
export function OrderStatusControl({ order, saving, onChange }: Props) {
  const [pending, setPending] = useState<OrderStatus | null>(null);
  const current = normalizeStatus(order.orderStatus);
  const options = nextStatuses(order.orderStatus);
  // The API refuses to ship an online order that hasn't been paid.
  const unpaid = isAwaitingPayment(order);

  const confirm = async () => {
    if (!pending) return;
    try {
      await onChange(pending);
    } finally {
      setPending(null);
    }
  };

  return (
    <Stack spacing={2}>
      <Stepper activeStep={ORDER_STATUSES.indexOf(current) + (current === 'Delivered' ? 1 : 0)} alternativeLabel>
        {ORDER_STATUSES.map((status) => (
          <Step key={status}>
            <StepLabel>{status}</StepLabel>
          </Step>
        ))}
      </Stepper>
      {unpaid && <Alert severity="warning">Waiting for the customer to pay online. The order can ship once it's paid.</Alert>}
      {options.length > 0 ? (
        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1}>
          {options.map((status, index) => (
            <Button
              key={status}
              variant={index === 0 ? 'contained' : 'outlined'}
              onClick={() => setPending(status)}
              disabled={saving || unpaid}
              fullWidth
            >
              Mark as {status.toLowerCase()}
            </Button>
          ))}
        </Stack>
      ) : (
        <Typography color="success" sx={{ fontWeight: 600, textAlign: 'center' }}>
          Delivered{order.deliveredAt ? ` on ${formatDateTime(order.deliveredAt)}` : ''}
        </Typography>
      )}
      {current === 'Processing' && (
        <Typography variant="caption" color="textSecondary">
          Stock is taken from the products when the order leaves Processing.
        </Typography>
      )}
      <ConfirmDialog
        open={pending != null}
        title={`Mark as ${pending?.toLowerCase() ?? ''}?`}
        description={
          current === 'Processing'
            ? `The order moves to ${pending} and the items are taken from stock. This can't be undone.`
            : `The order moves to ${pending}. This can't be undone.`
        }
        confirmLabel={`Mark as ${pending?.toLowerCase() ?? ''}`}
        loading={saving}
        onConfirm={confirm}
        onClose={() => setPending(null)}
      />
    </Stack>
  );
}
