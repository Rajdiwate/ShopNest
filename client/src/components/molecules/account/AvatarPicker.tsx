import { useId, useState, type ChangeEvent } from 'react';
import Avatar from '@mui/material/Avatar';
import Button from '@mui/material/Button';
import FormHelperText from '@mui/material/FormHelperText';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import PhotoCameraOutlinedIcon from '@mui/icons-material/PhotoCameraOutlined';
import { initials } from '../../../lib/format';

export const AVATAR_MAX_BYTES = 2 * 1024 * 1024;

type Props = {
  /** Used for the initials when there is no picture. */
  name: string;
  /** The picture already saved, if any. */
  currentUrl?: string;
  /** The newly chosen file, or null. */
  file: File | null;
  onChange: (file: File | null) => void;
  disabled?: boolean;
  label?: string;
};

/** Pick a profile photo: image files only, up to 2 MB, with a preview before saving. */
export function AvatarPicker({ name, currentUrl, file, onChange, disabled, label = 'Profile photo' }: Props) {
  const inputId = useId();
  const [error, setError] = useState<string | null>(null);
  // The preview belongs to one file; when the parent clears or replaces the file it no longer shows.
  const [preview, setPreview] = useState<{ file: File; url: string } | null>(null);
  const previewUrl = preview && preview.file === file ? preview.url : undefined;
  const src = previewUrl ?? currentUrl;

  const choose = (event: ChangeEvent<HTMLInputElement>) => {
    const chosen = event.target.files?.[0];
    event.target.value = ''; // choosing the same file again still fires change
    if (!chosen) return;
    if (!chosen.type.startsWith('image/')) {
      setError('Choose an image file (JPG, PNG or WebP)');
      return;
    }
    if (chosen.size > AVATAR_MAX_BYTES) {
      setError('That image is over 2 MB; choose a smaller one');
      return;
    }
    setError(null);
    // A data URL needs no cleanup, unlike an object URL.
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') setPreview({ file: chosen, url: reader.result });
    };
    reader.readAsDataURL(chosen);
    onChange(chosen);
  };

  return (
    <div>
      <Stack direction="row" spacing={2} sx={{ alignItems: 'center' }}>
        <Avatar
          src={src}
          alt={src ? `${name || 'Your'} profile photo` : undefined}
          sx={{ width: 64, height: 64, fontSize: 24, bgcolor: 'primary.main', color: 'primary.contrastText' }}
        >
          {initials(name) || <PhotoCameraOutlinedIcon />}
        </Avatar>
        <div>
          <Typography variant="body2" sx={{ fontWeight: 600, mb: 0.5 }}>
            {label}
            <Typography component="span" variant="body2" color="textSecondary">
              {' '}
              (optional)
            </Typography>
          </Typography>
          <Stack direction="row" spacing={1}>
            <Button component="label" htmlFor={inputId} size="small" variant="outlined" color="inherit" disabled={disabled}>
              {src ? 'Change photo' : 'Upload photo'}
              <input id={inputId} type="file" accept="image/*" hidden onChange={choose} disabled={disabled} />
            </Button>
            {file && (
              <Button size="small" color="inherit" onClick={() => onChange(null)} disabled={disabled}>
                Remove
              </Button>
            )}
          </Stack>
        </div>
      </Stack>
      <FormHelperText error={Boolean(error)} sx={{ mt: 1 }}>
        {error ?? 'JPG, PNG or WebP, up to 2 MB'}
      </FormHelperText>
    </div>
  );
}
