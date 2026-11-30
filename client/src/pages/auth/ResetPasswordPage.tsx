import { useState, type FormEvent } from 'react';
import Alert from '@mui/material/Alert';
import Button from '@mui/material/Button';
import Link from '@mui/material/Link';
import Stack from '@mui/material/Stack';
import { Link as RouterLink, useNavigate, useParams } from 'react-router';
import { PasswordField } from '../../components/molecules/PasswordField';
import { AuthHeading } from '../../components/molecules/account/AuthHeading';
import { useResetPasswordMutation } from '../../services/authApi';
import { useNotify } from '../../hooks/useNotify';
import { getErrorMessage } from '../../lib/errors';
import { hasErrors, passwordError, PASSWORD_MIN, type FieldErrors } from '../../lib/validation';

type Fields = { password: string; confirmPassword: string };

export default function ResetPasswordPage() {
  const { token = '' } = useParams();
  const navigate = useNavigate();
  const notify = useNotify();
  const [resetPassword, { isLoading, error, reset }] = useResetPasswordMutation();
  const [fields, setFields] = useState<Fields>({ password: '', confirmPassword: '' });
  const [errors, setErrors] = useState<FieldErrors<Fields>>({});

  const set = (key: keyof Fields) => (value: string) => {
    setFields((f) => ({ ...f, [key]: value }));
    if (errors[key]) setErrors((e) => ({ ...e, [key]: undefined }));
    if (error) reset();
  };

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    const next = {
      password: passwordError(fields.password),
      confirmPassword: !fields.confirmPassword
        ? 'Repeat your new password'
        : fields.confirmPassword !== fields.password
          ? "Passwords don't match"
          : undefined,
    };
    setErrors(next);
    if (hasErrors(next)) return;
    try {
      await resetPassword({ token, ...fields }).unwrap();
      notify("Password updated. You're signed in.");
      navigate('/', { replace: true });
    } catch {
      // Shown in the alert below.
    }
  };

  return (
    <>
      <AuthHeading title="Choose a new password" subtitle={`Use at least ${PASSWORD_MIN} characters.`} />
      <Stack component="form" spacing={2.5} noValidate onSubmit={submit} aria-label="Choose a new password">
        {error && (
          <Alert severity="error">
            {getErrorMessage(error)}.{' '}
            <Link component={RouterLink} to="/password/forgot" color="inherit" sx={{ fontWeight: 600 }}>
              Request a new link
            </Link>
          </Alert>
        )}
        <PasswordField
          label="New password"
          value={fields.password}
          onChange={(e) => set('password')(e.target.value)}
          error={Boolean(errors.password)}
          helperText={errors.password}
          autoComplete="new-password"
          autoFocus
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
        <Button type="submit" variant="contained" size="large" loading={isLoading} fullWidth>
          Update password
        </Button>
      </Stack>
    </>
  );
}
