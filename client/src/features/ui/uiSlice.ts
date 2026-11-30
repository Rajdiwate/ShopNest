import { createSlice, nanoid, type PayloadAction } from '@reduxjs/toolkit';
import type { AlertColor } from '@mui/material/Alert';

export interface Notification {
  id: string;
  message: string;
  severity: AlertColor;
}

interface UiState {
  notifications: Notification[];
}

const initialState: UiState = { notifications: [] };

const uiSlice = createSlice({
  name: 'ui',
  initialState,
  reducers: {
    notify: {
      reducer: (state, action: PayloadAction<Notification>) => {
        state.notifications.push(action.payload);
      },
      prepare: (message: string, severity: AlertColor = 'success') => ({
        payload: { id: nanoid(), message, severity },
      }),
    },
    dismissNotification: (state, action: PayloadAction<string>) => {
      state.notifications = state.notifications.filter((n) => n.id !== action.payload);
    },
  },
  selectors: {
    selectCurrentNotification: (state) => state.notifications[0] ?? null,
  },
});

export const { notify, dismissNotification } = uiSlice.actions;
export const { selectCurrentNotification } = uiSlice.selectors;
export default uiSlice.reducer;
