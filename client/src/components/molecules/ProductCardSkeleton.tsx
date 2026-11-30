import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Skeleton from '@mui/material/Skeleton';

export function ProductCardSkeleton() {
  return (
    <Card sx={{ height: '100%' }}>
      <Skeleton variant="rectangular" sx={{ aspectRatio: '1 / 1', height: 'auto' }} />
      <CardContent>
        <Skeleton width="40%" />
        <Skeleton width="90%" height={28} />
        <Skeleton width="60%" />
        <Skeleton width="35%" height={32} sx={{ mt: 1 }} />
      </CardContent>
    </Card>
  );
}
