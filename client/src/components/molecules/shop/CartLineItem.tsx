import IconButton from '@mui/material/IconButton';
import Link from '@mui/material/Link';
import Stack from '@mui/material/Stack';
import Tooltip from '@mui/material/Tooltip';
import Typography from '@mui/material/Typography';
import DeleteOutlineRoundedIcon from '@mui/icons-material/DeleteOutlineRounded';
import { Link as RouterLink } from 'react-router';
import { Price } from '../../atoms/Price';
import { ProductImage } from '../../atoms/ProductImage';
import { QuantitySelector } from '../QuantitySelector';
import { formatPrice } from '../../../lib/format';
import type { CartItem } from '../../../types';

type Props = {
  item: CartItem;
  onQuantityChange: (quantity: number) => void;
  onRemove: () => void;
};

export function CartLineItem({ item, onQuantityChange, onRemove }: Props) {
  return (
    <Stack direction="row" spacing={2} sx={{ py: 2 }} data-testid="cart-item">
      <Link component={RouterLink} to={`/products/${item.productId}`} sx={{ width: { xs: 80, sm: 104 }, flexShrink: 0 }}>
        <ProductImage src={item.image} alt={item.name} />
      </Link>
      <Stack sx={{ flex: 1, minWidth: 0 }} spacing={1}>
        <Stack direction="row" spacing={1} sx={{ justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <div style={{ minWidth: 0 }}>
            <Link component={RouterLink} to={`/products/${item.productId}`} color="textPrimary" sx={{ fontWeight: 600 }}>
              {item.name}
            </Link>
            <Typography variant="body2" color="textSecondary">
              {formatPrice(item.price)} each
            </Typography>
          </div>
          <Tooltip title="Remove">
            <IconButton aria-label={`Remove ${item.name}`} onClick={onRemove} size="small">
              <DeleteOutlineRoundedIcon fontSize="small" />
            </IconButton>
          </Tooltip>
        </Stack>
        <Stack direction="row" sx={{ justifyContent: 'space-between', alignItems: 'center' }}>
          <QuantitySelector value={item.quantity} max={Math.max(item.stock, item.quantity)} onChange={onQuantityChange} label={`Quantity of ${item.name}`} />
          <Price value={item.price * item.quantity} />
        </Stack>
        {item.stock > 0 && item.stock <= 5 && (
          <Typography variant="caption" color="warning">
            Only {item.stock} in stock
          </Typography>
        )}
      </Stack>
    </Stack>
  );
}
