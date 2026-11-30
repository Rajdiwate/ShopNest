import { useCallback } from 'react';
import type { AlertColor } from '@mui/material/Alert';
import { useAppDispatch } from '../app/hooks';
import { notify } from '../features/ui/uiSlice';

/** Shows a toast: `notify('Saved')` or `notify('Failed', 'error')`. */
export function useNotify() {
  const dispatch = useAppDispatch();
  return useCallback((message: string, severity: AlertColor = 'success') => dispatch(notify(message, severity)), [dispatch]);
}
