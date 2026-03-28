import React from 'react';
import { Link } from 'react-router-dom';
import type { Post } from '../redux/slices/feedSlice';
import LikeButton from './LikeButton';
import { getImageUrl } from '../services/imageUpload';

interface PostCardProps {
  post: Post;
  onLike?: (postId: string) => void;
}

const PostCard: React.FC<PostCardProps> = ({ post, onLike }) => {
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
    <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
      {/* Header */}
      <div className="flex items-center gap-3 p-3">
        <div className="w-9 h-9 rounded-full bg-gradient-to-br from-pink-300 to-purple-400 flex items-center justify-center text-white text-sm font-bold overflow-hidden">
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
        <span className="text-xs text-gray-400">{timeAgo(post.created_at)}</span>
      </div>

      {/* Media */}
      {post.media && post.media.length > 0 && (
        <Link to={`/post/${post.id}`}>
          <div className="relative aspect-square bg-gray-100">
            <img
              src={getImageUrl(post.media[0].thumbnail_url || post.media[0].url)}
              alt={post.caption || ''}
              className="w-full h-full object-cover"
              loading="lazy"
            />
            {post.media.length > 1 && (
              <span className="absolute top-2 right-2 bg-black/60 text-white text-xs px-2 py-0.5 rounded-full">
                +{post.media.length - 1}
              </span>
            )}
          </div>
        </Link>
      )}

      {/* Actions */}
      <div className="px-3 py-2 flex items-center gap-4">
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
        <div className="px-3 pb-3">
          <p className="text-sm text-gray-800">
            <span className="font-semibold mr-1">{post.author.first_name}</span>
            {post.caption}
          </p>
        </div>
      )}

      {/* Tags */}
      {post.tags && post.tags.length > 0 && (
        <div className="px-3 pb-3 flex flex-wrap gap-1">
          {post.tags.map((tag) => (
            <span key={tag} className="text-xs text-pink-500 font-medium">#{tag}</span>
          ))}
        </div>
      )}
    </div>
  );
};

export default PostCard;
