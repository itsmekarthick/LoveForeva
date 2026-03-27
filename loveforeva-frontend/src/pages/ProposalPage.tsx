import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import type { AppDispatch, RootState } from '../redux/store';
import {
  fetchProposal,
  fetchProposalChecklist,
  createProposal,
  addChecklistItem,
  toggleChecklistItem,
  deleteChecklistItem,
} from '../redux/slices/proposalSlice';
import Card from '../components/Card';
import SectionHeader from '../components/SectionHeader';
import Badge from '../components/Badge';
import LoadingSpinner from '../components/LoadingSpinner';

const IMPORTANCE_COLORS: Record<string, 'error' | 'warning' | 'info'> = {
  high: 'error',
  medium: 'warning',
  low: 'info',
};

const ProposalPage: React.FC = () => {
  const dispatch = useDispatch<AppDispatch>();
  const { proposal, checklist, loading, error } = useSelector(
    (state: RootState) => state.proposal
  );

  const [showCreateForm, setShowCreateForm] = useState(false);
  const [showAddItem, setShowAddItem] = useState(false);
  const [createForm, setCreateForm] = useState({
    title: 'The Proposal',
    vision: '',
    proposal_type: 'surprise',
    location_preference: '',
    budget: '',
    planned_proposal_date: '',
  });
  const [newItem, setNewItem] = useState({ title: '', category: 'general', importance: 'medium' });
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    dispatch(fetchProposal());
  }, [dispatch]);

  useEffect(() => {
    if (proposal?.id) {
      dispatch(fetchProposalChecklist(proposal.id));
    }
  }, [dispatch, proposal?.id]);

  const handleCreateProposal = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await dispatch(
        createProposal({
          title: createForm.title,
          vision: createForm.vision || undefined,
          proposal_type: createForm.proposal_type || undefined,
          location_preference: createForm.location_preference || undefined,
          budget: createForm.budget ? Number(createForm.budget) : undefined,
          planned_proposal_date: createForm.planned_proposal_date || undefined,
        })
      ).unwrap();
      setShowCreateForm(false);
    } catch (err) {
      console.error('Failed to create proposal:', err);
    } finally {
      setSubmitting(false);
    }
  };

  const handleAddItem = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!proposal?.id || !newItem.title) return;
    try {
      await dispatch(
        addChecklistItem({ proposalId: proposal.id, item: newItem })
      ).unwrap();
      setNewItem({ title: '', category: 'general', importance: 'medium' });
      setShowAddItem(false);
    } catch (err) {
      console.error('Failed to add item:', err);
    }
  };

  const handleToggleItem = (itemId: string) => {
    if (!proposal?.id) return;
    dispatch(toggleChecklistItem({ proposalId: proposal.id, itemId }));
  };

  const handleDeleteItem = (itemId: string) => {
    if (!proposal?.id) return;
    dispatch(deleteChecklistItem({ proposalId: proposal.id, itemId }));
  };

  const daysUntil = proposal?.planned_proposal_date
    ? Math.max(0, Math.ceil((new Date(proposal.planned_proposal_date).getTime() - Date.now()) / 86400000))
    : null;

  const percentage = proposal?.completion_percentage ?? 0;
  const completed = checklist.filter((i) => i.completed).length;

  if (loading && !proposal) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <LoadingSpinner />
      </div>
    );
  }

  // No proposal yet - show create form
  if (!proposal) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 via-pink-50 to-gray-50 p-8">
        <div className="max-w-4xl mx-auto">
          <SectionHeader
            title="Proposal Planner"
            subtitle="Create the perfect moment for your special proposal"
          />

          {error && (
            <div className="mb-6 bg-red-50 border border-red-200 rounded-lg p-4 text-red-700 text-sm">
              {error}
            </div>
          )}

          {!showCreateForm ? (
            <Card variant="flat">
              <div className="text-center py-16">
                <div className="text-6xl mb-4">💍</div>
                <h3 className="text-xl font-bold text-gray-900 mb-2 font-poppins">
                  Start Planning Your Proposal
                </h3>
                <p className="text-gray-600 mb-6">
                  Create a proposal plan to track every detail of your special moment
                </p>
                <button
                  onClick={() => setShowCreateForm(true)}
                  className="bg-pink-500 hover:bg-pink-600 text-white px-8 py-3 rounded-lg font-semibold transition-colors"
                >
                  Create Proposal Plan
                </button>
              </div>
            </Card>
          ) : (
            <Card variant="elevated">
              <h3 className="text-lg font-bold text-gray-900 mb-4 font-poppins">Proposal Details</h3>
              <form onSubmit={handleCreateProposal} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-1">Title</label>
                    <input
                      type="text"
                      value={createForm.title}
                      onChange={(e) => setCreateForm({ ...createForm, title: e.target.value })}
                      className="w-full border-2 border-gray-200 rounded-lg px-4 py-2 focus:border-pink-400 outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-1">Budget ($)</label>
                    <input
                      type="number"
                      min="0"
                      value={createForm.budget}
                      onChange={(e) => setCreateForm({ ...createForm, budget: e.target.value })}
                      className="w-full border-2 border-gray-200 rounded-lg px-4 py-2 focus:border-pink-400 outline-none"
                      placeholder="5000"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-1">Planned Date</label>
                    <input
                      type="date"
                      value={createForm.planned_proposal_date}
                      onChange={(e) => setCreateForm({ ...createForm, planned_proposal_date: e.target.value })}
                      className="w-full border-2 border-gray-200 rounded-lg px-4 py-2 focus:border-pink-400 outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-1">Style</label>
                    <select
                      value={createForm.proposal_type}
                      onChange={(e) => setCreateForm({ ...createForm, proposal_type: e.target.value })}
                      className="w-full border-2 border-gray-200 rounded-lg px-4 py-2 focus:border-pink-400 outline-none"
                    >
                      <option value="surprise">Surprise</option>
                      <option value="public">Public</option>
                      <option value="private">Private</option>
                      <option value="adventure">Adventure</option>
                    </select>
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">Location Preference</label>
                  <input
                    type="text"
                    value={createForm.location_preference}
                    onChange={(e) => setCreateForm({ ...createForm, location_preference: e.target.value })}
                    className="w-full border-2 border-gray-200 rounded-lg px-4 py-2 focus:border-pink-400 outline-none"
                    placeholder="Beach, mountain, city rooftop..."
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">Vision</label>
                  <textarea
                    value={createForm.vision}
                    onChange={(e) => setCreateForm({ ...createForm, vision: e.target.value })}
                    className="w-full border-2 border-gray-200 rounded-lg px-4 py-2 focus:border-pink-400 outline-none resize-none"
                    rows={3}
                    placeholder="Describe your ideal proposal moment..."
                  />
                </div>
                <div className="flex gap-3">
                  <button
                    type="submit"
                    disabled={submitting}
                    className="bg-pink-500 hover:bg-pink-600 text-white px-6 py-2 rounded-lg font-semibold transition-colors disabled:opacity-60"
                  >
                    {submitting ? 'Creating...' : 'Create Plan'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowCreateForm(false)}
                    className="bg-gray-100 hover:bg-gray-200 text-gray-700 px-6 py-2 rounded-lg font-semibold transition-colors"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </Card>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-pink-50 to-gray-50 p-8">
      <div className="max-w-4xl mx-auto">
        <SectionHeader
          title="Proposal Planner"
          subtitle="Create the perfect moment for your special proposal"
        />

        {error && (
          <div className="mb-6 bg-red-50 border border-red-200 rounded-lg p-4 text-red-700 text-sm">
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          {/* Main Proposal Card */}
          <div className="md:col-span-2">
            <Card variant="elevated">
              <div className="bg-gradient-to-br from-pink-500 to-rose-500 text-white rounded-lg p-8 mb-8">
                <h2 className="text-3xl font-bold mb-6 font-poppins">{proposal.title}</h2>

                <div className="grid grid-cols-2 gap-6 mb-8">
                  <div>
                    <p className="text-pink-100 text-sm font-semibold mb-2">PLANNED DATE</p>
                    <p className="text-2xl font-bold">
                      {proposal.planned_proposal_date
                        ? new Date(proposal.planned_proposal_date).toLocaleDateString('en-US', {
                            month: 'long',
                            day: 'numeric',
                            year: 'numeric',
                          })
                        : 'Not set'}
                    </p>
                  </div>
                  <div>
                    <p className="text-pink-100 text-sm font-semibold mb-2">BUDGET</p>
                    <p className="text-2xl font-bold">
                      {proposal.budget != null ? `$${proposal.budget.toLocaleString()}` : 'Not set'}
                    </p>
                  </div>
                </div>

                <div>
                  <p className="text-pink-100 text-sm font-semibold mb-3">PLANNING PROGRESS</p>
                  <div className="bg-pink-400 rounded-full h-4 overflow-hidden mb-2">
                    <div
                      className="bg-white h-full transition-all duration-500"
                      style={{ width: `${percentage}%` }}
                    />
                  </div>
                  <p className="text-pink-100 text-sm">
                    {completed} of {checklist.length} tasks complete
                  </p>
                </div>
              </div>

              {/* Checklist */}
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-xl font-bold text-gray-900 font-poppins">Planning Checklist</h3>
                <button
                  onClick={() => setShowAddItem(!showAddItem)}
                  className="text-pink-600 hover:text-pink-700 text-sm font-semibold"
                >
                  {showAddItem ? '✕ Cancel' : '+ Add Task'}
                </button>
              </div>

              {/* Add Item Form */}
              {showAddItem && (
                <form onSubmit={handleAddItem} className="mb-4 p-4 bg-gray-50 rounded-lg space-y-3">
                  <input
                    type="text"
                    value={newItem.title}
                    onChange={(e) => setNewItem({ ...newItem, title: e.target.value })}
                    className="w-full border-2 border-gray-200 rounded-lg px-4 py-2 focus:border-pink-400 outline-none"
                    placeholder="Task title..."
                    required
                  />
                  <div className="flex gap-3">
                    <select
                      value={newItem.importance}
                      onChange={(e) => setNewItem({ ...newItem, importance: e.target.value })}
                      className="flex-1 border-2 border-gray-200 rounded-lg px-3 py-2 focus:border-pink-400 outline-none text-sm"
                    >
                      <option value="high">High Priority</option>
                      <option value="medium">Medium Priority</option>
                      <option value="low">Low Priority</option>
                    </select>
                    <button
                      type="submit"
                      className="bg-pink-500 hover:bg-pink-600 text-white px-4 py-2 rounded-lg font-semibold text-sm transition-colors"
                    >
                      Add
                    </button>
                  </div>
                </form>
              )}

              {checklist.length === 0 ? (
                <p className="text-gray-500 text-center py-4">
                  No tasks yet. Add your first planning task above.
                </p>
              ) : (
                <div className="space-y-3">
                  {checklist.map((item) => (
                    <div
                      key={item.id}
                      className="flex items-center gap-4 p-4 bg-gray-50 hover:bg-gray-100 rounded-lg transition-colors"
                    >
                      <input
                        type="checkbox"
                        checked={item.completed}
                        onChange={() => handleToggleItem(item.id)}
                        className="w-5 h-5 rounded accent-pink-500 cursor-pointer"
                      />
                      <span
                        className={`flex-1 font-semibold ${
                          item.completed ? 'line-through text-gray-400' : 'text-gray-900'
                        }`}
                      >
                        {item.title}
                      </span>
                      <Badge variant={IMPORTANCE_COLORS[item.importance] || 'info'} size="sm">
                        {item.importance}
                      </Badge>
                      <button
                        onClick={() => handleDeleteItem(item.id)}
                        className="text-red-400 hover:text-red-600 text-sm"
                      >
                        ✕
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </Card>
          </div>

          {/* Side Stats */}
          <div className="space-y-6">
            <Card variant="flat">
              <div className="text-center">
                <p className="text-gray-600 text-sm font-semibold mb-2">PROGRESS</p>
                <div className="text-5xl font-bold bg-gradient-to-r from-pink-600 to-rose-500 bg-clip-text text-transparent">
                  {Math.round(percentage)}%
                </div>
                <p className="text-gray-600 text-xs mt-2">
                  {percentage >= 100 ? 'Complete!' : percentage >= 50 ? 'Almost there!' : 'Keep going!'}
                </p>
              </div>
            </Card>

            {daysUntil !== null && (
              <Card variant="flat">
                <div className="text-center">
                  <p className="text-gray-600 text-sm font-semibold mb-2">DAYS UNTIL</p>
                  <p className="text-4xl font-bold text-pink-600">{daysUntil}</p>
                  <p className="text-gray-600 text-xs mt-2">
                    {daysUntil === 0 ? 'Today is the day! 💍' : 'Get ready!'}
                  </p>
                </div>
              </Card>
            )}

            <Card variant="flat">
              <div className="text-center">
                <p className="text-gray-600 text-sm font-semibold mb-2">STAGE</p>
                <p className="text-lg font-bold text-gray-900 capitalize">
                  {proposal.planning_stage}
                </p>
                {proposal.she_said_yes === true && (
                  <p className="text-green-600 font-bold mt-1">She said YES! 💍</p>
                )}
              </div>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProposalPage;
