import React, { useState } from 'react';
import { useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import type { AppDispatch } from '../../redux/store';
import { createGroup } from '../../redux/slices/groupsSlice';

const groupTypes = [
  { value: 'couple', label: 'Couple', icon: '💕', desc: 'Plan romantic experiences together' },
  { value: 'trip', label: 'Trip', icon: '✈️', desc: 'Plan a trip with your travel group' },
  { value: 'friends', label: 'Friends', icon: '👥', desc: 'Hang out and plan activities' },
  { value: 'family', label: 'Family', icon: '👨‍👩‍👧‍👦', desc: 'Family outings and events' },
  { value: 'custom', label: 'Custom', icon: '⭐', desc: 'Any group with any purpose' },
];

const CreateGroupPage: React.FC = () => {
  const dispatch = useDispatch<AppDispatch>();
  const navigate = useNavigate();
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [groupType, setGroupType] = useState('friends');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) { setError('Group name is required'); return; }
    setSubmitting(true);
    setError('');
    try {
      const result = await dispatch(
        createGroup({ name: name.trim(), group_type: groupType, description: description.trim() || undefined })
      ).unwrap();
      navigate(`/groups/${result.id}`);
    } catch (err: any) {
      setError(typeof err === 'string' ? err : 'Failed to create group');
    }
    setSubmitting(false);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-pink-50/30 to-gray-50">
      <div className="max-w-lg mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-2xl font-extrabold text-gray-900">Create Group</h1>
          <p className="text-sm text-gray-500 mt-0.5">Start planning with your people</p>
        </div>

        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Group Type */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2.5">Group Type</label>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                {groupTypes.map((t) => (
                  <button
                    key={t.value}
                    type="button"
                    onClick={() => setGroupType(t.value)}
                    className={`p-3 rounded-xl border-2 text-left transition-all duration-200 ${
                      groupType === t.value
                        ? 'border-pink-400 bg-pink-50 shadow-sm shadow-pink-100'
                        : 'border-gray-200 hover:border-pink-200 hover:bg-pink-50/30'
                    }`}
                  >
                    <span className="text-2xl">{t.icon}</span>
                    <p className="text-sm font-semibold mt-1.5">{t.label}</p>
                    <p className="text-xs text-gray-500 leading-tight">{t.desc}</p>
                  </button>
                ))}
              </div>
            </div>

            {/* Name */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1.5">Group Name</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-pink-400 focus:ring-2 focus:ring-pink-100 transition-all"
                placeholder="Enter group name..."
              />
            </div>

            {/* Description */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1.5">Description (optional)</label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={3}
                className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-pink-400 focus:ring-2 focus:ring-pink-100 resize-none transition-all"
                placeholder="What is this group about?"
              />
            </div>

            {error && (
              <div className="rounded-xl border-2 border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 flex items-center gap-2">
                <span>⚠️</span> {error}
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3.5 bg-gradient-to-r from-pink-500 to-rose-500 text-white font-semibold rounded-xl hover:shadow-lg hover:shadow-pink-200 transition-all duration-300 disabled:opacity-50"
            >
              {submitting ? 'Creating...' : 'Create Group'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default CreateGroupPage;
