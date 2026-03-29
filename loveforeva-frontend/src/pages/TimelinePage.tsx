import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import type { AppDispatch, RootState } from '../redux/store';
import { fetchPersonalMilestones, createPersonalMilestone, deletePersonalMilestone } from '../redux/slices/milestonesSlice';
import Card from '../components/Card';
import SectionHeader from '../components/SectionHeader';
import LoadingSpinner from '../components/LoadingSpinner';
import EmptyState from '../components/EmptyState';

const MILESTONE_TYPES = [
  { value: 'first_date', label: 'First Date', emoji: '☕' },
  { value: 'anniversary', label: 'Anniversary', emoji: '🎉' },
  { value: 'engagement', label: 'Engagement', emoji: '💍' },
  { value: 'trip', label: 'Trip', emoji: '✈️' },
  { value: 'achievement', label: 'Achievement', emoji: '🏆' },
  { value: 'custom', label: 'Custom', emoji: '⭐' },
];

const getEmoji = (type: string) => {
  return MILESTONE_TYPES.find((t) => t.value === type)?.emoji || '⭐';
};

const TimelinePage: React.FC = () => {
  const dispatch = useDispatch<AppDispatch>();
  const { milestones, loading, error } = useSelector((state: RootState) => state.milestones);

  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({
    title: '',
    description: '',
    milestone_type: 'custom',
    milestone_date: new Date().toISOString().split('T')[0],
    location: '',
  });
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    dispatch(fetchPersonalMilestones());
  }, [dispatch]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await dispatch(
        createPersonalMilestone({
          ...form,
          milestone_date: form.milestone_date,
        })
      ).unwrap();
      setShowForm(false);
      setForm({ title: '', description: '', milestone_type: 'custom', milestone_date: new Date().toISOString().split('T')[0], location: '' });
    } catch (err) {
      console.error('Failed to create milestone:', err);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Delete this milestone?')) return;
    dispatch(deletePersonalMilestone(id));
  };

  if (loading && milestones.length === 0) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <LoadingSpinner />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-pink-50 to-gray-50 p-8">
      <div className="max-w-4xl mx-auto">
        <SectionHeader
          title="My Timeline"
          subtitle="Your personal milestones and memories"
          action={
            <button
              onClick={() => setShowForm(!showForm)}
              className="bg-pink-500 hover:bg-pink-600 text-white px-6 py-2 rounded-lg font-semibold transition-colors"
            >
              {showForm ? '✕ Cancel' : '+ Add Milestone'}
            </button>
          }
        />

        {error && (
          <div className="mb-6 bg-red-50 border border-red-200 rounded-lg p-4 text-red-700 text-sm">
            {error}
          </div>
        )}

        {/* Add Milestone Form */}
        {showForm && (
          <Card variant="elevated" className="mb-8">
            <h3 className="text-lg font-bold text-gray-900 mb-4 font-poppins">New Milestone</h3>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">Title *</label>
                  <input
                    type="text"
                    value={form.title}
                    onChange={(e) => setForm({ ...form, title: e.target.value })}
                    className="w-full border-2 border-gray-200 rounded-lg px-4 py-2 focus:border-pink-400 outline-none"
                    placeholder="Our first date"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">Date *</label>
                  <input
                    type="date"
                    value={form.milestone_date}
                    onChange={(e) => setForm({ ...form, milestone_date: e.target.value })}
                    className="w-full border-2 border-gray-200 rounded-lg px-4 py-2 focus:border-pink-400 outline-none"
                    required
                  />
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">Type</label>
                  <select
                    value={form.milestone_type}
                    onChange={(e) => setForm({ ...form, milestone_type: e.target.value })}
                    className="w-full border-2 border-gray-200 rounded-lg px-4 py-2 focus:border-pink-400 outline-none"
                  >
                    {MILESTONE_TYPES.map((t) => (
                      <option key={t.value} value={t.value}>
                        {t.emoji} {t.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">Location</label>
                  <input
                    type="text"
                    value={form.location}
                    onChange={(e) => setForm({ ...form, location: e.target.value })}
                    className="w-full border-2 border-gray-200 rounded-lg px-4 py-2 focus:border-pink-400 outline-none"
                    placeholder="Central Park, NYC"
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">Description</label>
                <textarea
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  className="w-full border-2 border-gray-200 rounded-lg px-4 py-2 focus:border-pink-400 outline-none resize-none"
                  rows={3}
                  placeholder="Tell the story of this moment..."
                />
              </div>
              <div className="flex gap-3">
                <button
                  type="submit"
                  disabled={submitting}
                  className="bg-pink-500 hover:bg-pink-600 text-white px-6 py-2 rounded-lg font-semibold transition-colors disabled:opacity-60"
                >
                  {submitting ? 'Saving...' : 'Save Milestone'}
                </button>
                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="bg-gray-100 hover:bg-gray-200 text-gray-700 px-6 py-2 rounded-lg font-semibold transition-colors"
                >
                  Cancel
                </button>
              </div>
            </form>
          </Card>
        )}

        {/* Timeline */}
        {milestones.length === 0 ? (
          <EmptyState
            title="No milestones yet"
            description="Add your first milestone to start building your love story timeline"
            action={
              <button
                onClick={() => setShowForm(true)}
                className="bg-pink-500 hover:bg-pink-600 text-white px-8 py-2 rounded-lg font-semibold transition-colors"
              >
                Add First Milestone
              </button>
            }
          />
        ) : (
          <div className="relative">
            <div className="absolute left-8 top-0 bottom-0 w-1 bg-gradient-to-b from-pink-300 via-pink-200 to-pink-100" />
            <div className="space-y-8">
              {milestones.map((milestone) => (
                <div key={milestone.id} className="relative pl-24">
                  <div className="absolute left-0 top-6 w-16 h-16 bg-white border-4 border-pink-500 rounded-full flex items-center justify-center text-3xl shadow-lg hover:shadow-xl transition-shadow">
                    {getEmoji(milestone.milestone_type)}
                  </div>
                  <Card variant="elevated">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <h3 className="text-xl font-bold text-gray-900 mb-1 font-poppins">
                          {milestone.title}
                        </h3>
                        <p className="text-sm text-gray-500 mb-3">
                          {new Date(milestone.milestone_date).toLocaleDateString('en-US', {
                            year: 'numeric',
                            month: 'long',
                            day: 'numeric',
                          })}
                          {milestone.location && ` · 📍 ${milestone.location}`}
                        </p>
                        {milestone.description && (
                          <p className="text-gray-700">{milestone.description}</p>
                        )}
                      </div>
                      <div className="flex gap-2 ml-4">
                        <button
                          onClick={() => handleDelete(milestone.id)}
                          className="text-red-600 hover:text-red-700 font-semibold text-sm"
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  </Card>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* CTA */}
        {milestones.length > 0 && (
          <div className="mt-12">
            <Card variant="flat">
              <div className="text-center py-8">
                <h3 className="text-lg font-bold text-gray-900 mb-2 font-poppins">
                  Mark this special moment!
                </h3>
                <p className="text-gray-600 mb-4">Add a new milestone to your timeline</p>
                <button
                  onClick={() => setShowForm(true)}
                  className="bg-pink-500 hover:bg-pink-600 text-white px-8 py-2 rounded-lg font-semibold transition-colors"
                >
                  Create Milestone
                </button>
              </div>
            </Card>
          </div>
        )}
      </div>
    </div>
  );
};

export default TimelinePage;
