import React from 'react';
import { useEffect, useCallback, useState } from 'react';
import { View, Text, Image, FlatList, TouchableOpacity, RefreshControl, StyleSheet, SafeAreaView, Alert, Modal, Pressable, Dimensions } from 'react-native';
import { useRouter } from 'expo-router';
import { useDispatch, useSelector } from 'react-redux';
import type { AppDispatch, RootState } from '../../src/redux/store';
import { fetchPublicFeed, toggleLike, deletePost, clearFeed } from '../../src/redux/slices/feedSlice';
import type { Post } from '../../src/redux/slices/feedSlice';
import Avatar from '../../src/components/Avatar';
import EmptyState from '../../src/components/EmptyState';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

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

function PostCard({ post, currentUserId, onLike, onDelete }: { post: Post; currentUserId?: string; onLike: () => void; onDelete: () => void }) {
  const router = useRouter();
  const [showMenu, setShowMenu] = useState(false);
  const [imgError, setImgError] = useState(false);
  const isOwner = currentUserId && post.author.id === currentUserId;
  const mediaUrl = post.media?.[0]?.thumbnail_url || post.media?.[0]?.url;

  return (
    <View style={s.card}>
      {/* Header */}
      <View style={s.cardHeader}>
        <Avatar name={post.author.first_name} url={post.author.avatar_url} size={38} />
        <View style={s.flex}>
          <Text style={s.authorName}>{post.author.first_name} {post.author.last_name}</Text>
          {post.location && <Text style={s.location}>{post.location}</Text>}
        </View>
        <Text style={s.time}>{timeAgo(post.created_at)}</Text>
        {isOwner && (
          <TouchableOpacity onPress={() => setShowMenu(true)} style={s.menuBtn} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
            <Text style={s.menuDots}>⋮</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Media */}
      {mediaUrl && !imgError ? (
        <TouchableOpacity activeOpacity={0.9} onPress={() => router.push(`/post/${post.id}`)}>
          <Image
            source={{ uri: mediaUrl }}
            style={s.mediaImage}
            resizeMode="cover"
            onError={() => setImgError(true)}
          />
          {post.media.length > 1 && (
            <View style={s.mediaBadge}>
              <Text style={s.mediaBadgeText}>+{post.media.length - 1}</Text>
            </View>
          )}
        </TouchableOpacity>
      ) : post.media?.length > 0 && imgError ? (
        <TouchableOpacity onPress={() => router.push(`/post/${post.id}`)}>
          <View style={s.mediaFallback}>
            <Text style={{ fontSize: 32 }}>🖼️</Text>
          </View>
        </TouchableOpacity>
      ) : null}

      {/* Actions */}
      <View style={s.actions}>
        <TouchableOpacity onPress={onLike} style={s.actionBtn}>
          <Text style={{ fontSize: 20 }}>{post.is_liked ? '❤️' : '🤍'}</Text>
          <Text style={s.actionCount}>{post.likes_count}</Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={() => router.push(`/post/${post.id}`)} style={s.actionBtn}>
          <Text style={{ fontSize: 20 }}>💬</Text>
          <Text style={s.actionCount}>{post.comments_count}</Text>
        </TouchableOpacity>
      </View>

      {/* Caption */}
      {post.caption && (
        <View style={s.caption}>
          <Text style={s.captionText}>
            <Text style={s.bold}>{post.author.first_name} </Text>{post.caption}
          </Text>
        </View>
      )}

      {/* Tags */}
      {post.tags?.length > 0 && (
        <View style={s.tags}>
          {post.tags.map(t => <Text key={t} style={s.tag}>#{t}</Text>)}
        </View>
      )}

      {/* Delete Menu Modal */}
      <Modal visible={showMenu} transparent animationType="fade" onRequestClose={() => setShowMenu(false)}>
        <Pressable style={s.overlay} onPress={() => setShowMenu(false)}>
          <View style={s.menuSheet}>
            <TouchableOpacity style={s.menuItem} onPress={() => {
              setShowMenu(false);
              Alert.alert('Delete Post', 'Are you sure?', [
                { text: 'Cancel' },
                { text: 'Delete', style: 'destructive', onPress: onDelete },
              ]);
            }}>
              <Text style={s.menuItemTextDanger}>Delete Post</Text>
            </TouchableOpacity>
            <TouchableOpacity style={s.menuItem} onPress={() => setShowMenu(false)}>
              <Text style={s.menuItemText}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </Pressable>
      </Modal>
    </View>
  );
}

export default function FeedScreen() {
  const router = useRouter();
  const dispatch = useDispatch<AppDispatch>();
  const { posts, nextCursor, hasMore, loading } = useSelector((s: RootState) => s.feed);
  const currentUserId = useSelector((s: RootState) => s.user.current?.id);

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
        renderItem={({ item }) => (
          <PostCard
            post={item}
            currentUserId={currentUserId}
            onLike={() => dispatch(toggleLike(item.id))}
            onDelete={() => dispatch(deletePost(item.id))}
          />
        )}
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

  // PostCard
  card: { backgroundColor: '#FFF', borderRadius: 16, borderWidth: 1, borderColor: '#F3F4F6', marginBottom: 14, overflow: 'hidden' },
  cardHeader: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 14, paddingVertical: 12, gap: 10 },
  flex: { flex: 1 },
  authorName: { fontSize: 14, fontWeight: '700', color: '#1F2937' },
  location: { fontSize: 11, color: '#9CA3AF', marginTop: 1 },
  time: { fontSize: 11, color: '#9CA3AF' },
  menuBtn: { paddingHorizontal: 6, paddingVertical: 4 },
  menuDots: { fontSize: 20, color: '#9CA3AF', fontWeight: '700' },

  // Media
  mediaImage: { width: SCREEN_WIDTH - 32, height: SCREEN_WIDTH - 32, backgroundColor: '#F3F4F6' },
  mediaBadge: { position: 'absolute', top: 10, right: 10, backgroundColor: 'rgba(0,0,0,0.6)', paddingHorizontal: 8, paddingVertical: 3, borderRadius: 10 },
  mediaBadgeText: { color: '#FFF', fontSize: 11, fontWeight: '600' },
  mediaFallback: { height: 200, backgroundColor: '#FDF2F8', justifyContent: 'center', alignItems: 'center' },

  // Actions
  actions: { flexDirection: 'row', paddingHorizontal: 14, paddingVertical: 10, gap: 16 },
  actionBtn: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  actionCount: { fontSize: 14, color: '#6B7280', fontWeight: '500' },

  // Caption
  caption: { paddingHorizontal: 14, paddingBottom: 10 },
  captionText: { fontSize: 14, color: '#374151', lineHeight: 20 },
  bold: { fontWeight: '700' },

  // Tags
  tags: { flexDirection: 'row', flexWrap: 'wrap', paddingHorizontal: 14, paddingBottom: 12, gap: 6 },
  tag: { fontSize: 12, color: '#EC4899', fontWeight: '500', backgroundColor: '#FCE7F3', paddingHorizontal: 8, paddingVertical: 3, borderRadius: 10 },

  // Menu Modal
  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.4)', justifyContent: 'flex-end' },
  menuSheet: { backgroundColor: '#FFF', borderTopLeftRadius: 20, borderTopRightRadius: 20, paddingBottom: 34, paddingTop: 8 },
  menuItem: { paddingVertical: 16, alignItems: 'center', borderBottomWidth: 1, borderBottomColor: '#F3F4F6' },
  menuItemText: { fontSize: 16, fontWeight: '600', color: '#374151' },
  menuItemTextDanger: { fontSize: 16, fontWeight: '600', color: '#EF4444' },
});
