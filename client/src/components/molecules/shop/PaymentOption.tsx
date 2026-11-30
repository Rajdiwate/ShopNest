import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import FormControlLabel from '@mui/material/FormControlLabel';
import Radio from '@mui/material/Radio';
import Typography from '@mui/material/Typography';

type Props = { value: string; title: string; description: ReactNode; icon: ReactNode; disabled?: boolean; selected: boolean };

/** One payment choice in the checkout's RadioGroup: a bordered row with a title and a hint. */
export function PaymentOption({ value, title, description, icon, disabled, selected }: Props) {
  return (
    <FormControlLabel
      value={value}
      disabled={disabled}
      control={<Radio />}
      label={
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, py: 1 }}>
          <Box sx={{ color: selected ? 'primary.main' : 'text.secondary', display: 'flex' }}>{icon}</Box>
          <Box>
            <Typography sx={{ fontWeight: 600 }}>{title}</Typography>
            <Typography variant="body2" color="textSecondary">
              {description}
            </Typography>
          </Box>
        </Box>
      }
      sx={{
        m: 0,
        pr: 2,
        border: 1,
        borderRadius: 2,
        borderColor: selected ? 'primary.main' : 'divider',
        bgcolor: selected ? 'action.hover' : 'transparent',
        transition: 'border-color 120ms, background-color 120ms',
        '& .MuiFormControlLabel-label': { flex: 1 },
      }}
    />
  );
}
