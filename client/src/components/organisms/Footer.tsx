import Box from '@mui/material/Box';
import Container from '@mui/material/Container';
import Link from '@mui/material/Link';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { Link as RouterLink } from 'react-router';
import { Logo } from '../atoms/Logo';
import { APP_NAME } from '../../lib/constants';

export function Footer() {
  return (
    <Box component="footer" sx={{ borderTop: 1, borderColor: 'divider', mt: 8, py: 4 }}>
      <Container maxWidth="lg">
        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} sx={{ justifyContent: 'space-between', alignItems: { sm: 'center' } }}>
          <Logo />
          <Stack direction="row" spacing={3}>
            <Link component={RouterLink} to="/products" color="textSecondary">
              Shop
            </Link>
            <Link component={RouterLink} to="/orders" color="textSecondary">
              Orders
            </Link>
            <Link component={RouterLink} to="/account" color="textSecondary">
              Account
            </Link>
          </Stack>
          <Typography variant="body2" color="textSecondary">
            © {new Date().getFullYear()} {APP_NAME}. Free shipping over ₹1,000.
          </Typography>
        </Stack>
      </Container>
    </Box>
  );
}
