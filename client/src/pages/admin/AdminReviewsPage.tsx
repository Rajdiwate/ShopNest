import { useState } from 'react';
import Alert from '@mui/material/Alert';
import Autocomplete from '@mui/material/Autocomplete';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Chip from '@mui/material/Chip';
import Divider from '@mui/material/Divider';
import IconButton from '@mui/material/IconButton';
import Skeleton from '@mui/material/Skeleton';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Tooltip from '@mui/material/Tooltip';
import Typography from '@mui/material/Typography';
import DeleteOutlineRoundedIcon from '@mui/icons-material/DeleteOutlineRounded';
import OpenInNewRoundedIcon from '@mui/icons-material/OpenInNewRounded';
import RateReviewOutlinedIcon from '@mui/icons-material/RateReviewOutlined';
import { Link as RouterLink, useSearchParams } from 'react-router';
import { PageTitle } from '../../components/atoms/PageTitle';
import { ProductImage } from '../../components/atoms/ProductImage';
import { RatingStars } from '../../components/atoms/RatingStars';
import { ConfirmDialog } from '../../components/molecules/ConfirmDialog';
import { EmptyState } from '../../components/molecules/EmptyState';
import { ReviewItem } from '../../components/molecules/ReviewItem';
import { useDeleteReviewMutation, useGetProductQuery, useGetProductsQuery, useGetReviewsQuery } from '../../services/productsApi';
import { useNotify } from '../../hooks/useNotify';
import { getErrorMessage } from '../../lib/errors';
import { useDebouncedValue } from './useDebouncedValue';
import type { Product, Review } from '../../types';

export default function AdminReviewsPage() {
  const notify = useNotify();
  const [params, setParams] = useSearchParams();
  const productId = params.get('product') ?? '';
  const [input, setInput] = useState('');
  const keyword = useDebouncedValue(input.trim(), 300);
  const [toDelete, setToDelete] = useState<Review | null>(null);

  const search = useGetProductsQuery({ keyword: keyword || undefined, limit: 10 });
  const topReviewed = useGetProductsQuery({ sort: 'rating', limit: 8 }, { skip: Boolean(productId) });
  const { data: product } = useGetProductQuery(productId, { skip: !productId });
  const reviews = useGetReviewsQuery(productId, { skip: !productId });
  const [deleteReview, { isLoading: deleting }] = useDeleteReviewMutation();

  // Keep the chosen product among the options, so the Autocomplete can show it.
  const results = search.data?.products ?? [];
  const options = product && !results.some((p) => p._id === product._id) ? [product, ...results] : results;

  const choose = (next: Product | null) => {
    setParams(next ? { product: next._id } : {}, { replace: true });
  };

  const confirmDelete = async () => {
    if (!toDelete || !productId) return;
    try {
      await deleteReview({ productId, reviewId: toDelete._id }).unwrap();
      notify(`Deleted ${toDelete.name}'s review`);
      setToDelete(null);
    } catch (err) {
      notify(getErrorMessage(err), 'error');
    }
  };

  return (
    <>
      <PageTitle title="Reviews" subtitle="Find a product to read and moderate its reviews" />

      <Card sx={{ mb: 2.5 }}>
        <CardContent>
          <Autocomplete
            options={options}
            value={productId ? (product ?? null) : null}
            onChange={(_, value) => choose(value)}
            inputValue={input}
            onInputChange={(_, value) => setInput(value)}
            getOptionLabel={(option) => option.name}
            isOptionEqualToValue={(option, value) => option._id === value._id}
            filterOptions={(x) => x}
            loading={search.isFetching}
            noOptionsText={keyword ? 'No matching products' : 'Type to search products'}
            renderOption={({ key, ...props }, option) => (
              <li key={key} {...props}>
                <Stack direction="row" spacing={1.5} sx={{ alignItems: 'center', width: '100%' }}>
                  <ProductImage src={option.images[0]?.url} alt="" sx={{ width: 36, flexShrink: 0 }} />
                  <Typography variant="body2" sx={{ flex: 1 }} noWrap>
                    {option.name}
                  </Typography>
                  <Typography variant="caption" color="textSecondary">
                    {option.numOfReviews} reviews
                  </Typography>
                </Stack>
              </li>
            )}
            renderInput={(inputParams) => <TextField {...inputParams} label="Product" placeholder="Search products" />}
          />
          {!productId && topReviewed.data && topReviewed.data.products.length > 0 && (
            <Stack direction="row" spacing={1} sx={{ mt: 2, flexWrap: 'wrap', rowGap: 1, alignItems: 'center' }}>
              <Typography variant="body2" color="textSecondary">
                Top rated:
              </Typography>
              {topReviewed.data.products.map((p) => (
                <Chip key={p._id} label={p.name} onClick={() => choose(p)} variant="outlined" size="small" />
              ))}
            </Stack>
          )}
        </CardContent>
      </Card>

      {!productId ? (
        <Card>
          <EmptyState icon={<RateReviewOutlinedIcon />} title="Pick a product" description="Its reviews appear here, newest last, ready to moderate." />
        </Card>
      ) : (
        <Card>
          <CardContent>
            {product ? (
              <Stack direction="row" spacing={2} sx={{ alignItems: 'center', mb: 1 }}>
                <ProductImage src={product.images[0]?.url} alt="" sx={{ width: 64, flexShrink: 0 }} />
                <Stack sx={{ flex: 1, minWidth: 0 }}>
                  <Typography variant="h6" component="h2" noWrap>
                    {product.name}
                  </Typography>
                  <RatingStars value={product.ratings} count={product.numOfReviews} />
                </Stack>
                <Button
                  component={RouterLink}
                  to={`/products/${product._id}`}
                  target="_blank"
                  endIcon={<OpenInNewRoundedIcon />}
                  sx={{ display: { xs: 'none', sm: 'inline-flex' } }}
                >
                  View in store
                </Button>
              </Stack>
            ) : (
              <Skeleton height={64} />
            )}
            <Divider />
            {reviews.error ? (
              <Alert severity="error" sx={{ mt: 2 }}>
                {getErrorMessage(reviews.error)}
              </Alert>
            ) : reviews.isLoading ? (
              <Stack spacing={1} sx={{ mt: 2 }}>
                {Array.from({ length: 3 }, (_, i) => (
                  <Skeleton key={i} height={64} />
                ))}
              </Stack>
            ) : reviews.data && reviews.data.length > 0 ? (
              <Stack divider={<Divider flexItem />}>
                {reviews.data.map((review) => (
                  <Stack key={review._id} direction="row" spacing={1} sx={{ alignItems: 'flex-start' }}>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <ReviewItem review={review} />
                    </div>
                    <Tooltip title="Delete review">
                      <IconButton color="error" onClick={() => setToDelete(review)} aria-label={`Delete ${review.name}'s review`} sx={{ mt: 2 }}>
                        <DeleteOutlineRoundedIcon fontSize="small" />
                      </IconButton>
                    </Tooltip>
                  </Stack>
                ))}
              </Stack>
            ) : (
              <EmptyState icon={<RateReviewOutlinedIcon />} title="No reviews yet" description="Nobody has reviewed this product." />
            )}
          </CardContent>
        </Card>
      )}

      <ConfirmDialog
        open={toDelete != null}
        title="Delete review?"
        description={`${toDelete?.name ?? 'This'}'s review will be removed and the product's rating recalculated. This can't be undone.`}
        confirmLabel="Delete"
        destructive
        loading={deleting}
        onConfirm={confirmDelete}
        onClose={() => setToDelete(null)}
      />
    </>
  );
}
