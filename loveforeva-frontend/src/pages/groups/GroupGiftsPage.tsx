import React, { useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import type { AppDispatch, RootState } from '../../redux/store';
import { fetchGroup } from '../../redux/slices/groupsSlice';
import { fetchGifts, deleteGift } from '../../redux/slices/giftsSlice';
import Card from '../../components/Card';

const statusColors: Record<string, string> = {
  wishlist: 'bg-yellow-100 text-yellow-700',
  purchased: 'bg-blue-100 text-blue-700',
  shipped: 'bg-purple-100 text-purple-700',
  delivered: 'bg-green-100 text-green-700',
};

const GroupGiftsPage: React.FC = () => {
  const { groupId } = useParams<{ groupId: string }>();
  const dispatch = useDispatch<AppDispatch>();
  const { currentGroup } = useSelector((state: RootState) => state.groups);
  const { gifts, loading } = useSelector((state: RootState) => state.gifts);

  useEffect(() => {
    if (groupId) {
      dispatch(fetchGroup(groupId));
      dispatch(fetchGifts());
    }
  }, [dispatch, groupId]);

  // Filter gifts for this group
  const groupGifts = gifts.filter((g: any) => g.group_id === groupId);

  return (
    <div className="max-w-4xl mx-auto px-4 py-6">
      <h1 className="text-2xl font-bold text-gray-900 mb-6">
        {currentGroup?.name ? `${currentGroup.name} - Gifts` : 'Gifts'}
      </h1>

      {loading ? (
        <div className="flex justify-center py-16">
          <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-pink-500" />
        </div>
      ) : groupGifts.length === 0 ? (
        <div className="text-center py-16">
          <div className="text-6xl mb-4">🎁</div>
          <h3 className="text-lg font-semibold text-gray-700">No gifts yet</h3>
          <p className="text-gray-500">Start tracking gift ideas for your group members!</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {groupGifts.map((gift: any) => (
            <Card key={gift.id} variant="elevated">
              <div className="flex justify-between items-start">
                <div>
                  <h3 className="font-semibold text-gray-900">{gift.gift_name}</h3>
                  {gift.description && <p className="text-sm text-gray-600 mt-1">{gift.description}</p>}
                  <div className="flex items-center gap-2 mt-2">
                    <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${statusColors[gift.status] || 'bg-gray-100 text-gray-600'}`}>
                      {gift.status}
                    </span>
                    {gift.price && <span className="text-sm text-pink-600">${gift.price}</span>}
                  </div>
                </div>
                <button
                  onClick={() => dispatch(deleteGift(gift.id))}
                  className="text-gray-400 hover:text-red-500 text-sm"
                >
                  ✕
                </button>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};

export default GroupGiftsPage;
