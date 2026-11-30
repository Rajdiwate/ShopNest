import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Chip from '@mui/material/Chip';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { UserAvatar } from '../../atoms/UserAvatar';
import { formatDate } from '../../../lib/format';
import type { User } from '../../../types';

export function ProfileSummaryCard({ user }: { user: User }) {
  return (
    <Card>
      <CardContent sx={{ p: 3 }}>
        <Stack spacing={1.5} sx={{ alignItems: 'center', textAlign: 'center' }}>
          <UserAvatar user={user} size={88} />
          <div>
            <Typography variant="h6" component="h2" sx={{ wordBreak: 'break-word' }}>
              {user.name}
            </Typography>
            <Typography color="textSecondary" sx={{ wordBreak: 'break-all' }}>
              {user.email}
            </Typography>
          </div>
          <Chip
            label={user.role === 'admin' ? 'Admin' : 'Customer'}
            color={user.role === 'admin' ? 'primary' : 'default'}
            size="small"
            variant="outlined"
          />
          <Typography variant="body2" color="textSecondary">
            Member since {formatDate(user.createdAt)}
          </Typography>
        </Stack>
      </CardContent>
    </Card>
  );
}
