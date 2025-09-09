import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  StatusBar,
  ScrollView,
  TouchableOpacity,
  FlatList,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { colors, typography, spacing, shadows } from '../constants/theme';

const stats = [
  { title: 'Total Reports', value: '47', change: '+12%', icon: 'document-text-outline' },
  { title: 'Resolved', value: '32', change: '+8%', icon: 'checkmark-circle-outline' },
  { title: 'In Progress', value: '11', change: '-5%', icon: 'time-outline' },
  { title: 'Average Resolution', value: '3.2 days', change: '-15%', icon: 'speedometer-outline' },
];

const recentActivity = [
  {
    id: '1',
    action: 'Issue resolved',
    description: 'Pothole on Main Street has been fixed',
    time: '2h ago',
    type: 'resolved',
  },
  {
    id: '2',
    action: 'New assignment',
    description: 'Broken streetlight assigned to Public Works',
    time: '4h ago',
    type: 'assigned',
  },
  {
    id: '3',
    action: 'Status update',
    description: 'Traffic sign repair is in progress',
    time: '1d ago',
    type: 'progress',
  },
  {
    id: '4',
    action: 'Issue reported',
    description: 'Trash overflow reported in City Park',
    time: '2d ago',
    type: 'new',
  },
];

export default function DashboardScreen() {
  const getActivityIcon = (type: string) => {
    switch (type) {
      case 'resolved': return 'checkmark-circle';
      case 'assigned': return 'person-add';
      case 'progress': return 'sync';
      case 'new': return 'add-circle';
      default: return 'information-circle';
    }
  };

  const renderStatCard = ({ item }: { item: typeof stats[0] }) => (
    <View style={styles.statCard}>
      <View style={styles.statHeader}>
        <Ionicons name={item.icon as any} size={20} color={colors.text.secondary} />
        <Text style={styles.statChange}>
          {item.change}
        </Text>
      </View>
      <Text style={styles.statValue}>{item.value}</Text>
      <Text style={styles.statTitle}>{item.title}</Text>
    </View>
  );

  const renderActivityItem = ({ item }: { item: typeof recentActivity[0] }) => (
    <View style={styles.activityItem}>
      <View style={styles.activityIcon}>
        <Ionicons 
          name={getActivityIcon(item.type) as any} 
          size={16} 
          color={colors.text.secondary} 
        />
      </View>
      <View style={styles.activityContent}>
        <Text style={styles.activityAction}>{item.action}</Text>
        <Text style={styles.activityDescription}>{item.description}</Text>
        <Text style={styles.activityTime}>{item.time}</Text>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor={colors.background} />
      
      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.title}>Dashboard</Text>
            <Text style={styles.subtitle}>Track your civic impact</Text>
          </View>
        </View>

        {/* Stats Grid */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Overview</Text>
          <FlatList
            data={stats}
            renderItem={renderStatCard}
            keyExtractor={(item) => item.title}
            numColumns={2}
            scrollEnabled={false}
            contentContainerStyle={styles.statsGrid}
          />
        </View>

        {/* Performance Summary */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>This Month</Text>
          <View style={styles.performanceCard}>
            <View style={styles.performanceRow}>
              <Text style={styles.performanceLabel}>Issues Reported</Text>
              <Text style={styles.performanceValue}>12</Text>
            </View>
            <View style={styles.performanceRow}>
              <Text style={styles.performanceLabel}>Community Rank</Text>
              <Text style={styles.performanceValue}>#23</Text>
            </View>
            <View style={styles.performanceRow}>
              <Text style={styles.performanceLabel}>Resolution Rate</Text>
              <Text style={styles.performanceValue}>68%</Text>
            </View>
            <View style={styles.performanceRow}>
              <Text style={styles.performanceLabel}>Response Time</Text>
              <Text style={styles.performanceValue}>2.1 days</Text>
            </View>
          </View>
        </View>

        {/* Recent Activity */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Recent Activity</Text>
            <TouchableOpacity>
              <Text style={styles.seeAllText}>See All</Text>
            </TouchableOpacity>
          </View>
          
          <View style={styles.activityList}>
            {recentActivity.map((item) => (
              <View key={item.id}>
                {renderActivityItem({ item })}
              </View>
            ))}
          </View>
        </View>

        {/* Quick Actions */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Quick Actions</Text>
          <View style={styles.quickActions}>
            <TouchableOpacity style={styles.quickAction}>
              <Ionicons name="add-circle-outline" size={24} color={colors.text.primary} />
              <Text style={styles.quickActionText}>Report Issue</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.quickAction}>
              <Ionicons name="search-outline" size={24} color={colors.text.primary} />
              <Text style={styles.quickActionText}>Search Issues</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.quickAction}>
              <Ionicons name="chatbubble-outline" size={24} color={colors.text.primary} />
              <Text style={styles.quickActionText}>Contact Support</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.quickAction}>
              <Ionicons name="share-outline" size={24} color={colors.text.primary} />
              <Text style={styles.quickActionText}>Share App</Text>
            </TouchableOpacity>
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
  content: {
    flex: 1,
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
  subtitle: {
    fontSize: typography.fontSizes.md,
    color: colors.text.secondary,
    marginTop: spacing.xs,
  },
  section: {
    padding: spacing.lg,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  sectionTitle: {
    fontSize: typography.fontSizes.lg,
    fontWeight: typography.fontWeights.semibold,
    color: colors.text.primary,
    marginBottom: spacing.md,
  },
  seeAllText: {
    fontSize: typography.fontSizes.sm,
    color: colors.text.secondary,
    fontWeight: typography.fontWeights.medium,
  },
  statsGrid: {
    gap: spacing.md,
  },
  statCard: {
    flex: 1,
    backgroundColor: colors.surface,
    padding: spacing.md,
    borderRadius: 8,
    margin: spacing.xs,
    ...shadows.sm,
  },
  statHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  statChange: {
    fontSize: typography.fontSizes.xs,
    color: colors.text.secondary,
    fontWeight: typography.fontWeights.medium,
  },
  statValue: {
    fontSize: typography.fontSizes.xl,
    fontWeight: typography.fontWeights.bold,
    color: colors.text.primary,
    marginBottom: spacing.xs,
  },
  statTitle: {
    fontSize: typography.fontSizes.sm,
    color: colors.text.secondary,
  },
  performanceCard: {
    backgroundColor: colors.surface,
    padding: spacing.md,
    borderRadius: 8,
    ...shadows.sm,
  },
  performanceRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  performanceLabel: {
    fontSize: typography.fontSizes.md,
    color: colors.text.secondary,
  },
  performanceValue: {
    fontSize: typography.fontSizes.md,
    fontWeight: typography.fontWeights.semibold,
    color: colors.text.primary,
  },
  activityList: {
    backgroundColor: colors.surface,
    borderRadius: 8,
    ...shadows.sm,
  },
  activityItem: {
    flexDirection: 'row',
    padding: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  activityIcon: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: colors.background,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: spacing.md,
  },
  activityContent: {
    flex: 1,
  },
  activityAction: {
    fontSize: typography.fontSizes.md,
    fontWeight: typography.fontWeights.medium,
    color: colors.text.primary,
    marginBottom: spacing.xs,
  },
  activityDescription: {
    fontSize: typography.fontSizes.sm,
    color: colors.text.secondary,
    marginBottom: spacing.xs,
  },
  activityTime: {
    fontSize: typography.fontSizes.xs,
    color: colors.text.light,
  },
  quickActions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.md,
  },
  quickAction: {
    flex: 1,
    minWidth: '45%',
    backgroundColor: colors.surface,
    padding: spacing.md,
    borderRadius: 8,
    alignItems: 'center',
    ...shadows.sm,
  },
  quickActionText: {
    fontSize: typography.fontSizes.sm,
    color: colors.text.primary,
    fontWeight: typography.fontWeights.medium,
    marginTop: spacing.xs,
    textAlign: 'center',
  },
});