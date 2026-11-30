import Chip from '@mui/material/Chip';

/** The payment status the order stores ("Paid", "Pending", …). */
export function PaymentChip({ status }: { status: string }) {
  const paid = /^(paid|succeeded)$/i.test(status);
  return <Chip label={status || 'Unknown'} size="small" color={paid ? 'success' : 'default'} variant={paid ? 'outlined' : 'filled'} />;
}
