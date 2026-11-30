import { useState } from 'react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Divider from '@mui/material/Divider';
import Grid from '@mui/material/Grid';
import LinearProgress from '@mui/material/LinearProgress';
import Rating from '@mui/material/Rating';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import RateReviewOutlinedIcon from '@mui/icons-material/RateReviewOutlined';
import { Link as RouterLink, useLocation } from 'react-router';
import { ReviewItem } from '../../molecules/ReviewItem';
import { ReviewDialog } from './ReviewDialog';
import { useAuth } from '../../../hooks/useAuth';
import type { Product } from '../../../types';

export function ReviewsSection({ product }: { product: Product }) {
  const { user } = useAuth();
  const location = useLocation();
  const [open, setOpen] = useState(false);
  const reviews = product.reviews ?? [];
  const own = user ? reviews.find((r) => r.user === user._id) : undefined;
  const ordered = own ? [own, ...reviews.filter((r) => r !== own)] : reviews;

  const counts = [5, 4, 3, 2, 1].map((stars) => ({
    stars,
    count: reviews.filter((r) => Math.round(r.rating) === stars).length,
  }));

  return (
    <Box id="reviews" component="section" sx={{ scrollMarginTop: 96 }}>
      <Typography variant="h5" component="h2" gutterBottom>
        Customer reviews
      </Typography>
      <Grid container spacing={4}>
        <Grid size={{ xs: 12, md: 4 }}>
          <Card>
            <CardContent>
              <Stack direction="row" spacing={1.5} sx={{ alignItems: 'baseline' }}>
                <Typography variant="h3" component="p">
                  {product.ratings.toFixed(1)}
                </Typography>
                <Typography color="textSecondary">out of 5</Typography>
              </Stack>
              <Rating value={product.ratings} precision={0.5} readOnly />
              <Typography variant="body2" color="textSecondary" gutterBottom>
                {product.numOfReviews} {product.numOfReviews === 1 ? 'review' : 'reviews'}
              </Typography>
              <Stack spacing={0.75} sx={{ my: 2 }}>
                {counts.map(({ stars, count }) => (
                  <Stack key={stars} direction="row" spacing={1} sx={{ alignItems: 'center' }}>
                    <Typography variant="body2" sx={{ width: 24 }}>
                      {stars}★
                    </Typography>
                    <LinearProgress
                      variant="determinate"
                      value={reviews.length ? (count / reviews.length) * 100 : 0}
                      sx={{ flex: 1, height: 8, borderRadius: 4 }}
                    />
                    <Typography variant="body2" color="textSecondary" sx={{ width: 20, textAlign: 'right' }}>
                      {count}
                    </Typography>
                  </Stack>
                ))}
              </Stack>
              {user ? (
                <Button fullWidth variant="outlined" startIcon={<RateReviewOutlinedIcon />} onClick={() => setOpen(true)}>
                  {own ? 'Edit your review' : 'Write a review'}
                </Button>
              ) : (
                <Button
                  fullWidth
                  variant="outlined"
                  component={RouterLink}
                  to={`/login?redirect=${encodeURIComponent(location.pathname)}`}
                >
                  Sign in to write a review
                </Button>
              )}
            </CardContent>
          </Card>
        </Grid>
        <Grid size={{ xs: 12, md: 8 }}>
          {ordered.length === 0 ? (
            <Typography color="textSecondary" sx={{ py: 2 }}>
              No reviews yet. Be the first to share what you think.
            </Typography>
          ) : (
            <Stack divider={<Divider flexItem />}>
              {ordered.map((review) => (
                <ReviewItem key={review._id} review={review} isOwn={review === own} />
              ))}
            </Stack>
          )}
        </Grid>
      </Grid>
      {open && <ReviewDialog open={open} onClose={() => setOpen(false)} productId={product._id} existing={own} />}
    </Box>
  );
}
