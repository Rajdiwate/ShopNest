import { useState, type FormEvent } from 'react';
import Alert from '@mui/material/Alert';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import { AvatarPicker } from '../../molecules/account/AvatarPicker';
import { useUpdateProfileMutation } from '../../../services/authApi';
import { useNotify } from '../../../hooks/useNotify';
import { getErrorMessage } from '../../../lib/errors';
import { hasErrors, type FieldErrors } from '../../../lib/validation';
import { emailError, nameError } from '../../molecules/account/validators';
import type { User } from '../../../types';

type Fields = { name: string; email: string };

/** Name, email and photo; only what changed is sent. */
export function EditProfileForm({ user }: { user: User }) {
  const [updateProfile, { isLoading, error, reset }] = useUpdateProfileMutation();
  const notify = useNotify();
  const [fields, setFields] = useState<Fields>({ name: user.name, email: user.email });
  const [avatar, setAvatar] = useState<File | null>(null);
  const [errors, setErrors] = useState<FieldErrors<Fields>>({});

  const name = fields.name.trim();
  const email = fields.email.trim();
  const changed = name !== user.name || email !== user.email || avatar !== null;

  const set = (key: keyof Fields) => (value: string) => {
    setFields((f) => ({ ...f, [key]: value }));
    if (errors[key]) setErrors((e) => ({ ...e, [key]: undefined }));
    if (error) reset();
  };

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    const next = {
      name: nameError(fields.name),
      email: emailError(fields.email),
    };
    setErrors(next);
    if (hasErrors(next) || !changed) return;

    const body = new FormData();
    if (name !== user.name) body.append('name', name);
    if (email !== user.email) body.append('email', email);
    if (avatar) body.append('avatar', avatar);
    try {
      const updated = await updateProfile(body).unwrap();
      setFields({ name: updated.name, email: updated.email });
      setAvatar(null);
      notify('Profile updated');
    } catch {
      // Shown in the alert below.
    }
  };

  return (
    <Card>
      <CardContent sx={{ p: { xs: 2.5, sm: 3 } }}>
        <Typography variant="h6" component="h2">
          Edit profile
        </Typography>
        <Typography variant="body2" color="textSecondary" sx={{ mb: 2.5 }}>
          Your name and photo appear on your reviews.
        </Typography>
        <Stack component="form" spacing={2.5} noValidate onSubmit={submit} aria-label="Edit profile">
          {error && <Alert severity="error">{getErrorMessage(error)}</Alert>}
          <AvatarPicker name={fields.name} currentUrl={user.avatar?.url} file={avatar} onChange={setAvatar} disabled={isLoading} />
          <TextField
            label="Name"
            value={fields.name}
            onChange={(e) => set('name')(e.target.value)}
            error={Boolean(errors.name)}
            helperText={errors.name}
            autoComplete="name"
            fullWidth
            required
          />
          <TextField
            label="Email"
            type="email"
            value={fields.email}
            onChange={(e) => set('email')(e.target.value)}
            error={Boolean(errors.email)}
            helperText={errors.email}
            autoComplete="email"
            fullWidth
            required
          />
          <Stack direction="row" spacing={1} sx={{ justifyContent: 'flex-end' }}>
            {changed && (
              <Button
                color="inherit"
                disabled={isLoading}
                onClick={() => {
                  setFields({ name: user.name, email: user.email });
                  setAvatar(null);
                  setErrors({});
                  reset();
                }}
              >
                Discard
              </Button>
            )}
            <Button type="submit" variant="contained" loading={isLoading} disabled={!changed}>
              Save changes
            </Button>
          </Stack>
        </Stack>
      </CardContent>
    </Card>
  );
}
