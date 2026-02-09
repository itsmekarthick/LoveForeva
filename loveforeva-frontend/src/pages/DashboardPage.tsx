import React from 'react';
import { useSelector } from 'react-redux';
import type { RootState } from '../redux/store';

const DashboardPage: React.FC = () => {
  const { user } = useSelector((state: RootState) => state.user);
  const couple = null; // Couple data will be fetched from backend

  return (
    <div className="p-8 space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Welcome back, {user?.first_name}! 👋</h1>
        <p className="text-gray-600 mt-2">Here's what's happening in your relationship</p>
      </div>

      {couple && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white rounded-lg p-6 border border-gray-200 shadow-sm">
            <div className="text-gray-600 text-sm font-semibold mb-2">Days Together</div>
            <div className="text-4xl font-bold text-pink-600">{couple.days_together || 365}</div>
          </div>
          <div className="bg-white rounded-lg p-6 border border-gray-200 shadow-sm">
            <div className="text-gray-600 text-sm font-semibold mb-2">Years Together</div>
            <div className="text-4xl font-bold text-pink-600">{couple.years_together || 1}</div>
          </div>
          <div className="bg-white rounded-lg p-6 border border-gray-200 shadow-sm">
            <div className="text-gray-600 text-sm font-semibold mb-2">Milestones</div>
            <div className="text-4xl font-bold text-pink-600">12</div>
          </div>
        </div>
      )}

      <div>
        <h2 className="text-xl font-bold text-gray-900 mb-4">Quick Actions</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {['�� Memory', '🤖 Dates', '🎁 Gifts', '💎 Proposal'].map((action) => (
            <button key={action} className="bg-white border-2 border-pink-100 rounded-lg p-4 hover:border-pink-300 hover:bg-pink-50 transition-colors text-center">
              <div className="text-2xl mb-1">{action.split(' ')[0]}</div>
              <div className="text-sm font-semibold">{action.split(' ')[1]}</div>
            </button>
          ))}
        </div>
      </div>

      <div>
        <h2 className="text-xl font-bold text-gray-900 mb-4">Upcoming Events</h2>
        <div className="space-y-2">
          <div className="flex items-center gap-3 bg-white p-3 rounded-lg border border-gray-200">
            <span className="text-xl">💕</span>
            <div><p className="font-semibold">Anniversary</p><p className="text-sm text-gray-500">45 days away</p></div>
          </div>
          <div className="flex items-center gap-3 bg-white p-3 rounded-lg border border-gray-200">
            <span className="text-xl">🎂</span>
            <div><p className="font-semibold">Birthday</p><p className="text-sm text-gray-500">23 days away</p></div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DashboardPage;
