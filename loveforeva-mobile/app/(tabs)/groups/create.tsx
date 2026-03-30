import React from 'react';
import { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, ScrollView, StyleSheet, SafeAreaView, ActivityIndicator } from 'react-native';
import { useRouter } from 'expo-router';
import { useDispatch } from 'react-redux';
import type { AppDispatch } from '../../../src/redux/store';
import { createGroup } from '../../../src/redux/slices/groupsSlice';

const groupTypes = [
  { value: 'couple', label: 'Couple', icon: '💕', desc: 'Romantic experiences' },
  { value: 'trip', label: 'Trip', icon: '✈️', desc: 'Travel planning' },
  { value: 'friends', label: 'Friends', icon: '👥', desc: 'Fun activities' },
  { value: 'family', label: 'Family', icon: '👨‍👩‍👧‍👦', desc: 'Family outings' },
  { value: 'custom', label: 'Custom', icon: '⭐', desc: 'Any purpose' },
];

export default function CreateGroupScreen() {
  const router = useRouter();
  const dispatch = useDispatch<AppDispatch>();
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [groupType, setGroupType] = useState('friends');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async () => {
    if (!name.trim()) { setError('Group name is required'); return; }
    setSubmitting(true);
    setError('');
    try {
      const result = await dispatch(createGroup({ name: name.trim(), group_type: groupType, description: description.trim() || undefined })).unwrap();
      router.replace(`/(tabs)/groups/${result.id}` as any);
    } catch (err: any) {
      setError(typeof err === 'string' ? err : 'Failed to create group');
    }
    setSubmitting(false);
  };

  return (
    <SafeAreaView style={s.safe}>
      <ScrollView contentContainerStyle={s.scroll} keyboardShouldPersistTaps="handled">
        <View style={s.header}>
          <TouchableOpacity onPress={() => router.back()}><Text style={s.back}>← Back</Text></TouchableOpacity>
          <Text style={s.title}>Create Group</Text>
          <View style={{ width: 50 }} />
        </View>

        <View style={s.card}>
          <Text style={s.label}>Group Type</Text>
          <View style={s.typeGrid}>
            {groupTypes.map(t => (
              <TouchableOpacity key={t.value} style={[s.typeBtn, groupType === t.value && s.typeBtnActive]} onPress={() => setGroupType(t.value)}>
                <Text style={s.typeIcon}>{t.icon}</Text>
                <Text style={s.typeLabel}>{t.label}</Text>
                <Text style={s.typeDesc}>{t.desc}</Text>
              </TouchableOpacity>
            ))}
          </View>

          <Text style={s.label}>Group Name</Text>
          <TextInput style={s.input} value={name} onChangeText={setName} placeholder="Enter group name..." />

          <Text style={s.label}>Description (optional)</Text>
          <TextInput style={[s.input, s.textArea]} value={description} onChangeText={setDescription} placeholder="What is this group about?" multiline numberOfLines={3} />

          {error ? (
            <View style={s.errorBox}><Text style={s.errorText}>{error}</Text></View>
          ) : null}

          <TouchableOpacity style={s.submitBtn} onPress={handleSubmit} disabled={submitting}>
            {submitting ? <ActivityIndicator color="#FFF" /> : <Text style={s.submitText}>Create Group</Text>}
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#FAFAFA' },
  scroll: { paddingBottom: 40 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, paddingTop: 12, paddingBottom: 16 },
  back: { color: '#EC4899', fontWeight: '600', fontSize: 15 },
  title: { fontSize: 18, fontWeight: '800', color: '#1F2937' },
  card: { marginHorizontal: 16, backgroundColor: '#FFF', borderRadius: 20, padding: 20, borderWidth: 1, borderColor: '#F3F4F6' },
  label: { fontSize: 14, fontWeight: '700', color: '#374151', marginBottom: 8, marginTop: 16 },
  typeGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  typeBtn: { width: '30%', padding: 12, borderRadius: 14, borderWidth: 2, borderColor: '#E5E7EB', alignItems: 'center' },
  typeBtnActive: { borderColor: '#EC4899', backgroundColor: '#FDF2F8' },
  typeIcon: { fontSize: 24, marginBottom: 4 },
  typeLabel: { fontSize: 12, fontWeight: '700', color: '#1F2937' },
  typeDesc: { fontSize: 10, color: '#9CA3AF', textAlign: 'center', marginTop: 2 },
  input: { backgroundColor: '#F9FAFB', borderWidth: 2, borderColor: '#E5E7EB', borderRadius: 14, paddingHorizontal: 16, paddingVertical: 14, fontSize: 15, color: '#1F2937' },
  textArea: { height: 80, textAlignVertical: 'top' },
  errorBox: { backgroundColor: '#FEF2F2', borderWidth: 1, borderColor: '#FECACA', borderRadius: 12, padding: 12, marginTop: 12 },
  errorText: { color: '#DC2626', fontSize: 13 },
  submitBtn: { backgroundColor: '#EC4899', borderRadius: 14, paddingVertical: 16, alignItems: 'center', marginTop: 20 },
  submitText: { color: '#FFF', fontWeight: '700', fontSize: 16 },
});
