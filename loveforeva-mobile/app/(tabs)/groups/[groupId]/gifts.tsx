import React from 'react';
import { useEffect, useState } from 'react';
import { View, Text, FlatList, TouchableOpacity, TextInput, StyleSheet, SafeAreaView, Alert } from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import type { AppDispatch, RootState } from '../../../../src/redux/store';
import { fetchPersonalGifts, createPersonalGift, deletePersonalGift } from '../../../../src/redux/slices/giftsSlice';
import EmptyState from '../../../../src/components/EmptyState';

export default function GroupGiftsScreen() {
  const dispatch = useDispatch<AppDispatch>();
  const { gifts, loading } = useSelector((s: RootState) => s.gifts);
  const [showForm, setShowForm] = useState(false);
  const [name, setName] = useState('');
  const [price, setPrice] = useState('');

  useEffect(() => { dispatch(fetchPersonalGifts()); }, [dispatch]);

  const handleAdd = async () => {
    if (!name.trim()) return;
    await dispatch(createPersonalGift({ gift_name: name.trim(), price: price ? Number(price) : undefined, category: 'other', occasion: 'other' }));
    setShowForm(false); setName(''); setPrice('');
  };

  return (
    <SafeAreaView style={s.safe}>
      <View style={s.header}>
        <Text style={s.title}>Gifts</Text>
        <TouchableOpacity style={s.btn} onPress={() => setShowForm(!showForm)}><Text style={s.btnText}>{showForm ? 'Cancel' : '+ Add'}</Text></TouchableOpacity>
      </View>
      {showForm && (
        <View style={s.form}>
          <TextInput style={s.input} value={name} onChangeText={setName} placeholder="Gift name" />
          <TextInput style={s.input} value={price} onChangeText={setPrice} placeholder="Price (optional)" keyboardType="decimal-pad" />
          <TouchableOpacity style={s.submitBtn} onPress={handleAdd}><Text style={s.submitText}>Add Gift</Text></TouchableOpacity>
        </View>
      )}
      <FlatList
        data={gifts} keyExtractor={g => g.id} contentContainerStyle={s.list}
        renderItem={({ item }) => (
          <View style={s.card}>
            <Text style={{ fontSize: 24 }}>🎁</Text>
            <View style={s.flex}>
              <Text style={s.giftName}>{item.gift_name}</Text>
              {item.price != null && <Text style={s.giftPrice}>${item.price.toFixed(2)}</Text>}
            </View>
            <TouchableOpacity onPress={() => Alert.alert('Remove', 'Delete this gift?', [{ text: 'Cancel' }, { text: 'Delete', style: 'destructive', onPress: () => dispatch(deletePersonalGift(item.id)) }])}>
              <Text style={s.del}>✕</Text>
            </TouchableOpacity>
          </View>
        )}
        ListEmptyComponent={!loading ? <EmptyState icon="🎁" title="No gifts yet" subtitle="Track your gift ideas here" /> : null}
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
  giftName: { fontSize: 14, fontWeight: '600', color: '#1F2937' },
  giftPrice: { fontSize: 13, color: '#EC4899', fontWeight: '600', marginTop: 2 },
  del: { color: '#D1D5DB', fontSize: 16 },
});
