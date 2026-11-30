import Chip from '@mui/material/Chip';
import { LOW_STOCK } from '../../lib/constants';

export function StockBadge({ stock }: { stock: number }) {
  if (stock <= 0) return <Chip label="Out of stock" color="error" size="small" variant="outlined" />;
  if (stock <= LOW_STOCK) return <Chip label={`Only ${stock} left`} color="warning" size="small" variant="outlined" />;
  return <Chip label="In stock" color="success" size="small" variant="outlined" />;
}
