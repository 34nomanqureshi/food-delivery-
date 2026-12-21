import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { notificationService } from '../../services/notificationService';

export const fetchNotifications = createAsyncThunk('notifications/fetch', async () => {
  const res = await notificationService.getNotifications();
  return Array.isArray(res.data) ? res.data : res.data?.results || [];
});

export const markAllNotificationsRead = createAsyncThunk('notifications/markAllRead', async () => {
  await notificationService.markAllRead();
  return true;
});

const notificationSlice = createSlice({
  name: 'notifications',
  initialState: { items: [], loading: false },
  reducers: {
    pushNotification: (state, action) => {
      state.items.unshift({
        id: action.payload.id || Date.now(),
        title: action.payload.title || 'Update',
        message: action.payload.message || '',
        is_read: false,
        created_at: action.payload.created_at || new Date().toISOString(),
      });
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchNotifications.fulfilled, (state, action) => {
        state.items = action.payload;
      })
      .addCase(markAllNotificationsRead.fulfilled, (state) => {
        state.items = state.items.map((n) => ({ ...n, is_read: true }));
      });
  },
});

export const { pushNotification } = notificationSlice.actions;
export default notificationSlice.reducer;
