import React from 'react';
import { useEffect } from 'react';
import { View, Text, FlatList, TouchableOpacity, TextInput, StyleSheet, SafeAreaView, Alert } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useDispatch, useSelector } from 'react-redux';
import type { AppDispatch, RootState } from '../../../../src/redux/store';
import { fetchGroup, fetchMembers, deleteGroup, removeMember } from '../../../../src/redux/slices/groupsSlice';
import Avatar from '../../../../src/components/Avatar';
import LoadingScreen from '../../../../src/components/LoadingScreen';

export default function GroupSettingsScreen() {
  const { groupId } = useLocalSearchParams<{ groupId: string }>();
  const router = useRouter();
  const dispatch = useDispatch<AppDispatch>();
  const { currentGroup, members } = useSelector((s: RootState) => s.groups);
  const currentUserId = useSelector((s: RootState) => s.user.current?.id);

  useEffect(() => { if (groupId) { dispatch(fetchGroup(groupId)); dispatch(fetchMembers(groupId)); } }, [dispatch, groupId]);

  const currentMember = members.find(m => m.user_id === currentUserId);
  const isOwner = currentMember?.role === 'owner';
  const isAdmin = isOwner || currentMember?.role === 'admin';

  if (!currentGroup) return <LoadingScreen />;

  return (
    <SafeAreaView style={s.safe}>
      <View style={s.header}><Text style={s.title}>Settings</Text></View>

      <View style={s.section}>
        <Text style={s.sectionTitle}>Group Info</Text>
        <View style={s.infoCard}>
          <Text style={s.label}>Name</Text>
          <Text style={s.value}>{currentGroup.name}</Text>
          <Text style={s.label}>Type</Text>
          <Text style={s.value}>{currentGroup.group_type}</Text>
          {currentGroup.description && <>
            <Text style={s.label}>Description</Text>
            <Text style={s.value}>{currentGroup.description}</Text>
          </>}
        </View>
      </View>

      <View style={s.section}>
        <Text style={s.sectionTitle}>Members ({members.filter(m => m.status === 'active').length})</Text>
        {members.filter(m => m.status === 'active').map(m => (
          <View key={m.id} style={s.memberRow}>
            <Avatar name={m.user?.first_name || '?'} url={m.user?.avatar_url} size={36} />
            <View style={s.flex}>
              <Text style={s.memberName}>{m.user ? `${m.user.first_name} ${m.user.last_name}` : 'Unknown'}</Text>
              <Text style={s.memberRole}>{m.role}{m.user_id === currentUserId ? ' (you)' : ''}</Text>
            </View>
            {isAdmin && m.user_id !== currentUserId && (
              <TouchableOpacity onPress={() => Alert.alert('Remove', 'Remove this member?', [
                { text: 'Cancel' }, { text: 'Remove', style: 'destructive', onPress: () => groupId && dispatch(removeMember({ groupId, memberId: m.id })) }
              ])}>
                <Text style={s.removeText}>Remove</Text>
              </TouchableOpacity>
            )}
          </View>
        ))}
      </View>

      {isOwner && (
        <TouchableOpacity style={s.deleteBtn} onPress={() => Alert.alert('Delete Group', 'This cannot be undone.', [
          { text: 'Cancel' }, { text: 'Delete', style: 'destructive', onPress: async () => { if (groupId) { await dispatch(deleteGroup(groupId)); router.replace('/(tabs)/groups'); } } }
        ])}>
          <Text style={s.deleteText}>Delete Group</Text>
        </TouchableOpacity>
      )}
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#FAFAFA' },
  header: { paddingHorizontal: 20, paddingTop: 12, paddingBottom: 8 },
  title: { fontSize: 22, fontWeight: '800', color: '#1F2937' },
  section: { paddingHorizontal: 16, marginTop: 16 },
  sectionTitle: { fontSize: 14, fontWeight: '700', color: '#6B7280', marginBottom: 8, textTransform: 'uppercase', letterSpacing: 0.5 },
  infoCard: { backgroundColor: '#FFF', borderRadius: 12, padding: 16, borderWidth: 1, borderColor: '#F3F4F6' },
  label: { fontSize: 12, fontWeight: '600', color: '#9CA3AF', marginTop: 8 },
  value: { fontSize: 15, color: '#1F2937', marginTop: 2 },
  flex: { flex: 1 },
  memberRow: { flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: '#FFF', padding: 12, borderRadius: 10, borderWidth: 1, borderColor: '#F3F4F6', marginBottom: 6 },
  memberName: { fontSize: 14, fontWeight: '600', color: '#1F2937' },
  memberRole: { fontSize: 11, color: '#9CA3AF' },
  removeText: { fontSize: 12, color: '#EF4444', fontWeight: '600' },
  deleteBtn: { marginHorizontal: 16, marginTop: 32, backgroundColor: '#FEF2F2', borderRadius: 12, padding: 14, alignItems: 'center', borderWidth: 1, borderColor: '#FECACA' },
  deleteText: { color: '#EF4444', fontWeight: '700', fontSize: 14 },
});
