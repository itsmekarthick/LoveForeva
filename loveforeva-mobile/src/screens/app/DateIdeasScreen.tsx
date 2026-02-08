import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  SafeAreaView,
  TouchableOpacity,
  TextInput,
  ActivityIndicator,
  Dimensions,
  FlatList,
} from 'react-native';
import { useSelector } from 'react-redux';
import { RootState } from '../../redux/store';

const { width } = Dimensions.get('window');

interface DateIdea {
  id: string;
  title: string;
  description: string;
  budget: number;
  duration: string;
  location?: string;
  activities: string[];
  rating?: number;
  saved?: boolean;
}

const DateIdeasScreen: React.FC = () => {
  const { couple } = useSelector((state: RootState) => state.couple);
  const [loading, setLoading] = useState(false);
  const [dateIdeas, setDateIdeas] = useState<DateIdea[]>([
    {
      id: '1',
      title: 'Sunset Picnic at the Beach',
      description: 'Pack a picnic basket with your favorite snacks and watch the sunset together',
      budget: 50,
      duration: '3 hours',
      location: 'Beach',
      activities: ['Picnic', 'Photography', 'Sunset'],
      rating: 4.8,
      saved: false,
    },
    {
      id: '2',
      title: 'Cooking Class Adventure',
      description: 'Learn to cook a new cuisine together in a fun, interactive class',
      budget: 80,
      duration: '2.5 hours',
      location: 'Cooking Studio',
      activities: ['Cooking', 'Learning', 'Tasting'],
      rating: 4.6,
      saved: true,
    },
    {
      id: '3',
      title: 'Hiking Trail with Lookout',
      description: 'Explore nature on a scenic hiking trail with amazing views',
      budget: 0,
      duration: '4 hours',
      location: 'Mountain Trail',
      activities: ['Hiking', 'Nature', 'Photography'],
      rating: 4.7,
      saved: false,
    },
  ]);

  const [filter, setFilter] = useState<'all' | 'saved' | 'budget'>('all');
  const [budgetFilter, setBudgetFilter] = useState(500);

  const handleGenerateIdeas = async () => {
    setLoading(true);
    try {
      // API call to generate new date ideas
      // const response = await api.post('/dates/generate-ideas', {
      //   couple_id: couple.id,
      // });
      // setDateIdeas([...dateIdeas, ...response.data]);

      // Simulate API call
      await new Promise((resolve) => setTimeout(resolve, 2000));
      alert('Generated 3 new date ideas!');
    } catch (error) {
      console.error('Error generating ideas:', error);
      alert('Failed to generate ideas. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleSaveIdea = (id: string) => {
    setDateIdeas((prev) =>
      prev.map((idea) =>
        idea.id === id ? { ...idea, saved: !idea.saved } : idea
      )
    );
  };

  const filteredIdeas = dateIdeas.filter((idea) => {
    if (filter === 'saved') return idea.saved;
    if (filter === 'budget') return idea.budget <= budgetFilter;
    return true;
  });

  const renderDateCard = ({ item }: { item: DateIdea }) => (
    <TouchableOpacity style={styles.dateCard}>
      <View style={styles.cardHeader}>
        <View style={styles.cardTitleContainer}>
          <Text style={styles.dateTitle}>{item.title}</Text>
          {item.location && (
            <Text style={styles.location}>📍 {item.location}</Text>
          )}
        </View>
        <TouchableOpacity
          style={styles.saveButton}
          onPress={() => handleSaveIdea(item.id)}
        >
          <Text style={styles.saveIcon}>{item.saved ? '❤️' : '🤍'}</Text>
        </TouchableOpacity>
      </View>

      <Text style={styles.description}>{item.description}</Text>

      <View style={styles.tagsContainer}>
        {item.activities.map((activity, idx) => (
          <View key={idx} style={styles.tag}>
            <Text style={styles.tagText}>{activity}</Text>
          </View>
        ))}
      </View>

      <View style={styles.cardFooter}>
        <View style={styles.footerItem}>
          <Text style={styles.footerLabel}>Budget</Text>
          <Text style={styles.footerValue}>
            {item.budget === 0 ? 'Free' : `$${item.budget}`}
          </Text>
        </View>

        <View style={styles.footerDivider} />

        <View style={styles.footerItem}>
          <Text style={styles.footerLabel}>Duration</Text>
          <Text style={styles.footerValue}>{item.duration}</Text>
        </View>

        <View style={styles.footerDivider} />

        <View style={styles.footerItem}>
          <Text style={styles.footerLabel}>Rating</Text>
          <Text style={styles.footerValue}>
            {'⭐'.repeat(Math.floor(item.rating || 4))}
          </Text>
        </View>
      </View>

      <TouchableOpacity style={styles.viewButton}>
        <Text style={styles.viewButtonText}>View Details</Text>
      </TouchableOpacity>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>Date Ideas</Text>
        <TouchableOpacity
          style={[styles.generateButton, loading && styles.generateButtonLoading]}
          onPress={handleGenerateIdeas}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color="#fff" size="small" />
          ) : (
            <Text style={styles.generateButtonText}>✨ Generate</Text>
          )}
        </TouchableOpacity>
      </View>

      {/* Filters */}
      <View style={styles.filterContainer}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.filterScroll}
        >
          <TouchableOpacity
            style={[
              styles.filterButton,
              filter === 'all' && styles.filterButtonActive,
            ]}
            onPress={() => setFilter('all')}
          >
            <Text
              style={[
                styles.filterButtonText,
                filter === 'all' && styles.filterButtonTextActive,
              ]}
            >
              All Ideas
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.filterButton,
              filter === 'saved' && styles.filterButtonActive,
            ]}
            onPress={() => setFilter('saved')}
          >
            <Text
              style={[
                styles.filterButtonText,
                filter === 'saved' && styles.filterButtonTextActive,
              ]}
            >
              Saved
            </Text>
          </TouchableOpacity>

          <View style={styles.budgetFilterContainer}>
            <Text style={styles.budgetLabel}>Max: ${budgetFilter}</Text>
            <View style={styles.budgetSlider}>
              <TouchableOpacity
                onPress={() => setBudgetFilter(Math.max(0, budgetFilter - 100))}
              >
                <Text style={styles.sliderButton}>−</Text>
              </TouchableOpacity>
              <View style={styles.sliderTrack} />
              <TouchableOpacity
                onPress={() => setBudgetFilter(budgetFilter + 100)}
              >
                <Text style={styles.sliderButton}>+</Text>
              </TouchableOpacity>
            </View>
          </View>
        </ScrollView>
      </View>

      {/* Date Ideas List */}
      <FlatList
        data={filteredIdeas}
        renderItem={renderDateCard}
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
    paddingHorizontal: 16,
    borderRadius: 8,
  },
  generateButtonLoading: {
    opacity: 0.7,
  },
  generateButtonText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 14,
  },
  filterContainer: {
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f3f4f6',
  },
  filterScroll: {
    paddingHorizontal: 16,
  },
  filterButton: {
    paddingVertical: 8,
    paddingHorizontal: 16,
    marginRight: 12,
    borderRadius: 20,
    backgroundColor: '#f3f4f6',
  },
  filterButtonActive: {
    backgroundColor: '#ec4899',
  },
  filterButtonText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#6b7280',
  },
  filterButtonTextActive: {
    color: '#fff',
  },
  budgetFilterContainer: {
    paddingHorizontal: 12,
    justifyContent: 'center',
  },
  budgetLabel: {
    fontSize: 12,
    color: '#6b7280',
    marginBottom: 4,
  },
  budgetSlider: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  sliderButton: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#f3f4f6',
    textAlign: 'center',
    lineHeight: 24,
    fontSize: 16,
  },
  sliderTrack: {
    width: 2,
    height: 4,
    backgroundColor: '#d1d5db',
  },
  listContent: {
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  dateCard: {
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
  cardTitleContainer: {
    flex: 1,
    marginRight: 12,
  },
  dateTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1f2937',
  },
  location: {
    fontSize: 12,
    color: '#6b7280',
    marginTop: 4,
  },
  saveButton: {
    padding: 8,
  },
  saveIcon: {
    fontSize: 20,
  },
  description: {
    fontSize: 14,
    color: '#4b5563',
    lineHeight: 20,
    marginBottom: 12,
  },
  tagsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 12,
  },
  tag: {
    backgroundColor: '#fce7f3',
    paddingVertical: 4,
    paddingHorizontal: 10,
    borderRadius: 12,
  },
  tagText: {
    fontSize: 12,
    color: '#ec4899',
    fontWeight: '500',
  },
  cardFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderTopWidth: 1,
    borderTopColor: '#e5e7eb',
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
    marginBottom: 12,
  },
  footerItem: {
    flex: 1,
    alignItems: 'center',
  },
  footerLabel: {
    fontSize: 11,
    color: '#6b7280',
  },
  footerValue: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1f2937',
    marginTop: 2,
  },
  footerDivider: {
    width: 1,
    height: 30,
    backgroundColor: '#e5e7eb',
    marginHorizontal: 8,
  },
  viewButton: {
    backgroundColor: '#ec4899',
    paddingVertical: 10,
    borderRadius: 8,
    alignItems: 'center',
  },
  viewButtonText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 14,
  },
});

export default DateIdeasScreen;
