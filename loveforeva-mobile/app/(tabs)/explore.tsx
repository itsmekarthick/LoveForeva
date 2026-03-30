import React from 'react';
import { useEffect } from 'react';
import { View, Text, Image, FlatList, TouchableOpacity, StyleSheet, SafeAreaView } from 'react-native';
import { useRouter } from 'expo-router';
import { useDispatch, useSelector } from 'react-redux';
import type { AppDispatch, RootState } from '../../src/redux/store';
import { fetchExploreFeed, toggleLike } from '../../src/redux/slices/feedSlice';
import type { Post } from '../../src/redux/slices/feedSlice';
import Avatar from '../../src/components/Avatar';
import EmptyState from '../../src/components/EmptyState';
import LoadingScreen from '../../src/components/LoadingScreen';

export default function ExploreScreen() {
  const router = useRouter();
  const dispatch = useDispatch<AppDispatch>();
  const { posts, loading } = useSelector((s: RootState) => s.feed);

  useEffect(() => { dispatch(fetchExploreFeed()); }, [dispatch]);

  if (loading && posts.length === 0) return <LoadingScreen />;

  return (
    <SafeAreaView style={s.safe}>
      <View style={s.header}>
        <Text style={s.title}>Explore</Text>
        <Text style={s.subtitle}>Discover trending posts</Text>
      </View>
      <FlatList
        data={posts}
        keyExtractor={p => p.id}
        numColumns={2}
        columnWrapperStyle={s.row}
        contentContainerStyle={s.list}
        renderItem={({ item }) => (
          <TouchableOpacity style={s.gridItem} onPress={() => router.push(`/post/${item.id}`)}>
            {item.media?.[0]?.url ? (
              <Image source={{ uri: item.media[0].thumbnail_url || item.media[0].url }} style={s.gridImage} resizeMode="cover" />
            ) : (
              <View style={[s.gridImage, s.gridPlaceholder]}>
                <Text style={{ fontSize: 28 }}>📝</Text>
              </View>
            )}
            <View style={s.gridInfo}>
              <Text style={s.gridAuthor} numberOfLines={1}>{item.author.first_name}</Text>
              <Text style={s.gridLikes}>❤️ {item.likes_count}</Text>
            </View>
          </TouchableOpacity>
        )}
        ListEmptyComponent={<EmptyState icon="🔍" title="Nothing trending yet" subtitle="Posts with the most engagement will appear here" />}
      />
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#FAFAFA' },
  header: { paddingHorizontal: 20, paddingTop: 12, paddingBottom: 8 },
  title: { fontSize: 24, fontWeight: '800', color: '#1F2937' },
  subtitle: { fontSize: 13, color: '#6B7280', marginTop: 2 },
  list: { paddingHorizontal: 12, paddingBottom: 20 },
  row: { gap: 8, marginBottom: 8 },
  gridItem: { flex: 1, backgroundColor: '#FFF', borderRadius: 12, overflow: 'hidden', borderWidth: 1, borderColor: '#F3F4F6' },
  gridImage: { height: 140, backgroundColor: '#F3F4F6' },
  gridPlaceholder: { justifyContent: 'center', alignItems: 'center' },
  gridInfo: { flexDirection: 'row', justifyContent: 'space-between', padding: 8 },
  gridAuthor: { fontSize: 12, fontWeight: '600', color: '#374151', flex: 1 },
  gridLikes: { fontSize: 11, color: '#EC4899' },
});
