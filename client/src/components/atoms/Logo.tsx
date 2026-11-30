import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import ShoppingBagRoundedIcon from '@mui/icons-material/ShoppingBagRounded';
import { Link as RouterLink } from 'react-router';
import { APP_NAME } from '../../lib/constants';

export function Logo({ to = '/', compact = false }: { to?: string; compact?: boolean }) {
  return (
    <Box
      component={RouterLink}
      to={to}
      aria-label={`${APP_NAME} home`}
      sx={{ display: 'inline-flex', alignItems: 'center', gap: 1, color: 'text.primary', textDecoration: 'none' }}
    >
      <Box
        sx={{
          width: 34,
          height: 34,
          borderRadius: '10px',
          bgcolor: 'primary.main',
          color: 'primary.contrastText',
          display: 'grid',
          placeItems: 'center',
        }}
      >
        <ShoppingBagRoundedIcon fontSize="small" />
      </Box>
      {!compact && (
        <Typography variant="h6" component="span" sx={{ fontWeight: 700, letterSpacing: '-0.02em' }}>
          {APP_NAME}
        </Typography>
      )}
    </Box>
  );
}
