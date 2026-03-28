import React, { useState } from 'react';
import type { Comment } from '../redux/slices/feedSlice';

interface CommentSectionProps {
  comments: Comment[];
  loading?: boolean;
  onAddComment: (content: string) => void;
}

const CommentSection: React.FC<CommentSectionProps> = ({ comments, loading, onAddComment }) => {
  const [text, setText] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (text.trim()) {
      onAddComment(text.trim());
      setText('');
    }
  };

  const timeAgo = (dateStr: string) => {
    const utcStr = dateStr.endsWith('Z') || dateStr.includes('+') ? dateStr : dateStr + 'Z';
    const diff = Date.now() - new Date(utcStr).getTime();
    if (diff < 0) return 'now';
    const mins = Math.floor(diff / 60000);
    if (mins < 1) return 'now';
    if (mins < 60) return `${mins}m`;
    const hrs = Math.floor(mins / 60);
    if (hrs < 24) return `${hrs}h`;
    return `${Math.floor(hrs / 24)}d`;
  };

  return (
    <div className="space-y-4">
      {/* Comment list */}
      <div className="space-y-3 max-h-80 overflow-y-auto">
        {loading ? (
          <div className="flex justify-center py-4">
            <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-pink-500" />
          </div>
        ) : comments.length === 0 ? (
          <p className="text-sm text-gray-400 text-center py-4">No comments yet</p>
        ) : (
          comments.map((comment) => (
            <div key={comment.id} className="flex gap-2">
              <div className="w-7 h-7 rounded-full bg-gradient-to-br from-pink-200 to-purple-300 flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
                {comment.author.avatar_url ? (
                  <img src={comment.author.avatar_url} alt="" className="w-full h-full rounded-full object-cover" />
                ) : (
                  comment.author.first_name.charAt(0)
                )}
              </div>
              <div className="flex-1">
                <p className="text-sm">
                  <span className="font-semibold text-gray-900 mr-1">{comment.author.first_name}</span>
                  <span className="text-gray-700">{comment.content}</span>
                </p>
                <span className="text-xs text-gray-400">{timeAgo(comment.created_at)}</span>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Comment input */}
      <form onSubmit={handleSubmit} className="flex gap-2 border-t border-gray-100 pt-3">
        <input
          type="text"
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Add a comment..."
          className="flex-1 px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-pink-300"
        />
        <button
          type="submit"
          disabled={!text.trim()}
          className="px-4 py-2 bg-pink-500 text-white text-sm font-medium rounded-lg hover:bg-pink-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          Post
        </button>
      </form>
    </div>
  );
};

export default CommentSection;
