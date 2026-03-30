import React from 'react';
import { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, ScrollView, StyleSheet, SafeAreaView, ActivityIndicator } from 'react-native';
import { useRouter } from 'expo-router';
import { useDispatch } from 'react-redux';
import type { AppDispatch } from '../../src/redux/store';
import { createPost } from '../../src/redux/slices/feedSlice';

export default function CreatePostScreen() {
  const router = useRouter();
  const dispatch = useDispatch<AppDispatch>();
  const [caption, setCaption] = useState('');
  const [location, setLocation] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async () => {
    setSubmitting(true);
    await dispatch(createPost({ caption: caption || undefined, visibility: 'public', location: location || undefined }));
    setSubmitting(false);
    router.back();
  };

  return (
    <SafeAreaView style={s.safe}>
      <View style={s.header}>
        <TouchableOpacity onPress={() => router.back()}><Text style={s.cancel}>Cancel</Text></TouchableOpacity>
        <Text style={s.title}>New Post</Text>
        <TouchableOpacity onPress={handleSubmit} disabled={submitting}>
          {submitting ? <ActivityIndicator color="#EC4899" /> : <Text style={s.post}>Post</Text>}
        </TouchableOpacity>
      </View>
      <ScrollView contentContainerStyle={s.form}>
        <TextInput style={s.textArea} value={caption} onChangeText={setCaption} placeholder="What's on your mind?" multiline />
        <TextInput style={s.input} value={location} onChangeText={setLocation} placeholder="Add location (optional)" />
      </ScrollView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#FFF' },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: '#F3F4F6' },
  cancel: { color: '#6B7280', fontSize: 15, fontWeight: '600' },
  title: { fontSize: 16, fontWeight: '700', color: '#1F2937' },
  post: { color: '#EC4899', fontSize: 15, fontWeight: '700' },
  form: { padding: 20, gap: 12 },
  textArea: { fontSize: 16, color: '#1F2937', minHeight: 120, textAlignVertical: 'top' },
  input: { borderWidth: 1, borderColor: '#E5E7EB', borderRadius: 12, paddingHorizontal: 14, paddingVertical: 12, fontSize: 14 },
});
