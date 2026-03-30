import React from 'react';
import { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, ScrollView, StyleSheet, SafeAreaView, ActivityIndicator } from 'react-native';
import { useRouter } from 'expo-router';
import { useDispatch } from 'react-redux';
import type { AppDispatch } from '../../src/redux/store';
import { createPost } from '../../src/redux/slices/feedSlice';

const VISIBILITY = ['public', 'group', 'private'];

export default function CreatePostScreen() {
  const router = useRouter();
  const dispatch = useDispatch<AppDispatch>();
  const [caption, setCaption] = useState('');
  const [location, setLocation] = useState('');
  const [visibility, setVisibility] = useState('public');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async () => {
    setSubmitting(true);
    setError('');
    try {
      await dispatch(createPost({ caption: caption || undefined, visibility, location: location || undefined })).unwrap();
      router.back();
    } catch (e: any) {
      setError(typeof e === 'string' ? e : 'Failed to create post');
    }
    setSubmitting(false);
  };

  return (
    <SafeAreaView style={s.safe}>
      <View style={s.header}>
        <TouchableOpacity onPress={() => router.back()}><Text style={s.cancel}>Cancel</Text></TouchableOpacity>
        <Text style={s.title}>New Post</Text>
        <TouchableOpacity onPress={handleSubmit} disabled={submitting || !caption.trim()}>
          {submitting ? <ActivityIndicator color="#EC4899" /> : <Text style={[s.post, (!caption.trim()) && { opacity: 0.4 }]}>Post</Text>}
        </TouchableOpacity>
      </View>
      <ScrollView contentContainerStyle={s.form} keyboardShouldPersistTaps="handled">
        <TextInput style={s.textArea} value={caption} onChangeText={setCaption} placeholder="What's on your mind?" multiline placeholderTextColor="#9CA3AF" />

        <Text style={s.label}>Location (optional)</Text>
        <TextInput style={s.input} value={location} onChangeText={setLocation} placeholder="Add location..." />

        <Text style={s.label}>Visibility</Text>
        <View style={s.visRow}>
          {VISIBILITY.map(v => (
            <TouchableOpacity key={v} style={[s.visBtn, visibility === v && s.visBtnActive]} onPress={() => setVisibility(v)}>
              <Text style={[s.visText, visibility === v && s.visTextActive]}>{v.charAt(0).toUpperCase() + v.slice(1)}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {error ? <View style={s.errorBox}><Text style={s.errorText}>{error}</Text></View> : null}
      </ScrollView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#FFF' },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: '#F3F4F6' },
  cancel: { color: '#6B7280', fontSize: 15, fontWeight: '600' },
  title: { fontSize: 17, fontWeight: '700', color: '#1F2937' },
  post: { color: '#EC4899', fontSize: 15, fontWeight: '700' },
  form: { padding: 20, gap: 16 },
  textArea: { fontSize: 16, color: '#1F2937', minHeight: 120, textAlignVertical: 'top', lineHeight: 24 },
  label: { fontSize: 13, fontWeight: '600', color: '#374151' },
  input: { borderWidth: 1.5, borderColor: '#E5E7EB', borderRadius: 12, paddingHorizontal: 14, paddingVertical: 12, fontSize: 14, backgroundColor: '#F9FAFB' },
  visRow: { flexDirection: 'row', gap: 8 },
  visBtn: { flex: 1, paddingVertical: 10, alignItems: 'center', borderRadius: 10, backgroundColor: '#F3F4F6' },
  visBtnActive: { backgroundColor: '#EC4899' },
  visText: { fontSize: 13, fontWeight: '600', color: '#6B7280' },
  visTextActive: { color: '#FFF' },
  errorBox: { backgroundColor: '#FEF2F2', borderWidth: 1, borderColor: '#FECACA', borderRadius: 12, padding: 12 },
  errorText: { color: '#DC2626', fontSize: 13 },
});
