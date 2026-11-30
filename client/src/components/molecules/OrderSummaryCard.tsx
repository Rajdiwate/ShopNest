import type { ReactNode } from 'react';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Divider from '@mui/material/Divider';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { formatPrice } from '../../lib/format';
import { FREE_SHIPPING_FROM, type OrderPrices } from '../../lib/pricing';

type Props = { prices: OrderPrices; itemCount?: number; children?: ReactNode; title?: string; showFreeShippingHint?: boolean };

function Row({ label, value, strong }: { label: string; value: string; strong?: boolean }) {
  return (
    <Stack direction="row" sx={{ justifyContent: 'space-between' }}>
      <Typography color={strong ? "textPrimary" : "textSecondary"} sx={{ fontWeight: strong ? 700 : 400 }}>
        {label}
      </Typography>
      <Typography sx={{ fontWeight: strong ? 700 : 500, fontVariantNumeric: 'tabular-nums' }}>
        {value}
      </Typography>
    </Stack>
  );
}

export function OrderSummaryCard({ prices, itemCount, children, title = 'Order summary', showFreeShippingHint }: Props) {
  const remaining = FREE_SHIPPING_FROM - prices.itemsPrice;
  return (
    <Card>
      <CardContent>
        <Typography variant="h6" component="h2" gutterBottom>
          {title}
        </Typography>
        <Stack spacing={1.25}>
          <Row label={itemCount != null ? `Items (${itemCount})` : 'Items'} value={formatPrice(prices.itemsPrice)} />
          <Row label="Shipping" value={prices.shippingPrice === 0 ? 'Free' : formatPrice(prices.shippingPrice)} />
          <Row label="GST (18%)" value={formatPrice(prices.taxPrice)} />
          <Divider />
          <Row label="Total" value={formatPrice(prices.totalPrice)} strong />
        </Stack>
        {showFreeShippingHint && remaining > 0 && prices.itemsPrice > 0 && (
          <Typography variant="body2" color="textSecondary" sx={{ mt: 1.5 }}>
            Add {formatPrice(remaining)} more for free shipping.
          </Typography>
        )}
        {children && <Stack spacing={1} sx={{ mt: 2 }}>{children}</Stack>}
      </CardContent>
    </Card>
  );
}
