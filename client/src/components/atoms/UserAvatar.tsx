import Avatar, { type AvatarProps } from '@mui/material/Avatar';
import { initials } from '../../lib/format';
import type { User } from '../../types';

type Props = { user: Pick<User, 'name'> & { avatar?: User['avatar'] }; size?: number } & AvatarProps;

export function UserAvatar({ user, size = 32, sx, ...props }: Props) {
  return (
    <Avatar
      src={user.avatar?.url}
      alt={user.name}
      sx={{ width: size, height: size, fontSize: size * 0.4, bgcolor: 'primary.main', color: 'primary.contrastText', ...sx }}
      {...props}
    >
      {initials(user.name)}
    </Avatar>
  );
}
