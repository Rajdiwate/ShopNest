import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import Divider from '@mui/material/Divider';
import List from '@mui/material/List';
import ListItemButton from '@mui/material/ListItemButton';
import ListItemIcon from '@mui/material/ListItemIcon';
import ListItemText from '@mui/material/ListItemText';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import DashboardOutlinedIcon from '@mui/icons-material/DashboardOutlined';
import Inventory2OutlinedIcon from '@mui/icons-material/Inventory2Outlined';
import PeopleOutlineRoundedIcon from '@mui/icons-material/PeopleOutlineRounded';
import RateReviewOutlinedIcon from '@mui/icons-material/RateReviewOutlined';
import ReceiptLongOutlinedIcon from '@mui/icons-material/ReceiptLongOutlined';
import StorefrontOutlinedIcon from '@mui/icons-material/StorefrontOutlined';
import { Link as RouterLink, useLocation } from 'react-router';
import { Logo } from '../../atoms/Logo';

const NAV: { to: string; label: string; icon: ReactNode; exact?: boolean }[] = [
  { to: '/admin', label: 'Dashboard', icon: <DashboardOutlinedIcon />, exact: true },
  { to: '/admin/products', label: 'Products', icon: <Inventory2OutlinedIcon /> },
  { to: '/admin/orders', label: 'Orders', icon: <ReceiptLongOutlinedIcon /> },
  { to: '/admin/users', label: 'Users', icon: <PeopleOutlineRoundedIcon /> },
  { to: '/admin/reviews', label: 'Reviews', icon: <RateReviewOutlinedIcon /> },
];

const itemSx = {
  borderRadius: '10px',
  mb: 0.5,
  '& .MuiListItemIcon-root': { minWidth: 36, color: 'text.secondary' },
  '&.Mui-selected, &.Mui-selected:hover': {
    bgcolor: 'primary.main',
    color: 'primary.contrastText',
    '& .MuiListItemIcon-root': { color: 'inherit' },
  },
} as const;

/** The admin navigation; `onNavigate` closes the drawer on small screens. */
export function AdminSidebar({ onNavigate }: { onNavigate?: () => void }) {
  const { pathname } = useLocation();
  const path = pathname.replace(/\/+$/, '') || '/';
  const isActive = (to: string, exact?: boolean) => (exact ? path === to : path === to || path.startsWith(`${to}/`));

  return (
    <Stack sx={{ height: '100%', p: 2 }}>
      <Stack direction="row" spacing={1} sx={{ alignItems: 'center', px: 1, mb: 3 }}>
        <Logo to="/admin" />
        <Typography variant="caption" color="textSecondary" sx={{ fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.08em', mt: 0.5 }}>
          Admin
        </Typography>
      </Stack>
      <Box component="nav" aria-label="Admin" sx={{ flex: 1 }}>
        <List disablePadding>
          {NAV.map((item) => (
            <ListItemButton
              key={item.to}
              component={RouterLink}
              to={item.to}
              selected={isActive(item.to, item.exact)}
              aria-current={isActive(item.to, item.exact) ? 'page' : undefined}
              onClick={onNavigate}
              sx={itemSx}
            >
              <ListItemIcon>{item.icon}</ListItemIcon>
              <ListItemText primary={item.label} slotProps={{ primary: { sx: { fontWeight: 500 } } }} />
            </ListItemButton>
          ))}
        </List>
      </Box>
      <Divider sx={{ my: 1 }} />
      <ListItemButton component={RouterLink} to="/" onClick={onNavigate} sx={itemSx}>
        <ListItemIcon>
          <StorefrontOutlinedIcon />
        </ListItemIcon>
        <ListItemText primary="Back to store" />
      </ListItemButton>
    </Stack>
  );
}
