import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import CheckRoundedIcon from '@mui/icons-material/CheckRounded';
import { Link as RouterLink, useParams } from 'react-router';
import { useGetOrderQuery } from '../../services/ordersApi';
import { formatPrice, shortId } from '../../lib/format';

export default function OrderSuccessPage() {
  const { id = '' } = useParams();
  const { data: order } = useGetOrderQuery(id);

  return (
    <Stack spacing={2} sx={{ alignItems: 'center', textAlign: 'center', py: { xs: 4, sm: 8 } }}>
      <Box
        sx={{
          width: 80,
          height: 80,
          borderRadius: '50%',
          bgcolor: 'primary.main',
          color: 'primary.contrastText',
          display: 'grid',
          placeItems: 'center',
        }}
      >
        <CheckRoundedIcon sx={{ fontSize: 44 }} />
      </Box>
      <Typography variant="h4" component="h1">
        Thank you for your order!
      </Typography>
      <Typography color="textSecondary" sx={{ maxWidth: 480 }}>
        Order <strong>{shortId(id)}</strong> is confirmed
        {order ? ` for ${formatPrice(order.totalPrice)}` : ''}. We'll let you know when it ships.
      </Typography>
      <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5} sx={{ pt: 2 }}>
        <Button variant="contained" component={RouterLink} to={`/orders/${id}`}>
          View order
        </Button>
        <Button variant="outlined" color="inherit" component={RouterLink} to="/products">
          Continue shopping
        </Button>
      </Stack>
    </Stack>
  );
}
