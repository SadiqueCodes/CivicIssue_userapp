import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  SafeAreaView,
  StatusBar,
  ScrollView,
  FlatList,
  Dimensions,
  RefreshControl,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';

import { RootStackParamList } from '../types';
import { colors, typography, spacing, shadows } from '../constants/theme';

type NavigationProp = StackNavigationProp<RootStackParamList>;

const { width } = Dimensions.get('window');

// Updated stats with better design
const userStats = [
  { 
    title: 'कुल रिपोर्ट्स', 
    subtitle: 'Total Reports',
    value: '15', 
    change: '+3 इस माह', 
    icon: 'document-text',
    color: colors.primary,
    trend: 'up'
  },
  { 
    title: 'हल हुई समस्याएं', 
    subtitle: 'Resolved Issues',
    value: '11', 
    change: '73% सफलता दर', 
    icon: 'checkmark-circle',
    color: colors.success,
    trend: 'up'
  },
  { 
    title: 'प्रगति में', 
    subtitle: 'In Progress',
    value: '3', 
    change: 'औसत 2.5 दिन', 
    icon: 'construct',
    color: colors.warning,
    trend: 'down'
  },
  { 
    title: 'समुदायिक रैंक', 
    subtitle: 'Community Rank',
    value: '#47', 
    change: 'रांची में', 
    icon: 'trophy',
    color: colors.accent,
    trend: 'up'
  },
];

const recentActivity = [
  {
    id: '1',
    type: 'resolved',
    icon: 'checkmark-circle',
    title: 'समस्या हल हुई',
    subtitle: 'Issue Resolved',
    description: 'कनके रोड पर गड्ढे की मरम्मत पूरी हो गई',
    location: 'Kanke Road, Ranchi',
    time: '2 घंटे पहले',
    color: colors.success,
  },
  {
    id: '2',
    type: 'progress',
    icon: 'construct',
    title: 'कार्य शुरू',
    subtitle: 'Work Started',
    description: 'अप्पर बाजार में स्ट्रीट लाइट की मरम्मत शुरू',
    location: 'Upper Bazaar, Ranchi',
    time: '1 दिन पहले',
    color: colors.primary,
  },
  {
    id: '3',
    type: 'assigned',
    icon: 'person-add',
    title: 'टीम असाइन',
    subtitle: 'Team Assigned',
    description: 'लालपुर में सफाई का काम नगर निगम टीम को सौंपा गया',
    location: 'Lalpur, Ranchi',
    time: '2 दिन पहले',
    color: colors.accent,
  },
];

const quickInsights = [
  {
    id: 1,
    title: 'तेज़ सेवा',
    subtitle: 'Fast Service',
    description: 'आपकी रिपोर्ट्स औसतन 2.3 दिन में हल होती हैं',
    icon: 'speedometer',
    color: colors.success,
    value: '2.3 दिन',
  },
  {
    id: 2,
    title: 'सक्रिय भागीदारी',
    subtitle: 'Active Participation',
    description: 'आप अपने क्षेत्र के टॉप 10% रिपोर्टर्स में हैं',
    icon: 'star',
    color: colors.warning,
    value: 'टॉप 10%',
  },
  {
    id: 3,
    title: 'समुदायिक प्रभाव',
    subtitle: 'Community Impact',
    description: 'आपकी रिपोर्ट्स से 500+ लोगों को फायदा हुआ',
    icon: 'people',
    color: colors.accent,
    value: '500+ लोग',
  },
];

const categoryProgress = [
  { category: 'सड़क', english: 'Roads', reported: 8, resolved: 6, color: colors.primary },
  { category: 'रोशनी', english: 'Lighting', reported: 4, resolved: 3, color: colors.accent },
  { category: 'सफाई', english: 'Sanitation', reported: 2, resolved: 2, color: colors.success },
  { category: 'पानी', english: 'Water', reported: 1, resolved: 0, color: colors.secondary },
];

export default function DashboardScreen() {
  const navigation = useNavigation<NavigationProp>();
  const [refreshing, setRefreshing] = useState(false);

  const onRefresh = async () => {
    setRefreshing(true);
    await new Promise(resolve => setTimeout(resolve, 1000));
    setRefreshing(false);
  };

  const renderStatCard = ({ item }: { item: typeof userStats[0] }) => (
    <View style={[styles.statCard, { borderLeftColor: item.color }]}>
      <View style={styles.statHeader}>
        <View style={[styles.statIcon, { backgroundColor: item.color + '20' }]}>
          <Ionicons name={item.icon as any} size={20} color={item.color} />
        </View>
        <View style={styles.trendContainer}>
          <Ionicons 
            name={item.trend === 'up' ? 'trending-up' : 'trending-down'} 
            size={12} 
            color={item.trend === 'up' ? colors.success : colors.error} 
          />
        </View>
      </View>
      
      <Text style={styles.statValue}>{item.value}</Text>
      <Text style={styles.statTitle}>{item.title}</Text>
      <Text style={styles.statSubtitle}>{item.subtitle}</Text>
      <Text style={styles.statChange}>{item.change}</Text>
    </View>
  );

  const renderActivityItem = ({ item }: { item: typeof recentActivity[0] }) => (
    <View style={styles.activityItem}>
      <View style={[styles.activityIcon, { backgroundColor: item.color + '20' }]}>
        <Ionicons name={item.icon as any} size={18} color={item.color} />
      </View>
      
      <View style={styles.activityContent}>
        <View style={styles.activityHeader}>
          <Text style={styles.activityTitle}>{item.title}</Text>
          <Text style={styles.activityTime}>{item.time}</Text>
        </View>
        <Text style={styles.activitySubtitle}>{item.subtitle}</Text>
        <Text style={styles.activityDescription} numberOfLines={2}>
          {item.description}
        </Text>
        <View style={styles.activityLocation}>
          <Ionicons name="location-outline" size={12} color={colors.text.secondary} />
          <Text style={styles.activityLocationText}>{item.location}</Text>
        </View>
      </View>
    </View>
  );

  const renderInsightCard = ({ item }: { item: typeof quickInsights[0] }) => (
    <View style={styles.insightCard}>
      <LinearGradient
        colors={[item.color + '10', item.color + '05']}
        style={styles.insightGradient}
      >
        <View style={styles.insightHeader}>
          <View style={[styles.insightIcon, { backgroundColor: item.color }]}>
            <Ionicons name={item.icon as any} size={16} color="white" />
          </View>
          <Text style={[styles.insightValue, { color: item.color }]}>{item.value}</Text>
        </View>
        
        <Text style={styles.insightTitle}>{item.title}</Text>
        <Text style={styles.insightSubtitle}>{item.subtitle}</Text>
        <Text style={styles.insightDescription} numberOfLines={2}>
          {item.description}
        </Text>
      </LinearGradient>
    </View>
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
          <View style={styles.headerLeft}>
            <Text style={styles.greeting}>डैशबोर्ड 📊</Text>
            <Text style={styles.headerSubtitle}>Personal Analytics Dashboard</Text>
          </View>
          
          <TouchableOpacity 
            style={styles.notificationButton}
            onPress={() => {/* Handle notifications */}}
          >
            <Ionicons name="notifications" size={24} color="white" />
            <View style={styles.notificationBadge}>
              <Text style={styles.notificationText}>3</Text>
            </View>
          </TouchableOpacity>
        </View>
      </LinearGradient>

      <ScrollView 
        style={styles.content}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            colors={[colors.primary]}
            tintColor={colors.primary}
          />
        }
      >
        {/* Stats Grid */}
        <View style={styles.statsSection}>
          <Text style={styles.sectionTitle}>आपके आंकड़े / Your Statistics</Text>
          <FlatList
            data={userStats}
            renderItem={renderStatCard}
            keyExtractor={(item) => item.title}
            numColumns={2}
            columnWrapperStyle={styles.statsRow}
            scrollEnabled={false}
            contentContainerStyle={styles.statsContainer}
          />
        </View>

        {/* Quick Insights */}
        <View style={styles.insightsSection}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>त्वरित अंतर्दृष्टि / Quick Insights</Text>
            <TouchableOpacity>
              <Text style={styles.viewAllLink}>सभी देखें</Text>
            </TouchableOpacity>
          </View>
          
          <ScrollView 
            horizontal 
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.insightsContainer}
          >
            {quickInsights.map((item) => (
              <View key={item.id} style={{ width: width * 0.7 }}>
                {renderInsightCard({ item })}
              </View>
            ))}
          </ScrollView>
        </View>

        {/* Category Progress */}
        <View style={styles.categorySection}>
          <Text style={styles.sectionTitle}>श्रेणी अनुसार प्रगति / Progress by Category</Text>
          
          {categoryProgress.map((cat, index) => (
            <View key={index} style={styles.categoryItem}>
              <View style={styles.categoryHeader}>
                <View style={styles.categoryInfo}>
                  <View style={[styles.categoryDot, { backgroundColor: cat.color }]} />
                  <View>
                    <Text style={styles.categoryName}>{cat.category}</Text>
                    <Text style={styles.categoryEnglish}>{cat.english}</Text>
                  </View>
                </View>
                <View style={styles.categoryStats}>
                  <Text style={styles.categoryCount}>{cat.resolved}/{cat.reported}</Text>
                </View>
              </View>
              
              <View style={styles.progressBarContainer}>
                <View style={styles.progressBarBg} />
                <View style={[
                  styles.progressBarFill, 
                  { 
                    width: `${(cat.resolved / cat.reported) * 100}%`,
                    backgroundColor: cat.color 
                  }
                ]} />
              </View>
            </View>
          ))}
        </View>

        {/* Recent Activity */}
        <View style={styles.activitySection}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>हाल की गतिविधि / Recent Activity</Text>
            <TouchableOpacity onPress={() => navigation.navigate('MyIssues')}>
              <Text style={styles.viewAllLink}>सभी देखें</Text>
            </TouchableOpacity>
          </View>
          
          <FlatList
            data={recentActivity}
            renderItem={renderActivityItem}
            keyExtractor={(item) => item.id}
            scrollEnabled={false}
            contentContainerStyle={styles.activityContainer}
          />
        </View>

        {/* Quick Actions */}
        <View style={styles.quickActionsSection}>
          <Text style={styles.sectionTitle}>त्वरित कार्रवाई / Quick Actions</Text>
          
          <View style={styles.quickActionsGrid}>
            <TouchableOpacity 
              style={styles.quickActionCard}
              onPress={() => navigation.navigate('ReportIssue')}
            >
              <LinearGradient
                colors={[colors.primary, colors.primaryDark]}
                style={styles.quickActionGradient}
              >
                <Ionicons name="add-circle" size={28} color="white" />
                <Text style={styles.quickActionText}>नई रिपोर्ट</Text>
                <Text style={styles.quickActionSubtext}>New Report</Text>
              </LinearGradient>
            </TouchableOpacity>
            
            <TouchableOpacity 
              style={styles.quickActionCard}
              onPress={() => navigation.navigate('Map')}
            >
              <LinearGradient
                colors={[colors.accent, colors.primaryLight]}
                style={styles.quickActionGradient}
              >
                <Ionicons name="map" size={28} color="white" />
                <Text style={styles.quickActionText}>मैप देखें</Text>
                <Text style={styles.quickActionSubtext}>View Map</Text>
              </LinearGradient>
            </TouchableOpacity>
          </View>
        </View>

        {/* Community Leaderboard */}
        <View style={styles.leaderboardSection}>
          <Text style={styles.sectionTitle}>सामुदायिक लीडरबोर्ड / Community Leaders</Text>
          
          <View style={styles.leaderboardCard}>
            <Text style={styles.leaderboardSubtitle}>रांची के टॉप रिपोर्टर्स / Top Reporters in Ranchi</Text>
            
            <View style={styles.leaderItem}>
              <View style={styles.leaderRank}>
                <Text style={styles.rankNumber}>1</Text>
              </View>
              <View style={styles.leaderInfo}>
                <Text style={styles.leaderName}>प्रिया शर्मा</Text>
                <Text style={styles.leaderReports}>24 रिपोर्ट्स</Text>
              </View>
              <View style={styles.leaderBadge}>
                <Text style={styles.leaderBadgeText}>🥇</Text>
              </View>
            </View>

            <View style={styles.leaderItem}>
              <View style={styles.leaderRank}>
                <Text style={styles.rankNumber}>2</Text>
              </View>
              <View style={styles.leaderInfo}>
                <Text style={styles.leaderName}>अमित सिंह</Text>
                <Text style={styles.leaderReports}>19 रिपोर्ट्स</Text>
              </View>
              <View style={styles.leaderBadge}>
                <Text style={styles.leaderBadgeText}>🥈</Text>
              </View>
            </View>

            <View style={[styles.leaderItem, styles.currentUser]}>
              <View style={styles.leaderRank}>
                <Text style={styles.rankNumber}>47</Text>
              </View>
              <View style={styles.leaderInfo}>
                <Text style={styles.leaderName}>राजेश कुमार (आप)</Text>
                <Text style={styles.leaderReports}>15 रिपोर्ट्स</Text>
              </View>
              <View style={styles.leaderBadge}>
                <Text style={styles.leaderBadgeText}>👤</Text>
              </View>
            </View>
          </View>
        </View>

        {/* Bottom Padding */}
        <View style={{ height: spacing.xl }} />
      </ScrollView>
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
    paddingBottom: spacing.xl,
    paddingHorizontal: spacing.lg,
  },
  headerContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  headerLeft: {
    flex: 1,
  },
  greeting: {
    fontSize: 24,
    fontWeight: '800',
    color: 'white',
    marginBottom: 4,
  },
  headerSubtitle: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.8)',
  },
  notificationButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(255,255,255,0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  notificationBadge: {
    position: 'absolute',
    top: -4,
    right: -4,
    width: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: colors.error,
    justifyContent: 'center',
    alignItems: 'center',
  },
  notificationText: {
    fontSize: 10,
    fontWeight: '700',
    color: 'white',
  },
  content: {
    flex: 1,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.text.primary,
    marginBottom: spacing.md,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  viewAllLink: {
    fontSize: 14,
    color: colors.primary,
    fontWeight: '600',
  },
  statsSection: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.lg,
  },
  statsContainer: {
    gap: spacing.md,
  },
  statsRow: {
    justifyContent: 'space-between',
  },
  statCard: {
    backgroundColor: colors.surface,
    padding: spacing.lg,
    borderRadius: 16,
    borderLeftWidth: 4,
    width: (width - spacing.lg * 3) / 2,
    ...shadows.sm,
  },
  statHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  statIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
  },
  trendContainer: {
    alignItems: 'center',
  },
  statValue: {
    fontSize: 24,
    fontWeight: '800',
    color: colors.text.primary,
    marginBottom: 4,
  },
  statTitle: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.text.primary,
    marginBottom: 2,
  },
  statSubtitle: {
    fontSize: 10,
    color: colors.text.secondary,
    marginBottom: spacing.xs,
  },
  statChange: {
    fontSize: 10,
    color: colors.text.light,
  },
  insightsSection: {
    paddingVertical: spacing.lg,
  },
  insightsContainer: {
    paddingHorizontal: spacing.lg,
    gap: spacing.md,
  },
  insightCard: {
    borderRadius: 16,
    overflow: 'hidden',
    ...shadows.md,
  },
  insightGradient: {
    padding: spacing.lg,
  },
  insightHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  insightIcon: {
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
  insightValue: {
    fontSize: 16,
    fontWeight: '800',
  },
  insightTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.text.primary,
    marginBottom: 2,
  },
  insightSubtitle: {
    fontSize: 12,
    color: colors.text.secondary,
    marginBottom: spacing.sm,
  },
  insightDescription: {
    fontSize: 11,
    color: colors.text.secondary,
    lineHeight: 16,
  },
  categorySection: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.lg,
  },
  categoryItem: {
    backgroundColor: colors.surface,
    padding: spacing.lg,
    borderRadius: 12,
    marginBottom: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
    ...shadows.sm,
  },
  categoryHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  categoryInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  categoryDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
  },
  categoryName: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.text.primary,
  },
  categoryEnglish: {
    fontSize: 11,
    color: colors.text.secondary,
  },
  categoryStats: {
    alignItems: 'center',
  },
  categoryCount: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.text.primary,
  },
  progressBarContainer: {
    position: 'relative',
    height: 6,
    borderRadius: 3,
    overflow: 'hidden',
  },
  progressBarBg: {
    position: 'absolute',
    width: '100%',
    height: '100%',
    backgroundColor: colors.border,
  },
  progressBarFill: {
    height: '100%',
    borderRadius: 3,
  },
  activitySection: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.lg,
  },
  activityContainer: {
    gap: spacing.md,
  },
  activityItem: {
    flexDirection: 'row',
    backgroundColor: colors.surface,
    padding: spacing.lg,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.border,
    ...shadows.sm,
  },
  activityIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: spacing.md,
  },
  activityContent: {
    flex: 1,
  },
  activityHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 2,
  },
  activityTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.text.primary,
  },
  activityTime: {
    fontSize: 11,
    color: colors.text.light,
  },
  activitySubtitle: {
    fontSize: 12,
    color: colors.text.secondary,
    marginBottom: spacing.xs,
  },
  activityDescription: {
    fontSize: 12,
    color: colors.text.secondary,
    lineHeight: 16,
    marginBottom: spacing.xs,
  },
  activityLocation: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  activityLocationText: {
    fontSize: 11,
    color: colors.text.light,
  },
  quickActionsSection: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.lg,
  },
  quickActionsGrid: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  quickActionCard: {
    flex: 1,
    height: 100,
    borderRadius: 16,
    overflow: 'hidden',
    ...shadows.md,
  },
  quickActionGradient: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: spacing.xs,
  },
  quickActionText: {
    fontSize: 14,
    fontWeight: '700',
    color: 'white',
    textAlign: 'center',
  },
  quickActionSubtext: {
    fontSize: 11,
    color: 'rgba(255,255,255,0.8)',
    textAlign: 'center',
  },
  leaderboardSection: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.lg,
  },
  leaderboardCard: {
    backgroundColor: colors.surface,
    borderRadius: 16,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: colors.border,
    ...shadows.sm,
  },
  leaderboardSubtitle: {
    fontSize: 12,
    color: colors.text.secondary,
    textAlign: 'center',
    marginBottom: spacing.lg,
  },
  leaderItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  currentUser: {
    backgroundColor: colors.surfaceVariant,
    borderRadius: 12,
    paddingHorizontal: spacing.md,
    borderBottomWidth: 0,
  },
  leaderRank: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: colors.primary + '20',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: spacing.md,
  },
  rankNumber: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.primary,
  },
  leaderInfo: {
    flex: 1,
  },
  leaderName: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.text.primary,
    marginBottom: 2,
  },
  leaderReports: {
    fontSize: 11,
    color: colors.text.secondary,
  },
  leaderBadge: {
    width: 32,
    height: 32,
    justifyContent: 'center',
    alignItems: 'center',
  },
  leaderBadgeText: {
    fontSize: 16,
  },
});