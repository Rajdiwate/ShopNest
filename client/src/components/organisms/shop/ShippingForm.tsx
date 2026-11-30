import { useState, type FormEvent } from 'react';
import Button from '@mui/material/Button';
import Grid from '@mui/material/Grid';
import TextField from '@mui/material/TextField';
import type { ShippingInfo } from '../../../types';
import type { FieldErrors } from '../../../lib/validation';

const EMPTY: ShippingInfo = { address: '', city: '', state: '', country: 'India', pinCode: '', phoneNo: '' };

function validate(info: ShippingInfo): FieldErrors<ShippingInfo> {
  const errors: FieldErrors<ShippingInfo> = {};
  if (info.address.trim().length < 5) errors.address = 'Enter your street address';
  if (!info.city.trim()) errors.city = 'Enter a city';
  if (!info.state.trim()) errors.state = 'Enter a state';
  if (!info.country.trim()) errors.country = 'Enter a country';
  if (!/^\d{6}$/.test(info.pinCode)) errors.pinCode = 'PIN code has 6 digits';
  if (!/^[6-9]\d{9}$/.test(info.phoneNo)) errors.phoneNo = 'Enter a 10-digit mobile number';
  return errors;
}

type Props = { initial?: ShippingInfo | null; onSubmit: (info: ShippingInfo) => void };

export function ShippingForm({ initial, onSubmit }: Props) {
  const [info, setInfo] = useState<ShippingInfo>(initial ?? EMPTY);
  const [submitted, setSubmitted] = useState(false);
  const errors = submitted ? validate(info) : {};

  const field = (key: keyof ShippingInfo) => ({
    name: key,
    value: info[key],
    onChange: (e: React.ChangeEvent<HTMLInputElement>) => setInfo((current) => ({ ...current, [key]: e.target.value })),
    error: Boolean(errors[key]),
    helperText: errors[key] ?? ' ',
    fullWidth: true,
  });

  const submit = (event: FormEvent) => {
    event.preventDefault();
    setSubmitted(true);
    const trimmed = Object.fromEntries(Object.entries(info).map(([k, v]) => [k, v.trim()])) as unknown as ShippingInfo;
    if (Object.keys(validate(trimmed)).length === 0) onSubmit(trimmed);
  };

  return (
    <form onSubmit={submit} noValidate>
      <Grid container columnSpacing={2} rowSpacing={0.5}>
        <Grid size={12}>
          <TextField label="Street address" autoComplete="street-address" {...field('address')} />
        </Grid>
        <Grid size={{ xs: 12, sm: 6 }}>
          <TextField label="City" autoComplete="address-level2" {...field('city')} />
        </Grid>
        <Grid size={{ xs: 12, sm: 6 }}>
          <TextField label="State" autoComplete="address-level1" {...field('state')} />
        </Grid>
        <Grid size={{ xs: 12, sm: 6 }}>
          <TextField label="PIN code" autoComplete="postal-code" slotProps={{ htmlInput: { inputMode: 'numeric', maxLength: 6 } }} {...field('pinCode')} />
        </Grid>
        <Grid size={{ xs: 12, sm: 6 }}>
          <TextField label="Country" autoComplete="country-name" {...field('country')} />
        </Grid>
        <Grid size={{ xs: 12, sm: 6 }}>
          <TextField label="Mobile number" autoComplete="tel-national" slotProps={{ htmlInput: { inputMode: 'tel', maxLength: 10 } }} {...field('phoneNo')} />
        </Grid>
        <Grid size={12}>
          <Button type="submit" variant="contained" size="large" fullWidth>
            Continue to review
          </Button>
        </Grid>
      </Grid>
    </form>
  );
}
