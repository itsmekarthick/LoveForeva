import React from 'react';
import { useEffect, useState } from 'react';
import { View, Text, FlatList, TouchableOpacity, TextInput, StyleSheet, SafeAreaView, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { useDispatch, useSelector } from 'react-redux';
import type { AppDispatch, RootState } from '../src/redux/store';
import { fetchPersonalMilestones, createPersonalMilestone, deletePersonalMilestone } from '../src/redux/slices/milestonesSlice';
import EmptyState from '../src/components/EmptyState';

const TYPES = [{ v: 'custom', l: '⭐ Custom' }, { v: 'trip', l: '✈️ Trip' }, { v: 'achievement', l: '🏆 Achievement' }, { v: 'anniversary', l: '🎉 Anniversary' }];

export default function PersonalTimelineScreen() {
  const router = useRouter();
  const dispatch = useDispatch<AppDispatch>();
  const { milestones, loading } = useSelector((s: RootState) => s.milestones);
  const [showForm, setShowForm] = useState(false);
  const [title, setTitle] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [type, setType] = useState('custom');
  const [location, setLocation] = useState('');
  const [description, setDescription] = useState('');

  useEffect(() => { dispatch(fetchPersonalMilestones()); }, [dispatch]);

  const handleAdd = async () => {
    if (!title.trim()) return;
    await dispatch(createPersonalMilestone({ title: title.trim(), milestone_date: date, milestone_type: type, location: location || undefined, description: description || undefined }));
    setShowForm(false); setTitle(''); setDescription(''); setLocation('');
  };

  return (
    <SafeAreaView style={s.safe}>
      <View style={s.header}>
        <TouchableOpacity onPress={() => router.back()}><Text style={s.back}>← Back</Text></TouchableOpacity>
        <Text style={s.title}>My Timeline</Text>
        <TouchableOpacity style={s.addBtn} onPress={() => setShowForm(!showForm)}><Text style={s.addText}>{showForm ? 'Cancel' : '+ Add'}</Text></TouchableOpacity>
      </View>

      {showForm && (
        <View style={s.formCard}>
          <TextInput style={s.input} value={title} onChangeText={setTitle} placeholder="Milestone title" />
          <TextInput style={s.input} value={date} onChangeText={setDate} placeholder="YYYY-MM-DD" />
          <TextInput style={s.input} value={location} onChangeText={setLocation} placeholder="Location (optional)" />
          <TextInput style={[s.input, { height: 60, textAlignVertical: 'top' }]} value={description} onChangeText={setDescription} placeholder="Description (optional)" multiline />
          <TouchableOpacity style={s.submitBtn} onPress={handleAdd}><Text style={s.submitText}>Add Milestone</Text></TouchableOpacity>
        </View>
      )}

      <FlatList data={milestones} keyExtractor={m => m.id} contentContainerStyle={s.list}
        renderItem={({ item }) => (
          <View style={s.card}>
            <View style={s.dot} />
            <View style={s.flex}>
              <Text style={s.cardTitle}>{item.title}</Text>
              <Text style={s.cardMeta}>{item.milestone_date}{item.location ? ` · ${item.location}` : ''}</Text>
              {item.description ? <Text style={s.cardDesc}>{item.description}</Text> : null}
            </View>
            <TouchableOpacity onPress={() => Alert.alert('Delete', 'Remove this milestone?', [{ text: 'Cancel' }, { text: 'Delete', style: 'destructive', onPress: () => dispatch(deletePersonalMilestone(item.id)) }])}>
              <Text style={s.del}>✕</Text>
            </TouchableOpacity>
          </View>
        )}
        ListEmptyComponent={!loading ? <EmptyState icon="📸" title="No milestones yet" subtitle="Add your first memory" /> : null}
      />
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#FAFAFA' },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, paddingTop: 12, paddingBottom: 8 },
  back: { color: '#EC4899', fontWeight: '600', fontSize: 15 },
  title: { fontSize: 18, fontWeight: '800', color: '#1F2937' },
  addBtn: { backgroundColor: '#EC4899', paddingHorizontal: 14, paddingVertical: 8, borderRadius: 10 },
  addText: { color: '#FFF', fontWeight: '700', fontSize: 12 },
  formCard: { marginHorizontal: 16, backgroundColor: '#FFF', borderRadius: 16, padding: 16, marginBottom: 12, borderWidth: 1, borderColor: '#F3F4F6', gap: 10 },
  input: { backgroundColor: '#F9FAFB', borderWidth: 1.5, borderColor: '#E5E7EB', borderRadius: 12, paddingHorizontal: 14, paddingVertical: 12, fontSize: 14, color: '#1F2937' },
  submitBtn: { backgroundColor: '#EC4899', borderRadius: 12, paddingVertical: 14, alignItems: 'center' },
  submitText: { color: '#FFF', fontWeight: '700' },
  list: { paddingHorizontal: 16, paddingBottom: 20 },
  flex: { flex: 1 },
  card: { flexDirection: 'row', alignItems: 'flex-start', backgroundColor: '#FFF', borderRadius: 14, padding: 14, marginBottom: 8, borderWidth: 1, borderColor: '#F3F4F6', gap: 10 },
  dot: { width: 12, height: 12, borderRadius: 6, backgroundColor: '#EC4899', marginTop: 4 },
  cardTitle: { fontSize: 15, fontWeight: '600', color: '#1F2937' },
  cardMeta: { fontSize: 12, color: '#9CA3AF', marginTop: 2 },
  cardDesc: { fontSize: 13, color: '#6B7280', marginTop: 4 },
  del: { color: '#D1D5DB', fontSize: 16, padding: 4 },
});
