import React, { useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import type { AppDispatch, RootState } from '../../redux/store';
import { fetchGroup } from '../../redux/slices/groupsSlice';
import { fetchProposal, fetchProposalChecklist, toggleChecklistItem } from '../../redux/slices/proposalSlice';

const GroupProposalPage: React.FC = () => {
  const { groupId } = useParams<{ groupId: string }>();
  const dispatch = useDispatch<AppDispatch>();
  const { currentGroup } = useSelector((state: RootState) => state.groups);
  const { proposal, checklist, loading } = useSelector((state: RootState) => state.proposal);

  useEffect(() => {
    if (groupId) {
      dispatch(fetchGroup(groupId));
      dispatch(fetchProposal());
      dispatch(fetchProposalChecklist());
    }
  }, [dispatch, groupId]);

  if (currentGroup && currentGroup.group_type !== 'couple') {
    return (
      <div className="max-w-lg mx-auto px-4 py-16 text-center">
        <div className="text-6xl mb-4">💎</div>
        <h2 className="text-xl font-bold text-gray-700">Proposal Planning</h2>
        <p className="text-gray-500 mt-2">This feature is only available for couple groups.</p>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto px-4 py-6">
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Proposal Planner</h1>

      {loading ? (
        <div className="flex justify-center py-16">
          <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-pink-500" />
        </div>
      ) : !proposal ? (
        <div className="text-center py-16">
          <div className="text-6xl mb-4">💍</div>
          <h3 className="text-lg font-semibold text-gray-700">No proposal planned yet</h3>
          <p className="text-gray-500">Start planning the perfect moment!</p>
        </div>
      ) : (
        <div className="space-y-6">
          {/* Progress */}
          <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-6">
            <div className="flex justify-between mb-2">
              <span className="text-sm font-medium text-gray-700">Progress</span>
              <span className="text-sm font-semibold text-pink-600">{proposal.completion_percentage || 0}%</span>
            </div>
            <div className="w-full h-3 bg-gray-100 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-pink-500 to-pink-600 rounded-full transition-all"
                style={{ width: `${proposal.completion_percentage || 0}%` }}
              />
            </div>
          </div>

          {/* Checklist */}
          <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-6">
            <h2 className="text-lg font-semibold mb-4">Checklist</h2>
            <div className="space-y-2">
              {checklist.map((item: any) => (
                <label key={item.id} className="flex items-center gap-3 p-2 rounded-lg hover:bg-gray-50 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={item.completed}
                    onChange={() => dispatch(toggleChecklistItem(item.id))}
                    className="w-4 h-4 text-pink-500 rounded focus:ring-pink-400"
                  />
                  <span className={`text-sm ${item.completed ? 'text-gray-400 line-through' : 'text-gray-700'}`}>
                    {item.title}
                  </span>
                </label>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default GroupProposalPage;
