import React from 'react';

interface AvatarStackProps {
  avatars: { url?: string | null; name?: string }[];
  max?: number;
  size?: 'sm' | 'md' | 'lg';
}

const sizeClasses = {
  sm: 'w-6 h-6 text-[10px]',
  md: 'w-8 h-8 text-xs',
  lg: 'w-10 h-10 text-sm',
};

const AvatarStack: React.FC<AvatarStackProps> = ({ avatars, max = 4, size = 'md' }) => {
  const visible = avatars.slice(0, max);
  const remaining = avatars.length - max;

  return (
    <div className="flex -space-x-2">
      {visible.map((avatar, i) => (
        <div
          key={i}
          className={`${sizeClasses[size]} rounded-full border-2 border-white bg-gradient-to-br from-pink-300 to-purple-400 flex items-center justify-center text-white font-semibold overflow-hidden`}
          title={avatar.name}
        >
          {avatar.url ? (
            <img src={avatar.url} alt="" className="w-full h-full object-cover" />
          ) : (
            (avatar.name || '?').charAt(0).toUpperCase()
          )}
        </div>
      ))}
      {remaining > 0 && (
        <div className={`${sizeClasses[size]} rounded-full border-2 border-white bg-gray-200 flex items-center justify-center text-gray-600 font-semibold`}>
          +{remaining}
        </div>
      )}
    </div>
  );
};

export default AvatarStack;
