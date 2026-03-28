import React, { useState } from 'react';
import type { GroupMember } from '../redux/slices/groupsSlice';

interface MemberListProps {
  members: GroupMember[];
  currentUserId?: string;
  isAdmin?: boolean;
  onInvite?: (email: string) => void;
  onRemove?: (memberId: string) => void;
}

const roleBadge: Record<string, string> = {
  owner: 'bg-yellow-100 text-yellow-700',
  admin: 'bg-blue-100 text-blue-700',
  member: 'bg-gray-100 text-gray-600',
};

const MemberList: React.FC<MemberListProps> = ({ members, currentUserId, isAdmin, onInvite, onRemove }) => {
  const [inviteEmail, setInviteEmail] = useState('');

  const handleInvite = (e: React.FormEvent) => {
    e.preventDefault();
    if (inviteEmail.trim() && onInvite) {
      onInvite(inviteEmail.trim());
      setInviteEmail('');
    }
  };

  return (
    <div className="space-y-3">
      {/* Invite form */}
      {isAdmin && onInvite && (
        <form onSubmit={handleInvite} className="flex gap-2 mb-4">
          <input
            type="email"
            value={inviteEmail}
            onChange={(e) => setInviteEmail(e.target.value)}
            placeholder="Invite by email..."
            className="flex-1 px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-pink-300"
          />
          <button
            type="submit"
            className="px-4 py-2 bg-pink-500 text-white text-sm font-medium rounded-lg hover:bg-pink-600 transition-colors"
          >
            Invite
          </button>
        </form>
      )}

      {/* Members list */}
      {members.map((member) => (
        <div key={member.id} className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
          <div className="w-9 h-9 rounded-full bg-gradient-to-br from-pink-300 to-purple-400 flex items-center justify-center text-white text-sm font-semibold">
            {member.user?.avatar_url ? (
              <img src={member.user.avatar_url} alt="" className="w-full h-full rounded-full object-cover" />
            ) : (
              (member.user?.first_name || member.nickname || '?').charAt(0).toUpperCase()
            )}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-gray-900 truncate">
              {member.user ? `${member.user.first_name} ${member.user.last_name}` : member.nickname || 'Unknown'}
              {member.user_id === currentUserId && <span className="text-gray-400 ml-1">(you)</span>}
            </p>
            {member.user?.email && <p className="text-xs text-gray-500 truncate">{member.user.email}</p>}
          </div>
          <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${roleBadge[member.role] || roleBadge.member}`}>
            {member.role}
          </span>
          {isAdmin && member.user_id !== currentUserId && onRemove && (
            <button
              onClick={() => onRemove(member.id)}
              className="text-gray-400 hover:text-red-500 transition-colors text-sm"
              title="Remove member"
            >
              ✕
            </button>
          )}
        </div>
      ))}
    </div>
  );
};

export default MemberList;
