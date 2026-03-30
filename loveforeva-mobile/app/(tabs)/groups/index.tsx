import React from 'react';
import { useEffect } from 'react';
import { View, Text, FlatList, TouchableOpacity, StyleSheet, SafeAreaView } from 'react-native';
import { useRouter } from 'expo-router';
import { useDispatch, useSelector } from 'react-redux';
import type { AppDispatch, RootState } from '../../../src/redux/store';
import { fetchGroups } from '../../../src/redux/slices/groupsSlice';
import EmptyState from '../../../src/components/EmptyState';
import Card from '../../../src/components/Card';

const typeIcons: Record<string, string> = { couple: '💕', trip: '✈️', friends: '👥', family: '👨‍👩‍👧‍👦', custom: '⭐' };

export default function GroupsListScreen() {
  const router = useRouter();
  const dispatch = useDispatch<AppDispatch>();
  const { groups, loading } = useSelector((s: RootState) => s.groups);

  useEffect(() => { dispatch(fetchGroups()); }, [dispatch]);

  return (
    <SafeAreaView style={s.safe}>
      <View style={s.header}>
        <View>
          <Text style={s.title}>My Groups</Text>
          <Text style={s.subtitle}>Plan and collaborate together</Text>
        </View>
        <TouchableOpacity style={s.createBtn} onPress={() => router.push('/(tabs)/groups/create' as any)}>
          <Text style={s.createText}>+ Create</Text>
        </TouchableOpacity>
      </View>
      <FlatList
        data={groups}
        keyExtractor={g => g.id}
        contentContainerStyle={s.list}
        renderItem={({ item }) => (
          <TouchableOpacity onPress={() => router.push(`/(tabs)/groups/${item.id}` as any)}>
            <Card>
              <View style={s.groupRow}>
                <View style={s.icon}><Text style={{ fontSize: 24 }}>{typeIcons[item.group_type] || '⭐'}</Text></View>
                <View style={s.flex}>
                  <Text style={s.groupName}>{item.name}</Text>
                  <Text style={s.groupMeta}>{item.group_type} · {item.member_count} member{item.member_count !== 1 ? 's' : ''}</Text>
                </View>
              </View>
            </Card>
          </TouchableOpacity>
        )}
        ListEmptyComponent={!loading ? <EmptyState icon="👥" title="No groups yet" subtitle="Create your first group to start planning together!" /> : null}
      />
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#FAFAFA' },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, paddingTop: 12, paddingBottom: 8 },
  title: { fontSize: 24, fontWeight: '800', color: '#1F2937' },
  subtitle: { fontSize: 13, color: '#6B7280', marginTop: 2 },
  createBtn: { backgroundColor: '#EC4899', paddingHorizontal: 16, paddingVertical: 10, borderRadius: 12 },
  createText: { color: '#FFF', fontWeight: '700', fontSize: 13 },
  list: { paddingHorizontal: 16, paddingBottom: 20 },
  flex: { flex: 1 },
  groupRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  icon: { width: 48, height: 48, borderRadius: 12, backgroundColor: '#FCE7F3', justifyContent: 'center', alignItems: 'center' },
  groupName: { fontSize: 16, fontWeight: '700', color: '#1F2937' },
  groupMeta: { fontSize: 12, color: '#6B7280', marginTop: 2 },
});
