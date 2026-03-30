import React, { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import type { AppDispatch, RootState } from '../../redux/store';
import { fetchGroups } from '../../redux/slices/groupsSlice';
import GroupCard from '../../components/GroupCard';

const GroupsListPage: React.FC = () => {
  const dispatch = useDispatch<AppDispatch>();
  const { groups, loading } = useSelector((state: RootState) => state.groups);

  useEffect(() => { dispatch(fetchGroups()); }, [dispatch]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-pink-50/30 to-gray-50">
      <div className="max-w-5xl mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl font-extrabold text-gray-900">My Groups</h1>
            <p className="text-sm text-gray-500 mt-0.5">Plan and collaborate together</p>
          </div>
          <Link
            to="/groups/create"
            className="px-5 py-2.5 bg-gradient-to-r from-pink-500 to-rose-500 text-white text-sm font-semibold rounded-xl hover:shadow-lg hover:shadow-pink-200 transition-all duration-300"
          >
            + Create Group
          </Link>
        </div>

        {loading ? (
          <div className="flex justify-center py-20">
            <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-pink-500" />
          </div>
        ) : groups.length === 0 ? (
          <div className="text-center py-20">
            <div className="w-20 h-20 mx-auto mb-5 rounded-full bg-gradient-to-br from-pink-100 to-rose-100 flex items-center justify-center">
              <span className="text-4xl">👥</span>
            </div>
            <h3 className="text-lg font-bold text-gray-800 mb-2">No groups yet</h3>
            <p className="text-gray-500 mb-6 text-sm">Create your first group to start planning together!</p>
            <Link
              to="/groups/create"
              className="inline-block px-8 py-3 bg-gradient-to-r from-pink-500 to-rose-500 text-white font-semibold rounded-xl hover:shadow-lg hover:shadow-pink-200 transition-all duration-300"
            >
              Create Group
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {groups.map((group) => (
              <GroupCard key={group.id} group={group} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default GroupsListPage;
