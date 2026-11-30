import Chip, { type ChipProps } from '@mui/material/Chip';

const COLORS: Record<string, ChipProps['color']> = {
  processing: 'warning',
  shipped: 'info',
  delivered: 'success',
};

/** An order status ("processing" or "Processing" both read the same). */
export function StatusChip({ status, size = 'small' }: { status: string; size?: ChipProps['size'] }) {
  const key = status.toLowerCase();
  const label = key.charAt(0).toUpperCase() + key.slice(1);
  return <Chip label={label} color={COLORS[key] ?? 'default'} size={size} variant="outlined" />;
}
