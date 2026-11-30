import AppBar from '@mui/material/AppBar';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Container from '@mui/material/Container';
import Stack from '@mui/material/Stack';
import Toolbar from '@mui/material/Toolbar';
import { Link as RouterLink, useLocation } from 'react-router';
import { Logo } from '../atoms/Logo';
import { ThemeToggle } from '../atoms/ThemeToggle';
import { CartButton } from '../molecules/CartButton';
import { SearchBar } from '../molecules/SearchBar';
import { UserMenu } from '../molecules/UserMenu';
import { useAuth } from '../../hooks/useAuth';

export function Header() {
  const { user, status } = useAuth();
  const location = useLocation();
  const redirect = encodeURIComponent(location.pathname + location.search);

  return (
    <AppBar position="sticky">
      <Container maxWidth="lg">
        <Toolbar disableGutters sx={{ gap: 2, minHeight: { xs: 60, sm: 68 } }}>
          <Logo />
          <Button component={RouterLink} to="/products" color="inherit" sx={{ display: { xs: 'none', md: 'inline-flex' } }}>
            Shop
          </Button>
          <Box sx={{ flex: 1, maxWidth: 520, mx: 'auto', display: { xs: 'none', sm: 'block' } }}>
            <SearchBar />
          </Box>
          <Stack direction="row" spacing={0.5} sx={{ alignItems: 'center', ml: { xs: 'auto', sm: 0 } }}>
            <ThemeToggle />
            <CartButton />
            {user ? (
              <UserMenu user={user} />
            ) : (
              status === 'anonymous' && (
                <Button component={RouterLink} to={`/login?redirect=${redirect}`} variant="contained" sx={{ ml: 1 }}>
                  Sign in
                </Button>
              )
            )}
          </Stack>
        </Toolbar>
        <Box sx={{ display: { xs: 'block', sm: 'none' }, pb: 1.5 }}>
          <SearchBar />
        </Box>
      </Container>
    </AppBar>
  );
}
