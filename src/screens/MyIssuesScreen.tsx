import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  SafeAreaView,
  StatusBar,
  FlatList,
  RefreshControl,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';

import { RootStackParamList, Issue } from '../types';
import { colors, typography, spacing, shadows } from '../constants/theme';
import { categories } from '../constants/categories';

type NavigationProp = StackNavigationProp<RootStackParamList>;

const myIssues: Issue[] = [
  {
    id: '1',
    title: 'Pothole on Main Street',
    description: 'Large pothole causing traffic issues near the intersection',
    category: 'road',
    priority: 'high',
    status: 'in-progress',
    location: { latitude: 40.7128, longitude: -74.0060, address: 'Main St & 5th Ave' },
    reportedBy: 'user123',
    reportedAt: new Date(Date.now() - 2 * 60 * 60 * 1000),
  },
  {
    id: '2',
    title: 'Broken Street Light',
    description: 'Street light has been flickering and now completely out',
    category: 'lighting',
    priority: 'medium',
    status: 'new',
    location: { latitude: 40.7260, longitude: -73.9960, address: 'Park Avenue' },
    reportedBy: 'user123',
    reportedAt: new Date(Date.now() - 24 * 60 * 60 * 1000),
  },
  {
    id: '3',
    title: 'Overflowing Trash Bin',
    description: 'Public trash bin overflowing for several days',
    category: 'sanitation',
    priority: 'low',
    status: 'resolved',
    location: { latitude: 40.7080, longitude: -74.0180, address: 'City Center Plaza' },
    reportedBy: 'user123',
    reportedAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
  },
];

export default function MyIssuesScreen() {
  const navigation = useNavigation<NavigationProp>();
  const [refreshing, setRefreshing] = useState(false);
  const [filter, setFilter] = useState<'all' | 'new' | 'in-progress' | 'resolved'>('all');

  const filteredIssues = myIssues.filter(issue => 
    filter === 'all' || issue.status === filter
  );

  const onRefresh = () => {
    setRefreshing(true);
    setTimeout(() => setRefreshing(false), 1000);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'new': return colors.error;
      case 'in-progress': return colors.warning;
      case 'resolved': return colors.success;
      default: return colors.text.light;
    }
  };

  const getTimeAgo = (date: Date) => {
    const hours = Math.floor((Date.now() - date.getTime()) / (1000 * 60 * 60));
    if (hours < 1) return 'Just now';
    if (hours < 24) return `${hours}h ago`;
    const days = Math.floor(hours / 24);
    return `${days}d ago`;
  };

  const renderIssue = ({ item }: { item: Issue }) => {
    const category = categories.find(cat => cat.id === item.category);
    
    return (
      <TouchableOpacity
        style={styles.issueCard}
        onPress={() => navigation.navigate('IssueDetails', { issueId: item.id })}
      >
        <View style={styles.issueHeader}>
          <View style={styles.categoryContainer}>
            <Text style={styles.categoryEmoji}>{category?.icon}</Text>
            <Text style={styles.categoryName}>{category?.name}</Text>
          </View>
          <View style={[styles.statusBadge, { backgroundColor: getStatusColor(item.status) }]}>
            <Text style={styles.statusText}>{item.status}</Text>
          </View>
        </View>
        
        <Text style={styles.issueTitle}>{item.title}</Text>
        <Text style={styles.issueDescription} numberOfLines={2}>
          {item.description}
        </Text>
        
        <View style={styles.issueFooter}>
          <View style={styles.locationContainer}>
            <Ionicons name="location-outline" size={14} color={colors.text.secondary} />
            <Text style={styles.locationText}>{item.location.address}</Text>
          </View>
          <Text style={styles.timeText}>{getTimeAgo(item.reportedAt)}</Text>
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor={colors.background} />
      
      <View style={styles.header}>
        <Text style={styles.title}>My Issues</Text>
        <TouchableOpacity 
          style={styles.addButton}
          onPress={() => navigation.navigate('ReportIssue')}
        >
          <Ionicons name="add" size={24} color={colors.surface} />
        </TouchableOpacity>
      </View>

      {/* Filter Tabs */}
      <View style={styles.filterContainer}>
        {['all', 'new', 'in-progress', 'resolved'].map((status) => (
          <TouchableOpacity
            key={status}
            style={[
              styles.filterTab,
              filter === status && styles.filterTabActive,
            ]}
            onPress={() => setFilter(status as any)}
          >
            <Text style={[
              styles.filterText,
              filter === status && styles.filterTextActive,
            ]}>
              {status === 'all' ? 'All' : status.charAt(0).toUpperCase() + status.slice(1).replace('-', ' ')}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Issues List */}
      <FlatList
        data={filteredIssues}
        renderItem={renderIssue}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={colors.primary}
          />
        }
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyTitle}>No issues found</Text>
            <Text style={styles.emptyText}>
              {filter === 'all' 
                ? "You haven't reported any issues yet"
                : `No ${filter.replace('-', ' ')} issues`
              }
            </Text>
            {filter === 'all' && (
              <TouchableOpacity
                style={styles.reportButton}
                onPress={() => navigation.navigate('ReportIssue')}
              >
                <Text style={styles.reportButtonText}>Report First Issue</Text>
              </TouchableOpacity>
            )}
          </View>
        }
        showsVerticalScrollIndicator={false}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: spacing.lg,
    backgroundColor: colors.surface,
    ...shadows.sm,
  },
  title: {
    fontSize: typography.fontSizes.xxl,
    fontWeight: typography.fontWeights.bold,
    color: colors.text.primary,
  },
  addButton: {
    backgroundColor: colors.primary,
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  filterContainer: {
    flexDirection: 'row',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    backgroundColor: colors.surface,
  },
  filterTab: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    marginRight: spacing.sm,
    borderRadius: 20,
    backgroundColor: colors.background,
  },
  filterTabActive: {
    backgroundColor: colors.primary,
  },
  filterText: {
    fontSize: typography.fontSizes.sm,
    color: colors.text.secondary,
    fontWeight: typography.fontWeights.medium,
  },
  filterTextActive: {
    color: colors.surface,
  },
  listContent: {
    padding: spacing.lg,
  },
  issueCard: {
    backgroundColor: colors.surface,
    padding: spacing.md,
    borderRadius: 12,
    marginBottom: spacing.md,
    ...shadows.sm,
  },
  issueHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  categoryContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  categoryEmoji: {
    fontSize: 16,
    marginRight: spacing.xs,
  },
  categoryName: {
    fontSize: typography.fontSizes.sm,
    color: colors.text.secondary,
    fontWeight: typography.fontWeights.medium,
  },
  statusBadge: {
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: 12,
  },
  statusText: {
    fontSize: typography.fontSizes.xs,
    color: colors.surface,
    fontWeight: typography.fontWeights.semibold,
    textTransform: 'uppercase',
  },
  issueTitle: {
    fontSize: typography.fontSizes.lg,
    fontWeight: typography.fontWeights.semibold,
    color: colors.text.primary,
    marginBottom: spacing.xs,
  },
  issueDescription: {
    fontSize: typography.fontSizes.md,
    color: colors.text.secondary,
    lineHeight: 20,
    marginBottom: spacing.md,
  },
  issueFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  locationContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  locationText: {
    fontSize: typography.fontSizes.sm,
    color: colors.text.secondary,
    marginLeft: spacing.xs,
    flex: 1,
  },
  timeText: {
    fontSize: typography.fontSizes.sm,
    color: colors.text.light,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingTop: 100,
  },
  emptyTitle: {
    fontSize: typography.fontSizes.xl,
    fontWeight: typography.fontWeights.semibold,
    color: colors.text.primary,
    marginBottom: spacing.sm,
  },
  emptyText: {
    fontSize: typography.fontSizes.md,
    color: colors.text.secondary,
    textAlign: 'center',
    marginBottom: spacing.xl,
  },
  reportButton: {
    backgroundColor: colors.primary,
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.md,
    borderRadius: 12,
  },
  reportButtonText: {
    fontSize: typography.fontSizes.md,
    fontWeight: typography.fontWeights.semibold,
    color: colors.surface,
  },
});