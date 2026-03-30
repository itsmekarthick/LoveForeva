import React, { useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import type { AppDispatch, RootState } from '../redux/store';
import { fetchPost, toggleLike, fetchComments, addComment, deletePost, clearCurrentPost } from '../redux/slices/feedSlice';
import LikeButton from '../components/LikeButton';
import CommentSection from '../components/CommentSection';
import { getImageUrl } from '../services/imageUpload';

const PostDetailPage: React.FC = () => {
  const { postId } = useParams<{ postId: string }>();
  const dispatch = useDispatch<AppDispatch>();
  const navigate = useNavigate();
  const { currentPost, comments, commentsLoading } = useSelector((state: RootState) => state.feed);
  const currentUserId = useSelector((state: RootState) => state.user.user?.id);

  const handleDelete = async () => {
    if (!postId || !window.confirm('Delete this post?')) return;
    await dispatch(deletePost(postId));
    navigate('/');
  };

  useEffect(() => {
    if (postId) {
      dispatch(fetchPost(postId));
      dispatch(fetchComments(postId));
    }
    return () => { dispatch(clearCurrentPost()); };
  }, [dispatch, postId]);

  if (!currentPost) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 via-pink-50/30 to-gray-50 flex justify-center py-20">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-pink-500" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-pink-50/30 to-gray-50">
      <div className="max-w-2xl mx-auto px-4 py-8">
        {/* Author Header */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
          <div className="flex items-center gap-3 p-5">
            <div className="w-11 h-11 rounded-full bg-gradient-to-br from-pink-300 to-purple-400 flex items-center justify-center text-white font-bold overflow-hidden flex-shrink-0">
              {currentPost.author.avatar_url ? (
                <img src={getImageUrl(currentPost.author.avatar_url)} alt="" className="w-full h-full object-cover" />
              ) : (
                currentPost.author.first_name.charAt(0)
              )}
            </div>
            <div className="flex-1">
              <p className="font-semibold text-gray-900">{currentPost.author.first_name} {currentPost.author.last_name}</p>
              {currentPost.location && <p className="text-xs text-gray-500">{currentPost.location}</p>}
            </div>
            {currentUserId && currentPost.author.id === currentUserId && (
              <button
                onClick={handleDelete}
                className="text-sm text-red-500 hover:text-red-600 font-medium px-3 py-1.5 rounded-lg hover:bg-red-50 transition-colors"
              >
                Delete
              </button>
            )}
          </div>

          {/* Media */}
          {currentPost.media && currentPost.media.length > 0 && (
            <div>
              {currentPost.media.map((m, i) => (
                <img
                  key={i}
                  src={getImageUrl(m.url)}
                  alt=""
                  className="w-full"
                  onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }}
                />
              ))}
            </div>
          )}

          {/* Actions & Content */}
          <div className="p-5">
            <div className="flex items-center gap-4 mb-4">
              <LikeButton
                liked={currentPost.is_liked || false}
                count={currentPost.likes_count}
                onClick={() => postId && dispatch(toggleLike(postId))}
              />
              <span className="text-gray-500 flex items-center gap-1">
                <span className="text-lg">💬</span>
                <span className="text-sm">{currentPost.comments_count}</span>
              </span>
            </div>

            {currentPost.caption && (
              <p className="text-gray-800 mb-4">
                <span className="font-semibold mr-1">{currentPost.author.first_name}</span>
                {currentPost.caption}
              </p>
            )}

            {currentPost.tags && currentPost.tags.length > 0 && (
              <div className="flex flex-wrap gap-1.5 mb-4">
                {currentPost.tags.map((tag) => (
                  <span key={tag} className="text-sm text-pink-500 font-medium bg-pink-50 px-2.5 py-0.5 rounded-full">#{tag}</span>
                ))}
              </div>
            )}

            {/* Comments */}
            <div className="border-t border-gray-100 pt-4 mt-2">
              <h3 className="text-sm font-semibold text-gray-700 mb-3">Comments</h3>
              <CommentSection
                comments={comments}
                loading={commentsLoading}
                onAddComment={async (content) => {
                  if (!postId) return;
                  await dispatch(addComment({ postId, content }));
                  dispatch(fetchComments(postId));
                }}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PostDetailPage;
