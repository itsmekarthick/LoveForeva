import React, { useState } from 'react';
import Card from '../components/Card';
import SectionHeader from '../components/SectionHeader';
import Badge from '../components/Badge';

const GiftsPage: React.FC = () => {
  const [gifts] = useState([
    { id: 1, title: 'Luxury Candle Set', price: 45, status: 'purchased', occasion: 'Anniversary', emoji: '🕯️' },
    { id: 2, title: 'Couples Spa Package', price: 200, status: 'wishlist', occasion: "Valentine's Day", emoji: '🧖' },
    { id: 3, title: 'Photo Album', price: 80, status: 'delivered', occasion: 'Birthday', emoji: '📖' },
    { id: 4, title: 'Weekend Getaway', price: 500, status: 'wishlist', occasion: 'Anniversary', emoji: '🏨' },
  ]);

  const [filter, setFilter] = useState('all');

  const statusColors = {
    purchased: 'success',
    wishlist: 'info',
    delivered: 'primary'
  } as const;

  const statusIcons = {
    purchased: '✓',
    wishlist: '💭',
    delivered: '🎁'
  };

  const filteredGifts = filter === 'all' ? gifts : gifts.filter(g => g.status === filter);

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-pink-50 to-gray-50 p-8">
      <div className="max-w-6xl mx-auto">
        <SectionHeader
          title="Gift Ideas"
          subtitle="Track and organize gifts for your special occasions"
          action={
            <button className="bg-pink-500 hover:bg-pink-600 text-white px-6 py-2 rounded-lg font-semibold transition-colors">
              + Add Gift
            </button>
          }
        />

        {/* Filters */}
        <div className="mb-8 flex flex-wrap gap-3">
          {['all', 'purchased', 'wishlist', 'delivered'].map((status) => (
            <button
              key={status}
              onClick={() => setFilter(status)}
              className={`px-4 py-2 rounded-full font-semibold transition-all ${
                filter === status
                  ? 'bg-pink-500 text-white shadow-lg'
                  : 'bg-white border-2 border-gray-200 text-gray-700 hover:border-pink-300'
              }`}
            >
              {status.charAt(0).toUpperCase() + status.slice(1)}
            </button>
          ))}
        </div>

        {/* Gifts Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
          {filteredGifts.map((gift) => (
            <Card key={gift.id} variant="elevated">
              <div className="flex items-start justify-between mb-4">
                <div className="text-4xl">{gift.emoji}</div>
                <Badge variant={statusColors[gift.status]} size="sm">
                  {statusIcons[gift.status]} {gift.status}
                </Badge>
              </div>

              <h3 className="text-lg font-bold text-gray-900 mb-2 font-poppins">{gift.title}</h3>
              <p className="text-sm text-gray-600 mb-4">{gift.occasion}</p>

              <div className="bg-gradient-to-r from-pink-50 to-rose-50 p-4 rounded-lg mb-4">
                <p className="text-xs text-gray-600 font-semibold mb-1">Price</p>
                <p className="text-2xl font-bold text-pink-600">${gift.price}</p>
              </div>

              <div className="flex gap-2">
                <button className="flex-1 bg-blue-100 text-blue-600 hover:bg-blue-200 py-2 rounded-lg font-semibold transition-colors text-sm">
                  Edit
                </button>
                <button className="flex-1 bg-red-100 text-red-600 hover:bg-red-200 py-2 rounded-lg font-semibold transition-colors text-sm">
                  Remove
                </button>
              </div>
            </Card>
          ))}
        </div>

        {/* Summary Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card variant="flat">
            <div className="text-center">
              <p className="text-gray-600 text-sm font-semibold mb-2">Total Wishlist Value</p>
              <p className="text-3xl font-bold text-pink-600">
                ${gifts.filter(g => g.status === 'wishlist').reduce((sum, g) => sum + g.price, 0)}
              </p>
            </div>
          </Card>
          <Card variant="flat">
            <div className="text-center">
              <p className="text-gray-600 text-sm font-semibold mb-2">Purchased</p>
              <p className="text-3xl font-bold text-green-600">
                {gifts.filter(g => g.status === 'purchased').length}
              </p>
            </div>
          </Card>
          <Card variant="flat">
            <div className="text-center">
              <p className="text-gray-600 text-sm font-semibold mb-2">In Wishlist</p>
              <p className="text-3xl font-bold text-blue-600">
                {gifts.filter(g => g.status === 'wishlist').length}
              </p>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default GiftsPage;
