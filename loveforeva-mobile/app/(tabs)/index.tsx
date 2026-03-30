import React from 'react';
import { useEffect, useCallback } from 'react';
import { View, Text, FlatList, TouchableOpacity, RefreshControl, StyleSheet, SafeAreaView } from 'react-native';
import { useRouter } from 'expo-router';
import { useDispatch, useSelector } from 'react-redux';
import type { AppDispatch, RootState } from '../../src/redux/store';
import { fetchPublicFeed, toggleLike, clearFeed } from '../../src/redux/slices/feedSlice';
import type { Post } from '../../src/redux/slices/feedSlice';
import Avatar from '../../src/components/Avatar';
import EmptyState from '../../src/components/EmptyState';

function timeAgo(dateStr: string) {
  const utcStr = dateStr.endsWith('Z') || dateStr.includes('+') ? dateStr : dateStr + 'Z';
  const diff = Date.now() - new Date(utcStr).getTime();
  if (diff < 60000) return 'now';
  const m = Math.floor(diff / 60000);
  if (m < 60) return `${m}m`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h`;
  const d = Math.floor(h / 24);
  return d < 30 ? `${d}d` : `${Math.floor(d / 30)}mo`;
}

function PostCard({ post, onLike }: { post: Post; onLike: () => void }) {
  const router = useRouter();
  return (
    <View style={s.card}>
      <View style={s.cardHeader}>
        <Avatar name={post.author.first_name} url={post.author.avatar_url} size={36} />
        <View style={s.flex}>
          <Text style={s.authorName}>{post.author.first_name} {post.author.last_name}</Text>
          {post.location && <Text style={s.location}>{post.location}</Text>}
        </View>
        <Text style={s.time}>{timeAgo(post.created_at)}</Text>
      </View>

      {post.media?.[0] && (
        <TouchableOpacity onPress={() => router.push(`/post/${post.id}`)}>
          <View style={s.mediaPlaceholder}>
            <Text style={s.mediaIcon}>🖼️</Text>
            <Text style={s.mediaText}>{post.media.length} photo{post.media.length > 1 ? 's' : ''}</Text>
          </View>
        </TouchableOpacity>
      )}

      <View style={s.actions}>
        <TouchableOpacity onPress={onLike} style={s.actionBtn}>
          <Text style={{ fontSize: 18 }}>{post.is_liked ? '❤️' : '🤍'}</Text>
          <Text style={s.actionCount}>{post.likes_count}</Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={() => router.push(`/post/${post.id}`)} style={s.actionBtn}>
          <Text style={{ fontSize: 18 }}>💬</Text>
          <Text style={s.actionCount}>{post.comments_count}</Text>
        </TouchableOpacity>
      </View>

      {post.caption && (
        <View style={s.caption}>
          <Text style={s.captionText}><Text style={s.bold}>{post.author.first_name} </Text>{post.caption}</Text>
        </View>
      )}

      {post.tags?.length > 0 && (
        <View style={s.tags}>
          {post.tags.map(t => <Text key={t} style={s.tag}>#{t}</Text>)}
        </View>
      )}
    </View>
  );
}

export default function FeedScreen() {
  const router = useRouter();
  const dispatch = useDispatch<AppDispatch>();
  const { posts, nextCursor, hasMore, loading } = useSelector((s: RootState) => s.feed);

  const loadFeed = useCallback(() => {
    dispatch(clearFeed());
    dispatch(fetchPublicFeed(null));
  }, [dispatch]);

  useEffect(() => { loadFeed(); }, [loadFeed]);

  const loadMore = () => { if (nextCursor && hasMore && !loading) dispatch(fetchPublicFeed(nextCursor)); };

  return (
    <SafeAreaView style={s.safe}>
      <View style={s.header}>
        <View>
          <Text style={s.title}>Feed</Text>
          <Text style={s.subtitle}>See what's happening</Text>
        </View>
        <TouchableOpacity style={s.newBtn} onPress={() => router.push('/post/create')}>
          <Text style={s.newBtnText}>+ Post</Text>
        </TouchableOpacity>
      </View>

      <FlatList
        data={posts}
        keyExtractor={p => p.id}
        renderItem={({ item }) => <PostCard post={item} onLike={() => dispatch(toggleLike(item.id))} />}
        contentContainerStyle={s.list}
        refreshControl={<RefreshControl refreshing={loading && posts.length === 0} onRefresh={loadFeed} tintColor="#EC4899" />}
        onEndReached={loadMore}
        onEndReachedThreshold={0.5}
        ListEmptyComponent={!loading ? <EmptyState icon="📷" title="No posts yet" subtitle="Be the first to share something!" /> : null}
      />
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#FAFAFA' },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, paddingTop: 12, paddingBottom: 8 },
  title: { fontSize: 24, fontWeight: '800', color: '#1F2937' },
  subtitle: { fontSize: 13, color: '#6B7280', marginTop: 2 },
  newBtn: { backgroundColor: '#EC4899', paddingHorizontal: 16, paddingVertical: 10, borderRadius: 12 },
  newBtnText: { color: '#FFF', fontWeight: '700', fontSize: 13 },
  list: { paddingHorizontal: 16, paddingBottom: 20 },
  card: { backgroundColor: '#FFF', borderRadius: 16, borderWidth: 1, borderColor: '#F3F4F6', marginBottom: 12, overflow: 'hidden' },
  cardHeader: { flexDirection: 'row', alignItems: 'center', padding: 12, gap: 10 },
  flex: { flex: 1 },
  authorName: { fontSize: 14, fontWeight: '600', color: '#1F2937' },
  location: { fontSize: 11, color: '#9CA3AF' },
  time: { fontSize: 11, color: '#9CA3AF' },
  mediaPlaceholder: { height: 200, backgroundColor: '#F9FAFB', justifyContent: 'center', alignItems: 'center' },
  mediaIcon: { fontSize: 40 },
  mediaText: { fontSize: 12, color: '#9CA3AF', marginTop: 4 },
  actions: { flexDirection: 'row', paddingHorizontal: 12, paddingVertical: 8, gap: 16 },
  actionBtn: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  actionCount: { fontSize: 13, color: '#6B7280' },
  caption: { paddingHorizontal: 12, paddingBottom: 10 },
  captionText: { fontSize: 14, color: '#374151', lineHeight: 20 },
  bold: { fontWeight: '700' },
  tags: { flexDirection: 'row', flexWrap: 'wrap', paddingHorizontal: 12, paddingBottom: 10, gap: 6 },
  tag: { fontSize: 12, color: '#EC4899', fontWeight: '500', backgroundColor: '#FCE7F3', paddingHorizontal: 8, paddingVertical: 2, borderRadius: 10 },
});
