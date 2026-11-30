import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Divider from '@mui/material/Divider';
import Link from '@mui/material/Link';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { Link as RouterLink } from 'react-router';
import { Price } from '../../atoms/Price';
import { ProductImage } from '../../atoms/ProductImage';
import { formatPrice } from '../../../lib/format';

type Item = { product?: string; productId?: string; name: string; image: string; price: number; quantity: number };

export function OrderItemsList({ items, title = 'Items' }: { items: Item[]; title?: string }) {
  return (
    <Card>
      <CardContent>
        <Typography variant="h6" component="h2">
          {title}
        </Typography>
        <Stack divider={<Divider flexItem />}>
          {items.map((item) => {
            const id = item.product ?? item.productId;
            return (
              <Stack key={id} direction="row" spacing={2} sx={{ py: 1.5, alignItems: 'center' }}>
                <ProductImage src={item.image} alt={item.name} sx={{ width: 56, flexShrink: 0 }} />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <Link component={RouterLink} to={`/products/${id}`} color="textPrimary" sx={{ fontWeight: 500 }}>
                    {item.name}
                  </Link>
                  <Typography variant="body2" color="textSecondary">
                    {item.quantity} × {formatPrice(item.price)}
                  </Typography>
                </div>
                <Price value={item.price * item.quantity} />
              </Stack>
            );
          })}
        </Stack>
      </CardContent>
    </Card>
  );
}
