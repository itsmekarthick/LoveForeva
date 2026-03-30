import React, { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import type { AppDispatch, RootState } from '../redux/store';
import type { GroupMember } from '../redux/slices/groupsSlice';
import { fetchFriends } from '../redux/slices/friendsSlice';

interface MemberListProps {
  members: GroupMember[];
  currentUserId?: string;
  isAdmin?: boolean;
  onInvite?: (email: string) => void;
  onInviteByUserId?: (userId: string) => void;
  onRemove?: (memberId: string) => void;
}

const roleBadge: Record<string, string> = {
  owner: 'bg-yellow-100 text-yellow-700',
  admin: 'bg-blue-100 text-blue-700',
  member: 'bg-gray-100 text-gray-600',
};

const MemberList: React.FC<MemberListProps> = ({ members, currentUserId, isAdmin, onInvite, onInviteByUserId, onRemove }) => {
  const dispatch = useDispatch<AppDispatch>();
  const { friends } = useSelector((state: RootState) => state.friends);
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteMode, setInviteMode] = useState<'friends' | 'email'>('friends');
  const [friendFilter, setFriendFilter] = useState('');

  useEffect(() => {
    if (isAdmin && inviteMode === 'friends' && friends.length === 0) {
      dispatch(fetchFriends());
    }
  }, [dispatch, isAdmin, inviteMode, friends.length]);

  const memberUserIds = new Set(members.map((m) => m.user_id));

  const filteredFriends = friends.filter((f) => {
    if (memberUserIds.has(f.friend.id)) return false;
    if (!friendFilter) return true;
    const q = friendFilter.toLowerCase();
    return (
      f.friend.first_name.toLowerCase().includes(q) ||
      f.friend.last_name.toLowerCase().includes(q) ||
      (f.friend.username || '').toLowerCase().includes(q)
    );
  });

  const handleEmailInvite = (e: React.FormEvent) => {
    e.preventDefault();
    if (inviteEmail.trim() && onInvite) {
      onInvite(inviteEmail.trim());
      setInviteEmail('');
    }
  };

  return (
    <div className="space-y-3">
      {/* Invite section */}
      {isAdmin && (onInvite || onInviteByUserId) && (
        <div className="mb-4">
          {/* Mode toggle */}
          <div className="flex gap-1 mb-3 bg-gray-100 p-1 rounded-lg">
            <button
              onClick={() => setInviteMode('friends')}
              className={`flex-1 py-1.5 text-xs font-semibold rounded-md transition-all ${inviteMode === 'friends' ? 'bg-white text-pink-600 shadow-sm' : 'text-gray-500'}`}
            >
              From Friends
            </button>
            <button
              onClick={() => setInviteMode('email')}
              className={`flex-1 py-1.5 text-xs font-semibold rounded-md transition-all ${inviteMode === 'email' ? 'bg-white text-pink-600 shadow-sm' : 'text-gray-500'}`}
            >
              By Email
            </button>
          </div>

          {inviteMode === 'email' ? (
            <form onSubmit={handleEmailInvite} className="flex gap-2">
              <input
                type="email"
                value={inviteEmail}
                onChange={(e) => setInviteEmail(e.target.value)}
                placeholder="Invite by email..."
                className="flex-1 px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-pink-300"
              />
              <button type="submit" className="px-4 py-2 bg-pink-500 text-white text-sm font-medium rounded-lg">
                Invite
              </button>
            </form>
          ) : (
            <div>
              <input
                type="text"
                value={friendFilter}
                onChange={(e) => setFriendFilter(e.target.value)}
                placeholder="Filter friends..."
                className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-pink-300 mb-2"
              />
              {filteredFriends.length === 0 ? (
                <p className="text-xs text-gray-400 py-2">
                  {friends.length === 0 ? 'No friends yet. Add friends first!' : 'All friends are already in this group.'}
                </p>
              ) : (
                <div className="max-h-48 overflow-y-auto space-y-1">
                  {filteredFriends.map((f) => (
                    <div key={f.id} className="flex items-center gap-2 p-2 rounded-lg hover:bg-gray-50">
                      <div className="w-7 h-7 rounded-full bg-gradient-to-br from-pink-300 to-purple-400 flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
                        {f.friend.first_name.charAt(0)}
                      </div>
                      <span className="flex-1 text-sm text-gray-900 truncate">{f.friend.first_name} {f.friend.last_name}</span>
                      <button
                        onClick={() => onInviteByUserId?.(f.friend.id)}
                        className="px-2.5 py-1 bg-pink-500 text-white text-xs font-medium rounded-md"
                      >
                        Add
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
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
            <button onClick={() => onRemove(member.id)} className="text-gray-400 hover:text-red-500 transition-colors text-sm" title="Remove member">
              ✕
            </button>
          )}
        </div>
      ))}
    </div>
  );
};

export default MemberList;
