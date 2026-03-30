import React, { useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import type { AppDispatch, RootState } from '../../redux/store';
import { fetchGroup, fetchMembers, clearCurrentGroup } from '../../redux/slices/groupsSlice';
import MemberList from '../../components/MemberList';
import Card from '../../components/Card';

const quickLinks = [
  { path: 'timeline', label: 'Timeline', icon: '📸', desc: 'Milestones & memories' },
  { path: 'activities', label: 'Activities', icon: '🎯', desc: 'Ideas & plans' },
  { path: 'gallery', label: 'Gallery', icon: '🖼️', desc: 'Photos & albums' },
  { path: 'gifts', label: 'Gifts', icon: '🎁', desc: 'Gift ideas & tracking' },
  { path: 'itinerary', label: 'Itinerary', icon: '🗺️', desc: 'AI-powered planning' },
  { path: 'expenses', label: 'Expenses', icon: '💰', desc: 'Split & track costs' },
];

const GroupDetailPage: React.FC = () => {
  const { groupId } = useParams<{ groupId: string }>();
  const dispatch = useDispatch<AppDispatch>();
  const { currentGroup, members, loading, membersLoading } = useSelector((state: RootState) => state.groups);
  const { user } = useSelector((state: RootState) => state.user);

  useEffect(() => {
    if (groupId) {
      dispatch(fetchGroup(groupId));
      dispatch(fetchMembers(groupId));
    }
    return () => { dispatch(clearCurrentGroup()); };
  }, [dispatch, groupId]);

  if (loading || !currentGroup) {
    return (
      <div className="flex justify-center py-16">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-pink-500" />
      </div>
    );
  }

  const currentMember = members.find((m) => m.user_id === user?.id);
  const isAdmin = currentMember?.role === 'owner' || currentMember?.role === 'admin';

  return (
    <div className="max-w-4xl mx-auto px-4 py-6">
      {/* Group Header */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden mb-6">
        <div className="h-40 bg-gradient-to-br from-pink-200 via-purple-200 to-blue-200 relative">
          {currentGroup.cover_image_url && (
            <img src={currentGroup.cover_image_url} alt="" className="w-full h-full object-cover" />
          )}
        </div>
        <div className="p-6 -mt-10 relative">
          <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-pink-400 to-purple-500 flex items-center justify-center text-white text-3xl border-4 border-white shadow-lg">
            {currentGroup.avatar_url ? (
              <img src={currentGroup.avatar_url} alt="" className="w-full h-full rounded-2xl object-cover" />
            ) : (
              { couple: '💕', trip: '✈️', friends: '👥', family: '👨‍👩‍👧‍👦' }[currentGroup.group_type] || '⭐'
            )}
          </div>
          <div className="mt-3">
            <h1 className="text-2xl font-bold text-gray-900">{currentGroup.name}</h1>
            {currentGroup.description && (
              <p className="text-gray-600 mt-1">{currentGroup.description}</p>
            )}
            <div className="flex items-center gap-3 mt-2 text-sm text-gray-500">
              <span className="px-2.5 py-0.5 rounded-full bg-pink-100 text-pink-700 font-medium text-xs">
                {currentGroup.group_type}
              </span>
              <span>{currentGroup.member_count} member{currentGroup.member_count !== 1 ? 's' : ''}</span>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Quick Links */}
        <div className="lg:col-span-2">
          <h2 className="text-lg font-semibold text-gray-900 mb-3">Quick Links</h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {quickLinks.map((link) => (
              <Link key={link.path} to={`/groups/${groupId}/${link.path}`}>
                <Card variant="elevated" className="text-center hover:border-pink-200">
                  <span className="text-3xl">{link.icon}</span>
                  <p className="font-semibold text-gray-900 mt-2 text-sm">{link.label}</p>
                  <p className="text-xs text-gray-500 mt-0.5">{link.desc}</p>
                </Card>
              </Link>
            ))}
            {currentGroup.group_type === 'couple' && (
              <Link to={`/groups/${groupId}/proposal`}>
                <Card variant="elevated" className="text-center hover:border-pink-200">
                  <span className="text-3xl">💎</span>
                  <p className="font-semibold text-gray-900 mt-2 text-sm">Proposal</p>
                  <p className="text-xs text-gray-500 mt-0.5">Plan the big moment</p>
                </Card>
              </Link>
            )}
          </div>
        </div>

        {/* Members */}
        <div>
          <h2 className="text-lg font-semibold text-gray-900 mb-3">Members</h2>
          <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-4">
            {membersLoading ? (
              <div className="flex justify-center py-4">
                <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-pink-500" />
              </div>
            ) : (
              <MemberList
                members={members}
                currentUserId={user?.id}
                isAdmin={isAdmin}
              />
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default GroupDetailPage;
