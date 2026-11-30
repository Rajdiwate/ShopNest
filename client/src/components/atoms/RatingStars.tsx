import Rating from '@mui/material/Rating';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';

type Props = { value: number; count?: number; size?: 'small' | 'medium' | 'large' };

export function RatingStars({ value, count, size = 'small' }: Props) {
  return (
    <Stack direction="row" spacing={0.75} sx={{ alignItems: 'center' }}>
      <Rating value={value} precision={0.5} readOnly size={size} aria-label={`Rated ${value.toFixed(1)} out of 5`} />
      {count != null && (
        <Typography variant="body2" color="textSecondary">
          {count > 0 ? `${value.toFixed(1)} (${count})` : 'No reviews'}
        </Typography>
      )}
    </Stack>
  );
}
