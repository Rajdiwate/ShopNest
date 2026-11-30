import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Stack from '@mui/material/Stack';
import ErrorOutlineRoundedIcon from '@mui/icons-material/ErrorOutlineRounded';
import { isRouteErrorResponse, useRouteError } from 'react-router';
import { Logo } from '../components/atoms/Logo';
import { EmptyState } from '../components/molecules/EmptyState';

const RELOAD_KEY = 'shopnest-chunk-reload';

/** A page chunk that no longer exists (new deploy, or the dev server re-bundled). */
const isStaleChunk = (error: unknown) =>
  error instanceof Error && /dynamically imported module|Importing a module script failed|Loading chunk/i.test(error.message);

/** Shown when a page fails to load or render. A stale page chunk reloads once by itself. */
export default function ErrorPage() {
  const error = useRouteError();

  if (isStaleChunk(error)) {
    try {
      if (sessionStorage.getItem(RELOAD_KEY) !== location.pathname) {
        sessionStorage.setItem(RELOAD_KEY, location.pathname);
        location.reload();
        return null;
      }
    } catch {
      // Storage unavailable: fall through to the message.
    }
  }

  const notFound = isRouteErrorResponse(error) && error.status === 404;
  return (
    <Box sx={{ minHeight: '100vh', p: 3 }}>
      <Logo />
      <EmptyState
        icon={<ErrorOutlineRoundedIcon />}
        title={notFound ? 'Page not found' : 'Something went wrong'}
        description={notFound ? "The page you're looking for doesn't exist." : 'Please reload the page. If it keeps happening, try again in a few minutes.'}
        action={
          <Stack direction="row" spacing={1.5}>
            <Button variant="contained" onClick={() => location.reload()}>
              Reload
            </Button>
            <Button variant="outlined" color="inherit" href="/">
              Go home
            </Button>
          </Stack>
        }
      />
    </Box>
  );
}
