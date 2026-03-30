import React from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import type { AppDispatch, RootState } from '../redux/store';
import { logout } from '../redux/slices/authSlice';

const Sidebar: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const dispatch = useDispatch<AppDispatch>();
  const { user } = useSelector((state: RootState) => state.user);
  const { currentGroup } = useSelector((state: RootState) => state.groups);

  // Check if we're inside a group context
  const groupMatch = location.pathname.match(/^\/groups\/([^/]+)/);
  const groupId = groupMatch?.[1];
  const inGroupContext = !!groupId;

  const handleLogout = () => {
    if (confirm('Are you sure you want to sign out?')) {
      dispatch(logout());
      navigate('/login');
    }
  };

  const isActive = (path: string) => location.pathname === path;
  const isActivePrefix = (prefix: string) => location.pathname.startsWith(prefix);

  // Top-level navigation (always shown)
  const topNavItems = [
    { path: '/', label: 'Feed', icon: '🏠' },
    { path: '/explore', label: 'Explore', icon: '🔍' },
    { path: '/itinerary', label: 'Itinerary', icon: '🗺️' },
    { path: '/gallery', label: 'Gallery', icon: '🖼️' },
    { path: '/gifts', label: 'Gifts', icon: '🎁' },
    { path: '/timeline', label: 'Timeline', icon: '📸' },
    { path: '/groups', label: 'Groups', icon: '👥' },
    { path: '/friends', label: 'Friends', icon: '👫' },
    { path: '/profile', label: 'Profile', icon: '👤' },
  ];

  // Group-context navigation (when inside /groups/:groupId/*)
  const groupNavItems = groupId
    ? [
        { path: `/groups/${groupId}`, label: 'Overview', icon: '📊' },
        { path: `/groups/${groupId}/timeline`, label: 'Timeline', icon: '📸' },
        { path: `/groups/${groupId}/activities`, label: 'Activities', icon: '🎯' },
        { path: `/groups/${groupId}/gallery`, label: 'Gallery', icon: '🖼️' },
        { path: `/groups/${groupId}/gifts`, label: 'Gifts', icon: '🎁' },
        { path: `/groups/${groupId}/itinerary`, label: 'Itinerary', icon: '🗺️' },
        { path: `/groups/${groupId}/expenses`, label: 'Expenses', icon: '💰' },
        ...(currentGroup?.group_type === 'couple'
          ? [{ path: `/groups/${groupId}/proposal`, label: 'Proposal', icon: '💎' }]
          : []),
        { path: `/groups/${groupId}/settings`, label: 'Settings', icon: '⚙️' },
      ]
    : [];

  return (
    <aside className="w-64 bg-gradient-to-b from-white via-white to-pink-50 border-r border-gray-100 h-screen flex flex-col shadow-sm">
      {/* Logo */}
      <div className="p-6 border-b border-gray-100">
        <Link to="/" className="flex items-center gap-3">
          <div className="text-4xl animate-pulse">💕</div>
          <div>
            <h1 className="text-2xl font-bold bg-gradient-to-r from-pink-500 to-pink-600 bg-clip-text text-transparent">LoveForeva</h1>
            <p className="text-xs text-gray-500 font-medium">Plan together</p>
          </div>
        </Link>
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
        {/* Top-level nav */}
        {topNavItems.map((item) => (
          <Link
            key={item.path}
            to={item.path}
            className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-300 ${
              item.path === '/'
                ? isActive('/')
                  ? 'bg-gradient-to-r from-pink-500 to-pink-600 text-white font-semibold shadow-md shadow-pink-500/30'
                  : 'text-gray-700 hover:bg-gray-100'
                : isActivePrefix(item.path)
                  ? 'bg-gradient-to-r from-pink-500 to-pink-600 text-white font-semibold shadow-md shadow-pink-500/30'
                  : 'text-gray-700 hover:bg-gray-100'
            }`}
          >
            <span className="text-xl">{item.icon}</span>
            <span>{item.label}</span>
          </Link>
        ))}

        {/* Group context nav */}
        {inGroupContext && groupNavItems.length > 0 && (
          <>
            <div className="pt-4 pb-2">
              <div className="flex items-center gap-2 px-2">
                <Link
                  to="/groups"
                  className="text-xs text-pink-500 hover:text-pink-600 font-medium transition-colors"
                >
                  ← All Groups
                </Link>
              </div>
              {currentGroup && (
                <div className="mt-2 px-3 py-2 bg-gradient-to-r from-pink-50 to-purple-50 rounded-lg border border-pink-100">
                  <p className="text-sm font-semibold text-gray-900 truncate">{currentGroup.name}</p>
                  <p className="text-xs text-gray-500">{currentGroup.group_type} · {currentGroup.member_count} members</p>
                </div>
              )}
            </div>

            {groupNavItems.map((item) => (
              <Link
                key={item.path}
                to={item.path}
                className={`flex items-center gap-3 px-4 py-2.5 rounded-lg transition-all duration-300 text-sm ${
                  isActive(item.path)
                    ? 'bg-pink-100 text-pink-700 font-semibold'
                    : 'text-gray-600 hover:bg-gray-100'
                }`}
              >
                <span className="text-lg">{item.icon}</span>
                <span>{item.label}</span>
              </Link>
            ))}
          </>
        )}
      </nav>

      {/* User Info & Logout */}
      <div className="p-4 border-t border-gray-100">
        <div className="flex items-center gap-3 mb-4 p-3 bg-gradient-to-r from-pink-50 to-pink-100 rounded-lg border border-pink-200">
          <div className="w-10 h-10 rounded-full bg-gradient-to-r from-pink-300 to-pink-400 flex items-center justify-center text-lg">
            👤
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold text-gray-900 truncate">
              {user?.first_name} {user?.last_name}
            </p>
            <p className="text-xs text-gray-500 truncate">{user?.email}</p>
          </div>
        </div>
        <button
          onClick={handleLogout}
          className="w-full px-4 py-2.5 bg-gradient-to-r from-red-50 to-red-100 text-red-600 font-semibold rounded-lg hover:from-red-100 hover:to-red-200 transition-all duration-300 text-sm border border-red-200 hover:shadow-md"
        >
          Sign Out
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
