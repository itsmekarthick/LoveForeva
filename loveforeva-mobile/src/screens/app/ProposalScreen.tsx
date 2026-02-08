import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  TouchableOpacity,
  ScrollView,
  FlatList,
  Dimensions,
} from 'react-native';
import { useSelector } from 'react-redux';
import { RootState } from '../../redux/store';

const { width } = Dimensions.get('window');

interface ChecklistItem {
  id: string;
  title: string;
  description?: string;
  completed: boolean;
  category: 'venue' | 'ring' | 'plan' | 'other';
}

const ProposalScreen: React.FC = () => {
  const { couple } = useSelector((state: RootState) => state.couple);
  const [proposal, setProposal] = useState({
    title: 'The Proposal',
    stage: 'planning',
    progress: 45,
    budget: 5000,
    plannedDate: 'June 15, 2026',
    completed: false,
  });

  const [checklistItems, setChecklistItems] = useState<ChecklistItem[]>([
    {
      id: '1',
      title: 'Choose the Ring',
      description: 'Find the perfect engagement ring',
      completed: false,
      category: 'ring',
    },
    {
      id: '2',
      title: 'Scout Venue',
      description: 'Find the perfect proposal location',
      completed: true,
      category: 'venue',
    },
    {
      id: '3',
      title: 'Plan the Moment',
      description: 'Create the proposal plan and timing',
      completed: false,
      category: 'plan',
    },
    {
      id: '4',
      title: 'Arrange Photos',
      description: 'Hire photographer or arrange shots',
      completed: false,
      category: 'other',
    },
    {
      id: '5',
      title: 'Reserve Restaurant',
      description: 'Book dinner after the proposal',
      completed: true,
      category: 'venue',
    },
  ]);

  const handleToggleChecklistItem = (id: string) => {
    setChecklistItems((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, completed: !item.completed } : item
      )
    );
  };

  const completedCount = checklistItems.filter((item) => item.completed).length;
  const progressPercentage = Math.round((completedCount / checklistItems.length) * 100);

  const getCategoryIcon = (category: ChecklistItem['category']) => {
    switch (category) {
      case 'ring':
        return '💍';
      case 'venue':
        return '📍';
      case 'plan':
        return '📋';
      default:
        return '✓';
    }
  };

  const getCategoryColor = (category: ChecklistItem['category']) => {
    switch (category) {
      case 'ring':
        return '#fce7f3';
      case 'venue':
        return '#dbeafe';
      case 'plan':
        return '#fef3c7';
      default:
        return '#f3f4f6';
    }
  };

  const renderChecklist = ({ item }: { item: ChecklistItem }) => (
    <TouchableOpacity
      style={styles.checklistItem}
      onPress={() => handleToggleChecklistItem(item.id)}
    >
      <View
        style={[
          styles.checkbox,
          item.completed && styles.checkboxCompleted,
        ]}
      >
        {item.completed && <Text style={styles.checkmark}>✓</Text>}
      </View>

      <View style={styles.itemContent}>
        <Text
          style={[
            styles.itemTitle,
            item.completed && styles.itemTitleCompleted,
          ]}
        >
          {item.title}
        </Text>
        {item.description && (
          <Text style={styles.itemDescription}>{item.description}</Text>
        )}
      </View>

      <View
        style={[
          styles.categoryBadge,
          { backgroundColor: getCategoryColor(item.category) },
        ]}
      >
        <Text style={styles.categoryIcon}>{getCategoryIcon(item.category)}</Text>
      </View>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>Proposal Planner</Text>
          <Text style={styles.subtitle}>💎 Plan the perfect moment</Text>
        </View>

        {/* Proposal Overview Card */}
        <View style={styles.overviewCard}>
          <View style={styles.overviewHeader}>
            <View>
              <Text style={styles.stageBadge}>{proposal.stage.toUpperCase()}</Text>
              <Text style={styles.proposalTitle}>{proposal.title}</Text>
            </View>
            <Text style={styles.emoji}>💒</Text>
          </View>

          <View style={styles.dateContainer}>
            <Text style={styles.dateLabel}>Planned Date</Text>
            <Text style={styles.dateValue}>{proposal.plannedDate}</Text>
          </View>

          <View style={styles.progressContainer}>
            <Text style={styles.progressLabel}>Progress</Text>
            <View style={styles.progressBar}>
              <View
                style={[
                  styles.progressFill,
                  { width: `${progressPercentage}%` },
                ]}
              />
            </View>
            <Text style={styles.progressPercent}>{progressPercentage}%</Text>
          </View>

          <View style={styles.budgetContainer}>
            <View style={styles.budgetItem}>
              <Text style={styles.budgetLabel}>Budget</Text>
              <Text style={styles.budgetValue}>${proposal.budget}</Text>
            </View>
            <View style={styles.budgetDivider} />
            <View style={styles.budgetItem}>
              <Text style={styles.budgetLabel}>Checklist</Text>
              <Text style={styles.budgetValue}>
                {completedCount}/{checklistItems.length}
              </Text>
            </View>
          </View>
        </View>

        {/* Action Buttons */}
        <View style={styles.actionButtons}>
          <TouchableOpacity style={styles.actionButton}>
            <Text style={styles.actionButtonIcon}>💬</Text>
            <View style={styles.actionButtonContent}>
              <Text style={styles.actionButtonTitle}>Get Ideas</Text>
              <Text style={styles.actionButtonSubtitle}>AI suggestions</Text>
            </View>
          </TouchableOpacity>

          <TouchableOpacity style={styles.actionButton}>
            <Text style={styles.actionButtonIcon}>🛍️</Text>
            <View style={styles.actionButtonContent}>
              <Text style={styles.actionButtonTitle}>Find Ring</Text>
              <Text style={styles.actionButtonSubtitle}>Ring shopping</Text>
            </View>
          </TouchableOpacity>
        </View>

        {/* Checklist */}
        <View style={styles.checklistSection}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Planning Checklist</Text>
            <Text style={styles.sectionSubtitle}>
              {completedCount}/{checklistItems.length} completed
            </Text>
          </View>

          <FlatList
            data={checklistItems}
            renderItem={renderChecklist}
            keyExtractor={(item) => item.id}
            scrollEnabled={false}
            contentContainerStyle={styles.checklistContent}
          />
        </View>

        {/* Tips Section */}
        <View style={styles.tipsSection}>
          <Text style={styles.sectionTitle}>Pro Tips</Text>
          <View style={styles.tipCard}>
            <Text style={styles.tipIcon}>💡</Text>
            <View style={styles.tipContent}>
              <Text style={styles.tipTitle}>Choose the Right Moment</Text>
              <Text style={styles.tipText}>
                Pick a time when your partner is relaxed and happy
              </Text>
            </View>
          </View>

          <View style={styles.tipCard}>
            <Text style={styles.tipIcon}>📸</Text>
            <View style={styles.tipContent}>
              <Text style={styles.tipTitle}>Capture the Moment</Text>
              <Text style={styles.tipText}>
                Hire a photographer to capture your special moment
              </Text>
            </View>
          </View>

          <View style={styles.tipCard}>
            <Text style={styles.tipIcon}>🎭</Text>
            <View style={styles.tipContent}>
              <Text style={styles.tipTitle}>Keep It a Secret</Text>
              <Text style={styles.tipText}>
                The surprise is what makes it truly special
              </Text>
            </View>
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
    paddingVertical: 12,
  },
  header: {
    marginBottom: 20,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#1f2937',
  },
  subtitle: {
    fontSize: 15,
    color: '#6b7280',
    marginTop: 4,
  },
  overviewCard: {
    backgroundColor: '#f9fafb',
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
    borderWidth: 2,
    borderColor: '#fce7f3',
  },
  overviewHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 16,
  },
  stageBadge: {
    backgroundColor: '#ec4899',
    color: '#fff',
    paddingVertical: 4,
    paddingHorizontal: 10,
    borderRadius: 8,
    fontSize: 10,
    fontWeight: 'bold',
    alignSelf: 'flex-start',
    marginBottom: 8,
  },
  proposalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1f2937',
  },
  emoji: {
    fontSize: 40,
  },
  dateContainer: {
    marginBottom: 16,
  },
  dateLabel: {
    fontSize: 12,
    color: '#6b7280',
    marginBottom: 4,
  },
  dateValue: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1f2937',
  },
  progressContainer: {
    marginBottom: 16,
  },
  progressLabel: {
    fontSize: 12,
    color: '#6b7280',
    marginBottom: 6,
  },
  progressBar: {
    height: 8,
    backgroundColor: '#e5e7eb',
    borderRadius: 4,
    overflow: 'hidden',
    marginBottom: 6,
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#ec4899',
  },
  progressPercent: {
    fontSize: 12,
    fontWeight: '600',
    color: '#ec4899',
  },
  budgetContainer: {
    flexDirection: 'row',
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: '#e5e7eb',
  },
  budgetItem: {
    flex: 1,
  },
  budgetLabel: {
    fontSize: 12,
    color: '#6b7280',
    marginBottom: 4,
  },
  budgetValue: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1f2937',
  },
  budgetDivider: {
    width: 1,
    backgroundColor: '#e5e7eb',
    marginHorizontal: 16,
  },
  actionButtons: {
    gap: 12,
    marginBottom: 20,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f3f4f6',
    borderRadius: 12,
    padding: 16,
  },
  actionButtonIcon: {
    fontSize: 28,
    marginRight: 12,
  },
  actionButtonContent: {
    flex: 1,
  },
  actionButtonTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1f2937',
  },
  actionButtonSubtitle: {
    fontSize: 12,
    color: '#6b7280',
    marginTop: 2,
  },
  checklistSection: {
    marginBottom: 20,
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
  sectionSubtitle: {
    fontSize: 13,
    color: '#6b7280',
  },
  checklistContent: {
    gap: 12,
  },
  checklistItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f9fafb',
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: '#f3f4f6',
  },
  checkbox: {
    width: 24,
    height: 24,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: '#d1d5db',
    marginRight: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  checkboxCompleted: {
    backgroundColor: '#10b981',
    borderColor: '#10b981',
  },
  checkmark: {
    color: '#fff',
    fontSize: 14,
    fontWeight: 'bold',
  },
  itemContent: {
    flex: 1,
  },
  itemTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1f2937',
  },
  itemTitleCompleted: {
    color: '#9ca3af',
    textDecorationLine: 'line-through',
  },
  itemDescription: {
    fontSize: 12,
    color: '#6b7280',
    marginTop: 2,
  },
  categoryBadge: {
    width: 32,
    height: 32,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  categoryIcon: {
    fontSize: 16,
  },
  tipsSection: {
    marginBottom: 24,
  },
  tipCard: {
    flexDirection: 'row',
    backgroundColor: '#f9fafb',
    borderRadius: 12,
    padding: 16,
    marginTop: 12,
    borderWidth: 1,
    borderColor: '#f3f4f6',
  },
  tipIcon: {
    fontSize: 24,
    marginRight: 12,
  },
  tipContent: {
    flex: 1,
  },
  tipTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#1f2937',
  },
  tipText: {
    fontSize: 12,
    color: '#6b7280',
    marginTop: 4,
  },
});

export default ProposalScreen;
