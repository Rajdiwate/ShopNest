import { useState, type KeyboardEvent } from 'react';
import Button from '@mui/material/Button';
import IconButton from '@mui/material/IconButton';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Tooltip from '@mui/material/Tooltip';
import Typography from '@mui/material/Typography';
import AddRoundedIcon from '@mui/icons-material/AddRounded';
import DeleteOutlineRoundedIcon from '@mui/icons-material/DeleteOutlineRounded';
import { ProductImage } from '../../atoms/ProductImage';

export const isImageUrl = (value: string) => {
  if (value.startsWith('/') && !value.startsWith('//')) return true;
  try {
    const url = new URL(value);
    return url.protocol === 'http:' || url.protocol === 'https:';
  } catch {
    return false;
  }
};

type Props = { value: string[]; onChange: (urls: string[]) => void; error?: string };

/** Product photos as a list of URLs, with a preview of each. The first one is the cover. */
export function ImageUrlList({ value, onChange, error }: Props) {
  const [draft, setDraft] = useState('');
  const [draftError, setDraftError] = useState<string>();

  const add = () => {
    const url = draft.trim();
    if (!url) return;
    if (!isImageUrl(url)) return setDraftError('Enter a full http(s) URL');
    if (value.includes(url)) return setDraftError('This image is already in the list');
    onChange([...value, url]);
    setDraft('');
    setDraftError(undefined);
  };

  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key === 'Enter') {
      event.preventDefault();
      add();
    }
  };

  return (
    <Stack spacing={1.5}>
      <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1} sx={{ alignItems: { sm: 'flex-start' } }}>
        <TextField
          label="Image URL"
          placeholder="https://…"
          value={draft}
          onChange={(e) => {
            setDraft(e.target.value);
            setDraftError(undefined);
          }}
          onKeyDown={onKeyDown}
          error={Boolean(draftError || error)}
          helperText={draftError ?? error ?? 'Paste a link to a photo and press Enter. The first image is the cover.'}
          fullWidth
          size="small"
        />
        <Button variant="outlined" startIcon={<AddRoundedIcon />} onClick={add} sx={{ flexShrink: 0, height: 40 }}>
          Add image
        </Button>
      </Stack>
      {value.length > 0 && (
        <Stack direction="row" spacing={1.5} sx={{ flexWrap: 'wrap', rowGap: 1.5 }}>
          {value.map((url, index) => (
            <Stack key={url} spacing={0.5} sx={{ width: 112, position: 'relative' }}>
              <ProductImage src={url} alt={`Product image ${index + 1}`} sx={{ border: 1, borderColor: index === 0 ? 'primary.main' : 'divider' }} />
              <Stack direction="row" sx={{ alignItems: 'center', justifyContent: 'space-between' }}>
                <Typography variant="caption" color={index === 0 ? 'primary' : 'textSecondary'} sx={{ fontWeight: index === 0 ? 600 : 400 }}>
                  {index === 0 ? 'Cover' : `Image ${index + 1}`}
                </Typography>
                <Tooltip title="Remove image">
                  <IconButton size="small" aria-label={`Remove image ${index + 1}`} onClick={() => onChange(value.filter((u) => u !== url))}>
                    <DeleteOutlineRoundedIcon fontSize="small" />
                  </IconButton>
                </Tooltip>
              </Stack>
            </Stack>
          ))}
        </Stack>
      )}
    </Stack>
  );
}
