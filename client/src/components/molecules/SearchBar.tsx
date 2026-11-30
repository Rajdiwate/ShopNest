import { useState, type FormEvent } from 'react';
import InputBase from '@mui/material/InputBase';
import IconButton from '@mui/material/IconButton';
import Paper from '@mui/material/Paper';
import SearchRoundedIcon from '@mui/icons-material/SearchRounded';
import CloseRoundedIcon from '@mui/icons-material/CloseRounded';
import { useNavigate, useSearchParams } from 'react-router';

/** Searches the catalogue; the keyword lives in the /products URL. */
export function SearchBar({ autoFocus = false }: { autoFocus?: boolean }) {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const current = params.get('keyword') ?? '';
  const [value, setValue] = useState(current);
  const [synced, setSynced] = useState(current);

  // Follow the URL when it changes elsewhere (back button, cleared filters).
  if (synced !== current) {
    setSynced(current);
    setValue(current);
  }

  const submit = (event: FormEvent) => {
    event.preventDefault();
    const keyword = value.trim();
    navigate(keyword ? `/products?keyword=${encodeURIComponent(keyword)}` : '/products');
  };

  return (
    <Paper
      component="form"
      role="search"
      onSubmit={submit}
      variant="outlined"
      sx={{
        display: 'flex',
        alignItems: 'center',
        px: 1.5,
        width: '100%',
        borderRadius: 999,
        bgcolor: 'background.paper',
        '&:focus-within': { borderColor: 'primary.main' },
      }}
    >
      <SearchRoundedIcon sx={{ color: 'text.secondary', mr: 1 }} fontSize="small" />
      <InputBase
        value={value}
        onChange={(e) => setValue(e.target.value)}
        placeholder="Search products"
        autoFocus={autoFocus}
        sx={{ flex: 1, py: 0.75 }}
        slotProps={{ input: { 'aria-label': 'Search products', type: 'search', enterKeyHint: 'search' } }}
      />
      {value && (
        <IconButton size="small" aria-label="Clear search" onClick={() => setValue('')}>
          <CloseRoundedIcon fontSize="small" />
        </IconButton>
      )}
    </Paper>
  );
}
