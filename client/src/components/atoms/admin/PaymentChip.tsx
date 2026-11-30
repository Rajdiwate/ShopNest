import Chip, { type ChipProps } from '@mui/material/Chip';

const COLORS: Record<string, ChipProps['color']> = {
  paid: 'success',
  succeeded: 'success',
  'awaiting payment': 'warning',
};

/** The payment status the order stores: "Paid", "Pending" (cash on delivery) or "Awaiting payment". */
export function PaymentChip({ status }: { status: string }) {
  const color = COLORS[status.toLowerCase()] ?? 'default';
  return <Chip label={status || 'Unknown'} size="small" color={color} variant={color === 'success' ? 'outlined' : 'filled'} />;
}
