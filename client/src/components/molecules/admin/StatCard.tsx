import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import CardActionArea from '@mui/material/CardActionArea';
import CardContent from '@mui/material/CardContent';
import Skeleton from '@mui/material/Skeleton';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { Link as RouterLink } from 'react-router';

type Props = {
  label: string;
  value: ReactNode;
  icon: ReactNode;
  loading?: boolean;
  to?: string;
  hint?: ReactNode;
  tone?: 'primary' | 'warning';
};

export function StatCard({ label, value, icon, loading, to, hint, tone = 'primary' }: Props) {
  const content = (
    <CardContent>
      <Stack direction="row" spacing={2} sx={{ alignItems: 'center', justifyContent: 'space-between' }}>
        <Typography variant="body2" color="textSecondary">
          {label}
        </Typography>
        <Box
          sx={{
            width: 36,
            height: 36,
            flexShrink: 0,
            borderRadius: '10px',
            display: 'grid',
            placeItems: 'center',
            bgcolor: tone === 'warning' ? 'warning.main' : 'primary.main',
            color: tone === 'warning' ? 'warning.contrastText' : 'primary.contrastText',
            '& svg': { fontSize: 20 },
          }}
        >
          {icon}
        </Box>
      </Stack>
      <Typography
        variant="h5"
        component="p"
        sx={{ mt: 1, fontWeight: 700, fontVariantNumeric: 'tabular-nums', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}
      >
        {loading ? <Skeleton width={80} /> : value}
      </Typography>
      {hint && (
        <Typography variant="caption" color="textSecondary">
          {hint}
        </Typography>
      )}
    </CardContent>
  );
  return (
    <Card sx={{ height: '100%' }}>
      {to ? (
        <CardActionArea component={RouterLink} to={to} sx={{ height: '100%' }}>
          {content}
        </CardActionArea>
      ) : (
        content
      )}
    </Card>
  );
}
