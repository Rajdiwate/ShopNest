import { useState } from 'react';
import Alert from '@mui/material/Alert';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import Rating from '@mui/material/Rating';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import { useCreateReviewMutation } from '../../../services/productsApi';
import { useNotify } from '../../../hooks/useNotify';
import { getErrorMessage } from '../../../lib/errors';
import type { Review } from '../../../types';

type Props = { open: boolean; onClose: () => void; productId: string; existing?: Review };

const LABELS: Record<number, string> = { 1: 'Poor', 2: 'Fair', 3: 'Good', 4: 'Very good', 5: 'Excellent' };

/** Write or edit the signed-in person's review (the API keeps one per person). */
export function ReviewDialog({ open, onClose, productId, existing }: Props) {
  const [rating, setRating] = useState<number | null>(existing?.rating ?? null);
  const [comment, setComment] = useState(existing?.comment ?? '');
  const [touched, setTouched] = useState(false);
  const [createReview, { isLoading, error, reset }] = useCreateReviewMutation();
  const notify = useNotify();

  const ratingError = touched && !rating;
  const commentError = touched && !comment.trim();

  const submit = async () => {
    setTouched(true);
    if (!rating || !comment.trim()) return;
    try {
      await createReview({ productId, rating, comment: comment.trim() }).unwrap();
      notify(existing ? 'Review updated' : 'Thanks for your review!');
      onClose();
    } catch {
      // The error shows in the dialog.
    }
  };

  return (
    <Dialog open={open} onClose={isLoading ? undefined : onClose} fullWidth maxWidth="sm" slotProps={{ transition: { onExited: reset } }}>
      <DialogTitle>{existing ? 'Edit your review' : 'Write a review'}</DialogTitle>
      <DialogContent>
        <Stack spacing={2.5} sx={{ pt: 1 }}>
          {error && <Alert severity="error">{getErrorMessage(error)}</Alert>}
          <div>
            <Typography variant="subtitle2" gutterBottom>
              Your rating
            </Typography>
            <Stack direction="row" spacing={1.5} sx={{ alignItems: 'center' }}>
              <Rating value={rating} onChange={(_, value) => setRating(value)} size="large" aria-label="Your rating" />
              <Typography color="textSecondary">{rating ? LABELS[rating] : ''}</Typography>
            </Stack>
            {ratingError && (
              <Typography variant="caption" color="error">
                Choose a rating
              </Typography>
            )}
          </div>
          <TextField
            label="Your review"
            multiline
            minRows={4}
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            error={commentError}
            helperText={commentError ? 'Tell others what you think' : `${comment.length}/1000`}
            slotProps={{ htmlInput: { maxLength: 1000 } }}
          />
        </Stack>
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2 }}>
        <Button onClick={onClose} color="inherit" disabled={isLoading}>
          Cancel
        </Button>
        <Button variant="contained" onClick={submit} loading={isLoading}>
          {existing ? 'Update review' : 'Submit review'}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
