import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  TouchableOpacity,
  ActivityIndicator,
  Dimensions,
  FlatList,
  Image,
} from 'react-native';
import { useSelector } from 'react-redux';
import { RootState } from '../../redux/store';

const { width } = Dimensions.get('window');

interface Gift {
  id: string;
  title: string;
  description: string;
  price: number;
  image?: string;
  occasion?: string;
  rating?: number;
  link?: string;
  status: 'wishlist' | 'purchased' | 'delivered';
}

const GiftsScreen: React.FC = () => {
  const { couple } = useSelector((state: RootState) => state.couple);
  const [loading, setLoading] = useState(false);
  const [gifts, setGifts] = useState<Gift[]>([
    {
      id: '1',
      title: 'Luxury Candle Set',
      description: 'Premium scented candles for a romantic evening',
      price: 45,
      occasion: 'Anniversary',
      rating: 4.7,
      status: 'purchased',
    },
    {
      id: '2',
      title: 'Couples Spa Package',
      description: 'Relaxing spa experience for two',
      price: 200,
      occasion: 'Valentine\'s Day',
      rating: 4.9,
      status: 'wishlist',
    },
    {
      id: '3',
      title: 'Personalized Photo Album',
      description: 'Custom photo album with your memories',
      price: 80,
      occasion: 'Birthday',
      rating: 4.8,
      status: 'delivered',
    },
  ]);

  const [filter, setFilter] = useState<'all' | 'wishlist' | 'purchased' | 'delivered'>('all');

  const handleGenerateRecommendations = async () => {
    setLoading(true);
    try {
      // API call to generate gift recommendations
      // const response = await api.post('/gifts/recommend', {
      //   couple_id: couple.id,
      // });
      // setGifts([...gifts, ...response.data]);

      // Simulate API call
      await new Promise((resolve) => setTimeout(resolve, 2000));
      alert('Generated 3 new gift suggestions!');
    } catch (error) {
      console.error('Error generating recommendations:', error);
    } finally {
      setLoading(false);
    }
  };

  const filteredGifts = gifts.filter((gift) => {
    if (filter === 'all') return true;
    return gift.status === filter;
  });

  const getStatusBadgeColor = (status: Gift['status']) => {
    switch (status) {
      case 'wishlist':
        return '#fce7f3';
      case 'purchased':
        return '#dbeafe';
      case 'delivered':
        return '#dcfce7';
      default:
        return '#f3f4f6';
    }
  };

  const getStatusBadgeTextColor = (status: Gift['status']) => {
    switch (status) {
      case 'wishlist':
        return '#ec4899';
      case 'purchased':
        return '#0284c7';
      case 'delivered':
        return '#16a34a';
      default:
        return '#6b7280';
    }
  };

  const renderGiftCard = ({ item }: { item: Gift }) => (
    <TouchableOpacity style={styles.giftCard}>
      <View style={styles.cardHeader}>
        <View style={styles.titleContainer}>
          <Text style={styles.giftTitle}>{item.title}</Text>
          {item.occasion && (
            <Text style={styles.occasion}>🎁 {item.occasion}</Text>
          )}
        </View>
        <View
          style={[
            styles.statusBadge,
            { backgroundColor: getStatusBadgeColor(item.status) },
          ]}
        >
          <Text
            style={[
              styles.statusText,
              { color: getStatusBadgeTextColor(item.status) },
            ]}
          >
            {item.status === 'wishlist'
              ? 'Wishlist'
              : item.status === 'purchased'
              ? 'Purchased'
              : 'Delivered'}
          </Text>
        </View>
      </View>

      <Text style={styles.description}>{item.description}</Text>

      <View style={styles.cardFooter}>
        <View style={styles.priceContainer}>
          <Text style={styles.priceLabel}>Price</Text>
          <Text style={styles.price}>${item.price}</Text>
        </View>

        {item.rating && (
          <View style={styles.ratingContainer}>
            <Text style={styles.ratingLabel}>Rating</Text>
            <Text style={styles.rating}>
              {'⭐'.repeat(Math.floor(item.rating))}
            </Text>
          </View>
        )}
      </View>

      <View style={styles.actions}>
        <TouchableOpacity style={styles.actionButton}>
          <Text style={styles.actionButtonText}>View</Text>
        </TouchableOpacity>
        {item.status === 'wishlist' && (
          <TouchableOpacity style={[styles.actionButton, styles.primaryButton]}>
            <Text style={[styles.actionButtonText, styles.primaryButtonText]}>
              Mark Purchased
            </Text>
          </TouchableOpacity>
        )}
      </View>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>Gift Ideas</Text>
        <TouchableOpacity
          style={[styles.generateButton, loading && styles.generateButtonLoading]}
          onPress={handleGenerateRecommendations}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color="#fff" size="small" />
          ) : (
            <Text style={styles.generateButtonText}>✨ AI Pick</Text>
          )}
        </TouchableOpacity>
      </View>

      {/* Filters */}
      <View style={styles.filterContainer}>
        {['all', 'wishlist', 'purchased', 'delivered'].map((f) => (
          <TouchableOpacity
            key={f}
            style={[
              styles.filterButton,
              filter === f && styles.filterButtonActive,
            ]}
            onPress={() => setFilter(f as any)}
          >
            <Text
              style={[
                styles.filterButtonText,
                filter === f && styles.filterButtonTextActive,
              ]}
            >
              {f === 'all'
                ? 'All'
                : f.charAt(0).toUpperCase() + f.slice(1)}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Gifts List */}
      <FlatList
        data={filteredGifts}
        renderItem={renderGiftCard}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#f3f4f6',
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#1f2937',
  },
  generateButton: {
    backgroundColor: '#ec4899',
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 8,
  },
  generateButtonLoading: {
    opacity: 0.7,
  },
  generateButtonText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 13,
  },
  filterContainer: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    paddingVertical: 12,
    gap: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#f3f4f6',
  },
  filterButton: {
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 20,
    backgroundColor: '#f3f4f6',
  },
  filterButtonActive: {
    backgroundColor: '#ec4899',
  },
  filterButtonText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#6b7280',
  },
  filterButtonTextActive: {
    color: '#fff',
  },
  listContent: {
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  giftCard: {
    backgroundColor: '#f9fafb',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#f3f4f6',
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  titleContainer: {
    flex: 1,
    marginRight: 12,
  },
  giftTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1f2937',
  },
  occasion: {
    fontSize: 12,
    color: '#6b7280',
    marginTop: 4,
  },
  statusBadge: {
    paddingVertical: 4,
    paddingHorizontal: 10,
    borderRadius: 12,
  },
  statusText: {
    fontSize: 11,
    fontWeight: '600',
  },
  description: {
    fontSize: 14,
    color: '#4b5563',
    lineHeight: 20,
    marginBottom: 12,
  },
  cardFooter: {
    flexDirection: 'row',
    paddingVertical: 12,
    borderTopWidth: 1,
    borderTopColor: '#e5e7eb',
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
    marginBottom: 12,
  },
  priceContainer: {
    flex: 1,
    alignItems: 'center',
  },
  priceLabel: {
    fontSize: 11,
    color: '#6b7280',
  },
  price: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#ec4899',
    marginTop: 2,
  },
  ratingContainer: {
    flex: 1,
    alignItems: 'center',
  },
  ratingLabel: {
    fontSize: 11,
    color: '#6b7280',
  },
  rating: {
    fontSize: 14,
    marginTop: 2,
  },
  actions: {
    flexDirection: 'row',
    gap: 8,
  },
  actionButton: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 8,
    backgroundColor: '#f3f4f6',
    alignItems: 'center',
  },
  primaryButton: {
    backgroundColor: '#ec4899',
  },
  actionButtonText: {
    fontWeight: '600',
    fontSize: 13,
    color: '#1f2937',
  },
  primaryButtonText: {
    color: '#fff',
  },
});

export default GiftsScreen;
