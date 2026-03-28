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
    <div className="max-w-lg mx-auto px-4 py-6">
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Create Group</h1>

      <form onSubmit={handleSubmit} className="space-y-5">
        {/* Group Type */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Group Type</label>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {groupTypes.map((t) => (
              <button
                key={t.value}
                type="button"
                onClick={() => setGroupType(t.value)}
                className={`p-3 rounded-xl border-2 text-left transition-all ${
                  groupType === t.value
                    ? 'border-pink-500 bg-pink-50'
                    : 'border-gray-100 hover:border-pink-200'
                }`}
              >
                <span className="text-2xl">{t.icon}</span>
                <p className="text-sm font-semibold mt-1">{t.label}</p>
                <p className="text-xs text-gray-500">{t.desc}</p>
              </button>
            ))}
          </div>
        </div>

        {/* Name */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Group Name</label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-pink-300"
            placeholder="Enter group name..."
          />
        </div>

        {/* Description */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Description (optional)</label>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={3}
            className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-pink-300 resize-none"
            placeholder="What is this group about?"
          />
        </div>

        {error && <p className="text-sm text-red-500">{error}</p>}

        <button
          type="submit"
          disabled={submitting}
          className="w-full py-3 bg-gradient-to-r from-pink-500 to-pink-600 text-white font-semibold rounded-xl hover:shadow-lg transition-all disabled:opacity-50"
        >
          {submitting ? 'Creating...' : 'Create Group'}
        </button>
      </form>
    </div>
  );
};

export default CreateGroupPage;
