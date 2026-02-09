import { configureStore } from '@reduxjs/toolkit';
import authReducer from './slices/authSlice';
import userReducer from './slices/userSlice';
import milestonesReducer from './slices/milestonesSlice';
import dateIdeasReducer from './slices/dateIdeasSlice';
import giftsReducer from './slices/giftsSlice';
import proposalReducer from './slices/proposalSlice';

const store = configureStore({
  reducer: {
    auth: authReducer,
    user: userReducer,
    milestones: milestonesReducer,
    dateIdeas: dateIdeasReducer,
    gifts: giftsReducer,
    proposal: proposalReducer,
  },
});

export { store };
export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
