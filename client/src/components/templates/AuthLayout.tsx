import { Suspense } from 'react';
import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Stack from '@mui/material/Stack';
import { Outlet } from 'react-router';
import { Logo } from '../atoms/Logo';
import { ThemeToggle } from '../atoms/ThemeToggle';
import { PageLoader } from '../atoms/PageLoader';

/** A centred card for sign-in, sign-up and password pages. */
export function AuthLayout() {
  return (
    <Box sx={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', px: 2, py: 3 }}>
      <Stack direction="row" sx={{ justifyContent: 'space-between', alignItems: 'center', maxWidth: 1100, width: '100%', mx: 'auto' }}>
        <Logo />
        <ThemeToggle />
      </Stack>
      <Box sx={{ flex: 1, display: 'grid', placeItems: 'center', py: 4 }}>
        <Card sx={{ width: '100%', maxWidth: 440 }}>
          <CardContent sx={{ p: { xs: 3, sm: 4 } }}>
            <Suspense fallback={<PageLoader />}>
              <Outlet />
            </Suspense>
          </CardContent>
        </Card>
      </Box>
    </Box>
  );
}
