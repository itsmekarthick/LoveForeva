import React from 'react';
import { useEffect, useState } from 'react';
import { View, Text, FlatList, TouchableOpacity, TextInput, StyleSheet, SafeAreaView, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { useDispatch, useSelector } from 'react-redux';
import type { AppDispatch, RootState } from '../src/redux/store';
import { fetchPersonalGifts, createPersonalGift, deletePersonalGift } from '../src/redux/slices/giftsSlice';
import EmptyState from '../src/components/EmptyState';

const OCCASIONS = ['birthday', 'anniversary', 'christmas', 'just because', 'other'];

export default function PersonalGiftsScreen() {
  const router = useRouter();
  const dispatch = useDispatch<AppDispatch>();
  const { gifts, loading } = useSelector((s: RootState) => s.gifts);
  const [showForm, setShowForm] = useState(false);
  const [name, setName] = useState('');
  const [price, setPrice] = useState('');
  const [occasion, setOccasion] = useState('birthday');

  useEffect(() => { dispatch(fetchPersonalGifts()); }, [dispatch]);

  const handleAdd = async () => {
    if (!name.trim()) return;
    await dispatch(createPersonalGift({ gift_name: name.trim(), price: price ? Number(price) : undefined, category: 'other', occasion }));
    setShowForm(false); setName(''); setPrice('');
  };

  return (
    <SafeAreaView style={s.safe}>
      <View style={s.header}>
        <TouchableOpacity onPress={() => router.back()}><Text style={s.back}>← Back</Text></TouchableOpacity>
        <Text style={s.title}>My Gift Ideas</Text>
        <TouchableOpacity style={s.addBtn} onPress={() => setShowForm(!showForm)}><Text style={s.addText}>{showForm ? 'Cancel' : '+ Add'}</Text></TouchableOpacity>
      </View>

      {showForm && (
        <View style={s.formCard}>
          <TextInput style={s.input} value={name} onChangeText={setName} placeholder="Gift name" />
          <TextInput style={s.input} value={price} onChangeText={setPrice} placeholder="Price (optional)" keyboardType="decimal-pad" />
          <TouchableOpacity style={s.submitBtn} onPress={handleAdd}><Text style={s.submitText}>Add Gift</Text></TouchableOpacity>
        </View>
      )}

      <FlatList data={gifts} keyExtractor={g => g.id} contentContainerStyle={s.list}
        renderItem={({ item }) => (
          <View style={s.card}>
            <Text style={{ fontSize: 24 }}>🎁</Text>
            <View style={s.flex}>
              <Text style={s.giftName}>{item.gift_name}</Text>
              <Text style={s.giftMeta}>{item.occasion}{item.price != null ? ` · $${item.price.toFixed(2)}` : ''}</Text>
            </View>
            <TouchableOpacity onPress={() => Alert.alert('Remove', 'Delete this gift?', [{ text: 'Cancel' }, { text: 'Delete', style: 'destructive', onPress: () => dispatch(deletePersonalGift(item.id)) }])}>
              <Text style={s.del}>✕</Text>
            </TouchableOpacity>
          </View>
        )}
        ListEmptyComponent={!loading ? <EmptyState icon="🎁" title="No gift ideas yet" subtitle="Track your gift ideas here" /> : null}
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
  card: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#FFF', borderRadius: 14, padding: 14, marginBottom: 8, borderWidth: 1, borderColor: '#F3F4F6', gap: 10 },
  giftName: { fontSize: 15, fontWeight: '600', color: '#1F2937' },
  giftMeta: { fontSize: 12, color: '#9CA3AF', marginTop: 2 },
  del: { color: '#D1D5DB', fontSize: 16, padding: 4 },
});
