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
    <div className="max-w-2xl mx-auto px-4 py-6">
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Group Settings</h1>

      {/* Edit Group */}
      {isAdmin && (
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-6 mb-6">
          <h2 className="text-lg font-semibold mb-4">Group Info</h2>
          <form onSubmit={handleSave} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Name</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-pink-300"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={3}
                className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-pink-300 resize-none"
              />
            </div>
            <button
              type="submit"
              disabled={saving}
              className="px-5 py-2 bg-pink-500 text-white text-sm font-semibold rounded-lg hover:bg-pink-600 disabled:opacity-50"
            >
              {saving ? 'Saving...' : 'Save Changes'}
            </button>
          </form>
        </div>
      )}

      {/* Members */}
      <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-6 mb-6">
        <h2 className="text-lg font-semibold mb-4">Members</h2>
        <MemberList
          members={members}
          currentUserId={user?.id}
          isAdmin={isAdmin}
          onInvite={isAdmin ? handleInvite : undefined}
          onRemove={isAdmin ? handleRemove : undefined}
        />
      </div>

      {/* Danger Zone */}
      {isOwner && (
        <div className="bg-red-50 rounded-xl border border-red-200 p-6">
          <h2 className="text-lg font-semibold text-red-700 mb-2">Danger Zone</h2>
          <p className="text-sm text-red-600 mb-4">Deleting this group will permanently remove all associated data.</p>
          <button
            onClick={handleDelete}
            className="px-5 py-2 bg-red-500 text-white text-sm font-semibold rounded-lg hover:bg-red-600"
          >
            Delete Group
          </button>
        </div>
      )}
    </div>
  );
};

export default GroupSettingsPage;
