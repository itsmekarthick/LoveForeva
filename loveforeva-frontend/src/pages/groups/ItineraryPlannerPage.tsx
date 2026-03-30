import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import type { AppDispatch, RootState } from '../../redux/store';
import { fetchGroup } from '../../redux/slices/groupsSlice';
import {
  fetchItineraries, fetchItinerary, generateItinerary, createItinerary, clearCurrentItinerary, clearItineraries,
  fetchPersonalItineraries, createPersonalItinerary, generatePersonalItinerary,
} from '../../redux/slices/itinerarySlice';
import Card from '../../components/Card';

interface ItineraryPlannerPageProps {
  personalMode?: boolean;
}

const ItineraryPlannerPage: React.FC<ItineraryPlannerPageProps> = ({ personalMode = false }) => {
  const { groupId } = useParams<{ groupId: string }>();
  const isPersonal = personalMode || !groupId;
  const dispatch = useDispatch<AppDispatch>();
  const { currentGroup } = useSelector((state: RootState) => state.groups);
  const { itineraries, currentItinerary, generatedIdeas, loading, generating } = useSelector((state: RootState) => state.itinerary);

  const [location, setLocation] = useState('');
  const [budgetMin, setBudgetMin] = useState('');
  const [budgetMax, setBudgetMax] = useState('');
  const [durationDays, setDurationDays] = useState('1');
  const [selectedId, setSelectedId] = useState<string | null>(null);

  useEffect(() => {
    if (isPersonal) {
      dispatch(fetchPersonalItineraries());
    } else if (groupId) {
      dispatch(fetchGroup(groupId));
      dispatch(fetchItineraries(groupId));
    }
    return () => { dispatch(clearItineraries()); };
  }, [dispatch, groupId, isPersonal]);

  useEffect(() => {
    if (selectedId && groupId && !isPersonal) {
      dispatch(fetchItinerary({ groupId, itineraryId: selectedId }));
    }
    // Personal itineraries don't have a separate detail fetch — the list data is sufficient
  }, [dispatch, groupId, selectedId, isPersonal]);

  const handleGenerate = () => {
    const params = {
      budget_min: budgetMin ? Number(budgetMin) : undefined,
      budget_max: budgetMax ? Number(budgetMax) : undefined,
      location: location || undefined,
      duration_days: Number(durationDays) || 1,
    };
    if (isPersonal) {
      dispatch(generatePersonalItinerary(params));
    } else if (groupId) {
      dispatch(generateItinerary({ groupId, params }));
    }
  };

  const handleSaveIdea = async (idea: any) => {
    const data = {
      title: idea.title,
      description: idea.description,
      category: idea.category || 'custom',
      itinerary_type: (idea.days?.length || 1) > 1 ? 'multi_day' : 'single_day',
      estimated_cost: idea.estimatedCost,
      location,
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
    };
    let result;
    if (isPersonal) {
      result = await dispatch(createPersonalItinerary(data)).unwrap();
    } else if (groupId) {
      result = await dispatch(createItinerary({ groupId, data })).unwrap();
    }
    if (result) setSelectedId(result.id);
  };

  // Viewing a specific itinerary
  if (selectedId && currentItinerary) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 via-pink-50/30 to-gray-50"><div className="max-w-3xl mx-auto px-4 py-8">
        <button onClick={() => { setSelectedId(null); dispatch(clearCurrentItinerary()); }} className="text-sm text-pink-500 mb-4 hover:underline">
          ← Back to itineraries
        </button>

        <h1 className="text-2xl font-bold text-gray-900 mb-2">{currentItinerary.title}</h1>
        {currentItinerary.description && <p className="text-gray-600 mb-4">{currentItinerary.description}</p>}

        <div className="flex flex-wrap gap-3 mb-6 text-sm">
          {currentItinerary.location && <span className="px-3 py-1 bg-blue-50 text-blue-700 rounded-full">📍 {currentItinerary.location}</span>}
          {currentItinerary.estimated_cost && <span className="px-3 py-1 bg-green-50 text-green-700 rounded-full">💰 ${currentItinerary.estimated_cost}</span>}
          <span className="px-3 py-1 bg-gray-100 text-gray-700 rounded-full">{currentItinerary.status}</span>
        </div>

        {/* What to bring */}
        {currentItinerary.what_to_bring && currentItinerary.what_to_bring.length > 0 && (
          <div className="mb-4">
            <h3 className="text-sm font-semibold text-gray-700 mb-2">What to bring</h3>
            <div className="flex flex-wrap gap-2">
              {currentItinerary.what_to_bring.map((item, i) => (
                <span key={i} className="px-2 py-1 bg-yellow-50 text-yellow-700 text-xs rounded-full">{item}</span>
              ))}
            </div>
          </div>
        )}

        {/* Days & Activities Timeline */}
        {currentItinerary.days && currentItinerary.days.map((day) => (
          <div key={day.id} className="mb-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-3 flex items-center gap-2">
              <span className="w-8 h-8 rounded-full bg-pink-500 text-white flex items-center justify-center text-sm font-bold">{day.day_number}</span>
              {day.title || `Day ${day.day_number}`}
            </h2>

            <div className="space-y-3 ml-4 border-l-2 border-pink-200 pl-4">
              {day.activities.map((act) => (
                <div key={act.id} className="relative">
                  <div className="absolute -left-[21px] top-1 w-3 h-3 rounded-full bg-pink-300 border-2 border-white" />
                  <Card variant="flat" className="!p-3">
                    <div className="flex justify-between items-start">
                      <div>
                        {act.time && <span className="text-xs text-pink-600 font-medium">{act.time}</span>}
                        <p className="font-medium text-gray-900">{act.activity}</p>
                        {act.description && <p className="text-sm text-gray-500 mt-0.5">{act.description}</p>}
                        {act.location && <p className="text-xs text-gray-400 mt-1">📍 {act.location}</p>}
                      </div>
                      <div className="text-right text-xs text-gray-500">
                        {act.estimated_cost && <p className="text-pink-600">${act.estimated_cost}</p>}
                        {act.duration_minutes && <p>{act.duration_minutes}min</p>}
                      </div>
                    </div>
                  </Card>
                </div>
              ))}
            </div>
          </div>
        ))}

        {currentItinerary.tips && (
          <div className="bg-purple-50 rounded-xl p-4 border border-purple-100">
            <h3 className="text-sm font-semibold text-purple-700 mb-1">Tips</h3>
            <p className="text-sm text-purple-600">{currentItinerary.tips}</p>
          </div>
        )}
      </div></div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-pink-50/30 to-gray-50">
    <div className="max-w-4xl mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-2xl font-extrabold text-gray-900">
          {isPersonal ? 'My Itinerary Planner' : currentGroup?.name ? `${currentGroup.name} - Itinerary Planner` : 'Itinerary Planner'}
        </h1>
        <p className="text-sm text-gray-500 mt-0.5">Plan your perfect day or trip with AI</p>
      </div>

      {/* AI Generator */}
      <Card variant="elevated" className="mb-6">
        <h2 className="text-lg font-semibold mb-3">AI Itinerary Generator</h2>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-3">
          <input type="text" value={location} onChange={(e) => setLocation(e.target.value)} placeholder="Destination" className="px-3 py-2 border border-gray-200 rounded-lg text-sm" />
          <input type="number" value={budgetMin} onChange={(e) => setBudgetMin(e.target.value)} placeholder="Min $" className="px-3 py-2 border border-gray-200 rounded-lg text-sm" />
          <input type="number" value={budgetMax} onChange={(e) => setBudgetMax(e.target.value)} placeholder="Max $" className="px-3 py-2 border border-gray-200 rounded-lg text-sm" />
          <input type="number" value={durationDays} onChange={(e) => setDurationDays(e.target.value)} placeholder="Days" min="1" max="30" className="px-3 py-2 border border-gray-200 rounded-lg text-sm" />
        </div>
        <button onClick={handleGenerate} disabled={generating} className="px-5 py-2 bg-gradient-to-r from-pink-500 to-pink-600 text-white text-sm font-semibold rounded-lg disabled:opacity-50">
          {generating ? 'Generating...' : 'Generate Itinerary'}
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
                    {idea.days && <p className="text-xs text-gray-500 mt-0.5">{idea.days.length} day(s)</p>}
                  </div>
                  <button
                    onClick={() => handleSaveIdea(idea)}
                    className="px-3 py-1.5 bg-pink-500 text-white text-xs font-semibold rounded-lg"
                  >
                    Save & View
                  </button>
                </div>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* Saved Itineraries */}
      <h2 className="text-lg font-semibold mb-3">Saved Itineraries</h2>
      {loading ? (
        <div className="flex justify-center py-8">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-pink-500" />
        </div>
      ) : itineraries.length === 0 ? (
        <div className="text-center py-12">
          <div className="text-5xl mb-3">🗺️</div>
          <p className="text-gray-500">No itineraries yet. Generate one with AI!</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {itineraries.map((it) => (
            <button key={it.id} onClick={() => setSelectedId(it.id)} className="text-left">
              <Card variant="elevated">
                <h3 className="font-semibold text-gray-900">{it.title}</h3>
                <div className="flex items-center gap-2 mt-1 text-xs text-gray-500">
                  <span>{it.itinerary_type === 'multi_day' ? 'Multi-day' : 'Single day'}</span>
                  {it.location && <span>· {it.location}</span>}
                  {it.estimated_cost && <span>· ${it.estimated_cost}</span>}
                </div>
                <div className="flex items-center gap-2 mt-2">
                  <span className={`text-xs px-2 py-0.5 rounded-full ${it.status === 'completed' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600'}`}>
                    {it.status}
                  </span>
                  {it.is_ai_generated && <span className="text-xs bg-purple-100 text-purple-600 px-2 py-0.5 rounded-full">AI</span>}
                </div>
              </Card>
            </button>
          ))}
        </div>
      )}
    </div>
    </div>
  );
};

export default ItineraryPlannerPage;
