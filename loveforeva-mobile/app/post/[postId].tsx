import React from 'react';
import { useEffect, useState } from 'react';
import { View, Text, TextInput, FlatList, TouchableOpacity, Image, StyleSheet, SafeAreaView, KeyboardAvoidingView, Platform, Dimensions, Alert } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useDispatch, useSelector } from 'react-redux';
import type { AppDispatch, RootState } from '../../src/redux/store';
import { fetchPost, toggleLike, fetchComments, addComment, deletePost, clearCurrentPost } from '../../src/redux/slices/feedSlice';
import Avatar from '../../src/components/Avatar';
import LoadingScreen from '../../src/components/LoadingScreen';

function timeAgo(dateStr: string) {
  const utcStr = dateStr.endsWith('Z') || dateStr.includes('+') ? dateStr : dateStr + 'Z';
  const diff = Date.now() - new Date(utcStr).getTime();
  if (diff < 60000) return 'now';
  const m = Math.floor(diff / 60000);
  if (m < 60) return `${m}m`;
  const h = Math.floor(m / 60);
  return h < 24 ? `${h}h` : `${Math.floor(h / 24)}d`;
}

export default function PostDetailScreen() {
  const { postId } = useLocalSearchParams<{ postId: string }>();
  const router = useRouter();
  const dispatch = useDispatch<AppDispatch>();
  const { currentPost, comments, commentsLoading } = useSelector((s: RootState) => s.feed);
  const currentUserId = useSelector((s: RootState) => s.user.current?.id);
  const [text, setText] = useState('');

  useEffect(() => {
    if (postId) { dispatch(fetchPost(postId)); dispatch(fetchComments(postId)); }
    return () => { dispatch(clearCurrentPost()); };
  }, [dispatch, postId]);

  const handleComment = async () => {
    if (!postId || !text.trim()) return;
    await dispatch(addComment({ postId, content: text.trim() }));
    setText('');
    dispatch(fetchComments(postId));
  };

  const handleDelete = () => {
    if (!postId) return;
    Alert.alert('Delete Post', 'Are you sure?', [
      { text: 'Cancel' },
      { text: 'Delete', style: 'destructive', onPress: () => { dispatch(deletePost(postId)); router.back(); } },
    ]);
  };

  if (!currentPost) return <LoadingScreen />;

  return (
    <SafeAreaView style={s.safe}>
      <KeyboardAvoidingView style={s.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <View style={s.header}>
          <TouchableOpacity onPress={() => router.back()}><Text style={s.back}>← Back</Text></TouchableOpacity>
          {currentUserId === currentPost.author.id && (
            <TouchableOpacity onPress={handleDelete}><Text style={s.deleteText}>Delete</Text></TouchableOpacity>
          )}
        </View>

        <FlatList
          data={comments}
          keyExtractor={c => c.id}
          contentContainerStyle={s.content}
          ListHeaderComponent={() => (
            <View>
              <View style={s.authorRow}>
                <Avatar name={currentPost.author.first_name} url={currentPost.author.avatar_url} size={40} />
                <View style={s.flex}>
                  <Text style={s.authorName}>{currentPost.author.first_name} {currentPost.author.last_name}</Text>
                  {currentPost.location && <Text style={s.location}>{currentPost.location}</Text>}
                </View>
                <Text style={s.time}>{timeAgo(currentPost.created_at)}</Text>
              </View>

              {currentPost.media?.length > 0 && (
                <View style={{ marginBottom: 12 }}>
                  {currentPost.media.map((m, i) => (
                    <Image key={i} source={{ uri: m.url }} style={{ width: Dimensions.get('window').width - 32, height: Dimensions.get('window').width - 32, borderRadius: 12, backgroundColor: '#F3F4F6' }} resizeMode="cover" />
                  ))}
                </View>
              )}

              {currentPost.caption && <Text style={s.caption}>{currentPost.caption}</Text>}

              <View style={s.actions}>
                <TouchableOpacity onPress={() => postId && dispatch(toggleLike(postId))} style={s.actionBtn}>
                  <Text style={{ fontSize: 20 }}>{currentPost.is_liked ? '❤️' : '🤍'}</Text>
                  <Text style={s.actionCount}>{currentPost.likes_count}</Text>
                </TouchableOpacity>
                <View style={s.actionBtn}>
                  <Text style={{ fontSize: 20 }}>💬</Text>
                  <Text style={s.actionCount}>{currentPost.comments_count}</Text>
                </View>
              </View>

              <View style={s.divider} />
              <Text style={s.commentsTitle}>Comments</Text>
            </View>
          )}
          renderItem={({ item }) => (
            <View style={s.commentRow}>
              <Avatar name={item.author.first_name} url={item.author.avatar_url} size={28} />
              <View style={s.flex}>
                <Text style={s.commentAuthor}>{item.author.first_name}</Text>
                <Text style={s.commentText}>{item.content}</Text>
              </View>
              <Text style={s.commentTime}>{timeAgo(item.created_at)}</Text>
            </View>
          )}
        />

        <View style={s.inputRow}>
          <TextInput style={s.commentInput} value={text} onChangeText={setText} placeholder="Add a comment..." />
          <TouchableOpacity onPress={handleComment} disabled={!text.trim()}>
            <Text style={[s.sendBtn, !text.trim() && s.sendDisabled]}>Send</Text>
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#FFF' },
  flex: { flex: 1 },
  header: { flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: 20, paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: '#F3F4F6' },
  back: { color: '#EC4899', fontWeight: '600', fontSize: 15 },
  deleteText: { color: '#EF4444', fontWeight: '600', fontSize: 14 },
  content: { padding: 16, paddingBottom: 20 },
  authorRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 12 },
  authorName: { fontSize: 15, fontWeight: '600', color: '#1F2937' },
  location: { fontSize: 11, color: '#9CA3AF' },
  time: { fontSize: 11, color: '#9CA3AF' },
  caption: { fontSize: 15, color: '#374151', lineHeight: 22, marginBottom: 12 },
  actions: { flexDirection: 'row', gap: 16, marginBottom: 12 },
  actionBtn: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  actionCount: { fontSize: 14, color: '#6B7280' },
  divider: { height: 1, backgroundColor: '#F3F4F6', marginBottom: 12 },
  commentsTitle: { fontSize: 14, fontWeight: '700', color: '#374151', marginBottom: 12 },
  commentRow: { flexDirection: 'row', gap: 8, marginBottom: 12, alignItems: 'flex-start' },
  commentAuthor: { fontSize: 13, fontWeight: '600', color: '#1F2937' },
  commentText: { fontSize: 13, color: '#374151', marginTop: 1 },
  commentTime: { fontSize: 10, color: '#9CA3AF', marginTop: 2 },
  inputRow: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 8, borderTopWidth: 1, borderTopColor: '#F3F4F6', gap: 8 },
  commentInput: { flex: 1, backgroundColor: '#F9FAFB', borderRadius: 20, paddingHorizontal: 16, paddingVertical: 10, fontSize: 14 },
  sendBtn: { color: '#EC4899', fontWeight: '700', fontSize: 14 },
  sendDisabled: { opacity: 0.3 },
});
