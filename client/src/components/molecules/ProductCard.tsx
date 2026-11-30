import Card from '@mui/material/Card';
import CardActionArea from '@mui/material/CardActionArea';
import CardContent from '@mui/material/CardContent';
import IconButton from '@mui/material/IconButton';
import Stack from '@mui/material/Stack';
import Tooltip from '@mui/material/Tooltip';
import Typography from '@mui/material/Typography';
import AddShoppingCartRoundedIcon from '@mui/icons-material/AddShoppingCartRounded';
import { Link as RouterLink } from 'react-router';
import { Price } from '../atoms/Price';
import { ProductImage } from '../atoms/ProductImage';
import { RatingStars } from '../atoms/RatingStars';
import { useAddToCart } from '../../hooks/useCart';
import type { Product } from '../../types';

export function ProductCard({ product }: { product: Product }) {
  const [addToCart, { isLoading }] = useAddToCart();
  const outOfStock = product.stock <= 0;

  return (
    <Card
      data-testid="product-card"
      sx={{
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        transition: 'border-color 150ms, transform 150ms',
        '&:hover': { borderColor: 'primary.main', transform: 'translateY(-2px)' },
      }}
    >
      <CardActionArea component={RouterLink} to={`/products/${product._id}`} sx={{ flexGrow: 1, alignItems: 'stretch' }}>
        <ProductImage src={product.images[0]?.url} alt={product.name} sx={{ borderRadius: 0, opacity: outOfStock ? 0.55 : 1 }} />
        <CardContent sx={{ pb: 1 }}>
          <Typography variant="caption" color="textSecondary" sx={{ textTransform: 'uppercase', letterSpacing: '0.06em' }}>
            {product.category}
          </Typography>
          <Typography
            variant="subtitle1"
            component="h3"
            sx={{ fontWeight: 600, lineHeight: 1.3, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden', minHeight: '2.6em' }}
          >
            {product.name}
          </Typography>
          <RatingStars value={product.ratings} count={product.numOfReviews} />
        </CardContent>
      </CardActionArea>
      <Stack direction="row" sx={{ px: 2, pb: 2, alignItems: 'center', justifyContent: 'space-between' }}>
        {outOfStock ? (
          <Typography variant="body2" color="error" sx={{ fontWeight: 600 }}>
            Out of stock
          </Typography>
        ) : (
          <Price value={product.price} variant="h6" component="p" />
        )}
        <Tooltip title={outOfStock ? 'Out of stock' : 'Add to cart'}>
          <span>
            <IconButton
              color="primary"
              aria-label={`Add ${product.name} to cart`}
              disabled={outOfStock || isLoading}
              onClick={() => addToCart(product._id)}
              sx={{ border: 1, borderColor: 'divider' }}
            >
              <AddShoppingCartRoundedIcon fontSize="small" />
            </IconButton>
          </span>
        </Tooltip>
      </Stack>
    </Card>
  );
}
