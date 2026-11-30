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
import { AvatarPicker } from '../../components/molecules/account/AvatarPicker';
import { emailError, firstName, nameError } from '../../components/molecules/account/validators';
import { useRegisterMutation } from '../../services/authApi';
import { useNotify } from '../../hooks/useNotify';
import { getErrorMessage } from '../../lib/errors';
import { hasErrors, passwordError, PASSWORD_MIN, type FieldErrors } from '../../lib/validation';

type Fields = { name: string; email: string; password: string; confirmPassword: string };

export default function RegisterPage() {
  const [params] = useSearchParams();
  const redirect = params.get('redirect');
  const loginPath = redirect ? `/login?redirect=${encodeURIComponent(redirect)}` : '/login';

  const [register, { isLoading, error, reset }] = useRegisterMutation();
  const notify = useNotify();
  const [fields, setFields] = useState<Fields>({ name: '', email: '', password: '', confirmPassword: '' });
  const [avatar, setAvatar] = useState<File | null>(null);
  const [errors, setErrors] = useState<FieldErrors<Fields>>({});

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
      password: passwordError(fields.password),
      confirmPassword: !fields.confirmPassword
        ? 'Repeat your password'
        : fields.confirmPassword !== fields.password
          ? "Passwords don't match"
          : undefined,
    };
    setErrors(next);
    if (hasErrors(next)) return;

    const body = new FormData();
    body.append('name', fields.name.trim());
    body.append('email', fields.email.trim());
    body.append('password', fields.password);
    if (avatar) body.append('avatar', avatar);
    try {
      const user = await register(body).unwrap();
      notify(`Welcome, ${firstName(user.name)}! Your account is ready.`);
      // GuestOnly sends the person on to ?redirect once they are signed in.
    } catch {
      // Shown in the alert below.
    }
  };

  return (
    <>
      <AuthHeading title="Create your account" subtitle="It takes less than a minute." />
      <Stack component="form" spacing={2.5} noValidate onSubmit={submit} aria-label="Create account">
        {error && <Alert severity="error">{getErrorMessage(error)}</Alert>}
        <AvatarPicker name={fields.name} file={avatar} onChange={setAvatar} disabled={isLoading} />
        <TextField
          label="Full name"
          value={fields.name}
          onChange={(e) => set('name')(e.target.value)}
          error={Boolean(errors.name)}
          helperText={errors.name}
          autoComplete="name"
          autoFocus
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
        <PasswordField
          label="Password"
          value={fields.password}
          onChange={(e) => set('password')(e.target.value)}
          error={Boolean(errors.password)}
          helperText={errors.password ?? `At least ${PASSWORD_MIN} characters`}
          autoComplete="new-password"
          fullWidth
          required
        />
        <PasswordField
          label="Confirm password"
          value={fields.confirmPassword}
          onChange={(e) => set('confirmPassword')(e.target.value)}
          error={Boolean(errors.confirmPassword)}
          helperText={errors.confirmPassword}
          autoComplete="new-password"
          fullWidth
          required
        />
        <Button type="submit" variant="contained" size="large" loading={isLoading} fullWidth>
          Create account
        </Button>
      </Stack>
      <Typography variant="body2" color="textSecondary" sx={{ mt: 3, textAlign: 'center' }}>
        Already have an account?{' '}
        <Link component={RouterLink} to={loginPath} sx={{ fontWeight: 600 }}>
          Sign in
        </Link>
      </Typography>
    </>
  );
}
