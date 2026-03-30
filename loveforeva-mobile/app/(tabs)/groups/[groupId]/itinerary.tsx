import React from 'react';
import { useEffect, useState } from 'react';
import { View, Text, FlatList, TouchableOpacity, TextInput, StyleSheet, SafeAreaView, ActivityIndicator } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { useDispatch, useSelector } from 'react-redux';
import type { AppDispatch, RootState } from '../../../../src/redux/store';
import { fetchItineraries, generateItinerary, createItinerary, clearItineraries } from '../../../../src/redux/slices/itinerarySlice';
import EmptyState from '../../../../src/components/EmptyState';

export default function GroupItineraryScreen() {
  const { groupId } = useLocalSearchParams<{ groupId: string }>();
  const dispatch = useDispatch<AppDispatch>();
  const { itineraries, generatedIdeas, loading, generating } = useSelector((s: RootState) => s.itinerary);
  const [location, setLocation] = useState('');
  const [budget, setBudget] = useState('');
  const [days, setDays] = useState('1');

  useEffect(() => { if (groupId) dispatch(fetchItineraries(groupId)); return () => { dispatch(clearItineraries()); }; }, [dispatch, groupId]);

  const handleGenerate = () => {
    if (!groupId) return;
    dispatch(generateItinerary({ groupId, params: { location: location || undefined, budget_max: budget ? Number(budget) : undefined, duration_days: Number(days) || 1 } }));
  };

  const handleSave = async (idea: any) => {
    if (!groupId) return;
    await dispatch(createItinerary({ groupId, data: { title: idea.title, description: idea.description, category: idea.category || 'custom', itinerary_type: (idea.days?.length || 1) > 1 ? 'multi_day' : 'single_day', estimated_cost: idea.estimatedCost, location, tags: idea.tags || [], what_to_bring: idea.whatToBring || [], tips: idea.tips, days: (idea.days || []).map((d: any) => ({ day_number: d.dayNumber, title: d.title, activities: (d.activities || []).map((a: any) => ({ step_number: a.stepNumber, time: a.time, activity: a.activity, description: a.description, location: a.location, estimated_cost: a.estimatedCost, duration_minutes: a.durationMinutes })) })) } }));
  };

  return (
    <SafeAreaView style={s.safe}>
      <View style={s.header}><Text style={s.title}>Itinerary Planner</Text></View>
      <View style={s.genForm}>
        <TextInput style={s.input} value={location} onChangeText={setLocation} placeholder="Destination" />
        <View style={s.row}>
          <TextInput style={[s.input, s.flex]} value={budget} onChangeText={setBudget} placeholder="Max budget" keyboardType="decimal-pad" />
          <TextInput style={[s.input, { width: 60 }]} value={days} onChangeText={setDays} placeholder="Days" keyboardType="number-pad" />
        </View>
        <TouchableOpacity style={s.genBtn} onPress={handleGenerate} disabled={generating}>
          {generating ? <ActivityIndicator color="#FFF" /> : <Text style={s.genText}>Generate with AI</Text>}
        </TouchableOpacity>
      </View>

      {generatedIdeas.length > 0 && (
        <View style={s.ideas}>
          <Text style={s.section}>AI Suggestions</Text>
          {generatedIdeas.map((idea, i) => (
            <View key={i} style={s.ideaCard}>
              <Text style={s.ideaTitle}>{idea.title}</Text>
              <Text style={s.ideaDesc} numberOfLines={2}>{idea.description}</Text>
              <TouchableOpacity style={s.saveBtn} onPress={() => handleSave(idea)}><Text style={s.saveText}>Save</Text></TouchableOpacity>
            </View>
          ))}
        </View>
      )}

      <Text style={s.section}>Saved Itineraries</Text>
      <FlatList
        data={itineraries} keyExtractor={i => i.id} contentContainerStyle={s.list}
        renderItem={({ item }) => (
          <View style={s.itCard}>
            <Text style={s.itTitle}>{item.title}</Text>
            <Text style={s.itMeta}>{item.location || 'No location'} · {item.status}{item.estimated_cost ? ` · $${item.estimated_cost}` : ''}</Text>
          </View>
        )}
        ListEmptyComponent={!loading ? <EmptyState icon="🗺️" title="No itineraries yet" subtitle="Generate one with AI!" /> : null}
      />
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#FAFAFA' },
  header: { paddingHorizontal: 20, paddingTop: 12, paddingBottom: 8 },
  title: { fontSize: 22, fontWeight: '800', color: '#1F2937' },
  genForm: { paddingHorizontal: 16, gap: 8, marginBottom: 12 },
  input: { borderWidth: 1, borderColor: '#E5E7EB', borderRadius: 10, paddingHorizontal: 12, paddingVertical: 10, backgroundColor: '#FFF', fontSize: 14 },
  row: { flexDirection: 'row', gap: 8 },
  flex: { flex: 1 },
  genBtn: { backgroundColor: '#EC4899', borderRadius: 10, paddingVertical: 12, alignItems: 'center' },
  genText: { color: '#FFF', fontWeight: '700', fontSize: 14 },
  ideas: { paddingHorizontal: 16, marginBottom: 8 },
  section: { fontSize: 14, fontWeight: '700', color: '#6B7280', paddingHorizontal: 16, marginBottom: 8, marginTop: 8, textTransform: 'uppercase', letterSpacing: 0.5 },
  ideaCard: { backgroundColor: '#FDF2F8', borderRadius: 12, padding: 14, marginBottom: 8, borderWidth: 1, borderColor: '#FCE7F3' },
  ideaTitle: { fontSize: 15, fontWeight: '700', color: '#1F2937' },
  ideaDesc: { fontSize: 12, color: '#6B7280', marginTop: 4 },
  saveBtn: { alignSelf: 'flex-end', backgroundColor: '#EC4899', paddingHorizontal: 14, paddingVertical: 6, borderRadius: 8, marginTop: 8 },
  saveText: { color: '#FFF', fontWeight: '600', fontSize: 12 },
  list: { paddingHorizontal: 16, paddingBottom: 20 },
  itCard: { backgroundColor: '#FFF', borderRadius: 12, padding: 14, marginBottom: 8, borderWidth: 1, borderColor: '#F3F4F6' },
  itTitle: { fontSize: 15, fontWeight: '600', color: '#1F2937' },
  itMeta: { fontSize: 11, color: '#9CA3AF', marginTop: 4 },
});
