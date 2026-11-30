import { useState } from 'react';
import Button from '@mui/material/Button';
import Divider from '@mui/material/Divider';
import Link from '@mui/material/Link';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import AddShoppingCartRoundedIcon from '@mui/icons-material/AddShoppingCartRounded';
import BoltRoundedIcon from '@mui/icons-material/BoltRounded';
import LocalShippingOutlinedIcon from '@mui/icons-material/LocalShippingOutlined';
import { Link as RouterLink, useNavigate } from 'react-router';
import { Price } from '../../atoms/Price';
import { RatingStars } from '../../atoms/RatingStars';
import { StockBadge } from '../../atoms/StockBadge';
import { QuantitySelector } from '../../molecules/QuantitySelector';
import { useAddToCart, useCart } from '../../../hooks/useCart';
import { formatPrice } from '../../../lib/format';
import { FREE_SHIPPING_FROM } from '../../../lib/pricing';
import type { Product } from '../../../types';

export function PurchasePanel({ product }: { product: Product }) {
  const [quantity, setQuantity] = useState(1);
  const [addToCart, { isLoading }] = useAddToCart();
  const { items } = useCart();
  const navigate = useNavigate();

  const inCart = items.find((item) => item.productId === product._id)?.quantity ?? 0;
  const available = Math.max(product.stock - inCart, 0);
  const outOfStock = product.stock <= 0;

  const buyNow = async () => {
    if (await addToCart(product._id, quantity, { silent: true })) navigate('/cart');
  };

  return (
    <Stack spacing={2}>
      <div>
        <Link component={RouterLink} to={`/products?category=${encodeURIComponent(product.category)}`} variant="overline" color="textSecondary">
          {product.category}
        </Link>
        <Typography variant="h4" component="h1" sx={{ mt: 0.5 }}>
          {product.name}
        </Typography>
        <Stack direction="row" spacing={1} sx={{ alignItems: 'center', mt: 1 }}>
          <RatingStars value={product.ratings} count={product.numOfReviews} />
          {product.numOfReviews > 0 && (
            <Link href="#reviews" variant="body2">
              Read reviews
            </Link>
          )}
        </Stack>
      </div>

      <Stack direction="row" spacing={1.5} sx={{ alignItems: 'center' }}>
        <Price value={product.price} variant="h4" component="p" />
        <StockBadge stock={product.stock} />
      </Stack>
      <Typography variant="body2" color="textSecondary">
        Inclusive of all taxes at checkout (18% GST).
      </Typography>

      <Divider />

      {!outOfStock && (
        <Stack spacing={1}>
          <Typography variant="subtitle2">Quantity</Typography>
          <QuantitySelector value={Math.min(quantity, Math.max(available, 1))} max={Math.max(available, 1)} onChange={setQuantity} disabled={available === 0} />
          {inCart > 0 && (
            <Typography variant="body2" color="textSecondary">
              {inCart} already in your cart{available === 0 ? ' (all available stock)' : ''}.
            </Typography>
          )}
        </Stack>
      )}

      <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5}>
        <Button
          size="large"
          variant="contained"
          startIcon={<AddShoppingCartRoundedIcon />}
          disabled={outOfStock || available === 0}
          loading={isLoading}
          onClick={async () => {
            if (await addToCart(product._id, Math.min(quantity, available))) setQuantity(1);
          }}
          sx={{ flex: 1 }}
        >
          {outOfStock ? 'Out of stock' : 'Add to cart'}
        </Button>
        <Button
          size="large"
          variant="outlined"
          color="secondary"
          startIcon={<BoltRoundedIcon />}
          disabled={outOfStock || available === 0 || isLoading}
          onClick={buyNow}
          sx={{ flex: 1 }}
        >
          Buy now
        </Button>
      </Stack>

      <Stack direction="row" spacing={1} sx={{ alignItems: 'center', color: 'text.secondary' }}>
        <LocalShippingOutlinedIcon fontSize="small" />
        <Typography variant="body2">
          {product.price >= FREE_SHIPPING_FROM ? 'Free shipping on this item.' : `Free shipping on orders over ${formatPrice(FREE_SHIPPING_FROM)}.`}
        </Typography>
      </Stack>

      <Divider />
      <div>
        <Typography variant="h6" component="h2" gutterBottom>
          About this product
        </Typography>
        <Typography color="textSecondary" sx={{ whiteSpace: 'pre-line' }}>
          {product.description}
        </Typography>
      </div>
    </Stack>
  );
}
