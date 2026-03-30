import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import type { AppDispatch, RootState } from '../../redux/store';
import { fetchGroup, fetchMembers, updateGroup, deleteGroup, inviteMember, removeMember } from '../../redux/slices/groupsSlice';
import MemberList from '../../components/MemberList';

const GroupSettingsPage: React.FC = () => {
  const { groupId } = useParams<{ groupId: string }>();
  const dispatch = useDispatch<AppDispatch>();
  const navigate = useNavigate();
  const { currentGroup, members } = useSelector((state: RootState) => state.groups);
  const { user } = useSelector((state: RootState) => state.user);

  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (groupId) {
      dispatch(fetchGroup(groupId));
      dispatch(fetchMembers(groupId));
    }
  }, [dispatch, groupId]);

  useEffect(() => {
    if (currentGroup) {
      setName(currentGroup.name);
      setDescription(currentGroup.description || '');
    }
  }, [currentGroup]);

  const currentMember = members.find((m) => m.user_id === user?.id);
  const isOwner = currentMember?.role === 'owner';
  const isAdmin = isOwner || currentMember?.role === 'admin';

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!groupId) return;
    setSaving(true);
    await dispatch(updateGroup({ groupId, data: { name, description } }));
    setSaving(false);
  };

  const handleDelete = async () => {
    if (!groupId || !confirm('Are you sure you want to delete this group? This action cannot be undone.')) return;
    await dispatch(deleteGroup(groupId));
    navigate('/groups');
  };

  const handleInvite = (email: string) => {
    if (groupId) dispatch(inviteMember({ groupId, email }));
  };

  const handleInviteByUserId = (userId: string) => {
    if (groupId) {
      dispatch(inviteMember({ groupId, userId }));
      dispatch(fetchMembers(groupId));
    }
  };

  const handleRemove = (memberId: string) => {
    if (groupId && confirm('Remove this member?')) {
      dispatch(removeMember({ groupId, memberId }));
    }
  };

  if (!currentGroup) {
    return (
      <div className="flex justify-center py-16">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-pink-500" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-pink-50/30 to-gray-50">
      <div className="max-w-2xl mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-2xl font-extrabold text-gray-900">Group Settings</h1>
        <p className="text-sm text-gray-500 mt-0.5">Manage your group</p>
      </div>

      {/* Edit Group */}
      {isAdmin && (
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 mb-6">
          <h2 className="text-lg font-bold text-gray-900 mb-4">Group Info</h2>
          <form onSubmit={handleSave} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Name</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-4 py-2.5 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-pink-400 focus:ring-2 focus:ring-pink-100 transition-all"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">Description</label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={3}
                className="w-full px-4 py-2.5 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-pink-400 focus:ring-2 focus:ring-pink-100 resize-none transition-all"
              />
            </div>
            <button
              type="submit"
              disabled={saving}
              className="px-5 py-2.5 bg-gradient-to-r from-pink-500 to-rose-500 text-white text-sm font-semibold rounded-xl hover:shadow-lg hover:shadow-pink-200 transition-all duration-300 disabled:opacity-50"
            >
              {saving ? 'Saving...' : 'Save Changes'}
            </button>
          </form>
        </div>
      )}

      {/* Members */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 mb-6">
        <h2 className="text-lg font-bold text-gray-900 mb-4">Members</h2>
        <MemberList
          members={members}
          currentUserId={user?.id}
          isAdmin={isAdmin}
          onInvite={isAdmin ? handleInvite : undefined}
          onInviteByUserId={isAdmin ? handleInviteByUserId : undefined}
          onRemove={isAdmin ? handleRemove : undefined}
        />
      </div>

      {/* Danger Zone */}
      {isOwner && (
        <div className="bg-red-50 rounded-2xl border border-red-200 p-6">
          <h2 className="text-lg font-bold text-red-700 mb-2">Danger Zone</h2>
          <p className="text-sm text-red-600 mb-4">Deleting this group will permanently remove all associated data.</p>
          <button
            onClick={handleDelete}
            className="px-5 py-2.5 bg-red-500 text-white text-sm font-semibold rounded-xl hover:bg-red-600 transition-colors"
          >
            Delete Group
          </button>
        </div>
      )}
      </div>
    </div>
  );
};

export default GroupSettingsPage;
