import React, { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import type { AppDispatch, RootState } from '../redux/store';
import { fetchExploreFeed, toggleLike } from '../redux/slices/feedSlice';
import PostCard from '../components/PostCard';

const ExplorePage: React.FC = () => {
  const dispatch = useDispatch<AppDispatch>();
  const { posts, loading } = useSelector((state: RootState) => state.feed);

  useEffect(() => { dispatch(fetchExploreFeed()); }, [dispatch]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-pink-50/30 to-gray-50">
      <div className="max-w-5xl mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-2xl font-extrabold text-gray-900">Explore</h1>
          <p className="text-sm text-gray-500 mt-0.5">Discover trending posts</p>
        </div>

        {loading ? (
          <div className="flex justify-center py-20">
            <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-pink-500" />
          </div>
        ) : posts.length === 0 ? (
          <div className="text-center py-20">
            <div className="w-20 h-20 mx-auto mb-5 rounded-full bg-gradient-to-br from-pink-100 to-rose-100 flex items-center justify-center">
              <span className="text-4xl">🔍</span>
            </div>
            <h3 className="text-lg font-bold text-gray-800 mb-2">Nothing trending yet</h3>
            <p className="text-gray-500 text-sm">Posts with the most engagement will appear here.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {posts.map((post) => (
              <PostCard key={post.id} post={post} onLike={(id) => dispatch(toggleLike(id))} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default ExplorePage;
