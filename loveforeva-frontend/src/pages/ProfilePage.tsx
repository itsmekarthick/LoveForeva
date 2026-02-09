import React, { useState } from 'react';
import { useSelector } from 'react-redux';
import type { RootState } from '../redux/store';
import Card from '../components/Card';
import SectionHeader from '../components/SectionHeader';
import Input from '../components/Input';

const ProfilePage: React.FC = () => {
  const { user } = useSelector((state: RootState) => state.user);
  const [showPassword, setShowPassword] = useState(false);
  const [activeTab, setActiveTab] = useState('profile');

  const tabs = ['profile', 'security', 'notifications', 'privacy'];

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-pink-50 to-gray-50 p-8">
      <div className="max-w-2xl mx-auto">
        <SectionHeader
          title="Profile Settings"
          subtitle="Manage your account and preferences"
        />

        {/* Tabs */}
        <div className="flex gap-3 mb-8 border-b border-gray-200">
          {tabs.map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-6 py-3 font-semibold capitalize transition-colors border-b-2 ${
                activeTab === tab
                  ? 'border-pink-500 text-pink-600'
                  : 'border-transparent text-gray-600 hover:text-gray-900'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        {/* Profile Tab */}
        {activeTab === 'profile' && (
          <div className="space-y-6">
            <Card variant="elevated">
              <h3 className="text-xl font-bold text-gray-900 mb-6 font-poppins">Profile Information</h3>
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <Input
                    label="First Name"
                    value={user?.first_name || ''}
                    placeholder="Your first name"
                  />
                  <Input
                    label="Last Name"
                    value={user?.last_name || ''}
                    placeholder="Your last name"
                  />
                </div>
                <Input
                  label="Email"
                  type="email"
                  value={user?.email || ''}
                  placeholder="your@example.com"
                />
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Bio</label>
                  <textarea
                    className="w-full px-4 py-2.5 rounded-lg border-2 border-gray-300 focus:border-pink-500 focus:ring-2 focus:ring-pink-100 transition-all duration-200 font-poppins resize-none"
                    rows={4}
                    placeholder="Tell us about yourself..."
                  />
                </div>
                <div className="flex gap-3 pt-4">
                  <button className="flex-1 bg-pink-500 hover:bg-pink-600 text-white px-6 py-2 rounded-lg font-semibold transition-colors">
                    Save Changes
                  </button>
                  <button className="flex-1 bg-gray-200 hover:bg-gray-300 text-gray-900 px-6 py-2 rounded-lg font-semibold transition-colors">
                    Cancel
                  </button>
                </div>
              </div>
            </Card>
          </div>
        )}

        {/* Security Tab */}
        {activeTab === 'security' && (
          <div className="space-y-6">
            <Card variant="elevated">
              <h3 className="text-xl font-bold text-gray-900 mb-6 font-poppins">Change Password</h3>
              <div className="space-y-4">
                <Input
                  label="Current Password"
                  type={showPassword ? 'text' : 'password'}
                  placeholder="••••••••"
                />
                <Input
                  label="New Password"
                  type={showPassword ? 'text' : 'password'}
                  placeholder="••••••••"
                />
                <Input
                  label="Confirm New Password"
                  type={showPassword ? 'text' : 'password'}
                  placeholder="••••••••"
                />
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={showPassword}
                    onChange={(e) => setShowPassword(e.target.checked)}
                    className="w-4 h-4 rounded accent-pink-500"
                  />
                  <span className="text-sm text-gray-700">Show password</span>
                </label>
                <button className="w-full bg-pink-500 hover:bg-pink-600 text-white px-6 py-2 rounded-lg font-semibold transition-colors">
                  Update Password
                </button>
              </div>
            </Card>
          </div>
        )}

        {/* Notifications Tab */}
        {activeTab === 'notifications' && (
          <div className="space-y-6">
            <Card variant="elevated">
              <h3 className="text-xl font-bold text-gray-900 mb-6 font-poppins">Notification Preferences</h3>
              <div className="space-y-4">
                {[
                  { name: 'Push Notifications', desc: 'Get notifications on your device' },
                  { name: 'Email Notifications', desc: 'Receive email updates' },
                  { name: 'Anniversary Reminders', desc: 'Reminders before special dates' },
                  { name: 'Weekly Summary', desc: 'Get a weekly summary of activities' }
                ].map((pref) => (
                  <div key={pref.name} className="flex items-center justify-between p-4 bg-gray-50 hover:bg-gray-100 rounded-lg transition-colors">
                    <div>
                      <p className="font-semibold text-gray-900">{pref.name}</p>
                      <p className="text-sm text-gray-600">{pref.desc}</p>
                    </div>
                    <input
                      type="checkbox"
                      defaultChecked
                      className="w-5 h-5 rounded accent-pink-500 cursor-pointer"
                    />
                  </div>
                ))}
                <button className="w-full bg-pink-500 hover:bg-pink-600 text-white px-6 py-2 rounded-lg font-semibold transition-colors mt-4">
                  Save Preferences
                </button>
              </div>
            </Card>
          </div>
        )}

        {/* Privacy Tab */}
        {activeTab === 'privacy' && (
          <div className="space-y-6">
            <Card variant="elevated">
              <h3 className="text-xl font-bold text-gray-900 mb-6 font-poppins">Privacy & Safety</h3>
              <div className="space-y-4">
                {[
                  { name: 'Profile is Public', desc: 'Allow others to view your profile' },
                  { name: 'Show Relationship Timeline', desc: 'Display your timeline publicly' },
                  { name: 'Allow Messages', desc: 'Enable direct messages from others' },
                  { name: 'Share Analytics', desc: 'Help us improve by sharing usage data' }
                ].map((setting) => (
                  <div key={setting.name} className="flex items-center justify-between p-4 bg-gray-50 hover:bg-gray-100 rounded-lg transition-colors">
                    <div>
                      <p className="font-semibold text-gray-900">{setting.name}</p>
                      <p className="text-sm text-gray-600">{setting.desc}</p>
                    </div>
                    <input
                      type="checkbox"
                      defaultChecked={false}
                      className="w-5 h-5 rounded accent-pink-500 cursor-pointer"
                    />
                  </div>
                ))}
                <button className="w-full bg-pink-500 hover:bg-pink-600 text-white px-6 py-2 rounded-lg font-semibold transition-colors mt-4">
                  Save Settings
                </button>
              </div>
            </Card>

            {/* Danger Zone */}
            <Card variant="flat" className="border-red-200 bg-red-50">
              <h3 className="text-lg font-bold text-red-900 mb-4 font-poppins">Danger Zone</h3>
              <p className="text-sm text-red-800 mb-4">
                Once you delete your account, there is no going back. Please be certain.
              </p>
              <button className="bg-red-600 hover:bg-red-700 text-white px-6 py-2 rounded-lg font-semibold transition-colors">
                Delete Account
              </button>
            </Card>
          </div>
        )}
      </div>
    </div>
  );
};

export default ProfilePage;
