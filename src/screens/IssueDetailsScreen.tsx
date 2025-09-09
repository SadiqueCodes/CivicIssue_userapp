import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  StatusBar,
  ScrollView,
  Image,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { RouteProp, useRoute } from '@react-navigation/native';

import { RootStackParamList } from '../types';
import { colors, typography, spacing, shadows } from '../constants/theme';
import { categories } from '../constants/categories';

type RouteProps = RouteProp<RootStackParamList, 'IssueDetails'>;

// Mock issue data
const mockIssue = {
  id: '1',
  title: 'Large pothole causing traffic delays',
  description: 'There is a significant pothole on Main Street near the intersection with 5th Avenue. It\'s causing vehicles to swerve and creating traffic congestion during rush hours. The pothole appears to be getting larger due to recent rainfall.',
  category: 'road',
  priority: 'high',
  status: 'in-progress',
  location: {
    latitude: 40.7128,
    longitude: -74.0060,
    address: 'Main St & 5th Ave, Downtown',
  },
  reportedBy: 'John Doe',
  reportedAt: new Date(Date.now() - 2 * 60 * 60 * 1000),
  assignedTo: 'Public Works Department',
  estimatedResolution: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000),
  images: [
    'https://via.placeholder.com/300x200/2563EB/FFFFFF?text=Pothole+Image+1',
    'https://via.placeholder.com/300x200/2563EB/FFFFFF?text=Pothole+Image+2',
  ],
  updates: [
    {
      id: '1',
      message: 'Issue has been assigned to Public Works Department',
      timestamp: new Date(Date.now() - 30 * 60 * 1000),
      author: 'System',
    },
    {
      id: '2',
      message: 'Work crew dispatched to assess the damage',
      timestamp: new Date(Date.now() - 60 * 60 * 1000),
      author: 'Public Works',
    },
  ],
};

export default function IssueDetailsScreen() {
  const route = useRoute<RouteProps>();
  const issue = mockIssue; // In real app, fetch by route.params.issueId
  const category = categories.find(cat => cat.id === issue.category);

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

  const formatDate = (date: Date) => {
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor={colors.surface} />
      
      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.categoryContainer}>
            <Text style={styles.categoryEmoji}>{category?.icon}</Text>
            <Text style={styles.categoryName}>{category?.name}</Text>
          </View>
          <View style={[styles.statusBadge, { backgroundColor: getStatusColor(issue.status) }]}>
            <Text style={styles.statusText}>{issue.status}</Text>
          </View>
        </View>

        <Text style={styles.title}>{issue.title}</Text>

        {/* Priority and Location */}
        <View style={styles.infoRow}>
          <View style={styles.infoItem}>
            <Ionicons name="flag-outline" size={16} color={colors.text.secondary} />
            <Text style={styles.infoText}>Priority: {issue.priority}</Text>
          </View>
          <View style={styles.infoItem}>
            <Ionicons name="location-outline" size={16} color={colors.text.secondary} />
            <Text style={styles.infoText}>{issue.location.address}</Text>
          </View>
        </View>

        {/* Description */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Description</Text>
          <Text style={styles.description}>{issue.description}</Text>
        </View>

        {/* Images */}
        {issue.images && issue.images.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Photos</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              {issue.images.map((image, index) => (
                <Image key={index} source={{ uri: image }} style={styles.image} />
              ))}
            </ScrollView>
          </View>
        )}

        {/* Issue Info */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Issue Information</Text>
          <View style={styles.infoCard}>
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Reported by:</Text>
              <Text style={styles.infoValue}>{issue.reportedBy}</Text>
            </View>
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Reported on:</Text>
              <Text style={styles.infoValue}>{formatDate(issue.reportedAt)}</Text>
            </View>
            {issue.assignedTo && (
              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>Assigned to:</Text>
                <Text style={styles.infoValue}>{issue.assignedTo}</Text>
              </View>
            )}
            {issue.estimatedResolution && (
              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>Est. resolution:</Text>
                <Text style={styles.infoValue}>{formatDate(issue.estimatedResolution)}</Text>
              </View>
            )}
          </View>
        </View>

        {/* Updates */}
        {issue.updates && issue.updates.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Updates</Text>
            {issue.updates.map((update) => (
              <View key={update.id} style={styles.updateItem}>
                <View style={styles.updateHeader}>
                  <Text style={styles.updateAuthor}>{update.author}</Text>
                  <Text style={styles.updateTime}>{getTimeAgo(update.timestamp)}</Text>
                </View>
                <Text style={styles.updateMessage}>{update.message}</Text>
              </View>
            ))}
          </View>
        )}

        <View style={{ height: 50 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    flex: 1,
    padding: spacing.lg,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  categoryContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  categoryEmoji: {
    fontSize: 20,
    marginRight: spacing.xs,
  },
  categoryName: {
    fontSize: typography.fontSizes.md,
    color: colors.text.secondary,
    fontWeight: typography.fontWeights.medium,
  },
  statusBadge: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: 16,
  },
  statusText: {
    fontSize: typography.fontSizes.sm,
    color: colors.surface,
    fontWeight: typography.fontWeights.semibold,
    textTransform: 'capitalize',
  },
  title: {
    fontSize: typography.fontSizes.xxl,
    fontWeight: typography.fontWeights.bold,
    color: colors.text.primary,
    marginBottom: spacing.lg,
    lineHeight: 32,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  infoItem: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  infoText: {
    fontSize: typography.fontSizes.sm,
    color: colors.text.secondary,
    marginLeft: spacing.xs,
  },
  section: {
    marginBottom: spacing.xl,
  },
  sectionTitle: {
    fontSize: typography.fontSizes.lg,
    fontWeight: typography.fontWeights.semibold,
    color: colors.text.primary,
    marginBottom: spacing.md,
  },
  description: {
    fontSize: typography.fontSizes.md,
    color: colors.text.primary,
    lineHeight: 24,
  },
  image: {
    width: 150,
    height: 100,
    borderRadius: 8,
    marginRight: spacing.md,
  },
  infoCard: {
    backgroundColor: colors.surface,
    padding: spacing.md,
    borderRadius: 12,
    ...shadows.sm,
  },
  infoLabel: {
    fontSize: typography.fontSizes.sm,
    color: colors.text.secondary,
    flex: 1,
  },
  infoValue: {
    fontSize: typography.fontSizes.sm,
    color: colors.text.primary,
    fontWeight: typography.fontWeights.medium,
    flex: 1,
    textAlign: 'right',
  },
  updateItem: {
    backgroundColor: colors.surface,
    padding: spacing.md,
    borderRadius: 8,
    marginBottom: spacing.md,
    ...shadows.sm,
  },
  updateHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.xs,
  },
  updateAuthor: {
    fontSize: typography.fontSizes.sm,
    fontWeight: typography.fontWeights.semibold,
    color: colors.text.primary,
  },
  updateTime: {
    fontSize: typography.fontSizes.xs,
    color: colors.text.light,
  },
  updateMessage: {
    fontSize: typography.fontSizes.sm,
    color: colors.text.secondary,
    lineHeight: 20,
  },
});