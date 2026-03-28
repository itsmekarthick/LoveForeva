import React from 'react';
import { Link } from 'react-router-dom';
import type { Group } from '../redux/slices/groupsSlice';
import AvatarStack from './AvatarStack';

const typeIcons: Record<string, string> = {
  couple: '💕',
  trip: '✈️',
  friends: '👥',
  family: '👨‍👩‍👧‍👦',
  custom: '⭐',
};

const typeBadgeColors: Record<string, string> = {
  couple: 'bg-pink-100 text-pink-700',
  trip: 'bg-blue-100 text-blue-700',
  friends: 'bg-purple-100 text-purple-700',
  family: 'bg-green-100 text-green-700',
  custom: 'bg-gray-100 text-gray-700',
};

interface GroupCardProps {
  group: Group;
}

const GroupCard: React.FC<GroupCardProps> = ({ group }) => {
  return (
    <Link
      to={`/groups/${group.id}`}
      className="block bg-white rounded-xl border border-gray-100 shadow-sm hover:shadow-md hover:-translate-y-1 transition-all duration-200 overflow-hidden"
    >
      {/* Cover Image */}
      <div className="h-32 bg-gradient-to-br from-pink-100 via-purple-100 to-blue-100 relative">
        {group.cover_image_url && (
          <img src={group.cover_image_url} alt="" className="w-full h-full object-cover" />
        )}
        <span className={`absolute top-3 right-3 text-xs font-semibold px-2.5 py-1 rounded-full ${typeBadgeColors[group.group_type] || typeBadgeColors.custom}`}>
          {typeIcons[group.group_type] || '⭐'} {group.group_type}
        </span>
      </div>

      {/* Content */}
      <div className="p-4">
        <div className="flex items-start gap-3">
          <div className="w-12 h-12 rounded-full bg-gradient-to-br from-pink-400 to-purple-500 flex items-center justify-center text-white text-xl -mt-8 border-2 border-white shadow">
            {group.avatar_url ? (
              <img src={group.avatar_url} alt="" className="w-full h-full rounded-full object-cover" />
            ) : (
              typeIcons[group.group_type] || '⭐'
            )}
          </div>
          <div className="flex-1 min-w-0 pt-1">
            <h3 className="font-semibold text-gray-900 truncate">{group.name}</h3>
            {group.description && (
              <p className="text-sm text-gray-500 truncate mt-0.5">{group.description}</p>
            )}
          </div>
        </div>

        <div className="flex items-center justify-between mt-3 pt-3 border-t border-gray-50">
          <span className="text-xs text-gray-400">{group.member_count} member{group.member_count !== 1 ? 's' : ''}</span>
          {group.group_type === 'trip' && group.trip_destination && (
            <span className="text-xs text-blue-500 font-medium truncate ml-2">{group.trip_destination}</span>
          )}
        </div>
      </div>
    </Link>
  );
};

export default GroupCard;
