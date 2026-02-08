import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  SafeAreaView,
  TouchableOpacity,
  Image,
  Dimensions,
  FlatList,
} from 'react-native';
import { useSelector } from 'react-redux';
import { RootState } from '../../redux/store';

const { width } = Dimensions.get('window');

interface Milestone {
  id: string;
  title: string;
  date: string;
  description?: string;
  emoji: string;
  images?: string[];
  likes?: number;
}

const TimelineScreen: React.FC = () => {
  const { couple } = useSelector((state: RootState) => state.couple);
  const [milestones, setMilestones] = useState<Milestone[]>([
    {
      id: '1',
      title: 'First Date',
      date: 'February 14, 2020',
      description: 'Our beautiful first date at the coffee shop',
      emoji: '☕',
      likes: 12,
      images: [],
    },
    {
      id: '2',
      title: 'One Year Anniversary',
      date: 'February 14, 2021',
      description: 'Celebrating our first year together',
      emoji: '🎉',
      likes: 18,
      images: [],
    },
    {
      id: '3',
      title: 'Engagement',
      date: 'June 15, 2023',
      description: 'The moment that changed everything',
      emoji: '💍',
      likes: 45,
      images: [],
    },
  ]);

  const [filterType, setFilterType] = useState<'all' | 'memory' | 'milestone'>('all');

  const filteredMilestones = milestones.filter((m) => {
    if (filterType === 'all') return true;
    // Add filtering logic based on milestone type
    return true;
  });

  const handleAddMemory = () => {
    // Navigate to add memory screen or open modal
  };

  const renderMilestoneCard = ({ item }: { item: Milestone }) => (
    <TouchableOpacity style={styles.milestoneCard}>
      <View style={styles.milestoneContent}>
        <View style={styles.milestoneHeader}>
          <Text style={styles.milestoneEmoji}>{item.emoji}</Text>
          <View style={styles.milestoneInfo}>
            <Text style={styles.milestoneTitle}>{item.title}</Text>
            <Text style={styles.milestoneDate}>{item.date}</Text>
          </View>
        </View>

        {item.description && (
          <Text style={styles.milestoneDescription}>{item.description}</Text>
        )}

        {item.images && item.images.length > 0 && (
          <View style={styles.imagesContainer}>
            {item.images.map((img, idx) => (
              <Image
                key={idx}
                source={{ uri: img }}
                style={styles.milestoneImage}
              />
            ))}
          </View>
        )}

        <View style={styles.milestoneFooter}>
          <TouchableOpacity style={styles.likeButton}>
            <Text style={styles.likeIcon}>❤️</Text>
            <Text style={styles.likeCount}>{item.likes || 0}</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.commentButton}>
            <Text style={styles.commentIcon}>💬</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.shareButton}>
            <Text style={styles.shareIcon}>📤</Text>
          </TouchableOpacity>
        </View>
      </View>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>Our Timeline</Text>
        <TouchableOpacity
          style={styles.addButton}
          onPress={handleAddMemory}
        >
          <Text style={styles.addButtonText}>+</Text>
        </TouchableOpacity>
      </View>

      {/* Filter Tabs */}
      <View style={styles.filterContainer}>
        <TouchableOpacity
          style={[
            styles.filterTab,
            filterType === 'all' && styles.filterTabActive,
          ]}
          onPress={() => setFilterType('all')}
        >
          <Text
            style={[
              styles.filterTabText,
              filterType === 'all' && styles.filterTabTextActive,
            ]}
          >
            All Moments
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            styles.filterTab,
            filterType === 'memory' && styles.filterTabActive,
          ]}
          onPress={() => setFilterType('memory')}
        >
          <Text
            style={[
              styles.filterTabText,
              filterType === 'memory' && styles.filterTabTextActive,
            ]}
          >
            Memories
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            styles.filterTab,
            filterType === 'milestone' && styles.filterTabActive,
          ]}
          onPress={() => setFilterType('milestone')}
        >
          <Text
            style={[
              styles.filterTabText,
              filterType === 'milestone' && styles.filterTabTextActive,
            ]}
          >
            Milestones
          </Text>
        </TouchableOpacity>
      </View>

      {/* Stats Bar */}
      {couple && (
        <View style={styles.statsBar}>
          <View style={styles.stat}>
            <Text style={styles.statNumber}>{filteredMilestones.length}</Text>
            <Text style={styles.statLabel}>Moments</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.stat}>
            <Text style={styles.statNumber}>
              {filteredMilestones.reduce((sum, m) => sum + (m.likes || 0), 0)}
            </Text>
            <Text style={styles.statLabel}>Reactions</Text>
          </View>
        </View>
      )}

      {/* Timeline List */}
      <FlatList
        data={filteredMilestones}
        renderItem={renderMilestoneCard}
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
  addButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#ec4899',
    justifyContent: 'center',
    alignItems: 'center',
  },
  addButtonText: {
    color: '#fff',
    fontSize: 24,
    fontWeight: 'bold',
  },
  filterContainer: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f3f4f6',
  },
  filterTab: {
    marginRight: 12,
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 20,
    backgroundColor: '#f3f4f6',
  },
  filterTabActive: {
    backgroundColor: '#ec4899',
  },
  filterTabText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#6b7280',
  },
  filterTabTextActive: {
    color: '#fff',
  },
  statsBar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#f9fafb',
  },
  stat: {
    flex: 1,
    alignItems: 'center',
  },
  statNumber: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1f2937',
  },
  statLabel: {
    fontSize: 12,
    color: '#6b7280',
    marginTop: 2,
  },
  statDivider: {
    width: 1,
    height: 30,
    backgroundColor: '#e5e7eb',
  },
  listContent: {
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  milestoneCard: {
    marginBottom: 16,
    borderRadius: 12,
    overflow: 'hidden',
    backgroundColor: '#f9fafb',
    borderWidth: 1,
    borderColor: '#f3f4f6',
  },
  milestoneContent: {
    padding: 16,
  },
  milestoneHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  milestoneEmoji: {
    fontSize: 32,
    marginRight: 12,
  },
  milestoneInfo: {
    flex: 1,
  },
  milestoneTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1f2937',
  },
  milestoneDate: {
    fontSize: 12,
    color: '#6b7280',
    marginTop: 2,
  },
  milestoneDescription: {
    fontSize: 14,
    color: '#4b5563',
    lineHeight: 20,
    marginBottom: 12,
  },
  imagesContainer: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 12,
  },
  milestoneImage: {
    width: (width - 32 - 16 - 30) / 3,
    height: (width - 32 - 16 - 30) / 3,
    borderRadius: 8,
  },
  milestoneFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: '#e5e7eb',
  },
  likeButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  likeIcon: {
    fontSize: 16,
  },
  likeCount: {
    fontSize: 12,
    fontWeight: '600',
    color: '#6b7280',
  },
  commentButton: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  commentIcon: {
    fontSize: 16,
  },
  shareButton: {
    marginLeft: 'auto',
  },
  shareIcon: {
    fontSize: 16,
  },
});

export default TimelineScreen;
