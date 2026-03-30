import React, { useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import type { AppDispatch, RootState } from './redux/store';
import { fetchMe } from './redux/slices/userSlice';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Sidebar from './components/Sidebar';
import LoginPage from './pages/auth/LoginPage';
import SignupPage from './pages/auth/SignupPage';

// Top-level pages
import FeedPage from './pages/FeedPage';
import ExplorePage from './pages/ExplorePage';
import ProfilePage from './pages/ProfilePage';
import CreatePostPage from './pages/CreatePostPage';
import PostDetailPage from './pages/PostDetailPage';

// Personal feature pages
import GiftsPage from './pages/GiftsPage';
import TimelinePage from './pages/TimelinePage';
import FriendsPage from './pages/FriendsPage';
import ItineraryPlannerPage from './pages/groups/ItineraryPlannerPage';
import GroupGalleryPage from './pages/groups/GroupGalleryPage';

// Group pages
import GroupsListPage from './pages/groups/GroupsListPage';
import CreateGroupPage from './pages/groups/CreateGroupPage';
import GroupDetailPage from './pages/groups/GroupDetailPage';
import GroupTimelinePage from './pages/groups/GroupTimelinePage';
import GroupActivitiesPage from './pages/groups/GroupActivitiesPage';
import GroupGiftsPage from './pages/groups/GroupGiftsPage';
import GroupExpensesPage from './pages/groups/GroupExpensesPage';
import GroupProposalPage from './pages/groups/GroupProposalPage';
import GroupSettingsPage from './pages/groups/GroupSettingsPage';

import './App.css';

function App() {
  const dispatch = useDispatch<AppDispatch>();
  const { isAuthenticated, loading } = useSelector((state: RootState) => state.auth);

  useEffect(() => {
    if (isAuthenticated) {
      dispatch(fetchMe());
    }
  }, [dispatch, isAuthenticated]);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-pink-500"></div>
      </div>
    );
  }

  return (
    <Router>
      {isAuthenticated ? (
        <div className="flex h-screen bg-gray-50">
          <Sidebar />
          <main className="flex-1 overflow-y-auto">
            <Routes>
              {/* Feed & Explore */}
              <Route path="/" element={<FeedPage />} />
              <Route path="/explore" element={<ExplorePage />} />

              {/* Posts */}
              <Route path="/post/create" element={<CreatePostPage />} />
              <Route path="/post/:postId" element={<PostDetailPage />} />

              {/* Personal features (solo — no group required) */}
              <Route path="/itinerary" element={<ItineraryPlannerPage personalMode />} />
              <Route path="/gallery" element={<GroupGalleryPage personalMode />} />
              <Route path="/gifts" element={<GiftsPage />} />
              <Route path="/timeline" element={<TimelinePage />} />
              <Route path="/friends" element={<FriendsPage />} />

              {/* Groups */}
              <Route path="/groups" element={<GroupsListPage />} />
              <Route path="/groups/create" element={<CreateGroupPage />} />
              <Route path="/groups/:groupId" element={<GroupDetailPage />} />
              <Route path="/groups/:groupId/timeline" element={<GroupTimelinePage />} />
              <Route path="/groups/:groupId/activities" element={<GroupActivitiesPage />} />
              <Route path="/groups/:groupId/gallery" element={<GroupGalleryPage />} />
              <Route path="/groups/:groupId/gifts" element={<GroupGiftsPage />} />
              <Route path="/groups/:groupId/proposal" element={<GroupProposalPage />} />
              <Route path="/groups/:groupId/settings" element={<GroupSettingsPage />} />
              <Route path="/groups/:groupId/itinerary" element={<ItineraryPlannerPage />} />
              <Route path="/groups/:groupId/expenses" element={<GroupExpensesPage />} />

              {/* Profile */}
              <Route path="/profile" element={<ProfilePage />} />

              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </main>
        </div>
      ) : (
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/signup" element={<SignupPage />} />
          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      )}
    </Router>
  );
}

export default App;
