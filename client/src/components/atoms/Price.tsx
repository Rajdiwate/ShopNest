import Typography, { type TypographyProps } from '@mui/material/Typography';
import { formatPrice } from '../../lib/format';

type Props = { value: number } & Omit<TypographyProps, 'children'>;

export function Price({ value, sx, ...props }: Props) {
  return (
    <Typography sx={[{ fontWeight: 600, fontVariantNumeric: 'tabular-nums' }, ...(Array.isArray(sx) ? sx : [sx])]} {...props}>
      {formatPrice(value)}
    </Typography>
  );
}
