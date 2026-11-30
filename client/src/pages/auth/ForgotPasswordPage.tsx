import { useState, type FormEvent } from 'react';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Link from '@mui/material/Link';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import MarkEmailReadOutlinedIcon from '@mui/icons-material/MarkEmailReadOutlined';
import { Link as RouterLink } from 'react-router';
import { AuthHeading } from '../../components/molecules/account/AuthHeading';
import { emailError } from '../../components/molecules/account/validators';
import { useForgotPasswordMutation } from '../../services/authApi';
import { getErrorMessage } from '../../lib/errors';

export default function ForgotPasswordPage() {
  const [forgotPassword, { isLoading, error, data, reset }] = useForgotPasswordMutation();
  const [email, setEmail] = useState('');
  const [fieldError, setFieldError] = useState<string>();

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    const problem = emailError(email);
    setFieldError(problem);
    if (problem) return;
    await forgotPassword({ email: email.trim() })
      .unwrap()
      .catch(() => undefined); // shown in the alert
  };

  if (data) {
    return (
      <Stack spacing={2} sx={{ alignItems: 'center', textAlign: 'center' }}>
        <Box
          sx={{
            width: 64,
            height: 64,
            borderRadius: '50%',
            display: 'grid',
            placeItems: 'center',
            bgcolor: 'action.hover',
            color: 'primary.main',
          }}
        >
          <MarkEmailReadOutlinedIcon sx={{ fontSize: 32 }} />
        </Box>
        <Typography variant="h5" component="h1">
          Check your email
        </Typography>
        <Typography color="textSecondary">
          {data.message}. The link to reset your password works for 15 minutes.
        </Typography>
        {import.meta.env.DEV && (
          <Alert severity="info" variant="outlined" sx={{ textAlign: 'left' }}>
            Local development has no email server: the reset link is printed in the API console.
          </Alert>
        )}
        <Stack direction="row" spacing={1}>
          <Button
            color="inherit"
            onClick={() => {
              reset();
              setEmail('');
            }}
          >
            Use another email
          </Button>
          <Button component={RouterLink} to="/login" variant="contained">
            Back to sign in
          </Button>
        </Stack>
      </Stack>
    );
  }

  return (
    <>
      <AuthHeading title="Forgot your password?" subtitle="Enter your email and we'll send you a link to reset it." />
      <Stack component="form" spacing={2.5} noValidate onSubmit={submit} aria-label="Reset password">
        {error && <Alert severity="error">{getErrorMessage(error)}</Alert>}
        <TextField
          label="Email"
          type="email"
          value={email}
          onChange={(e) => {
            setEmail(e.target.value);
            if (fieldError) setFieldError(undefined);
            if (error) reset();
          }}
          error={Boolean(fieldError)}
          helperText={fieldError}
          autoComplete="email"
          autoFocus
          fullWidth
          required
        />
        <Button type="submit" variant="contained" size="large" loading={isLoading} fullWidth>
          Send reset link
        </Button>
      </Stack>
      <Typography variant="body2" color="textSecondary" sx={{ mt: 3, textAlign: 'center' }}>
        Remembered it?{' '}
        <Link component={RouterLink} to="/login" sx={{ fontWeight: 600 }}>
          Sign in
        </Link>
      </Typography>
    </>
  );
}
