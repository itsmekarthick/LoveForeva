import React, { useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import type { AppDispatch, RootState } from '../redux/store';

const ProfilePage: React.FC = () => {
  const { user } = useSelector((state: RootState) => state.user);
  const [showPassword, setShowPassword] = useState(false);
  const [preferences, setPreferences] = useState({
    pushNotifications: true,
    emailNotifications: true,
    shareActivity: true,
  });

  return (
    <div className="p-8 max-w-4xl">
      <h1 className="text-3xl font-bold text-gray-900 mb-8">Profile Settings</h1>

      {/* User Info */}
      <div className="bg-white rounded-lg border border-gray-200 p-8 mb-8">
        <h2 className="text-xl font-bold text-gray-900 mb-6">Profile Information</h2>
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">First Name</label>
              <input type="text" value={user?.first_name || ''} className="w-full border border-gray-300 rounded-lg px-4 py-2" />
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Last Name</label>
              <input type="text" value={user?.last_name || ''} className="w-full border border-gray-300 rounded-lg px-4 py-2" />
            </div>
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">Email</label>
            <input type="email" value={user?.email || ''} className="w-full border border-gray-300 rounded-lg px-4 py-2" />
          </div>
        </div>
      </div>

      {/* Security */}
      <div className="bg-white rounded-lg border border-gray-200 p-8 mb-8">
        <h2 className="text-xl font-bold text-gray-900 mb-6">Security</h2>
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">Current Password</label>
            <input type={showPassword ? 'text' : 'password'} className="w-full border border-gray-300 rounded-lg px-4 py-2" />
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">New Password</label>
            <input type={showPassword ? 'text' : 'password'} className="w-full border border-gray-300 rounded-lg px-4 py-2" />
          </div>
          <label className="flex items-center gap-2">
            <input type="checkbox" checked={showPassword} onChange={(e) => setShowPassword(e.target.checked)} />
            <span className="text-sm text-gray-700">Show Password</span>
          </label>
          <button className="bg-pink-500 text-white px-6 py-2 rounded-lg hover:bg-pink-600">Change Password</button>
        </div>
      </div>

      {/* Notifications */}
      <div className="bg-white rounded-lg border border-gray-200 p-8 mb-8">
        <h2 className="text-xl font-bold text-gray-900 mb-6">Notifications</h2>
        <div className="space-y-4">
          {Object.entries(preferences).map(([key, value]) => (
            <label key={key} className="flex items-center gap-3">
              <input type="checkbox" checked={value} className="w-5 h-5 accent-pink-500" />
              <span className="text-gray-700 capitalize">{key.replace(/([A-Z])/g, ' $1')}</span>
            </label>
          ))}
        </div>
      </div>

      {/* Danger Zone */}
      <div className="bg-red-50 border border-red-200 rounded-lg p-8">
        <h2 className="text-xl font-bold text-red-900 mb-4">Danger Zone</h2>
        <button className="bg-red-600 text-white px-6 py-2 rounded-lg hover:bg-red-700">Delete Account</button>
      </div>
    </div>
  );
};

export default ProfilePage;
