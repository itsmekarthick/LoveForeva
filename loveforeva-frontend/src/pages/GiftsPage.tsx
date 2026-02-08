import React, { useState } from 'react';
import { useSelector } from 'react-redux';
import { RootState } from '../redux/store';

const GiftsPage: React.FC = () => {
  const { couple } = useSelector((state: RootState) => state.couple);
  const [gifts, setGifts] = useState([
    { id: 1, title: 'Luxury Candle Set', price: 45, status: 'purchased', occasion: 'Anniversary', emoji: '🕯️' },
    { id: 2, title: 'Couples Spa Package', price: 200, status: 'wishlist', occasion: "Valentine's Day", emoji: '🧖' },
    { id: 3, title: 'Photo Album', price: 80, status: 'delivered', occasion: 'Birthday', emoji: '📖' },
  ]);

  return (
    <div className="p-8">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Gift Ideas</h1>
        <button className="bg-pink-500 text-white px-4 py-2 rounded-lg hover:bg-pink-600">✨ AI Recommendations</button>
      </div>

      <div className="mb-6 flex gap-2">
        {['All', 'Wishlist', 'Purchased', 'Delivered'].map((filter) => (
          <button key={filter} className="px-4 py-2 rounded-lg bg-gray-100 text-gray-900 hover:bg-pink-100 hover:text-pink-600">
            {filter}
          </button>
        ))}
      </div>

      <div className="space-y-4">
        {gifts.map((gift) => (
          <div key={gift.id} className="bg-white rounded-lg border border-gray-200 p-6 flex justify-between items-center">
            <div className="flex items-center gap-4">
              <div className="text-4xl">{gift.emoji}</div>
              <div>
                <h3 className="font-semibold text-gray-900">{gift.title}</h3>
                <p className="text-sm text-gray-500">{gift.occasion}</p>
              </div>
            </div>
            <div className="text-right">
              <p className="text-lg font-semibold text-pink-600">${gift.price}</p>
              <span className="inline-block mt-1 px-3 py-1 text-xs font-semibold rounded-full bg-blue-100 text-blue-600">
                {gift.status}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default GiftsPage;
