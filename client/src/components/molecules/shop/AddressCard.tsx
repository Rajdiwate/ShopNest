import type { ReactNode } from 'react';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';

type Address = { address: string; city: string; state: string; country: string; pinCode: string | number; phoneNo: string | number };

export function AddressCard({ info, title = 'Shipping address', action, name }: { info: Address; title?: string; action?: ReactNode; name?: string }) {
  return (
    <Card>
      <CardContent>
        <Stack direction="row" sx={{ justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
          <Typography variant="h6" component="h2">
            {title}
          </Typography>
          {action}
        </Stack>
        {name && <Typography sx={{ fontWeight: 600 }}>{name}</Typography>}
        <Typography color="textSecondary">{info.address}</Typography>
        <Typography color="textSecondary">
          {info.city}, {info.state} {info.pinCode}
        </Typography>
        <Typography color="textSecondary">{info.country}</Typography>
        <Typography color="textSecondary" sx={{ mt: 1 }}>
          Phone: {info.phoneNo}
        </Typography>
      </CardContent>
    </Card>
  );
}
