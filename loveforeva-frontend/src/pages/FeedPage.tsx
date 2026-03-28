import React, { useEffect, useCallback } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import type { AppDispatch, RootState } from '../redux/store';
import { fetchPublicFeed, toggleLike, deletePost, clearFeed } from '../redux/slices/feedSlice';
import PostCard from '../components/PostCard';
import InfiniteScroll from '../components/InfiniteScroll';

const FeedPage: React.FC = () => {
  const dispatch = useDispatch<AppDispatch>();
  const { posts, nextCursor, hasMore, loading } = useSelector((state: RootState) => state.feed);
  const currentUserId = useSelector((state: RootState) => state.user.user?.id);

  useEffect(() => {
    dispatch(clearFeed());
    dispatch(fetchPublicFeed(null));
  }, [dispatch]);

  const loadMore = useCallback(() => {
    if (nextCursor && !loading) {
      dispatch(fetchPublicFeed(nextCursor));
    }
  }, [dispatch, nextCursor, loading]);

  const handleLike = (postId: string) => {
    dispatch(toggleLike(postId));
  };

  const handleDelete = (postId: string) => {
    dispatch(deletePost(postId));
  };

  return (
    <div className="max-w-lg mx-auto px-4 py-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Feed</h1>
        <Link
          to="/post/create"
          className="px-4 py-2 bg-gradient-to-r from-pink-500 to-pink-600 text-white text-sm font-semibold rounded-lg hover:shadow-lg transition-all"
        >
          + New Post
        </Link>
      </div>

      {/* Posts */}
      <InfiniteScroll hasMore={hasMore} loading={loading} onLoadMore={loadMore}>
        <div className="space-y-4">
          {posts.map((post) => (
            <PostCard key={post.id} post={post} currentUserId={currentUserId} onLike={handleLike} onDelete={handleDelete} />
          ))}
        </div>
      </InfiniteScroll>

      {!loading && posts.length === 0 && (
        <div className="text-center py-16">
          <div className="text-6xl mb-4">📷</div>
          <h3 className="text-lg font-semibold text-gray-700 mb-2">No posts yet</h3>
          <p className="text-gray-500 mb-4">Be the first to share something!</p>
          <Link
            to="/post/create"
            className="inline-block px-6 py-3 bg-pink-500 text-white font-semibold rounded-lg hover:bg-pink-600 transition-colors"
          >
            Create Post
          </Link>
        </div>
      )}
    </div>
  );
};

export default FeedPage;
