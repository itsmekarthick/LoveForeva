import React from 'react';
import { useEffect, useState } from 'react';
import { View, Text, FlatList, TouchableOpacity, TextInput, StyleSheet, SafeAreaView } from 'react-native';
import { useRouter } from 'expo-router';
import { useDispatch, useSelector } from 'react-redux';
import type { AppDispatch, RootState } from '../src/redux/store';
import { fetchPersonalAlbums, createPersonalAlbum, clearAlbums } from '../src/redux/slices/gallerySlice';
import EmptyState from '../src/components/EmptyState';

export default function PersonalGalleryScreen() {
  const router = useRouter();
  const dispatch = useDispatch<AppDispatch>();
  const { albums, loading } = useSelector((s: RootState) => s.gallery);
  const [showForm, setShowForm] = useState(false);
  const [title, setTitle] = useState('');

  useEffect(() => { dispatch(fetchPersonalAlbums()); return () => { dispatch(clearAlbums()); }; }, [dispatch]);

  const handleCreate = async () => {
    if (!title.trim()) return;
    await dispatch(createPersonalAlbum({ title: title.trim() }));
    setShowForm(false); setTitle('');
  };

  return (
    <SafeAreaView style={s.safe}>
      <View style={s.header}>
        <TouchableOpacity onPress={() => router.back()}><Text style={s.back}>← Back</Text></TouchableOpacity>
        <Text style={s.title}>My Gallery</Text>
        <TouchableOpacity style={s.addBtn} onPress={() => setShowForm(!showForm)}><Text style={s.addText}>{showForm ? 'Cancel' : '+ Album'}</Text></TouchableOpacity>
      </View>

      {showForm && (
        <View style={s.formRow}>
          <TextInput style={[s.input, s.flex]} value={title} onChangeText={setTitle} placeholder="Album title" />
          <TouchableOpacity style={s.createBtn} onPress={handleCreate}><Text style={s.createText}>Create</Text></TouchableOpacity>
        </View>
      )}

      <FlatList data={albums} keyExtractor={a => a.id} numColumns={2} columnWrapperStyle={s.row} contentContainerStyle={s.list}
        renderItem={({ item }) => (
          <View style={s.albumCard}>
            <View style={s.albumCover}><Text style={{ fontSize: 32 }}>🖼️</Text></View>
            <Text style={s.albumTitle} numberOfLines={1}>{item.title}</Text>
            <Text style={s.albumCount}>{item.photo_count} photo{item.photo_count !== 1 ? 's' : ''}</Text>
          </View>
        )}
        ListEmptyComponent={!loading ? <EmptyState icon="🖼️" title="No albums yet" subtitle="Create an album to organize your photos" /> : null}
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
  formRow: { flexDirection: 'row', gap: 8, paddingHorizontal: 16, marginBottom: 12 },
  flex: { flex: 1 },
  input: { backgroundColor: '#F9FAFB', borderWidth: 1.5, borderColor: '#E5E7EB', borderRadius: 12, paddingHorizontal: 14, paddingVertical: 10, fontSize: 14 },
  createBtn: { backgroundColor: '#EC4899', paddingHorizontal: 16, borderRadius: 12, justifyContent: 'center' },
  createText: { color: '#FFF', fontWeight: '600', fontSize: 13 },
  list: { paddingHorizontal: 12, paddingBottom: 20 },
  row: { gap: 8, marginBottom: 8 },
  albumCard: { flex: 1, backgroundColor: '#FFF', borderRadius: 14, overflow: 'hidden', borderWidth: 1, borderColor: '#F3F4F6' },
  albumCover: { height: 100, backgroundColor: '#FDF2F8', justifyContent: 'center', alignItems: 'center' },
  albumTitle: { fontSize: 13, fontWeight: '600', color: '#1F2937', paddingHorizontal: 10, paddingTop: 8 },
  albumCount: { fontSize: 11, color: '#9CA3AF', paddingHorizontal: 10, paddingBottom: 10 },
});
