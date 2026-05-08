import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  items: [],
  unreadCount: 0,
};

const notificationsSlice = createSlice({
  name: 'notifications',
  initialState,
  reducers: {
    pushNotification(state, action) {
      state.items.unshift(action.payload);
      state.unreadCount += 1;
    },
    markAllRead(state) {
      state.unreadCount = 0;
    },
  },
});

export const { pushNotification, markAllRead } = notificationsSlice.actions;
export default notificationsSlice.reducer;
