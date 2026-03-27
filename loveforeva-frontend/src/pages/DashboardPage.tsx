import React, { useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import type { AppDispatch, RootState } from '../redux/store';
import { fetchDashboardStats } from '../redux/slices/dashboardSlice';
import Card from '../components/Card';
import SectionHeader from '../components/SectionHeader';
import Badge from '../components/Badge';
import LoadingSpinner from '../components/LoadingSpinner';

const quickActions = [
  { label: 'Memories', icon: '📸', color: 'bg-blue-50', border: 'border-blue-200', path: '/timeline' },
  { label: 'Dates', icon: '🎭', color: 'bg-purple-50', border: 'border-purple-200', path: '/dates' },
  { label: 'Gifts', icon: '🎁', color: 'bg-green-50', border: 'border-green-200', path: '/gifts' },
  { label: 'Proposal', icon: '💎', color: 'bg-amber-50', border: 'border-amber-200', path: '/proposal' }
];

const DashboardPage: React.FC = () => {
  const dispatch = useDispatch<AppDispatch>();
  const navigate = useNavigate();
  const { user } = useSelector((state: RootState) => state.user);
  const { stats, loading, error } = useSelector((state: RootState) => state.dashboard);

  useEffect(() => {
    dispatch(fetchDashboardStats());
  }, [dispatch]);

  const getEventBadgeVariant = (daysAway: number) => {
    if (daysAway <= 7) return 'warning';
    return 'info';
  };

  const getEventStatus = (daysAway: number) => {
    if (daysAway <= 7) return 'Soon!';
    return 'Upcoming';
  };

  if (loading && !stats) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <LoadingSpinner />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-pink-50 to-gray-50 p-8">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Welcome Header */}
        <SectionHeader
          title={`Welcome back, ${user?.first_name || 'Love'}! 👋`}
          subtitle="Here's a snapshot of your beautiful journey together"
        />

        {error && (
          <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 text-amber-700 text-sm">
            {error === 'Couple not found. Please create a couple first.'
              ? 'Connect with your partner to see your relationship stats.'
              : error}
          </div>
        )}

        {/* Statistics Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card variant="elevated" hoverable>
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <p className="text-gray-600 text-sm font-semibold uppercase tracking-wide mb-2">
                  Days Together
                </p>
                <p className="text-5xl font-bold bg-gradient-to-r from-pink-600 to-rose-500 bg-clip-text text-transparent">
                  {stats?.days_together ?? '—'}
                </p>
              </div>
              <span className="text-4xl">💕</span>
            </div>
            <div className="mt-4 pt-4 border-t border-gray-100">
              <p className="text-xs text-gray-500">
                {stats?.years_together !== undefined
                  ? `${stats.years_together.toFixed(1)} years together`
                  : 'Set your start date'}
              </p>
            </div>
          </Card>

          <Card variant="elevated" hoverable>
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <p className="text-gray-600 text-sm font-semibold uppercase tracking-wide mb-2">
                  Years Together
                </p>
                <p className="text-5xl font-bold bg-gradient-to-r from-pink-600 to-rose-500 bg-clip-text text-transparent">
                  {stats?.years_together !== undefined ? Math.floor(stats.years_together) : '—'}
                </p>
              </div>
              <span className="text-4xl">📅</span>
            </div>
            <div className="mt-4 pt-4 border-t border-gray-100">
              <p className="text-xs text-gray-500">This year</p>
            </div>
          </Card>

          <Card variant="elevated" hoverable>
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <p className="text-gray-600 text-sm font-semibold uppercase tracking-wide mb-2">
                  Milestones
                </p>
                <p className="text-5xl font-bold bg-gradient-to-r from-pink-600 to-rose-500 bg-clip-text text-transparent">
                  {stats?.total_milestones ?? '—'}
                </p>
              </div>
              <span className="text-4xl">🎯</span>
            </div>
            <div className="mt-4 pt-4 border-t border-gray-100">
              <p className="text-xs text-gray-500">Memories captured</p>
            </div>
          </Card>
        </div>

        {/* Quick Actions */}
        <div>
          <h2 className="text-2xl font-bold text-gray-900 mb-6 font-poppins">Quick Actions</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {quickActions.map((action, idx) => (
              <button
                key={idx}
                onClick={() => navigate(action.path)}
                className={`${action.color} border-2 ${action.border} rounded-xl p-6 hover:shadow-lg hover:scale-105 transition-all duration-200 text-center group cursor-pointer`}
              >
                <div className="text-4xl mb-3 group-hover:scale-110 transition-transform duration-200">
                  {action.icon}
                </div>
                <div className="font-semibold text-gray-900 text-sm">{action.label}</div>
              </button>
            ))}
          </div>
        </div>

        {/* Upcoming Events */}
        <div>
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-gray-900 font-poppins">Upcoming Events</h2>
          </div>

          {!stats?.upcoming_events?.length ? (
            <Card variant="outlined" hoverable={false}>
              <p className="text-gray-500 text-center py-4">
                No upcoming events. Add milestones and set your relationship start date to see events here.
              </p>
            </Card>
          ) : (
            <div className="space-y-3">
              {stats.upcoming_events.map((event, idx) => (
                <Card key={idx} variant="outlined" hoverable={false}>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <span className="text-3xl">{event.icon}</span>
                      <div>
                        <p className="font-semibold text-gray-900">{event.title}</p>
                        <p className="text-sm text-gray-500">
                          {event.days_away === 0
                            ? 'Today!'
                            : event.days_away === 1
                            ? 'Tomorrow'
                            : `${event.days_away} days away`}
                        </p>
                      </div>
                    </div>
                    <Badge variant={getEventBadgeVariant(event.days_away)} size="sm">
                      {getEventStatus(event.days_away)}
                    </Badge>
                  </div>
                </Card>
              ))}
            </div>
          )}
        </div>

        {/* Call to Action */}
        <Card variant="flat">
          <div className="text-center py-6">
            <h3 className="text-xl font-bold text-gray-900 mb-2 font-poppins">
              Ready to create a memory?
            </h3>
            <p className="text-gray-600 mb-4">Plan a special date or add a new milestone</p>
            <div className="flex gap-3 justify-center">
              <button
                onClick={() => navigate('/dates')}
                className="bg-pink-500 hover:bg-pink-600 text-white px-6 py-2 rounded-lg font-semibold transition-colors"
              >
                Plan a Date
              </button>
              <button
                onClick={() => navigate('/timeline')}
                className="bg-white border-2 border-pink-500 text-pink-600 hover:bg-pink-50 px-6 py-2 rounded-lg font-semibold transition-colors"
              >
                Add Milestone
              </button>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
};

export default DashboardPage;
