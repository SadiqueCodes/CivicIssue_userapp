import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  SafeAreaView,
  StatusBar,
  ScrollView,
  Dimensions,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';

import { RootStackParamList, Issue } from '../types';
import { colors, typography, spacing, shadows } from '../constants/theme';
import { categories } from '../constants/categories';
import ApiService from '../services/api';

type NavigationProp = StackNavigationProp<RootStackParamList>;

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
      setRecentIssues(userIssues.slice(0, 3));

      // Load overall stats
      const statsData = await ApiService.getStats();
      setStats({
        totalIssues: statsData.totalIssues,
        resolvedIssues: statsData.resolvedIssues,
        weeklyIssues: 47,
        userIssues: statsData.userIssues || userIssues.length,
      });

      try {
        const profile = await ApiService.getUserProfile();
        setUserName(profile.name);
      } catch (error) {
        // User might not be logged in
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

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor={colors.surface} />
      
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.locationContainer}>
            <Ionicons name="location" size={16} color={colors.text.secondary} />
            <Text style={styles.locationText}>Nagpur</Text>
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

        {/* Main Title */}
        <View style={styles.titleSection}>
          <Text style={styles.mainTitle}>REPORT ISSUE</Text>
          <Text style={styles.mainTitle}>NEAR YOU <Text style={styles.titleAccent}>TO NMC</Text></Text>
        </View>

        {/* Call to Action */}
        <View style={styles.ctaSection}>
          <TouchableOpacity style={styles.contactButton}>
            <Text style={styles.contactButtonText}>Contact Help</Text>
          </TouchableOpacity>
          <TouchableOpacity 
            style={styles.callHelpButton}
            onPress={() => navigation.navigate('ReportIssue')}
          >
            <Text style={styles.callHelpText}>Call Help!</Text>
          </TouchableOpacity>
        </View>

        {/* Image Upload Area */}
        <View style={styles.uploadSection}>
          <TouchableOpacity 
            style={styles.uploadArea}
            onPress={() => navigation.navigate('ReportIssue')}
          >
            <View style={styles.uploadIcon}>
              <Ionicons name="image-outline" size={40} color={colors.text.secondary} />
            </View>
            <Text style={styles.uploadText}>Click or add image from device</Text>
          </TouchableOpacity>
          <Text style={styles.uploadSubtext}>Click Here to report an issue</Text>
        </View>

        {/* Categories Section */}
        <View style={styles.categoriesSection}>
          <Text style={styles.categoriesTitle}>Catering Issues</Text>
          <View style={styles.categoriesGrid}>
            {categories.slice(0, 6).map((item, index) => (
              <TouchableOpacity
                key={item.id}
                style={styles.categoryCard}
                onPress={() => handleCategoryPress(item.id)}
              >
                {index === 0 ? (
                  <View style={styles.tealCircle}>
                    <Ionicons name="home" size={24} color={colors.surface} />
                  </View>
                ) : (
                  <View style={[styles.categoryDiamond, { backgroundColor: item.color }]}>
                    <Text style={styles.categoryIcon}>{item.icon}</Text>
                  </View>
                )}
                <Text style={styles.categoryName}>{item.name}</Text>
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
    backgroundColor: colors.surface,
  },
  scrollView: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.lg,
    paddingBottom: spacing.md,
    backgroundColor: colors.surface,
  },
  locationContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  locationText: {
    fontSize: typography.fontSizes.md,
    color: colors.text.primary,
    fontWeight: typography.fontWeights.semibold,
    marginLeft: spacing.xs,
  },
  profileButton: {
    padding: spacing.xs,
  },
  avatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: colors.text.secondary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarText: {
    fontSize: typography.fontSizes.xs,
    fontWeight: typography.fontWeights.semibold,
    color: colors.surface,
  },
  titleSection: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.lg,
  },
  mainTitle: {
    fontSize: 28,
    fontWeight: '900',
    color: colors.text.primary,
    lineHeight: 34,
  },
  titleAccent: {
    color: colors.primary,
  },
  ctaSection: {
    flexDirection: 'row',
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.xl,
    gap: spacing.md,
  },
  contactButton: {
    flex: 1,
    backgroundColor: colors.background,
    paddingVertical: spacing.md,
    borderRadius: 25,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#e0e0e0',
  },
  contactButtonText: {
    fontSize: typography.fontSizes.md,
    color: colors.text.secondary,
    fontWeight: typography.fontWeights.medium,
  },
  callHelpButton: {
    flex: 1,
    backgroundColor: colors.accent,
    paddingVertical: spacing.md,
    borderRadius: 25,
    alignItems: 'center',
  },
  callHelpText: {
    fontSize: typography.fontSizes.md,
    color: colors.surface,
    fontWeight: typography.fontWeights.semibold,
  },
  uploadSection: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.xl,
  },
  uploadArea: {
    backgroundColor: colors.surface,
    borderRadius: 20,
    borderWidth: 2,
    borderColor: colors.text.secondary,
    borderStyle: 'dashed',
    paddingVertical: spacing.xxl,
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  uploadIcon: {
    marginBottom: spacing.md,
  },
  uploadText: {
    fontSize: typography.fontSizes.md,
    color: colors.text.secondary,
    fontWeight: typography.fontWeights.medium,
  },
  uploadSubtext: {
    fontSize: typography.fontSizes.sm,
    color: colors.text.secondary,
    textAlign: 'center',
  },
  categoriesSection: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.xl,
  },
  categoriesTitle: {
    fontSize: typography.fontSizes.xl,
    fontWeight: typography.fontWeights.bold,
    color: colors.text.primary,
    marginBottom: spacing.lg,
  },
  categoriesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: spacing.md,
  },
  categoryCard: {
    width: '30%',
    alignItems: 'center',
    marginBottom: spacing.lg,
  },
  tealCircle: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  categoryDiamond: {
    width: 50,
    height: 50,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: spacing.sm,
    transform: [{ rotate: '45deg' }],
  },
  categoryIcon: {
    fontSize: 20,
    transform: [{ rotate: '-45deg' }],
  },
  categoryName: {
    fontSize: typography.fontSizes.xs,
    color: colors.text.secondary,
    textAlign: 'center',
    fontWeight: typography.fontWeights.medium,
    lineHeight: 14,
  },
});