import { configureStore } from '@reduxjs/toolkit';
import authReducer from '../features/auth/authSlice';
import themeReducer from '../features/theme/themeSlice';
import medicinesReducer from '../features/medicines/medicinesSlice';
import notificationsReducer from '../features/notifications/notificationsSlice';
import walletReducer from '../features/wallet/walletSlice';
import aiReducer from '../features/ai/aiSlice';
import adminReducer from '../features/admin/adminSlice';

export const store = configureStore({
  reducer: {
    auth: authReducer,
    theme: themeReducer,
    medicines: medicinesReducer,
    notifications: notificationsReducer,
    wallet: walletReducer,
    ai: aiReducer,
    admin: adminReducer,
  },
});
