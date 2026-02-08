import { configureStore } from '@reduxjs/toolkit';
import authReducer from './slices/authSlice';
import userReducer from './slices/userSlice';
import coupleReducer from './slices/coupleSlice';

export const store = configureStore({
  reducer: {
    auth: authReducer,
    user: userReducer,
    couple: coupleReducer,
  },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
