import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  SafeAreaView,
  StatusBar,
  ScrollView,
  Image,
  FlatList,
  Dimensions,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';

import { RootStackParamList, Issue } from '../types';
import { colors, typography, spacing, shadows } from '../constants/theme';
import { categories } from '../constants/categories';
import ApiService from '../services/api';

type NavigationProp = StackNavigationProp<RootStackParamList>;

const { width } = Dimensions.get('window');

// Mock data
const recentIssues: Issue[] = [
  {
    id: '1',
    title: 'Pothole on Main Street',
    description: 'Large pothole causing traffic issues',
    category: 'road',
    priority: 'high',
    status: 'new',
    location: {
      latitude: 40.7128,
      longitude: -74.0060,
      address: 'Main St & 5th Ave',
    },
    reportedBy: 'user123',
    reportedAt: new Date(Date.now() - 2 * 60 * 60 * 1000),
  },
  {
    id: '2',
    title: 'Broken Street Light',
    description: 'Street light not working for 3 days',
    category: 'lighting',
    priority: 'medium',
    status: 'in-progress',
    location: {
      latitude: 40.7260,
      longitude: -73.9960,
      address: 'Park Avenue',
    },
    reportedBy: 'user456',
    reportedAt: new Date(Date.now() - 5 * 60 * 60 * 1000),
  },
];

export default function HomeScreen() {
  const navigation = useNavigation<NavigationProp>();
  const [userName, setUserName] = useState('User');
  const [recentIssues, setRecentIssues] = useState<Issue[]>([]);
  const [stats, setStats] = useState({
    totalIssues: 0,
    resolvedIssues: 0,
    weeklyIssues: 0,
    userIssues: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      // Load user issues for recent activity
      const userIssues = await ApiService.getUserIssues();
      setRecentIssues(userIssues.slice(0, 3)); // Show latest 3

      // Load overall stats
      const statsData = await ApiService.getStats();
      setStats({
        totalIssues: statsData.totalIssues,
        resolvedIssues: statsData.resolvedIssues,
        weeklyIssues: 47, // This week's issues (you can add this to backend)
        userIssues: statsData.userIssues || userIssues.length,
      });

      // Try to get user profile for name
      try {
        const profile = await ApiService.getUserProfile();
        setUserName(profile.name);
      } catch (error) {
        // User might not be logged in, that's okay
      }
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCategoryPress = (categoryId: string) => {
    navigation.navigate('ReportIssue');
  };

  const handleIssuePress = (issueId: string) => {
    navigation.navigate('IssueDetails', { issueId });
  };

  const renderRecentIssue = ({ item }: { item: Issue }) => {
    const category = categories.find(cat => cat.id === item.category);
    return (
      <TouchableOpacity
        style={styles.issueCard}
        onPress={() => handleIssuePress(item.id)}
      >
        <View style={styles.issueHeader}>
          <View style={styles.issueCategory}>
            <Text style={styles.issueCategoryEmoji}>{category?.icon}</Text>
            <Text style={styles.issueCategoryText}>{category?.name}</Text>
          </View>
          <View style={[styles.statusBadge, { backgroundColor: getStatusColor(item.status) }]}>
            <Text style={styles.statusText}>{item.status}</Text>
          </View>
        </View>
        <Text style={styles.issueTitle}>{item.title}</Text>
        <Text style={styles.issueLocation}>📍 {item.location.address}</Text>
        <Text style={styles.issueTime}>{getTimeAgo(item.reportedAt)}</Text>
      </TouchableOpacity>
    );
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'new': return '#616161';
      case 'in-progress': return '#757575';
      case 'resolved': return '#424242';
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

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor={colors.background} />
      
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.greeting}>Good morning</Text>
            <Text style={styles.userName}>{userName}</Text>
          </View>
          <TouchableOpacity 
            style={styles.profileButton}
            onPress={() => navigation.navigate('Profile')}
          >
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>JD</Text>
            </View>
          </TouchableOpacity>
        </View>

        {/* Quick Actions */}
        <View style={styles.quickActions}>
          <TouchableOpacity
            style={styles.primaryAction}
            onPress={() => navigation.navigate('ReportIssue')}
          >
            <View style={styles.actionIcon}>
              <Ionicons name="add" size={20} color={colors.surface} />
            </View>
            <Text style={styles.actionText}>Report Issue</Text>
          </TouchableOpacity>
        </View>
        
        <View style={styles.secondaryActions}>
          <TouchableOpacity 
            style={styles.secondaryAction}
            onPress={() => navigation.navigate('SearchIssues')}
          >
            <Ionicons name="search-outline" size={18} color={colors.text.secondary} />
            <Text style={styles.secondaryActionText}>Search Issues</Text>
          </TouchableOpacity>
          
          <TouchableOpacity 
            style={styles.secondaryAction}
            onPress={() => navigation.navigate('MapView', { showNearby: true })}
          >
            <Ionicons name="location-outline" size={18} color={colors.text.secondary} />
            <Text style={styles.secondaryActionText}>Issues Near Me</Text>
          </TouchableOpacity>
        </View>

        {/* Stats */}
        <View style={styles.statsSection}>
          <Text style={styles.sectionTitle}>Overview</Text>
          <View style={styles.statsContainer}>
            <View style={styles.statCard}>
              <Text style={styles.statValue}>{loading ? '...' : stats.totalIssues.toLocaleString()}</Text>
              <Text style={styles.statLabel}>Total Issues</Text>
            </View>
            <View style={styles.statCard}>
              <Text style={styles.statValue}>{loading ? '...' : stats.resolvedIssues.toLocaleString()}</Text>
              <Text style={styles.statLabel}>Resolved</Text>
            </View>
          </View>
          <View style={styles.statsContainer}>
            <View style={styles.statCard}>
              <Text style={styles.statValue}>{loading ? '...' : stats.weeklyIssues}</Text>
              <Text style={styles.statLabel}>This Week</Text>
            </View>
            <View style={styles.statCard}>
              <Text style={styles.statValue}>{loading ? '...' : stats.userIssues}</Text>
              <Text style={styles.statLabel}>Your Reports</Text>
            </View>
          </View>
        </View>

        {/* Recent Activity */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Recent Activity</Text>
            <TouchableOpacity onPress={() => navigation.navigate('MyIssues')}>
              <Text style={styles.seeAllText}>View all</Text>
            </TouchableOpacity>
          </View>
          
          <View style={styles.activityList}>
            {recentIssues.map((issue) => (
              <TouchableOpacity 
                key={issue.id}
                style={styles.activityItem}
                onPress={() => handleIssuePress(issue.id)}
              >
                <View style={styles.activityContent}>
                  <Text style={styles.activityTitle}>{issue.title}</Text>
                  <Text style={styles.activityLocation}>{issue.location.address}</Text>
                  <View style={styles.activityMeta}>
                    <View style={[styles.statusDot, { backgroundColor: getStatusColor(issue.status) }]} />
                    <Text style={styles.activityStatus}>{issue.status}</Text>
                    <Text style={styles.activityTime}>{getTimeAgo(issue.reportedAt)}</Text>
                  </View>
                </View>
                <Ionicons name="chevron-forward" size={16} color={colors.text.light} />
              </TouchableOpacity>
            ))}
          </View>
        </View>

        <View style={{ height: 100 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  scrollView: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.xl,
    paddingBottom: spacing.xl,
    backgroundColor: colors.surface,
  },
  greeting: {
    fontSize: typography.fontSizes.sm,
    color: colors.text.secondary,
    fontWeight: typography.fontWeights.normal,
  },
  userName: {
    fontSize: typography.fontSizes.xl,
    fontWeight: typography.fontWeights.bold,
    color: colors.text.primary,
    marginTop: spacing.xs / 2,
  },
  profileButton: {
    padding: spacing.xs,
  },
  avatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors.text.secondary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarText: {
    fontSize: typography.fontSizes.xs,
    fontWeight: typography.fontWeights.semibold,
    color: colors.surface,
  },
  quickActions: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.lg,
  },
  primaryAction: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primary,
    paddingVertical: spacing.lg,
    paddingHorizontal: spacing.lg,
    borderRadius: 8,
  },
  actionIcon: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: 'rgba(255,255,255,0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: spacing.md,
  },
  actionText: {
    fontSize: typography.fontSizes.md,
    fontWeight: typography.fontWeights.semibold,
    color: colors.surface,
  },
  secondaryActions: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    paddingBottom: spacing.lg,
    gap: spacing.sm,
  },
  secondaryAction: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.md,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  secondaryActionText: {
    fontSize: typography.fontSizes.sm,
    fontWeight: typography.fontWeights.medium,
    color: colors.text.secondary,
    marginLeft: spacing.sm,
  },
  statsSection: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.lg,
  },
  sectionTitle: {
    fontSize: typography.fontSizes.lg,
    fontWeight: typography.fontWeights.semibold,
    color: colors.text.primary,
    marginBottom: spacing.md,
  },
  statsContainer: {
    flexDirection: 'row',
    gap: spacing.md,
    marginBottom: spacing.md,
  },
  statCard: {
    flex: 1,
    backgroundColor: colors.surface,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    alignItems: 'center',
  },
  statValue: {
    fontSize: typography.fontSizes.xl,
    fontWeight: typography.fontWeights.bold,
    color: colors.text.primary,
    marginBottom: spacing.xs,
  },
  statLabel: {
    fontSize: typography.fontSizes.sm,
    color: colors.text.secondary,
    fontWeight: typography.fontWeights.normal,
    textAlign: 'center',
  },
  section: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.lg,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  seeAllText: {
    fontSize: typography.fontSizes.sm,
    color: colors.text.secondary,
    fontWeight: typography.fontWeights.medium,
  },
  activityList: {
    backgroundColor: colors.surface,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.border,
  },
  activityItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  activityContent: {
    flex: 1,
  },
  activityTitle: {
    fontSize: typography.fontSizes.md,
    fontWeight: typography.fontWeights.medium,
    color: colors.text.primary,
    marginBottom: spacing.xs,
  },
  activityLocation: {
    fontSize: typography.fontSizes.sm,
    color: colors.text.secondary,
    marginBottom: spacing.sm,
  },
  activityMeta: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  statusDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    marginRight: spacing.xs,
  },
  activityStatus: {
    fontSize: typography.fontSizes.xs,
    color: colors.text.secondary,
    textTransform: 'capitalize',
    marginRight: spacing.sm,
  },
  activityTime: {
    fontSize: typography.fontSizes.xs,
    color: colors.text.light,
  },
});