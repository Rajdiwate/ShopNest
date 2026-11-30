import { useState, type FormEvent } from 'react';
import Alert from '@mui/material/Alert';
import Button from '@mui/material/Button';
import Link from '@mui/material/Link';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import { Link as RouterLink, useSearchParams } from 'react-router';
import { PasswordField } from '../../components/molecules/PasswordField';
import { AuthHeading } from '../../components/molecules/account/AuthHeading';
import { emailError, firstName } from '../../components/molecules/account/validators';
import { useLoginMutation } from '../../services/authApi';
import { useNotify } from '../../hooks/useNotify';
import { getErrorMessage } from '../../lib/errors';
import { hasErrors, type FieldErrors } from '../../lib/validation';
import { APP_NAME } from '../../lib/constants';

type Fields = { email: string; password: string };

export default function LoginPage() {
  const [params] = useSearchParams();
  const redirect = params.get('redirect');
  const withRedirect = (path: string) => (redirect ? `${path}?redirect=${encodeURIComponent(redirect)}` : path);

  const [login, { isLoading, error, reset }] = useLoginMutation();
  const notify = useNotify();
  const [fields, setFields] = useState<Fields>({ email: '', password: '' });
  const [errors, setErrors] = useState<FieldErrors<Fields>>({});

  const set = (key: keyof Fields) => (value: string) => {
    setFields((f) => ({ ...f, [key]: value }));
    if (errors[key]) setErrors((e) => ({ ...e, [key]: undefined }));
    if (error) reset();
  };

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    const next = {
      email: emailError(fields.email),
      password: fields.password ? undefined : 'Enter your password',
    };
    setErrors(next);
    if (hasErrors(next)) return;
    try {
      const user = await login({ email: fields.email.trim(), password: fields.password }).unwrap();
      notify(`Welcome back, ${firstName(user.name)}`);
      // GuestOnly sends the person on to ?redirect once they are signed in.
    } catch {
      // Shown in the alert below.
    }
  };

  return (
    <>
      <AuthHeading title="Sign in" subtitle={`Welcome back to ${APP_NAME}.`} />
      <Stack component="form" spacing={2.5} noValidate onSubmit={submit} aria-label="Sign in">
        {error && <Alert severity="error">{getErrorMessage(error)}</Alert>}
        <TextField
          label="Email"
          type="email"
          value={fields.email}
          onChange={(e) => set('email')(e.target.value)}
          error={Boolean(errors.email)}
          helperText={errors.email}
          autoComplete="email"
          autoFocus
          fullWidth
          required
        />
        <div>
          <PasswordField
            label="Password"
            value={fields.password}
            onChange={(e) => set('password')(e.target.value)}
            error={Boolean(errors.password)}
            helperText={errors.password}
            autoComplete="current-password"
            fullWidth
            required
          />
          <Link component={RouterLink} to="/password/forgot" variant="body2" sx={{ display: 'inline-block', mt: 1 }}>
            Forgot password?
          </Link>
        </div>
        <Button type="submit" variant="contained" size="large" loading={isLoading} fullWidth>
          Sign in
        </Button>
      </Stack>
      <Typography variant="body2" color="textSecondary" sx={{ mt: 3, textAlign: 'center' }}>
        New here?{' '}
        <Link component={RouterLink} to={withRedirect('/register')} sx={{ fontWeight: 600 }}>
          Create an account
        </Link>
      </Typography>
    </>
  );
}
