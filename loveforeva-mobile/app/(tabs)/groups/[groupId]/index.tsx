import React from 'react';
import { useEffect } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet, SafeAreaView } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useDispatch, useSelector } from 'react-redux';
import type { AppDispatch, RootState } from '../../../../src/redux/store';
import { fetchGroup, fetchMembers } from '../../../../src/redux/slices/groupsSlice';
import Avatar from '../../../../src/components/Avatar';
import Card from '../../../../src/components/Card';
import LoadingScreen from '../../../../src/components/LoadingScreen';

const links = [
  { key: 'timeline', label: 'Timeline', icon: '📸' },
  { key: 'gallery', label: 'Gallery', icon: '🖼️' },
  { key: 'itinerary', label: 'Itinerary', icon: '🗺️' },
  { key: 'expenses', label: 'Expenses', icon: '💰' },
  { key: 'gifts', label: 'Gifts', icon: '🎁' },
  { key: 'settings', label: 'Settings', icon: '⚙️' },
];

const typeIcons: Record<string, string> = { couple: '💕', trip: '✈️', friends: '👥', family: '👨‍👩‍👧‍👦', custom: '⭐' };

export default function GroupDetailScreen() {
  const { groupId } = useLocalSearchParams<{ groupId: string }>();
  const router = useRouter();
  const dispatch = useDispatch<AppDispatch>();
  const { currentGroup, members, loading } = useSelector((s: RootState) => s.groups);

  useEffect(() => {
    if (groupId) {
      dispatch(fetchGroup(groupId));
      dispatch(fetchMembers(groupId));
    }
  }, [dispatch, groupId]);

  if (loading || !currentGroup) return <LoadingScreen />;

  return (
    <SafeAreaView style={s.safe}>
      <ScrollView contentContainerStyle={s.scroll}>
        {/* Header */}
        <View style={s.headerBg}>
          <View style={s.avatar}><Text style={{ fontSize: 36 }}>{typeIcons[currentGroup.group_type] || '⭐'}</Text></View>
          <Text style={s.name}>{currentGroup.name}</Text>
          {currentGroup.description && <Text style={s.desc}>{currentGroup.description}</Text>}
          <View style={s.meta}>
            <View style={s.badge}><Text style={s.badgeText}>{currentGroup.group_type}</Text></View>
            <Text style={s.memberCount}>{currentGroup.member_count} member{currentGroup.member_count !== 1 ? 's' : ''}</Text>
          </View>
        </View>

        {/* Quick Links */}
        <Text style={s.section}>Quick Links</Text>
        <View style={s.grid}>
          {links.map(l => (
            <TouchableOpacity key={l.key} style={s.linkCard} onPress={() => router.push(`/(tabs)/groups/${groupId}/${l.key}` as any)}>
              <Text style={{ fontSize: 28 }}>{l.icon}</Text>
              <Text style={s.linkLabel}>{l.label}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Members */}
        <Text style={s.section}>Members</Text>
        {members.filter(m => m.status === 'active').map(m => (
          <View key={m.id} style={s.memberRow}>
            <Avatar name={m.user?.first_name || '?'} url={m.user?.avatar_url} size={32} />
            <Text style={s.memberName}>{m.user ? `${m.user.first_name} ${m.user.last_name}` : 'Unknown'}</Text>
            <View style={[s.roleBadge, m.role === 'owner' ? s.ownerBadge : m.role === 'admin' ? s.adminBadge : {}]}>
              <Text style={s.roleText}>{m.role}</Text>
            </View>
          </View>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#FAFAFA' },
  scroll: { paddingBottom: 40 },
  headerBg: { backgroundColor: '#FDF2F8', paddingTop: 32, paddingBottom: 24, alignItems: 'center', paddingHorizontal: 20 },
  avatar: { width: 72, height: 72, borderRadius: 20, backgroundColor: '#FFF', justifyContent: 'center', alignItems: 'center', marginBottom: 12, borderWidth: 3, borderColor: '#EC4899' },
  name: { fontSize: 22, fontWeight: '800', color: '#1F2937' },
  desc: { fontSize: 14, color: '#6B7280', marginTop: 4, textAlign: 'center' },
  meta: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 8 },
  badge: { backgroundColor: '#FCE7F3', paddingHorizontal: 10, paddingVertical: 3, borderRadius: 10 },
  badgeText: { fontSize: 11, color: '#EC4899', fontWeight: '600' },
  memberCount: { fontSize: 13, color: '#6B7280' },
  section: { fontSize: 16, fontWeight: '700', color: '#1F2937', paddingHorizontal: 20, marginTop: 20, marginBottom: 12 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', paddingHorizontal: 16, gap: 8 },
  linkCard: { width: '30%', backgroundColor: '#FFF', borderRadius: 12, padding: 14, alignItems: 'center', borderWidth: 1, borderColor: '#F3F4F6' },
  linkLabel: { fontSize: 12, fontWeight: '600', color: '#374151', marginTop: 6 },
  memberRow: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 20, paddingVertical: 8 },
  memberName: { flex: 1, fontSize: 14, fontWeight: '500', color: '#1F2937' },
  roleBadge: { backgroundColor: '#F3F4F6', paddingHorizontal: 8, paddingVertical: 2, borderRadius: 8 },
  ownerBadge: { backgroundColor: '#FEF3C7' },
  adminBadge: { backgroundColor: '#DBEAFE' },
  roleText: { fontSize: 10, fontWeight: '600', color: '#6B7280' },
});
