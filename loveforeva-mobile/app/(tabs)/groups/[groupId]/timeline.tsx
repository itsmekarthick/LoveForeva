import React from 'react';
import { useEffect, useState } from 'react';
import { View, Text, FlatList, TouchableOpacity, TextInput, StyleSheet, SafeAreaView } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { useDispatch, useSelector } from 'react-redux';
import type { AppDispatch, RootState } from '../../../../src/redux/store';
import { fetchPersonalMilestones, createPersonalMilestone, deletePersonalMilestone } from '../../../../src/redux/slices/milestonesSlice';
import EmptyState from '../../../../src/components/EmptyState';

export default function GroupTimelineScreen() {
  const { groupId } = useLocalSearchParams<{ groupId: string }>();
  const dispatch = useDispatch<AppDispatch>();
  const { milestones, loading } = useSelector((s: RootState) => s.milestones);
  const [showForm, setShowForm] = useState(false);
  const [title, setTitle] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);

  useEffect(() => { dispatch(fetchPersonalMilestones()); }, [dispatch]);

  const handleAdd = async () => {
    if (!title.trim()) return;
    await dispatch(createPersonalMilestone({ title: title.trim(), milestone_date: date, milestone_type: 'custom' }));
    setShowForm(false); setTitle('');
  };

  return (
    <SafeAreaView style={s.safe}>
      <View style={s.header}>
        <Text style={s.title}>Timeline</Text>
        <TouchableOpacity style={s.btn} onPress={() => setShowForm(!showForm)}><Text style={s.btnText}>{showForm ? 'Cancel' : '+ Add'}</Text></TouchableOpacity>
      </View>
      {showForm && (
        <View style={s.form}>
          <TextInput style={s.input} value={title} onChangeText={setTitle} placeholder="Milestone title" />
          <TextInput style={s.input} value={date} onChangeText={setDate} placeholder="YYYY-MM-DD" />
          <TouchableOpacity style={s.submitBtn} onPress={handleAdd}><Text style={s.submitText}>Add Milestone</Text></TouchableOpacity>
        </View>
      )}
      <FlatList
        data={milestones} keyExtractor={m => m.id} contentContainerStyle={s.list}
        renderItem={({ item }) => (
          <View style={s.card}>
            <View style={s.dot} />
            <View style={s.flex}>
              <Text style={s.itemTitle}>{item.title}</Text>
              <Text style={s.itemDate}>{item.milestone_date}</Text>
            </View>
            <TouchableOpacity onPress={() => dispatch(deletePersonalMilestone(item.id))}><Text style={s.del}>✕</Text></TouchableOpacity>
          </View>
        )}
        ListEmptyComponent={!loading ? <EmptyState icon="📸" title="No milestones yet" /> : null}
      />
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#FAFAFA' },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, paddingTop: 12, paddingBottom: 8 },
  title: { fontSize: 22, fontWeight: '800', color: '#1F2937' },
  btn: { backgroundColor: '#EC4899', paddingHorizontal: 14, paddingVertical: 8, borderRadius: 10 },
  btnText: { color: '#FFF', fontWeight: '700', fontSize: 12 },
  form: { paddingHorizontal: 16, gap: 8, marginBottom: 12 },
  input: { borderWidth: 1, borderColor: '#E5E7EB', borderRadius: 10, paddingHorizontal: 14, paddingVertical: 10, backgroundColor: '#FFF', fontSize: 14 },
  submitBtn: { backgroundColor: '#EC4899', borderRadius: 10, paddingVertical: 12, alignItems: 'center' },
  submitText: { color: '#FFF', fontWeight: '700' },
  list: { paddingHorizontal: 16, paddingBottom: 20 },
  flex: { flex: 1 },
  card: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#FFF', borderRadius: 12, padding: 14, marginBottom: 8, borderWidth: 1, borderColor: '#F3F4F6', gap: 10 },
  dot: { width: 12, height: 12, borderRadius: 6, backgroundColor: '#EC4899' },
  itemTitle: { fontSize: 14, fontWeight: '600', color: '#1F2937' },
  itemDate: { fontSize: 11, color: '#9CA3AF', marginTop: 2 },
  del: { color: '#D1D5DB', fontSize: 16 },
});
