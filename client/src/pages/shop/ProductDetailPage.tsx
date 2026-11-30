import Breadcrumbs from '@mui/material/Breadcrumbs';
import Button from '@mui/material/Button';
import Divider from '@mui/material/Divider';
import Grid from '@mui/material/Grid';
import Link from '@mui/material/Link';
import Skeleton from '@mui/material/Skeleton';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import Alert from '@mui/material/Alert';
import Inventory2OutlinedIcon from '@mui/icons-material/Inventory2Outlined';
import { Link as RouterLink, useParams } from 'react-router';
import { ProductGallery } from '../../components/organisms/shop/ProductGallery';
import { PurchasePanel } from '../../components/organisms/shop/PurchasePanel';
import { ReviewsSection } from '../../components/organisms/shop/ReviewsSection';
import { ProductGrid } from '../../components/organisms/ProductGrid';
import { EmptyState } from '../../components/molecules/EmptyState';
import { useGetProductQuery, useGetProductsQuery } from '../../services/productsApi';
import { getErrorMessage, isStatus } from '../../lib/errors';

function DetailSkeleton() {
  return (
    <Grid container spacing={5}>
      <Grid size={{ xs: 12, md: 6 }}>
        <Skeleton variant="rounded" sx={{ aspectRatio: '1 / 1', height: 'auto' }} />
      </Grid>
      <Grid size={{ xs: 12, md: 6 }}>
        <Skeleton width="30%" />
        <Skeleton width="80%" height={48} />
        <Skeleton width="40%" />
        <Skeleton width="35%" height={56} sx={{ mt: 2 }} />
        <Skeleton variant="rounded" height={48} sx={{ mt: 3 }} />
        <Skeleton height={120} sx={{ mt: 2 }} />
      </Grid>
    </Grid>
  );
}

export default function ProductDetailPage() {
  const { id = '' } = useParams();
  const { data: product, isLoading, error, refetch } = useGetProductQuery(id);
  const { data: similar } = useGetProductsQuery(
    { category: product?.category, limit: 5, sort: 'rating' },
    { skip: !product },
  );

  if (isLoading) return <DetailSkeleton />;

  if (error || !product) {
    if (isStatus(error, 404) || isStatus(error, 400)) {
      return (
        <EmptyState
          icon={<Inventory2OutlinedIcon />}
          title="Product not found"
          description="It may have been removed, or the link is wrong."
          action={
            <Button variant="contained" component={RouterLink} to="/products">
              Browse products
            </Button>
          }
        />
      );
    }
    return (
      <Alert severity="error" action={<Button color="inherit" onClick={refetch}>Retry</Button>}>
        {getErrorMessage(error)}
      </Alert>
    );
  }

  const others = similar?.products.filter((p) => p._id !== product._id).slice(0, 4) ?? [];

  return (
    <Stack spacing={6}>
      <div>
        <Breadcrumbs sx={{ mb: 3 }}>
          <Link component={RouterLink} to="/" color="textSecondary">
            Home
          </Link>
          <Link component={RouterLink} to={`/products?category=${encodeURIComponent(product.category)}`} color="textSecondary">
            {product.category}
          </Link>
          <Typography color="textPrimary" noWrap sx={{ maxWidth: 260 }}>
            {product.name}
          </Typography>
        </Breadcrumbs>
        <Grid container spacing={{ xs: 3, md: 6 }}>
          <Grid size={{ xs: 12, md: 6 }}>
            <ProductGallery key={product._id} images={product.images} name={product.name} />
          </Grid>
          <Grid size={{ xs: 12, md: 6 }}>
            <PurchasePanel key={product._id} product={product} />
          </Grid>
        </Grid>
      </div>

      <Divider />
      <ReviewsSection product={product} />

      {others.length > 0 && (
        <>
          <Divider />
          <section>
            <Typography variant="h5" component="h2" gutterBottom>
              You may also like
            </Typography>
            <ProductGrid products={others} columns={{ xs: 6, md: 3 }} />
          </section>
        </>
      )}
    </Stack>
  );
}
