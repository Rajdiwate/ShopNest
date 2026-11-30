import { useState } from 'react';
import Box, { type BoxProps } from '@mui/material/Box';
import ImageNotSupportedOutlinedIcon from '@mui/icons-material/ImageNotSupportedOutlined';

type Props = { src?: string; alt: string; ratio?: string } & Omit<BoxProps, 'children'>;

/** A product photo on a soft background, with a placeholder when it is missing or broken. */
export function ProductImage({ src, alt, ratio = '1 / 1', sx, ...props }: Props) {
  const [failed, setFailed] = useState(false);
  return (
    <Box
      sx={{
        aspectRatio: ratio,
        bgcolor: 'action.hover',
        borderRadius: 1,
        overflow: 'hidden',
        display: 'grid',
        placeItems: 'center',
        ...sx,
      }}
      {...props}
    >
      {src && !failed ? (
        <Box
          component="img"
          src={src}
          alt={alt}
          loading="lazy"
          onError={() => setFailed(true)}
          sx={{ width: '100%', height: '100%', objectFit: 'contain', p: '8%' }}
        />
      ) : (
        <ImageNotSupportedOutlinedIcon sx={{ color: 'text.disabled', fontSize: 40 }} />
      )}
    </Box>
  );
}
