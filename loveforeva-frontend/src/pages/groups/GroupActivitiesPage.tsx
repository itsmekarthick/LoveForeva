import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import type { AppDispatch, RootState } from '../../redux/store';
import { fetchGroup } from '../../redux/slices/groupsSlice';
import { fetchItineraries, generateItinerary, createItinerary } from '../../redux/slices/itinerarySlice';
import Card from '../../components/Card';

const categories = ['all', 'date_night', 'trip', 'adventure', 'food_tour', 'group_hangout', 'custom'];

const GroupActivitiesPage: React.FC = () => {
  const { groupId } = useParams<{ groupId: string }>();
  const dispatch = useDispatch<AppDispatch>();
  const { currentGroup } = useSelector((state: RootState) => state.groups);
  const { itineraries, generatedIdeas, loading, generating } = useSelector((state: RootState) => state.itinerary);
  const [filterCategory, setFilterCategory] = useState('all');
  const [budgetMin, setBudgetMin] = useState('');
  const [budgetMax, setBudgetMax] = useState('');
  const [location, setLocation] = useState('');
  const [category, setCategory] = useState('');

  useEffect(() => {
    if (groupId) {
      dispatch(fetchGroup(groupId));
      dispatch(fetchItineraries(groupId));
    }
  }, [dispatch, groupId]);

  const handleGenerate = () => {
    if (!groupId) return;
    dispatch(generateItinerary({
      groupId,
      params: {
        budget_min: budgetMin ? Number(budgetMin) : undefined,
        budget_max: budgetMax ? Number(budgetMax) : undefined,
        category: category || undefined,
        location: location || undefined,
      },
    }));
  };

  const handleSaveIdea = async (idea: any) => {
    if (!groupId) return;
    await dispatch(createItinerary({
      groupId,
      data: {
        title: idea.title,
        description: idea.description,
        category: idea.category || 'custom',
        estimated_cost: idea.estimatedCost,
        tags: idea.tags || [],
        what_to_bring: idea.whatToBring || [],
        tips: idea.tips,
        days: (idea.days || []).map((d: any) => ({
          day_number: d.dayNumber,
          title: d.title,
          activities: (d.activities || []).map((a: any) => ({
            step_number: a.stepNumber,
            time: a.time,
            activity: a.activity,
            description: a.description,
            location: a.location,
            estimated_cost: a.estimatedCost,
            duration_minutes: a.durationMinutes,
          })),
        })),
      },
    }));
  };

  const filtered = filterCategory === 'all' ? itineraries : itineraries.filter((i) => i.category === filterCategory);

  return (
    <div className="max-w-4xl mx-auto px-4 py-6">
      <h1 className="text-2xl font-bold text-gray-900 mb-6">
        {currentGroup?.name ? `${currentGroup.name} - Activities` : 'Activities'}
      </h1>

      {/* AI Generator */}
      <Card variant="elevated" className="mb-6">
        <h2 className="text-lg font-semibold mb-3">Generate AI Ideas</h2>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-3">
          <input type="number" value={budgetMin} onChange={(e) => setBudgetMin(e.target.value)} placeholder="Min $" className="px-3 py-2 border border-gray-200 rounded-lg text-sm" />
          <input type="number" value={budgetMax} onChange={(e) => setBudgetMax(e.target.value)} placeholder="Max $" className="px-3 py-2 border border-gray-200 rounded-lg text-sm" />
          <input type="text" value={location} onChange={(e) => setLocation(e.target.value)} placeholder="Location" className="px-3 py-2 border border-gray-200 rounded-lg text-sm" />
          <select value={category} onChange={(e) => setCategory(e.target.value)} className="px-3 py-2 border border-gray-200 rounded-lg text-sm">
            <option value="">Any category</option>
            {categories.filter((c) => c !== 'all').map((c) => <option key={c} value={c}>{c.replace('_', ' ')}</option>)}
          </select>
        </div>
        <button onClick={handleGenerate} disabled={generating} className="px-5 py-2 bg-gradient-to-r from-pink-500 to-pink-600 text-white text-sm font-semibold rounded-lg disabled:opacity-50">
          {generating ? 'Generating...' : 'Generate Ideas'}
        </button>
      </Card>

      {/* Generated Ideas */}
      {generatedIdeas.length > 0 && (
        <div className="mb-6">
          <h2 className="text-lg font-semibold mb-3">AI Suggestions</h2>
          <div className="space-y-3">
            {generatedIdeas.map((idea, i) => (
              <Card key={i} variant="outlined" className="border-pink-200 bg-pink-50/50">
                <div className="flex justify-between items-start">
                  <div>
                    <h3 className="font-semibold text-gray-900">{idea.title}</h3>
                    <p className="text-sm text-gray-600 mt-1">{idea.description}</p>
                    {idea.estimatedCost && <p className="text-sm text-pink-600 mt-1">Est. ${idea.estimatedCost}</p>}
                  </div>
                  <button
                    onClick={() => handleSaveIdea(idea)}
                    className="px-3 py-1.5 bg-pink-500 text-white text-xs font-semibold rounded-lg"
                  >
                    Save
                  </button>
                </div>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* Filter */}
      <div className="flex flex-wrap gap-2 mb-4">
        {categories.map((c) => (
          <button
            key={c}
            onClick={() => setFilterCategory(c)}
            className={`px-3 py-1.5 rounded-full text-xs font-medium transition-colors ${
              filterCategory === c ? 'bg-pink-500 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}
          >
            {c === 'all' ? 'All' : c.replace('_', ' ')}
          </button>
        ))}
      </div>

      {/* Saved Itineraries */}
      {loading ? (
        <div className="flex justify-center py-8">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-pink-500" />
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-12">
          <div className="text-5xl mb-3">🎯</div>
          <p className="text-gray-500">No activities yet. Generate some ideas!</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {filtered.map((it) => (
            <Card key={it.id} variant="elevated">
              <div className="flex justify-between items-start">
                <div>
                  <h3 className="font-semibold text-gray-900">{it.title}</h3>
                  <p className="text-xs text-gray-500 mt-0.5">{it.category} · {it.status}</p>
                  {it.estimated_cost && <p className="text-sm text-pink-600 mt-1">${it.estimated_cost}</p>}
                  {it.location && <p className="text-xs text-gray-400 mt-0.5">{it.location}</p>}
                </div>
                {it.is_ai_generated && <span className="text-xs bg-purple-100 text-purple-600 px-2 py-0.5 rounded-full">AI</span>}
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};

export default GroupActivitiesPage;
