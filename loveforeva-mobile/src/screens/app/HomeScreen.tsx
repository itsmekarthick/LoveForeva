import React, { useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  SafeAreaView,
  TouchableOpacity,
  Dimensions,
} from 'react-native';
import { useSelector, useDispatch } from 'react-redux';
import { AppDispatch, RootState } from '../../redux/store';

const { width } = Dimensions.get('window');

const HomeScreen: React.FC = () => {
  const dispatch = useDispatch<AppDispatch>();
  const { user } = useSelector((state: RootState) => state.user);
  const { couple } = useSelector((state: RootState) => state.couple);

  useEffect(() => {
    // Fetch initial data when component mounts
  }, [dispatch]);

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.greeting}>
            <Text style={styles.greetingText}>
              Hey {user?.first_name || 'there'}! 👋
            </Text>
            {couple && (
              <Text style={styles.coupleText}>
                💕 {couple.user1?.first_name && couple.user2?.first_name
                  ? `${couple.user1.first_name} & ${couple.user2.first_name}`
                  : 'Loading...'}
              </Text>
            )}
          </View>
          <TouchableOpacity style={styles.profileIcon}>
            <Text style={styles.profileIconText}>👤</Text>
          </TouchableOpacity>
        </View>

        {/* Stats */}
        {couple && (
          <View style={styles.statsContainer}>
            <View style={styles.statCard}>
              <Text style={styles.statValue}>{couple.days_together || 0}</Text>
              <Text style={styles.statLabel}>Days Together</Text>
            </View>
            <View style={styles.statCard}>
              <Text style={styles.statValue}>{couple.years_together || 0}</Text>
              <Text style={styles.statLabel}>Years Together</Text>
            </View>
          </View>
        )}

        {/* Quick Actions */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Quick Actions</Text>
          <View style={styles.actionsGrid}>
            <TouchableOpacity style={styles.actionCard}>
              <Text style={styles.actionIcon}>📸</Text>
              <Text style={styles.actionLabel}>New Memory</Text>
              <Text style={styles.actionSubtext}>Add a moment</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.actionCard}>
              <Text style={styles.actionIcon}>🤖</Text>
              <Text style={styles.actionLabel}>Date Ideas</Text>
              <Text style={styles.actionSubtext}>AI suggestions</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.actionCard}>
              <Text style={styles.actionIcon}>🎁</Text>
              <Text style={styles.actionLabel}>Gift Ideas</Text>
              <Text style={styles.actionSubtext}>Find gifts</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.actionCard}>
              <Text style={styles.actionIcon}>💎</Text>
              <Text style={styles.actionLabel}>Proposal</Text>
              <Text style={styles.actionSubtext}>Plan it</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Recent Memories */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Recent Memories</Text>
            <TouchableOpacity>
              <Text style={styles.seeMoreLink}>See All →</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.memoriesContainer}>
            {[1, 2, 3].map((_, index) => (
              <View key={index} style={styles.memoryCard}>
                <View style={styles.memoryImage}>
                  <Text style={styles.memoryPlaceholder}>📸</Text>
                </View>
                <View style={styles.memoryDetails}>
                  <Text style={styles.memoryTitle}>Memory {index + 1}</Text>
                  <Text style={styles.memoryDate}>2 days ago</Text>
                </View>
              </View>
            ))}
          </View>
        </View>

        {/* Upcoming Reminders */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Upcoming Events</Text>
            <TouchableOpacity>
              <Text style={styles.seeMoreLink}>See All →</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.remindersContainer}>
            <View style={styles.reminderCard}>
              <View style={styles.reminderBadge}>
                <Text style={styles.reminderBadgeText}>💕</Text>
              </View>
              <View style={styles.reminderInfo}>
                <Text style={styles.reminderTitle}>Anniversary</Text>
                <Text style={styles.reminderDate}>In 45 days</Text>
              </View>
              <Text style={styles.reminderArrow}>→</Text>
            </View>

            <View style={styles.reminderCard}>
              <View style={styles.reminderBadge}>
                <Text style={styles.reminderBadgeText}>🎂</Text>
              </View>
              <View style={styles.reminderInfo}>
                <Text style={styles.reminderTitle}>Birthday</Text>
                <Text style={styles.reminderDate}>In 23 days</Text>
              </View>
              <Text style={styles.reminderArrow}>→</Text>
            </View>
          </View>
        </View>

        {/* Featured Feature */}
        <View style={styles.section}>
          <View style={styles.featureCard}>
            <Text style={styles.featureIcon}>✨</Text>
            <Text style={styles.featureTitle}>Proposal Planner</Text>
            <Text style={styles.featureDescription}>
              Plan the perfect proposal with our AI-powered checklist and guidance
            </Text>
            <TouchableOpacity style={styles.featureButton}>
              <Text style={styles.featureButtonText}>Start Planning</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingBottom: 60,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 16,
    marginBottom: 24,
  },
  greeting: {
    flex: 1,
  },
  greetingText: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1f2937',
    marginBottom: 4,
  },
  coupleText: {
    fontSize: 14,
    color: '#6b7280',
  },
  profileIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#f3f4f6',
    justifyContent: 'center',
    alignItems: 'center',
  },
  profileIconText: {
    fontSize: 24,
  },
  statsContainer: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 24,
  },
  statCard: {
    flex: 1,
    backgroundColor: '#fce7f3',
    paddingVertical: 16,
    paddingHorizontal: 12,
    borderRadius: 12,
    alignItems: 'center',
  },
  statValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#ec4899',
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 12,
    color: '#6b7280',
  },
  section: {
    marginBottom: 24,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1f2937',
  },
  seeMoreLink: {
    fontSize: 14,
    color: '#ec4899',
    fontWeight: '500',
  },
  actionsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  actionCard: {
    width: (width - 16 * 2 - 12) / 2,
    backgroundColor: '#f9fafb',
    paddingVertical: 16,
    paddingHorizontal: 12,
    borderRadius: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#f3f4f6',
  },
  actionIcon: {
    fontSize: 32,
    marginBottom: 8,
  },
  actionLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1f2937',
  },
  actionSubtext: {
    fontSize: 12,
    color: '#6b7280',
    marginTop: 4,
  },
  memoriesContainer: {
    gap: 12,
  },
  memoryCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f9fafb',
    borderRadius: 12,
    overflow: 'hidden',
  },
  memoryImage: {
    width: 80,
    height: 80,
    backgroundColor: '#f3f4f6',
    justifyContent: 'center',
    alignItems: 'center',
  },
  memoryPlaceholder: {
    fontSize: 32,
  },
  memoryDetails: {
    flex: 1,
    paddingHorizontal: 12,
  },
  memoryTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1f2937',
  },
  memoryDate: {
    fontSize: 12,
    color: '#6b7280',
    marginTop: 2,
  },
  remindersContainer: {
    gap: 12,
  },
  reminderCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f9fafb',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#f3f4f6',
  },
  reminderBadge: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#fce7f3',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  reminderBadgeText: {
    fontSize: 20,
  },
  reminderInfo: {
    flex: 1,
  },
  reminderTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1f2937',
  },
  reminderDate: {
    fontSize: 12,
    color: '#6b7280',
    marginTop: 2,
  },
  reminderArrow: {
    fontSize: 18,
    color: '#ec4899',
  },
  featureCard: {
    backgroundColor: 'linear-gradient(135deg, #ec4899, #f472b6)',
    paddingVertical: 24,
    paddingHorizontal: 20,
    borderRadius: 16,
    alignItems: 'center',
  },
  featureIcon: {
    fontSize: 48,
    marginBottom: 16,
  },
  featureTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 8,
    textAlign: 'center',
  },
  featureDescription: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.9)',
    textAlign: 'center',
    marginBottom: 16,
  },
  featureButton: {
    backgroundColor: '#fff',
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 8,
  },
  featureButtonText: {
    color: '#ec4899',
    fontWeight: '600',
    fontSize: 14,
  },
});

export default HomeScreen;
