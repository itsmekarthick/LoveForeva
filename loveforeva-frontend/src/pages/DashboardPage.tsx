import React from 'react';
import { useSelector } from 'react-redux';
import type { RootState } from '../redux/store';
import Card from '../components/Card';
import SectionHeader from '../components/SectionHeader';
import Badge from '../components/Badge';

const DashboardPage: React.FC = () => {
  const { user } = useSelector((state: RootState) => state.user);

  const stats = [
    { label: 'Days Together', value: 365, icon: '💕', color: 'pink' },
    { label: 'Years Together', value: 1, icon: '📅', color: 'rose' },
    { label: 'Milestones', value: 12, icon: '🎯', color: 'purple' }
  ];

  const quickActions = [
    { label: 'Memories', icon: '📸', color: 'bg-blue-50', border: 'border-blue-200' },
    { label: 'Dates', icon: '🎭', color: 'bg-purple-50', border: 'border-purple-200' },
    { label: 'Gifts', icon: '🎁', color: 'bg-green-50', border: 'border-green-200' },
    { label: 'Proposal', icon: '💎', color: 'bg-amber-50', border: 'border-amber-200' }
  ];

  const upcomingEvents = [
    { title: 'Anniversary', date: '45 days away', icon: '💕', status: 'upcoming' },
    { title: 'Birthday', date: '23 days away', icon: '🎂', status: 'upcoming' },
    { title: 'Date Night', date: '5 days away', icon: '🍽️', status: 'soon' }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-pink-50 to-gray-50 p-8">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Welcome Header */}
        <SectionHeader
          title={`Welcome back, ${user?.first_name || 'Love'}! 👋`}
          subtitle="Here's a snapshot of your beautiful journey together"
        />

        {/* Statistics Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {stats.map((stat, idx) => (
            <Card key={idx} variant="elevated" hoverable>
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <p className="text-gray-600 text-sm font-semibold uppercase tracking-wide mb-2">
                    {stat.label}
                  </p>
                  <p className="text-5xl font-bold bg-gradient-to-r from-pink-600 to-rose-500 bg-clip-text text-transparent">
                    {stat.value}
                  </p>
                </div>
                <span className="text-4xl">{stat.icon}</span>
              </div>
              <div className="mt-4 pt-4 border-t border-gray-100">
                <p className="text-xs text-gray-500">This year</p>
              </div>
            </Card>
          ))}
        </div>

        {/* Quick Actions */}
        <div>
          <h2 className="text-2xl font-bold text-gray-900 mb-6 font-poppins">Quick Actions</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {quickActions.map((action, idx) => (
              <button
                key={idx}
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
            <button className="text-pink-600 hover:text-pink-700 text-sm font-semibold">
              View All →
            </button>
          </div>
          <div className="space-y-3">
            {upcomingEvents.map((event, idx) => (
              <Card key={idx} variant="outlined" hoverable={false}>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <span className="text-3xl">{event.icon}</span>
                    <div>
                      <p className="font-semibold text-gray-900">{event.title}</p>
                      <p className="text-sm text-gray-500">{event.date}</p>
                    </div>
                  </div>
                  <Badge
                    variant={event.status === 'soon' ? 'warning' : 'info'}
                    size="sm"
                  >
                    {event.status === 'soon' ? 'Soon!' : 'Upcoming'}
                  </Badge>
                </div>
              </Card>
            ))}
          </div>
        </div>

        {/* Call to Action */}
        <Card variant="flat">
          <div className="text-center py-6">
            <h3 className="text-xl font-bold text-gray-900 mb-2 font-poppins">
              Ready to create a memory?
            </h3>
            <p className="text-gray-600 mb-4">Plan a special date or add a new milestone</p>
            <div className="flex gap-3 justify-center">
              <button className="bg-pink-500 hover:bg-pink-600 text-white px-6 py-2 rounded-lg font-semibold transition-colors">
                Plan a Date
              </button>
              <button className="bg-white border-2 border-pink-500 text-pink-600 hover:bg-pink-50 px-6 py-2 rounded-lg font-semibold transition-colors">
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
