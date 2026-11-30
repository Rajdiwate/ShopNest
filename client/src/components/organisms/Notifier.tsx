import { useState } from 'react';
import Alert from '@mui/material/Alert';
import Snackbar from '@mui/material/Snackbar';
import { useAppDispatch, useAppSelector } from '../../app/hooks';
import { dismissNotification, selectCurrentNotification } from '../../features/ui/uiSlice';

/** Shows the queued toasts one at a time. */
export function Notifier() {
  const dispatch = useAppDispatch();
  const current = useAppSelector(selectCurrentNotification);
  // The toast being closed stays mounted until its exit animation ends, then leaves the queue.
  const [closingId, setClosingId] = useState<string | null>(null);
  const close = () => current && setClosingId(current.id);

  return (
    <Snackbar
      key={current?.id}
      open={Boolean(current) && current?.id !== closingId}
      autoHideDuration={current?.severity === 'error' ? 6000 : 3000}
      onClose={(_, reason) => reason !== 'clickaway' && close()}
      anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      slotProps={{ transition: { onExited: () => current && dispatch(dismissNotification(current.id)) } }}
    >
      {current ? (
        <Alert severity={current.severity} variant="filled" onClose={close} sx={{ minWidth: 280 }}>
          {current.message}
        </Alert>
      ) : undefined}
    </Snackbar>
  );
}
