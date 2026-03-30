import { configureStore } from '@reduxjs/toolkit';
import authReducer from './slices/authSlice';
import userReducer from './slices/userSlice';
import milestonesReducer from './slices/milestonesSlice';
import dateIdeasReducer from './slices/dateIdeasSlice';
import giftsReducer from './slices/giftsSlice';
import proposalReducer from './slices/proposalSlice';
import dashboardReducer from './slices/dashboardSlice';
import groupsReducer from './slices/groupsSlice';
import feedReducer from './slices/feedSlice';
import galleryReducer from './slices/gallerySlice';
import itineraryReducer from './slices/itinerarySlice';
import friendsReducer from './slices/friendsSlice';
import expensesReducer from './slices/expensesSlice';

const store = configureStore({
  reducer: {
    auth: authReducer,
    user: userReducer,
    milestones: milestonesReducer,
    dateIdeas: dateIdeasReducer,
    gifts: giftsReducer,
    proposal: proposalReducer,
    dashboard: dashboardReducer,
    groups: groupsReducer,
    feed: feedReducer,
    gallery: galleryReducer,
    itinerary: itineraryReducer,
    friends: friendsReducer,
    expenses: expensesReducer,
  },
});

export { store };
export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
