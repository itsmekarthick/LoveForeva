import React from 'react';

interface LikeButtonProps {
  liked: boolean;
  count: number;
  onClick: () => void;
}

const LikeButton: React.FC<LikeButtonProps> = ({ liked, count, onClick }) => {
  return (
    <button
      onClick={onClick}
      className={`flex items-center gap-1 transition-all duration-200 ${liked ? 'text-red-500 scale-110' : 'text-gray-500 hover:text-red-400'}`}
    >
      <span className="text-lg">{liked ? '❤️' : '🤍'}</span>
      <span className="text-sm font-medium">{count}</span>
    </button>
  );
};

export default LikeButton;
