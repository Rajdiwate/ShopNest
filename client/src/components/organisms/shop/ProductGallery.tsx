import { useState } from 'react';
import ButtonBase from '@mui/material/ButtonBase';
import Stack from '@mui/material/Stack';
import { ProductImage } from '../../atoms/ProductImage';
import type { Image } from '../../../types';

export function ProductGallery({ images, name }: { images: Image[]; name: string }) {
  const [active, setActive] = useState(0);
  const current = images[Math.min(active, images.length - 1)];

  return (
    <Stack spacing={1.5}>
      <ProductImage src={current?.url} alt={name} sx={{ border: 1, borderColor: 'divider', borderRadius: 2 }} />
      {images.length > 1 && (
        <Stack direction="row" spacing={1} sx={{ overflowX: 'auto', pb: 0.5 }}>
          {images.map((image, i) => (
            <ButtonBase
              key={image.url}
              onClick={() => setActive(i)}
              aria-label={`Show image ${i + 1}`}
              aria-current={i === active}
              sx={{
                width: 72,
                flexShrink: 0,
                borderRadius: 1.5,
                borderWidth: 2,
                borderStyle: 'solid',
                borderColor: i === active ? 'primary.main' : 'transparent',
                overflow: 'hidden',
              }}
            >
              <ProductImage src={image.url} alt="" sx={{ width: '100%', borderRadius: 0 }} />
            </ButtonBase>
          ))}
        </Stack>
      )}
    </Stack>
  );
}
