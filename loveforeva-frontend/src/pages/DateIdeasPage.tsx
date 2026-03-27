import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import type { AppDispatch, RootState } from '../redux/store';
import { fetchDateIdeas, generateDateIdeas, saveDateIdea, clearGeneratedIdeas } from '../redux/slices/dateIdeasSlice';
import Card from '../components/Card';
import SectionHeader from '../components/SectionHeader';
import Badge from '../components/Badge';
import LoadingSpinner from '../components/LoadingSpinner';
import EmptyState from '../components/EmptyState';

const CATEGORIES = ['all', 'romantic', 'outdoor', 'adventure', 'cozy', 'social', 'custom'];

const DateIdeasPage: React.FC = () => {
  const dispatch = useDispatch<AppDispatch>();
  const { ideas, generatedIdeas, loading, generating, error } = useSelector(
    (state: RootState) => state.dateIdeas
  );

  const [filter, setFilter] = useState('all');
  const [showGeneratePanel, setShowGeneratePanel] = useState(false);
  const [generateForm, setGenerateForm] = useState({
    budget_min: 0,
    budget_max: 200,
    category: '',
    location: '',
  });

  useEffect(() => {
    dispatch(fetchDateIdeas());
  }, [dispatch]);

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    await dispatch(
      generateDateIdeas({
        budget_min: generateForm.budget_min,
        budget_max: generateForm.budget_max,
        category: generateForm.category || undefined,
        location: generateForm.location || undefined,
      })
    );
  };

  const handleSaveIdea = async (idea: any) => {
    await dispatch(
      saveDateIdea({
        title: idea.title,
        description: idea.description,
        category: idea.category,
        estimated_cost: idea.estimatedCost,
      })
    ).unwrap();
    dispatch(fetchDateIdeas());
  };

  const filteredIdeas =
    filter === 'all' ? ideas : ideas.filter((i) => i.category === filter);

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-pink-50 to-gray-50 p-8">
      <div className="max-w-6xl mx-auto">
        <SectionHeader
          title="Date Ideas"
          subtitle="Discover fun activities to strengthen your connection"
          action={
            <button
              onClick={() => {
                setShowGeneratePanel(!showGeneratePanel);
                dispatch(clearGeneratedIdeas());
              }}
              className="bg-pink-500 hover:bg-pink-600 text-white px-6 py-2 rounded-lg font-semibold transition-colors flex items-center gap-2"
            >
              ✨ {showGeneratePanel ? 'Close' : 'Generate Ideas'}
            </button>
          }
        />

        {error && (
          <div className="mb-6 bg-red-50 border border-red-200 rounded-lg p-4 text-red-700 text-sm">
            {error}
          </div>
        )}

        {/* AI Generate Panel */}
        {showGeneratePanel && (
          <Card variant="elevated" className="mb-8">
            <h3 className="text-lg font-bold text-gray-900 mb-4 font-poppins">
              ✨ AI Date Idea Generator
            </h3>
            <form onSubmit={handleGenerate} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">
                    Min Budget ($)
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={generateForm.budget_min}
                    onChange={(e) => setGenerateForm({ ...generateForm, budget_min: Number(e.target.value) })}
                    className="w-full border-2 border-gray-200 rounded-lg px-4 py-2 focus:border-pink-400 outline-none"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">
                    Max Budget ($)
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={generateForm.budget_max}
                    onChange={(e) => setGenerateForm({ ...generateForm, budget_max: Number(e.target.value) })}
                    className="w-full border-2 border-gray-200 rounded-lg px-4 py-2 focus:border-pink-400 outline-none"
                  />
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">Category</label>
                  <select
                    value={generateForm.category}
                    onChange={(e) => setGenerateForm({ ...generateForm, category: e.target.value })}
                    className="w-full border-2 border-gray-200 rounded-lg px-4 py-2 focus:border-pink-400 outline-none"
                  >
                    <option value="">Any</option>
                    {CATEGORIES.filter((c) => c !== 'all').map((c) => (
                      <option key={c} value={c}>
                        {c.charAt(0).toUpperCase() + c.slice(1)}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">Location</label>
                  <input
                    type="text"
                    value={generateForm.location}
                    onChange={(e) => setGenerateForm({ ...generateForm, location: e.target.value })}
                    className="w-full border-2 border-gray-200 rounded-lg px-4 py-2 focus:border-pink-400 outline-none"
                    placeholder="City or area (optional)"
                  />
                </div>
              </div>
              <button
                type="submit"
                disabled={generating}
                className="bg-pink-500 hover:bg-pink-600 text-white px-8 py-2 rounded-lg font-semibold transition-colors disabled:opacity-60 flex items-center gap-2"
              >
                {generating ? (
                  <>
                    <span className="inline-block h-4 w-4 animate-spin rounded-full border-2 border-white border-r-transparent" />
                    Generating...
                  </>
                ) : (
                  '✨ Generate'
                )}
              </button>
            </form>

            {/* Generated Ideas */}
            {generatedIdeas.length > 0 && (
              <div className="mt-6">
                <h4 className="text-base font-bold text-gray-900 mb-4">AI Suggestions</h4>
                <div className="space-y-4">
                  {generatedIdeas.map((idea: any, idx: number) => (
                    <div
                      key={idx}
                      className="bg-gradient-to-r from-pink-50 to-rose-50 border border-pink-200 rounded-lg p-4"
                    >
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex-1">
                          <h5 className="font-bold text-gray-900 mb-1">{idea.title}</h5>
                          <p className="text-sm text-gray-600 mb-2">{idea.description}</p>
                          <div className="flex gap-4 text-sm text-gray-600">
                            {idea.estimatedCost !== undefined && (
                              <span>💰 ~${idea.estimatedCost}</span>
                            )}
                            {idea.durationMinutes && (
                              <span>⏱ {Math.round(idea.durationMinutes / 60)}h</span>
                            )}
                          </div>
                          {idea.tips && (
                            <p className="text-xs text-gray-500 mt-2 italic">💡 {idea.tips}</p>
                          )}
                        </div>
                        <button
                          onClick={() => handleSaveIdea(idea)}
                          className="bg-pink-500 hover:bg-pink-600 text-white px-4 py-2 rounded-lg font-semibold text-sm transition-colors whitespace-nowrap"
                        >
                          Save Idea
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </Card>
        )}

        {/* Category Filters */}
        <div className="mb-8 flex flex-wrap gap-3">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() => setFilter(cat)}
              className={`px-4 py-2 rounded-full font-semibold transition-all ${
                filter === cat
                  ? 'bg-pink-500 text-white shadow-lg'
                  : 'bg-white border-2 border-gray-200 text-gray-700 hover:border-pink-300'
              }`}
            >
              {cat.charAt(0).toUpperCase() + cat.slice(1)}
            </button>
          ))}
        </div>

        {loading && ideas.length === 0 ? (
          <div className="flex items-center justify-center py-16">
            <LoadingSpinner />
          </div>
        ) : filteredIdeas.length === 0 ? (
          <EmptyState
            title="No date ideas yet"
            description="Use the AI generator to get personalized date ideas or add your own"
            action={
              <button
                onClick={() => setShowGeneratePanel(true)}
                className="bg-pink-500 hover:bg-pink-600 text-white px-8 py-2 rounded-lg font-semibold transition-colors"
              >
                ✨ Generate Ideas
              </button>
            }
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredIdeas.map((idea) => (
              <Card key={idea.id} variant="elevated">
                <div className="flex flex-col h-full">
                  <div className="flex items-start justify-between mb-4">
                    <div className="text-4xl">🎭</div>
                    <Badge variant="info" size="sm">
                      {idea.category}
                    </Badge>
                  </div>

                  <h3 className="text-lg font-bold text-gray-900 mb-3 font-poppins line-clamp-2">
                    {idea.title}
                  </h3>

                  <div className="grid grid-cols-2 gap-3 mb-4 flex-1">
                    <div className="bg-blue-50 p-3 rounded-lg">
                      <p className="text-xs text-gray-600 font-semibold mb-1">Cost</p>
                      <p className="text-lg font-bold text-blue-600">
                        {idea.estimated_cost != null
                          ? idea.estimated_cost === 0
                            ? 'Free'
                            : `$${idea.estimated_cost}`
                          : '—'}
                      </p>
                    </div>
                    <div className="bg-purple-50 p-3 rounded-lg">
                      <p className="text-xs text-gray-600 font-semibold mb-1">Added</p>
                      <p className="text-sm font-bold text-purple-600">
                        {idea.created_at
                          ? new Date(idea.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
                          : '—'}
                      </p>
                    </div>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default DateIdeasPage;
