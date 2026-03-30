import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import type { Post } from '../redux/slices/feedSlice';
import LikeButton from './LikeButton';
import { getImageUrl } from '../services/imageUpload';

interface PostCardProps {
  post: Post;
  currentUserId?: string;
  onLike?: (postId: string) => void;
  onDelete?: (postId: string) => void;
}

const PostCard: React.FC<PostCardProps> = ({ post, currentUserId, onLike, onDelete }) => {
  const [imgError, setImgError] = useState(false);
  const [showMenu, setShowMenu] = useState(false);
  const isOwner = currentUserId && post.author.id === currentUserId;

  const timeAgo = (dateStr: string) => {
    // Backend returns naive UTC — append Z if missing timezone
    const utcStr = dateStr.endsWith('Z') || dateStr.includes('+') ? dateStr : dateStr + 'Z';
    const diff = Date.now() - new Date(utcStr).getTime();
    if (diff < 0) return 'now';
    const mins = Math.floor(diff / 60000);
    if (mins < 1) return 'now';
    if (mins < 60) return `${mins}m`;
    const hrs = Math.floor(mins / 60);
    if (hrs < 24) return `${hrs}h`;
    const days = Math.floor(hrs / 24);
    if (days < 30) return `${days}d`;
    return `${Math.floor(days / 30)}mo`;
  };

  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm hover:shadow-md transition-shadow duration-300 overflow-hidden">
      {/* Header */}
      <div className="flex items-center gap-3 p-4">
        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-pink-300 to-purple-400 flex items-center justify-center text-white text-sm font-bold overflow-hidden flex-shrink-0">
          {post.author.avatar_url ? (
            <img src={getImageUrl(post.author.avatar_url)} alt="" className="w-full h-full object-cover" />
          ) : (
            post.author.first_name.charAt(0)
          )}
        </div>
        <div className="flex-1">
          <p className="text-sm font-semibold text-gray-900">
            {post.author.first_name} {post.author.last_name}
          </p>
          {post.location && <p className="text-xs text-gray-400">{post.location}</p>}
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs text-gray-400">{timeAgo(post.created_at)}</span>
          {isOwner && (
            <div className="relative">
              <button
                onClick={() => setShowMenu(!showMenu)}
                className="text-gray-400 hover:text-gray-600 transition-colors p-1"
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                  <path d="M10 6a2 2 0 110-4 2 2 0 010 4zM10 12a2 2 0 110-4 2 2 0 010 4zM10 18a2 2 0 110-4 2 2 0 010 4z" />
                </svg>
              </button>
              {showMenu && (
                <div className="absolute right-0 top-8 bg-white border border-gray-100 rounded-xl shadow-xl z-10 py-1.5 min-w-[130px]">
                  <button
                    onClick={() => {
                      if (window.confirm('Delete this post?')) {
                        onDelete?.(post.id);
                      }
                      setShowMenu(false);
                    }}
                    className="w-full text-left px-4 py-2 text-sm text-red-500 hover:bg-red-50 transition-colors"
                  >
                    Delete
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Media */}
      {post.media && post.media.length > 0 && (
        <Link to={`/post/${post.id}`}>
          <div className="relative aspect-square bg-gray-100">
            {imgError ? (
              <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-pink-50 to-purple-50">
                <span className="text-4xl">🖼️</span>
              </div>
            ) : (
              <img
                src={getImageUrl(post.media[0].thumbnail_url || post.media[0].url)}
                alt={post.caption || ''}
                className="w-full h-full object-cover"
                loading="lazy"
                onError={() => setImgError(true)}
              />
            )}
            {post.media.length > 1 && (
              <span className="absolute top-2 right-2 bg-black/60 text-white text-xs px-2 py-0.5 rounded-full">
                +{post.media.length - 1}
              </span>
            )}
          </div>
        </Link>
      )}

      {/* Actions */}
      <div className="px-4 py-2.5 flex items-center gap-4">
        <LikeButton
          liked={post.is_liked || false}
          count={post.likes_count}
          onClick={() => onLike?.(post.id)}
        />
        <Link to={`/post/${post.id}`} className="flex items-center gap-1 text-gray-500 hover:text-gray-700 transition-colors">
          <span className="text-lg">💬</span>
          <span className="text-sm">{post.comments_count}</span>
        </Link>
      </div>

      {/* Caption */}
      {post.caption && (
        <div className="px-4 pb-3">
          <p className="text-sm text-gray-800 leading-relaxed">
            <span className="font-semibold mr-1">{post.author.first_name}</span>
            {post.caption}
          </p>
        </div>
      )}

      {/* Tags */}
      {post.tags && post.tags.length > 0 && (
        <div className="px-4 pb-3 flex flex-wrap gap-1.5">
          {post.tags.map((tag) => (
            <span key={tag} className="text-xs text-pink-500 font-medium bg-pink-50 px-2 py-0.5 rounded-full">#{tag}</span>
          ))}
        </div>
      )}
    </div>
  );
};

export default PostCard;
