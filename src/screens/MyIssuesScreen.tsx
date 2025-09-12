import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  SafeAreaView,
  StatusBar,
  FlatList,
  RefreshControl,
  TextInput,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';

import { RootStackParamList, Issue } from '../types';
import { colors, typography, spacing, shadows } from '../constants/theme';

type NavigationProp = StackNavigationProp<RootStackParamList>;

// Demo issues for Jharkhand user
const userIssues: Issue[] = [
  {
    id: '1',
    title: 'Pothole on Kanke Road',
    description: 'Large pothole near medical college causing vehicle damage',
    category: 'road',
    priority: 'high',
    status: 'in-progress',
    location: {
      latitude: 23.3441,
      longitude: 85.3096,
      address: 'Kanke Road, Ranchi',
    },
    reportedBy: 'user123',
    reportedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
  },
  {
    id: '2',
    title: 'Street Light Not Working',
    description: 'Multiple street lights not working in Upper Bazaar area',
    category: 'lighting',
    priority: 'medium',
    status: 'new',
    location: {
      latitude: 23.3459,
      longitude: 85.3094,
      address: 'Upper Bazaar, Ranchi',
    },
    reportedBy: 'user123',
    reportedAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
  },
  {
    id: '3',
    title: 'Garbage Collection Issue',
    description: 'Garbage not collected for 3 days in Lalpur area',
    category: 'sanitation',
    priority: 'medium',
    status: 'resolved',
    location: {
      latitude: 23.3500,
      longitude: 85.3100,
      address: 'Lalpur, Ranchi',
    },
    reportedBy: 'user123',
    reportedAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
  },
];

const filterOptions = [
  { id: 'all', title: 'सभी', subtitle: 'All', count: userIssues.length },
  { id: 'new', title: 'नई', subtitle: 'New', count: userIssues.filter(i => i.status === 'new').length },
  { id: 'in-progress', title: 'प्रगति में', subtitle: 'In Progress', count: userIssues.filter(i => i.status === 'in-progress').length },
  { id: 'resolved', title: 'हल हुई', subtitle: 'Resolved', count: userIssues.filter(i => i.status === 'resolved').length },
];

export default function MyIssuesScreen() {
  const navigation = useNavigation<NavigationProp>();
  const [issues, setIssues] = useState<Issue[]>(userIssues);
  const [filteredIssues, setFilteredIssues] = useState<Issue[]>(userIssues);
  const [selectedFilter, setSelectedFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    filterIssues();
  }, [selectedFilter, searchQuery, issues]);

  const filterIssues = () => {
    let filtered = issues;

    // Filter by status
    if (selectedFilter !== 'all') {
      filtered = filtered.filter(issue => issue.status === selectedFilter);
    }

    // Filter by search query
    if (searchQuery.trim()) {
      filtered = filtered.filter(issue =>
        issue.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        issue.location.address.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    setFilteredIssues(filtered);
  };

  const onRefresh = async () => {
    setRefreshing(true);
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1000));
    setRefreshing(false);
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'new': return 'time-outline';
      case 'in-progress': return 'construct-outline';
      case 'resolved': return 'checkmark-circle';
      default: return 'help-circle-outline';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'new': return colors.warning;
      case 'in-progress': return colors.primary;
      case 'resolved': return colors.success;
      default: return colors.text.secondary;
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high': return colors.error;
      case 'medium': return colors.warning;
      case 'low': return colors.success;
      default: return colors.text.secondary;
    }
  };

  const formatDate = (date: Date) => {
    const days = Math.floor((Date.now() - date.getTime()) / (1000 * 60 * 60 * 24));
    if (days === 0) return 'आज / Today';
    if (days === 1) return 'कल / Yesterday';
    return `${days} दिन पहले / ${days} days ago`;
  };

  const renderFilterTab = ({ item }: { item: typeof filterOptions[0] }) => (
    <TouchableOpacity
      style={[
        styles.filterTab,
        selectedFilter === item.id ? styles.filterTabActive : {}
      ]}
      onPress={() => setSelectedFilter(item.id)}
      activeOpacity={0.7}
    >
      <Text style={[
        styles.filterTabTitle,
        selectedFilter === item.id ? styles.filterTabTitleActive : {}
      ]}>
        {item.title}
      </Text>
      <Text style={[
        styles.filterTabSubtitle,
        selectedFilter === item.id ? styles.filterTabSubtitleActive : {}
      ]}>
        {item.subtitle}
      </Text>
      <View style={[
        styles.filterTabBadge,
        selectedFilter === item.id ? styles.filterTabBadgeActive : {}
      ]}>
        <Text style={[
          styles.filterTabCount,
          selectedFilter === item.id ? styles.filterTabCountActive : {}
        ]}>
          {item.count}
        </Text>
      </View>
    </TouchableOpacity>
  );

  const renderIssueCard = ({ item }: { item: Issue }) => (
    <TouchableOpacity
      style={styles.issueCard}
      onPress={() => navigation.navigate('IssueDetails', { issueId: item.id })}
      activeOpacity={0.9}
    >
      <View style={styles.issueHeader}>
        <View style={styles.issueMeta}>
          <View style={[styles.statusBadge, { backgroundColor: getStatusColor(item.status) }]}>
            <Ionicons name={getStatusIcon(item.status) as any} size={12} color="white" />
            <Text style={styles.statusText}>{item.status}</Text>
          </View>
          <View style={[styles.priorityBadge, { backgroundColor: getPriorityColor(item.priority) }]}>
            <Text style={styles.priorityText}>{item.priority.toUpperCase()}</Text>
          </View>
        </View>
        <Text style={styles.reportDate}>{formatDate(item.reportedAt)}</Text>
      </View>

      <Text style={styles.issueTitle}>{item.title}</Text>
      <Text style={styles.issueDescription} numberOfLines={2}>{item.description}</Text>

      <View style={styles.issueFooter}>
        <View style={styles.locationContainer}>
          <Ionicons name="location-outline" size={14} color={colors.text.secondary} />
          <Text style={styles.locationText} numberOfLines={1}>{item.location.address}</Text>
        </View>
        <View style={styles.categoryBadge}>
          <Text style={styles.categoryText}>{item.category}</Text>
        </View>
      </View>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor={colors.surface} />
      
      {/* Header */}
      <LinearGradient
        colors={[colors.primary, colors.primaryDark]}
        style={styles.header}
      >
        <View style={styles.headerContent}>
          <TouchableOpacity
            style={styles.headerBackButton}
            onPress={() => navigation.goBack()}
          >
            <Ionicons name="arrow-back" size={24} color="white" />
          </TouchableOpacity>
          
          <View style={styles.headerTitle}>
            <Text style={styles.headerTitleText}>मेरी शिकायतें</Text>
            <Text style={styles.headerSubtitle}>My Issues</Text>
          </View>
          
          <TouchableOpacity 
            style={styles.addButton}
            onPress={() => navigation.navigate('ReportIssue')}
          >
            <Ionicons name="add" size={24} color="white" />
          </TouchableOpacity>
        </View>
      </LinearGradient>

      {/* Search Bar */}
      <View style={styles.searchContainer}>
        <View style={styles.searchWrapper}>
          <Ionicons name="search" size={20} color={colors.text.secondary} />
          <TextInput
            style={styles.searchInput}
            placeholder="खोजें... / Search issues..."
            placeholderTextColor={colors.text.light}
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
          {searchQuery ? (
            <TouchableOpacity onPress={() => setSearchQuery('')}>
              <Ionicons name="close-circle" size={20} color={colors.text.secondary} />
            </TouchableOpacity>
          ) : null}
        </View>
      </View>

      {/* Filter Tabs */}
      <View style={styles.filterSection}>
        <FlatList
          data={filterOptions}
          renderItem={renderFilterTab}
          keyExtractor={(item) => item.id}
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filterTabs}
          style={styles.filterTabsContainer}
        />
      </View>

      {/* Issues List */}
      <View style={styles.listContainer}>
        {filteredIssues.length === 0 ? (
          <View style={styles.emptyState}>
            <View style={styles.emptyIcon}>
              <Ionicons name="document-text-outline" size={48} color={colors.text.light} />
            </View>
            <Text style={styles.emptyTitle}>कोई शिकायत नहीं मिली</Text>
            <Text style={styles.emptySubtitle}>No issues found</Text>
            <TouchableOpacity 
              style={styles.reportButton}
              onPress={() => navigation.navigate('ReportIssue')}
            >
              <Text style={styles.reportButtonText}>नई शिकायत करें / Report New Issue</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <FlatList
            data={filteredIssues}
            renderItem={renderIssueCard}
            keyExtractor={(item) => item.id}
            contentContainerStyle={styles.listContent}
            showsVerticalScrollIndicator={false}
            refreshControl={
              <RefreshControl
                refreshing={refreshing}
                onRefresh={onRefresh}
                colors={[colors.primary]}
                tintColor={colors.primary}
              />
            }
          />
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  header: {
    paddingTop: 50,
    paddingBottom: spacing.lg,
    paddingHorizontal: spacing.lg,
  },
  headerContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  headerBackButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.2)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTitle: {
    flex: 1,
    alignItems: 'center',
  },
  headerTitleText: {
    fontSize: 20,
    fontWeight: '700',
    color: 'white',
    marginBottom: 2,
  },
  headerSubtitle: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.8)',
  },
  addButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.2)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  searchContainer: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    backgroundColor: 'transparent',
  },
  searchWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surfaceVariant,
    borderRadius: 12,
    paddingHorizontal: spacing.md,
    height: 44,
    gap: spacing.sm,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    color: colors.text.primary,
  },
  filterTabsContainer: {
    backgroundColor: 'transparent',
  },
  filterTabs: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.sm,
    gap: spacing.lg,
  },
  filterTab: {
    backgroundColor: colors.surfaceVariant,
    paddingHorizontal: spacing.xs,
    paddingVertical: spacing.xs,
    borderRadius: 6,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.border,
    width: 50,
    height: 50,
    justifyContent: 'center',
  },
  filterTabActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  filterTabTitle: {
    fontSize: 10,
    fontWeight: '600',
    color: colors.text.primary,
    textAlign: 'center',
    marginBottom: 1,
  },
  filterTabTitleActive: {
    color: 'white',
  },
  filterTabSubtitle: {
    fontSize: 8,
    color: colors.text.secondary,
    textAlign: 'center',
    marginBottom: 2,
  },
  filterTabSubtitleActive: {
    color: 'rgba(255,255,255,0.8)',
  },
  filterTabBadge: {
    backgroundColor: colors.surface,
    paddingHorizontal: 4,
    paddingVertical: 1,
    borderRadius: 8,
    minWidth: 16,
    alignItems: 'center',
  },
  filterTabBadgeActive: {
    backgroundColor: 'rgba(255,255,255,0.2)',
  },
  filterTabCount: {
    fontSize: 8,
    fontWeight: '700',
    color: colors.text.primary,
  },
  filterTabCountActive: {
    color: 'white',
  },
  listContainer: {
    flex: 1,
    backgroundColor: colors.background,
  },
  listContent: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.xs,
    paddingBottom: spacing.md,
    gap: spacing.md,
  },
  issueCard: {
    backgroundColor: colors.surface,
    padding: spacing.lg,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.border,
    ...shadows.sm,
  },
  issueHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  issueMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    gap: 4,
  },
  statusText: {
    fontSize: 10,
    fontWeight: '600',
    color: 'white',
    textTransform: 'capitalize',
  },
  priorityBadge: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  priorityText: {
    fontSize: 9,
    fontWeight: '700',
    color: 'white',
  },
  reportDate: {
    fontSize: 11,
    color: colors.text.light,
    fontWeight: '500',
  },
  issueTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.text.primary,
    marginBottom: spacing.xs,
  },
  issueDescription: {
    fontSize: 13,
    color: colors.text.secondary,
    lineHeight: 18,
    marginBottom: spacing.sm,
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
    gap: 4,
  },
  locationText: {
    fontSize: 12,
    color: colors.text.secondary,
    flex: 1,
  },
  categoryBadge: {
    backgroundColor: colors.surfaceVariant,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  categoryText: {
    fontSize: 10,
    color: colors.primary,
    fontWeight: '600',
    textTransform: 'uppercase',
  },
  emptyState: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.lg,
  },
  emptyIcon: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: colors.surfaceVariant,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: spacing.lg,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: colors.text.primary,
    marginBottom: spacing.xs,
    textAlign: 'center',
  },
  emptySubtitle: {
    fontSize: 14,
    color: colors.text.secondary,
    marginBottom: spacing.xl,
    textAlign: 'center',
  },
  reportButton: {
    backgroundColor: colors.primary,
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.md,
    borderRadius: 12,
    ...shadows.md,
  },
  reportButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: 'white',
  },
});