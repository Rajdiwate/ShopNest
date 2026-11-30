import { useState, type FormEvent } from 'react';
import Alert from '@mui/material/Alert';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { PasswordField } from '../../molecules/PasswordField';
import { useChangePasswordMutation } from '../../../services/authApi';
import { useNotify } from '../../../hooks/useNotify';
import { getErrorMessage } from '../../../lib/errors';
import { hasErrors, passwordError, PASSWORD_MIN, type FieldErrors } from '../../../lib/validation';

type Fields = { oldPassword: string; newPassword: string; confirmPassword: string };
const EMPTY: Fields = { oldPassword: '', newPassword: '', confirmPassword: '' };

export function ChangePasswordForm() {
  const [changePassword, { isLoading, error, reset }] = useChangePasswordMutation();
  const notify = useNotify();
  const [fields, setFields] = useState<Fields>(EMPTY);
  const [errors, setErrors] = useState<FieldErrors<Fields>>({});

  const set = (key: keyof Fields) => (value: string) => {
    setFields((f) => ({ ...f, [key]: value }));
    if (errors[key]) setErrors((e) => ({ ...e, [key]: undefined }));
    if (error) reset();
  };

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    const next: FieldErrors<Fields> = {
      oldPassword: fields.oldPassword ? undefined : 'Enter your current password',
      newPassword:
        passwordError(fields.newPassword) ??
        (fields.newPassword === fields.oldPassword ? 'Choose a password different from the current one' : undefined),
      confirmPassword:
        !fields.confirmPassword
          ? 'Repeat the new password'
          : fields.confirmPassword !== fields.newPassword
            ? "Passwords don't match"
            : undefined,
    };
    setErrors(next);
    if (hasErrors(next)) return;
    try {
      await changePassword(fields).unwrap();
      setFields(EMPTY);
      notify('Password changed');
    } catch {
      // Shown in the alert below.
    }
  };

  return (
    <Card>
      <CardContent sx={{ p: { xs: 2.5, sm: 3 } }}>
        <Typography variant="h6" component="h2">
          Change password
        </Typography>
        <Typography variant="body2" color="textSecondary" sx={{ mb: 2.5 }}>
          Use at least {PASSWORD_MIN} characters.
        </Typography>
        <Stack component="form" spacing={2.5} noValidate onSubmit={submit} aria-label="Change password">
          {error && <Alert severity="error">{getErrorMessage(error)}</Alert>}
          <PasswordField
            label="Current password"
            value={fields.oldPassword}
            onChange={(e) => set('oldPassword')(e.target.value)}
            error={Boolean(errors.oldPassword)}
            helperText={errors.oldPassword}
            autoComplete="current-password"
            fullWidth
            required
          />
          <PasswordField
            label="New password"
            value={fields.newPassword}
            onChange={(e) => set('newPassword')(e.target.value)}
            error={Boolean(errors.newPassword)}
            helperText={errors.newPassword}
            autoComplete="new-password"
            fullWidth
            required
          />
          <PasswordField
            label="Confirm new password"
            value={fields.confirmPassword}
            onChange={(e) => set('confirmPassword')(e.target.value)}
            error={Boolean(errors.confirmPassword)}
            helperText={errors.confirmPassword}
            autoComplete="new-password"
            fullWidth
            required
          />
          <Stack direction="row" sx={{ justifyContent: 'flex-end' }}>
            <Button type="submit" variant="contained" loading={isLoading}>
              Update password
            </Button>
          </Stack>
        </Stack>
      </CardContent>
    </Card>
  );
}
