import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import type { AppDispatch, RootState } from '../redux/store';
import { fetchGifts, deleteGift, updateGiftStatus, createGift } from '../redux/slices/giftsSlice';
import Card from '../components/Card';
import SectionHeader from '../components/SectionHeader';
import Badge from '../components/Badge';
import LoadingSpinner from '../components/LoadingSpinner';
import EmptyState from '../components/EmptyState';

const STATUS_COLORS: Record<string, 'success' | 'info' | 'primary'> = {
  purchased: 'success',
  wishlist: 'info',
  delivered: 'primary',
};

const STATUS_ICONS: Record<string, string> = {
  purchased: '✓',
  wishlist: '💭',
  delivered: '🎁',
};

const OCCASIONS = ['birthday', 'anniversary', "valentine's day", 'christmas', 'just because', 'other'];

const GiftsPage: React.FC = () => {
  const dispatch = useDispatch<AppDispatch>();
  const { gifts, loading, error } = useSelector((state: RootState) => state.gifts);
  const { user } = useSelector((state: RootState) => state.user);

  const [filter, setFilter] = useState('all');
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({
    gift_name: '',
    occasion: 'birthday',
    category: 'general',
    price: '',
    status: 'wishlist',
    description: '',
  });
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    dispatch(fetchGifts());
  }, [dispatch]);

  const filteredGifts = filter === 'all' ? gifts : gifts.filter((g) => g.status === filter);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user?.id) return;
    setSubmitting(true);
    try {
      await dispatch(
        createGift({
          recipient_user_id: user.id,
          gift_name: form.gift_name,
          occasion: form.occasion,
          category: form.category,
          price: form.price ? Number(form.price) : undefined,
          status: form.status,
          description: form.description || undefined,
        })
      ).unwrap();
      setShowForm(false);
      setForm({ gift_name: '', occasion: 'birthday', category: 'general', price: '', status: 'wishlist', description: '' });
      dispatch(fetchGifts());
    } catch (err) {
      console.error('Failed to add gift:', err);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Remove this gift?')) return;
    dispatch(deleteGift(id));
  };

  const handleStatusChange = (id: string, newStatus: string) => {
    dispatch(updateGiftStatus({ id, status: newStatus }));
    dispatch(fetchGifts());
  };

  const wishlistValue = gifts.filter((g) => g.status === 'wishlist').reduce((s, g) => s + (g.price || 0), 0);
  const purchasedCount = gifts.filter((g) => g.status === 'purchased').length;
  const wishlistCount = gifts.filter((g) => g.status === 'wishlist').length;

  if (loading && gifts.length === 0) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <LoadingSpinner />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-pink-50 to-gray-50 p-8">
      <div className="max-w-6xl mx-auto">
        <SectionHeader
          title="Gift Ideas"
          subtitle="Track and organize gifts for your special occasions"
          action={
            <button
              onClick={() => setShowForm(!showForm)}
              className="bg-pink-500 hover:bg-pink-600 text-white px-6 py-2 rounded-lg font-semibold transition-colors"
            >
              {showForm ? '✕ Cancel' : '+ Add Gift'}
            </button>
          }
        />

        {error && (
          <div className="mb-6 bg-red-50 border border-red-200 rounded-lg p-4 text-red-700 text-sm">
            {error}
          </div>
        )}

        {/* Add Gift Form */}
        {showForm && (
          <Card variant="elevated" className="mb-8">
            <h3 className="text-lg font-bold text-gray-900 mb-4 font-poppins">New Gift</h3>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">Gift Name *</label>
                  <input
                    type="text"
                    value={form.gift_name}
                    onChange={(e) => setForm({ ...form, gift_name: e.target.value })}
                    className="w-full border-2 border-gray-200 rounded-lg px-4 py-2 focus:border-pink-400 outline-none"
                    placeholder="Luxury Candle Set"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">Price ($)</label>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={form.price}
                    onChange={(e) => setForm({ ...form, price: e.target.value })}
                    className="w-full border-2 border-gray-200 rounded-lg px-4 py-2 focus:border-pink-400 outline-none"
                    placeholder="45.00"
                  />
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">Occasion</label>
                  <select
                    value={form.occasion}
                    onChange={(e) => setForm({ ...form, occasion: e.target.value })}
                    className="w-full border-2 border-gray-200 rounded-lg px-4 py-2 focus:border-pink-400 outline-none"
                  >
                    {OCCASIONS.map((o) => (
                      <option key={o} value={o}>
                        {o.charAt(0).toUpperCase() + o.slice(1)}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">Status</label>
                  <select
                    value={form.status}
                    onChange={(e) => setForm({ ...form, status: e.target.value })}
                    className="w-full border-2 border-gray-200 rounded-lg px-4 py-2 focus:border-pink-400 outline-none"
                  >
                    <option value="wishlist">Wishlist</option>
                    <option value="purchased">Purchased</option>
                    <option value="delivered">Delivered</option>
                  </select>
                </div>
              </div>
              <div className="flex gap-3">
                <button
                  type="submit"
                  disabled={submitting}
                  className="bg-pink-500 hover:bg-pink-600 text-white px-6 py-2 rounded-lg font-semibold transition-colors disabled:opacity-60"
                >
                  {submitting ? 'Saving...' : 'Save Gift'}
                </button>
                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="bg-gray-100 hover:bg-gray-200 text-gray-700 px-6 py-2 rounded-lg font-semibold transition-colors"
                >
                  Cancel
                </button>
              </div>
            </form>
          </Card>
        )}

        {/* Filters */}
        <div className="mb-8 flex flex-wrap gap-3">
          {['all', 'purchased', 'wishlist', 'delivered'].map((s) => (
            <button
              key={s}
              onClick={() => setFilter(s)}
              className={`px-4 py-2 rounded-full font-semibold transition-all ${
                filter === s
                  ? 'bg-pink-500 text-white shadow-lg'
                  : 'bg-white border-2 border-gray-200 text-gray-700 hover:border-pink-300'
              }`}
            >
              {s.charAt(0).toUpperCase() + s.slice(1)}
            </button>
          ))}
        </div>

        {/* Gifts Grid */}
        {filteredGifts.length === 0 ? (
          <EmptyState
            title="No gifts found"
            description={filter === 'all' ? 'Add your first gift idea to get started' : `No ${filter} gifts yet`}
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
            {filteredGifts.map((gift) => (
              <Card key={gift.id} variant="elevated">
                <div className="flex items-start justify-between mb-4">
                  <div className="text-4xl">🎁</div>
                  <Badge variant={STATUS_COLORS[gift.status] || 'info'} size="sm">
                    {STATUS_ICONS[gift.status] || '•'} {gift.status}
                  </Badge>
                </div>

                <h3 className="text-lg font-bold text-gray-900 mb-2 font-poppins">{gift.gift_name}</h3>
                <p className="text-sm text-gray-600 mb-4 capitalize">{gift.occasion}</p>

                {gift.price !== null && gift.price !== undefined && (
                  <div className="bg-gradient-to-r from-pink-50 to-rose-50 p-4 rounded-lg mb-4">
                    <p className="text-xs text-gray-600 font-semibold mb-1">Price</p>
                    <p className="text-2xl font-bold text-pink-600">${gift.price.toFixed(2)}</p>
                  </div>
                )}

                <div className="flex gap-2">
                  <select
                    value={gift.status}
                    onChange={(e) => handleStatusChange(gift.id, e.target.value)}
                    className="flex-1 border-2 border-gray-200 rounded-lg px-2 py-2 text-sm focus:border-pink-400 outline-none"
                  >
                    <option value="wishlist">Wishlist</option>
                    <option value="purchased">Purchased</option>
                    <option value="delivered">Delivered</option>
                  </select>
                  <button
                    onClick={() => handleDelete(gift.id)}
                    className="bg-red-100 text-red-600 hover:bg-red-200 px-3 py-2 rounded-lg font-semibold transition-colors text-sm"
                  >
                    Remove
                  </button>
                </div>
              </Card>
            ))}
          </div>
        )}

        {/* Summary Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card variant="flat">
            <div className="text-center">
              <p className="text-gray-600 text-sm font-semibold mb-2">Total Wishlist Value</p>
              <p className="text-3xl font-bold text-pink-600">${wishlistValue.toFixed(2)}</p>
            </div>
          </Card>
          <Card variant="flat">
            <div className="text-center">
              <p className="text-gray-600 text-sm font-semibold mb-2">Purchased</p>
              <p className="text-3xl font-bold text-green-600">{purchasedCount}</p>
            </div>
          </Card>
          <Card variant="flat">
            <div className="text-center">
              <p className="text-gray-600 text-sm font-semibold mb-2">In Wishlist</p>
              <p className="text-3xl font-bold text-blue-600">{wishlistCount}</p>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default GiftsPage;
