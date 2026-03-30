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

  const handleLike = (postId: string) => { dispatch(toggleLike(postId)); };
  const handleDelete = (postId: string) => { dispatch(deletePost(postId)); };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-pink-50/30 to-gray-50">
      <div className="max-w-lg mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl font-extrabold text-gray-900">Feed</h1>
            <p className="text-sm text-gray-500 mt-0.5">See what's happening</p>
          </div>
          <Link
            to="/post/create"
            className="px-5 py-2.5 bg-gradient-to-r from-pink-500 to-rose-500 text-white text-sm font-semibold rounded-xl hover:shadow-lg hover:shadow-pink-200 transition-all duration-300"
          >
            + New Post
          </Link>
        </div>

        {/* Posts */}
        <InfiniteScroll hasMore={hasMore} loading={loading} onLoadMore={loadMore}>
          <div className="space-y-5">
            {posts.map((post) => (
              <PostCard key={post.id} post={post} currentUserId={currentUserId} onLike={handleLike} onDelete={handleDelete} />
            ))}
          </div>
        </InfiniteScroll>

        {!loading && posts.length === 0 && (
          <div className="text-center py-20">
            <div className="w-20 h-20 mx-auto mb-5 rounded-full bg-gradient-to-br from-pink-100 to-rose-100 flex items-center justify-center">
              <span className="text-4xl">📷</span>
            </div>
            <h3 className="text-lg font-bold text-gray-800 mb-2">No posts yet</h3>
            <p className="text-gray-500 mb-6 text-sm">Be the first to share something!</p>
            <Link
              to="/post/create"
              className="inline-block px-8 py-3 bg-gradient-to-r from-pink-500 to-rose-500 text-white font-semibold rounded-xl hover:shadow-lg hover:shadow-pink-200 transition-all duration-300"
            >
              Create Post
            </Link>
          </div>
        )}
      </div>
    </div>
  );
};

export default FeedPage;
