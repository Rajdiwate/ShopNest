import Rating from '@mui/material/Rating';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { UserAvatar } from '../atoms/UserAvatar';
import type { Review } from '../../types';

export function ReviewItem({ review, isOwn }: { review: Review; isOwn?: boolean }) {
  return (
    <Stack direction="row" spacing={1.5} sx={{ py: 2 }}>
      <UserAvatar user={{ name: review.name }} size={36} />
      <div>
        <Stack direction="row" spacing={1} sx={{ alignItems: 'center', flexWrap: 'wrap' }}>
          <Typography sx={{ fontWeight: 600 }}>{review.name}</Typography>
          {isOwn && (
            <Typography variant="caption" color="primary" sx={{ fontWeight: 600 }}>
              Your review
            </Typography>
          )}
        </Stack>
        <Rating value={review.rating} readOnly size="small" />
        <Typography color="textSecondary" sx={{ whiteSpace: 'pre-line' }}>
          {review.comment}
        </Typography>
      </div>
    </Stack>
  );
}
