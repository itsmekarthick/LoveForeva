import { configureStore } from '@reduxjs/toolkit';
import authReducer from './slices/authSlice';
import userReducer from './slices/userSlice';
import coupleReducer from './slices/coupleSlice';
import feedReducer from './slices/feedSlice';
import groupsReducer from './slices/groupsSlice';
import friendsReducer from './slices/friendsSlice';
import expensesReducer from './slices/expensesSlice';
import galleryReducer from './slices/gallerySlice';
import itineraryReducer from './slices/itinerarySlice';
import giftsReducer from './slices/giftsSlice';
import milestonesReducer from './slices/milestonesSlice';

export const store = configureStore({
  reducer: {
    auth: authReducer,
    user: userReducer,
    couple: coupleReducer,
    feed: feedReducer,
    groups: groupsReducer,
    friends: friendsReducer,
    expenses: expensesReducer,
    gallery: galleryReducer,
    itinerary: itineraryReducer,
    gifts: giftsReducer,
    milestones: milestonesReducer,
  },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
