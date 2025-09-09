import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  SafeAreaView,
  StatusBar,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';

import { RootStackParamList } from '../types';
import { colors, typography, spacing } from '../constants/theme';

type NavigationProp = StackNavigationProp<RootStackParamList, 'Welcome'>;

export default function WelcomeScreen() {
  const navigation = useNavigation<NavigationProp>();

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" />
      <View style={styles.gradient}>
        <View style={styles.content}>
          <View style={styles.hero}>
            <View style={styles.heroIcon}>
              <Text style={styles.heroEmoji}>🏛️</Text>
            </View>
            <Text style={styles.title}>CivicReport</Text>
            <Text style={styles.subtitle}>
              Make your community better by reporting issues that matter
            </Text>
          </View>

          <View style={styles.features}>
            <View style={styles.featureRow}>
              <View style={styles.featureCard}>
                <View style={styles.featureIconContainer}>
                  <Ionicons name="location" size={14} color={colors.primary} />
                </View>
                <Text style={styles.featureTitle}>Smart Location</Text>
                <Text style={styles.featureText}>Automatic GPS detection</Text>
              </View>
              
              <View style={styles.featureCard}>
                <View style={styles.featureIconContainer}>
                  <Ionicons name="camera" size={14} color={colors.primary} />
                </View>
                <Text style={styles.featureTitle}>Photo Evidence</Text>
                <Text style={styles.featureText}>Document with photos</Text>
              </View>
            </View>
            
            <View style={styles.featureRow}>
              <View style={styles.featureCard}>
                <View style={styles.featureIconContainer}>
                  <Ionicons name="notifications" size={14} color={colors.primary} />
                </View>
                <Text style={styles.featureTitle}>Live Updates</Text>
                <Text style={styles.featureText}>Real-time progress tracking</Text>
              </View>
              
              <View style={styles.featureCard}>
                <View style={styles.featureIconContainer}>
                  <Ionicons name="people" size={14} color={colors.primary} />
                </View>
                <Text style={styles.featureTitle}>Community</Text>
                <Text style={styles.featureText}>Help your neighborhood</Text>
              </View>
            </View>
          </View>

          <View style={styles.stats}>
            <Text style={styles.statsTitle}>Trusted by thousands of citizens</Text>
            <View style={styles.statsRow}>
              <View style={styles.statItem}>
                <Text style={styles.statNumber}>1,284</Text>
                <Text style={styles.statLabel}>Issues Reported</Text>
              </View>
              <View style={styles.statItem}>
                <Text style={styles.statNumber}>892</Text>
                <Text style={styles.statLabel}>Issues Resolved</Text>
              </View>
              <View style={styles.statItem}>
                <Text style={styles.statNumber}>3.2</Text>
                <Text style={styles.statLabel}>Avg Days to Fix</Text>
              </View>
            </View>
          </View>

          <View style={styles.actions}>
            <TouchableOpacity
              style={styles.primaryButton}
              onPress={() => navigation.navigate('Register')}
            >
              <Text style={styles.primaryButtonText}>Get Started</Text>
            </TouchableOpacity>
            
            <TouchableOpacity
              style={styles.secondaryButton}
              onPress={() => navigation.navigate('Login')}
            >
              <Text style={styles.secondaryButtonText}>Already have an account? Sign In</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  gradient: {
    flex: 1,
    backgroundColor: colors.surface,
  },
  content: {
    flex: 1,
    padding: spacing.lg,
    justifyContent: 'space-between',
  },
  hero: {
    alignItems: 'center',
    marginTop: spacing.lg,
    marginBottom: spacing.md,
  },
  heroIcon: {
    width: 50,
    height: 50,
    borderRadius: 12,
    backgroundColor: colors.background,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: spacing.sm,
    borderWidth: 1,
    borderColor: colors.border,
  },
  heroEmoji: {
    fontSize: 24,
  },
  title: {
    fontSize: typography.fontSizes.xl,
    fontWeight: typography.fontWeights.bold,
    color: colors.text.primary,
    marginBottom: spacing.xs,
  },
  subtitle: {
    fontSize: typography.fontSizes.sm,
    color: colors.text.secondary,
    textAlign: 'center',
    lineHeight: 20,
    paddingHorizontal: spacing.md,
  },
  features: {
    marginBottom: spacing.xl,
  },
  featureRow: {
    flexDirection: 'row',
    gap: spacing.md,
    marginBottom: spacing.md,
  },
  featureCard: {
    flex: 1,
    backgroundColor: colors.surface,
    padding: spacing.sm,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    minHeight: 60,
  },
  featureIconContainer: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: colors.background,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: spacing.xs,
  },
  featureTitle: {
    fontSize: typography.fontSizes.xs,
    fontWeight: typography.fontWeights.semibold,
    color: colors.text.primary,
    textAlign: 'center',
    marginBottom: 2,
  },
  featureText: {
    fontSize: 10,
    color: colors.text.secondary,
    textAlign: 'center',
    lineHeight: 14,
  },
  stats: {
    alignItems: 'center',
    marginBottom: spacing.xl,
  },
  statsTitle: {
    fontSize: typography.fontSizes.md,
    color: colors.text.secondary,
    textAlign: 'center',
    marginBottom: spacing.lg,
  },
  statsRow: {
    flexDirection: 'row',
    gap: spacing.xl,
  },
  statItem: {
    alignItems: 'center',
  },
  statNumber: {
    fontSize: typography.fontSizes.xl,
    fontWeight: typography.fontWeights.bold,
    color: colors.primary,
  },
  statLabel: {
    fontSize: typography.fontSizes.xs,
    color: colors.text.light,
    textAlign: 'center',
    marginTop: spacing.xs,
  },
  actions: {
    gap: spacing.md,
    marginBottom: spacing.lg,
  },
  primaryButton: {
    backgroundColor: colors.primary,
    paddingVertical: spacing.md,
    borderRadius: 8,
    alignItems: 'center',
  },
  primaryButtonText: {
    fontSize: typography.fontSizes.lg,
    fontWeight: typography.fontWeights.semibold,
    color: colors.surface,
  },
  secondaryButton: {
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    paddingVertical: spacing.md,
    borderRadius: 8,
    alignItems: 'center',
  },
  secondaryButtonText: {
    fontSize: typography.fontSizes.md,
    fontWeight: typography.fontWeights.medium,
    color: colors.text.secondary,
    textAlign: 'center',
  },
});