import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import type { AppDispatch, RootState } from '../../redux/store';
import { fetchGroup } from '../../redux/slices/groupsSlice';
import { fetchMilestones, createMilestone, deleteMilestone } from '../../redux/slices/milestonesSlice';
import Card from '../../components/Card';

const GroupTimelinePage: React.FC = () => {
  const { groupId } = useParams<{ groupId: string }>();
  const dispatch = useDispatch<AppDispatch>();
  const { currentGroup } = useSelector((state: RootState) => state.groups);
  const { milestones, loading } = useSelector((state: RootState) => state.milestones);
  const [showForm, setShowForm] = useState(false);
  const [title, setTitle] = useState('');
  const [date, setDate] = useState('');
  const [description, setDescription] = useState('');

  useEffect(() => {
    if (groupId) {
      dispatch(fetchGroup(groupId));
      dispatch(fetchMilestones());
    }
  }, [dispatch, groupId]);

  // Filter milestones for this group
  const groupMilestones = milestones.filter((m: any) => m.group_id === groupId);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !date) return;
    await dispatch(createMilestone({ title, milestone_date: date, description, category: 'custom' }));
    setShowForm(false);
    setTitle('');
    setDate('');
    setDescription('');
  };

  return (
    <div className="max-w-3xl mx-auto px-4 py-6">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-900">
          {currentGroup?.name ? `${currentGroup.name} - Timeline` : 'Timeline'}
        </h1>
        <button
          onClick={() => setShowForm(!showForm)}
          className="px-4 py-2 bg-gradient-to-r from-pink-500 to-pink-600 text-white text-sm font-semibold rounded-lg"
        >
          + Add Milestone
        </button>
      </div>

      {showForm && (
        <Card variant="elevated" className="mb-6">
          <form onSubmit={handleCreate} className="space-y-3">
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Milestone title"
              className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-pink-300"
            />
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-pink-300"
            />
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Description (optional)"
              rows={2}
              className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-pink-300 resize-none"
            />
            <div className="flex gap-2">
              <button type="submit" className="px-4 py-2 bg-pink-500 text-white text-sm rounded-lg">Save</button>
              <button type="button" onClick={() => setShowForm(false)} className="px-4 py-2 text-gray-600 text-sm">Cancel</button>
            </div>
          </form>
        </Card>
      )}

      {loading ? (
        <div className="flex justify-center py-16">
          <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-pink-500" />
        </div>
      ) : groupMilestones.length === 0 ? (
        <div className="text-center py-16">
          <div className="text-6xl mb-4">📸</div>
          <h3 className="text-lg font-semibold text-gray-700">No milestones yet</h3>
          <p className="text-gray-500">Start building your timeline!</p>
        </div>
      ) : (
        <div className="space-y-4">
          {groupMilestones.map((m: any) => (
            <div key={m.id} className="flex gap-4">
              <div className="flex flex-col items-center">
                <div className="w-3 h-3 rounded-full bg-pink-500" />
                <div className="w-0.5 flex-1 bg-pink-200" />
              </div>
              <Card variant="elevated" className="flex-1 mb-2">
                <div className="flex justify-between items-start">
                  <div>
                    <h3 className="font-semibold text-gray-900">{m.title}</h3>
                    {m.description && <p className="text-sm text-gray-600 mt-1">{m.description}</p>}
                    <p className="text-xs text-gray-400 mt-2">{new Date(m.milestone_date).toLocaleDateString()}</p>
                  </div>
                  <button
                    onClick={() => dispatch(deleteMilestone(m.id))}
                    className="text-gray-400 hover:text-red-500 text-sm"
                  >
                    ✕
                  </button>
                </div>
              </Card>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default GroupTimelinePage;
