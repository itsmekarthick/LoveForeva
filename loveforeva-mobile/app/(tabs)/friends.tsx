import React from 'react';
import { useEffect, useState, useCallback } from 'react';
import { View, Text, TextInput, FlatList, TouchableOpacity, StyleSheet, SafeAreaView, Alert } from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import type { AppDispatch, RootState } from '../../src/redux/store';
import { fetchFriends, fetchPendingRequests, fetchSentRequests, sendFriendRequest, acceptRequest, declineRequest, unfriend, searchUsers, clearSearch } from '../../src/redux/slices/friendsSlice';
import Avatar from '../../src/components/Avatar';
import EmptyState from '../../src/components/EmptyState';

type Tab = 'friends' | 'requests' | 'search';

export default function FriendsScreen() {
  const dispatch = useDispatch<AppDispatch>();
  const { friends, pendingRequests, sentRequests, searchResults, loading, searchLoading } = useSelector((s: RootState) => s.friends);
  const [tab, setTab] = useState<Tab>('friends');
  const [query, setQuery] = useState('');

  useEffect(() => {
    dispatch(fetchFriends());
    dispatch(fetchPendingRequests());
    dispatch(fetchSentRequests());
  }, [dispatch]);

  useEffect(() => {
    if (tab !== 'search') return;
    if (query.trim().length < 1) { dispatch(clearSearch()); return; }
    const t = setTimeout(() => dispatch(searchUsers(query.trim())), 400);
    return () => clearTimeout(t);
  }, [query, tab, dispatch]);

  const handleAccept = useCallback(async (id: string) => {
    await dispatch(acceptRequest(id));
    dispatch(fetchFriends());
    dispatch(fetchPendingRequests());
  }, [dispatch]);

  return (
    <SafeAreaView style={s.safe}>
      <View style={s.header}>
        <Text style={s.title}>Friends</Text>
        <Text style={s.subtitle}>Connect with people you know</Text>
      </View>

      <View style={s.tabs}>
        {(['friends', 'requests', 'search'] as Tab[]).map(t => (
          <TouchableOpacity key={t} style={[s.tab, tab === t && s.tabActive]} onPress={() => setTab(t)}>
            <Text style={[s.tabText, tab === t && s.tabTextActive]}>
              {t === 'friends' ? 'Friends' : t === 'requests' ? `Requests${pendingRequests.length ? ` (${pendingRequests.length})` : ''}` : 'Find'}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {tab === 'friends' && (
        <FlatList
          data={friends}
          keyExtractor={f => f.id}
          contentContainerStyle={s.list}
          renderItem={({ item }) => (
            <View style={s.row}>
              <Avatar name={item.friend.first_name} url={item.friend.avatar_url} />
              <View style={s.flex}>
                <Text style={s.name}>{item.friend.first_name} {item.friend.last_name}</Text>
                {item.friend.username && <Text style={s.username}>@{item.friend.username}</Text>}
              </View>
              <TouchableOpacity onPress={() => Alert.alert('Unfriend', 'Remove this friend?', [
                { text: 'Cancel' }, { text: 'Remove', style: 'destructive', onPress: () => dispatch(unfriend(item.id)) }
              ])}>
                <Text style={s.removeText}>Remove</Text>
              </TouchableOpacity>
            </View>
          )}
          ListEmptyComponent={!loading ? <EmptyState icon="👫" title="No friends yet" subtitle="Search for people to connect with!" /> : null}
        />
      )}

      {tab === 'requests' && (
        <FlatList
          data={[...pendingRequests.map(r => ({ ...r, type: 'in' })), ...sentRequests.map(r => ({ ...r, type: 'out' }))]}
          keyExtractor={r => r.id}
          contentContainerStyle={s.list}
          renderItem={({ item }) => {
            const user = item.type === 'in' ? (item as any).from : (item as any).to;
            return (
              <View style={s.row}>
                <Avatar name={user?.first_name || '?'} url={user?.avatar_url} />
                <View style={s.flex}>
                  <Text style={s.name}>{user?.first_name} {user?.last_name}</Text>
                  <Text style={s.username}>{item.type === 'in' ? 'Wants to connect' : 'Pending'}</Text>
                </View>
                {item.type === 'in' ? (
                  <View style={s.btnRow}>
                    <TouchableOpacity style={s.acceptBtn} onPress={() => handleAccept(item.id)}>
                      <Text style={s.acceptText}>Accept</Text>
                    </TouchableOpacity>
                    <TouchableOpacity onPress={() => dispatch(declineRequest(item.id))}>
                      <Text style={s.declineText}>Decline</Text>
                    </TouchableOpacity>
                  </View>
                ) : (
                  <TouchableOpacity onPress={() => dispatch(declineRequest(item.id))}>
                    <Text style={s.declineText}>Cancel</Text>
                  </TouchableOpacity>
                )}
              </View>
            );
          }}
          ListEmptyComponent={<EmptyState icon="📬" title="No requests" subtitle="Pending requests will appear here" />}
        />
      )}

      {tab === 'search' && (
        <View style={s.flex}>
          <TextInput style={s.searchInput} value={query} onChangeText={setQuery} placeholder="Search by name, username, or email..." autoFocus />
          <FlatList
            data={searchResults}
            keyExtractor={u => u.id}
            contentContainerStyle={s.list}
            renderItem={({ item }) => (
              <View style={s.row}>
                <Avatar name={item.first_name} url={item.avatar_url} />
                <View style={s.flex}>
                  <Text style={s.name}>{item.first_name} {item.last_name}</Text>
                  {item.username && <Text style={s.username}>@{item.username}</Text>}
                </View>
                {item.friendship_status === 'accepted' ? (
                  <Text style={s.friendBadge}>Friends</Text>
                ) : item.friendship_status === 'pending_sent' ? (
                  <Text style={s.pendingBadge}>Requested</Text>
                ) : item.friendship_status === 'pending_received' ? (
                  <TouchableOpacity style={s.acceptBtn} onPress={() => item.friendship_id && handleAccept(item.friendship_id)}>
                    <Text style={s.acceptText}>Accept</Text>
                  </TouchableOpacity>
                ) : (
                  <TouchableOpacity style={s.addBtn} onPress={() => dispatch(sendFriendRequest(item.id))}>
                    <Text style={s.addText}>Add</Text>
                  </TouchableOpacity>
                )}
              </View>
            )}
            ListEmptyComponent={query.length > 0 && !searchLoading ? <EmptyState icon="🔍" title="No results" subtitle={`No users found for "${query}"`} /> : null}
          />
        </View>
      )}
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#FAFAFA' },
  header: { paddingHorizontal: 20, paddingTop: 12, paddingBottom: 8 },
  title: { fontSize: 24, fontWeight: '800', color: '#1F2937' },
  subtitle: { fontSize: 13, color: '#6B7280', marginTop: 2 },
  tabs: { flexDirection: 'row', marginHorizontal: 16, backgroundColor: '#FFF', borderRadius: 12, padding: 4, borderWidth: 1, borderColor: '#F3F4F6', marginBottom: 8 },
  tab: { flex: 1, paddingVertical: 10, alignItems: 'center', borderRadius: 8 },
  tabActive: { backgroundColor: '#FFF', shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.05, shadowRadius: 2, elevation: 1 },
  tabText: { fontSize: 13, fontWeight: '600', color: '#9CA3AF' },
  tabTextActive: { color: '#EC4899' },
  list: { paddingHorizontal: 16, paddingBottom: 20 },
  flex: { flex: 1 },
  row: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#FFF', padding: 12, borderRadius: 12, borderWidth: 1, borderColor: '#F3F4F6', marginBottom: 8, gap: 10 },
  name: { fontSize: 14, fontWeight: '600', color: '#1F2937' },
  username: { fontSize: 11, color: '#9CA3AF' },
  removeText: { fontSize: 12, color: '#EF4444', fontWeight: '600' },
  btnRow: { flexDirection: 'row', gap: 8 },
  acceptBtn: { backgroundColor: '#EC4899', paddingHorizontal: 14, paddingVertical: 6, borderRadius: 8 },
  acceptText: { color: '#FFF', fontSize: 12, fontWeight: '600' },
  declineText: { fontSize: 12, color: '#6B7280', fontWeight: '600', paddingVertical: 6 },
  addBtn: { backgroundColor: '#EC4899', paddingHorizontal: 14, paddingVertical: 6, borderRadius: 8 },
  addText: { color: '#FFF', fontSize: 12, fontWeight: '600' },
  friendBadge: { fontSize: 11, color: '#22C55E', fontWeight: '600', backgroundColor: '#F0FDF4', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8 },
  pendingBadge: { fontSize: 11, color: '#9CA3AF', fontWeight: '600', backgroundColor: '#F9FAFB', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8 },
  searchInput: { marginHorizontal: 16, backgroundColor: '#FFF', borderWidth: 2, borderColor: '#E5E7EB', borderRadius: 12, paddingHorizontal: 16, paddingVertical: 12, fontSize: 14, marginBottom: 8 },
});
