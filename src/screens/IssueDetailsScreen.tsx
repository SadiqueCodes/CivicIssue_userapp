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
  Share,
  Alert,
  Dimensions,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useNavigation, useRoute } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';

import { RootStackParamList, Issue } from '../types';
import { colors, typography, spacing, shadows } from '../constants/theme';

type NavigationProp = StackNavigationProp<RootStackParamList>;
type RouteProp = {
  params: {
    issueId: string;
  };
};

// Demo issue details for Jharkhand
const issueDetail: Issue = {
  id: '1',
  title: 'कनके रोड पर बड़ा गड्ढा',
  description: 'मेडिकल कॉलेज के पास कनके रोड पर एक बड़ा गड्ढा है जो ट्रैफिक की समस्या पैदा कर रहा है। यह लगभग 2 फुट गहरा और 3 फुट चौड़ा है, जो दोपहिया और कारों दोनों के लिए खतरनाक है।',
  category: 'road',
  priority: 'high',
  status: 'in-progress',
  location: {
    latitude: 23.3441,
    longitude: 85.3096,
    address: 'Kanke Road, RIMS Medical College के पास, Ranchi',
  },
  reportedBy: 'राजेश कुमार',
  reportedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
  images: [
    'https://example.com/pothole1.jpg',
    'https://example.com/pothole2.jpg',
  ],
};

const statusUpdates = [
  {
    id: '1',
    status: 'in-progress',
    title: 'कार्य शुरू हुआ',
    subtitle: 'Work Started',
    description: 'रांची नगर निगम की टीम ने साइट का निरीक्षण किया और मरम्मत का काम शुरू कर दिया है। सामग्री का इंतजार है।',
    timestamp: new Date(Date.now() - 6 * 60 * 60 * 1000),
    assignedTo: 'रांची नगर निगम टीम A',
    icon: 'construct',
    color: colors.primary,
  },
  {
    id: '2',
    status: 'assigned',
    title: 'टीम असाइन की गई',
    subtitle: 'Team Assigned',
    description: 'शिकायत की जांच के बाद रोड मेंटेनेंस टीम को यह काम सौंपा गया है। जल्द ही काम शुरू होगा।',
    timestamp: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000),
    assignedTo: 'रोड मेंटेनेंस विभाग',
    icon: 'person-add',
    color: colors.accent,
  },
  {
    id: '3',
    status: 'acknowledged',
    title: 'शिकायत स्वीकार की गई',
    subtitle: 'Issue Acknowledged',
    description: 'आपकी शिकायत प्राप्त हुई है और संबंधित विभाग को भेजी गई है। धन्यवाद!',
    timestamp: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
    icon: 'checkmark-circle',
    color: colors.success,
  },
];

export default function IssueDetailsScreen() {
  const navigation = useNavigation<NavigationProp>();
  const route = useRoute<RouteProp>();
  const [issue, setIssue] = useState<Issue>(issueDetail);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadIssueDetails();
  }, []);

  const loadIssueDetails = async () => {
    setLoading(true);
    try {
      await new Promise(resolve => setTimeout(resolve, 1000));
      setIssue(issueDetail);
    } catch (error) {
      Alert.alert('Error', 'समस्या की जानकारी नहीं मिली / Could not load issue details');
    } finally {
      setLoading(false);
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'new': return 'time-outline';
      case 'in-progress': return 'construct';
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
    return date.toLocaleDateString('hi-IN', {
      year: 'numeric',
      month: 'long', 
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const handleShare = async () => {
    try {
      await Share.share({
        message: `मुझे NagarMitram पर एक समस्या मिली: "${issue.title}" - ${issue.location.address}. ऐप डाउनलोड करें और अपने क्षेत्र की समस्याओं की रिपोर्ट करें।`,
        title: 'NagarMitram Issue',
      });
    } catch (error) {
      Alert.alert('Error', 'शेयर नहीं कर सके / Could not share');
    }
  };

  const handleReport = () => {
    Alert.alert(
      'रिपोर्ट करें / Report Issue',
      'क्या आप इस समस्या को अनुपयुक्त के रूप में रिपोर्ट करना चाहते हैं?\nDo you want to report this issue as inappropriate?',
      [
        { text: 'रद्द करें / Cancel', style: 'cancel' },
        { text: 'रिपोर्ट करें / Report', style: 'destructive' },
      ]
    );
  };

  const renderStatusUpdate = ({ item }: { item: typeof statusUpdates[0] }) => (
    <View style={styles.statusUpdateItem}>
      <View style={styles.statusTimeline}>
        <View style={[styles.statusDot, { backgroundColor: item.color }]}>
          <Ionicons name={item.icon as any} size={16} color="white" />
        </View>
      </View>
      
      <View style={styles.statusContent}>
        <View style={styles.statusHeader}>
          <Text style={styles.statusTitle}>{item.title}</Text>
          <Text style={styles.statusTime}>
            {Math.floor((Date.now() - item.timestamp.getTime()) / (1000 * 60 * 60))}h ago
          </Text>
        </View>
        <Text style={styles.statusSubtitle}>{item.subtitle}</Text>
        <Text style={styles.statusDescription}>{item.description}</Text>
        {item.assignedTo && (
          <View style={styles.assignedToContainer}>
            <Ionicons name="person-outline" size={12} color={colors.text.secondary} />
            <Text style={styles.assignedToText}>{item.assignedTo}</Text>
          </View>
        )}
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor={colors.surface} />
      
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerTop}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => navigation.goBack()}
          >
            <Ionicons name="arrow-back" size={24} color={colors.text.primary} />
          </TouchableOpacity>
          
          <Text style={styles.headerTitle}>समस्या विवरण</Text>
          
          <View style={styles.headerActions}>
            <TouchableOpacity style={styles.headerAction} onPress={handleShare}>
              <Ionicons name="share-social" size={20} color={colors.text.secondary} />
            </TouchableOpacity>
            <TouchableOpacity style={styles.headerAction} onPress={handleReport}>
              <Ionicons name="flag" size={20} color={colors.text.secondary} />
            </TouchableOpacity>
          </View>
        </View>
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Issue Header Card */}
        <View style={styles.issueHeaderCard}>
          <View style={styles.issueMetadata}>
            <View style={styles.badges}>
              <View style={[styles.statusBadge, { backgroundColor: getStatusColor(issue.status) }]}>
                <Ionicons name={getStatusIcon(issue.status) as any} size={14} color="white" />
                <Text style={styles.badgeText}>{issue.status}</Text>
              </View>
              <View style={[styles.priorityBadge, { backgroundColor: getPriorityColor(issue.priority) }]}>
                <Text style={styles.badgeText}>{issue.priority.toUpperCase()}</Text>
              </View>
              <View style={styles.categoryBadge}>
                <Text style={styles.categoryBadgeText}>{issue.category}</Text>
              </View>
            </View>
            <Text style={styles.issueId}>#{issue.id}</Text>
          </View>
          
          <Text style={styles.issueTitle}>{issue.title}</Text>
          <Text style={styles.issueDescription}>{issue.description}</Text>
          
          {/* Location */}
          <View style={styles.locationCard}>
            <View style={styles.locationIcon}>
              <Ionicons name="location" size={20} color={colors.primary} />
            </View>
            <View style={styles.locationInfo}>
              <Text style={styles.locationAddress}>{issue.location.address}</Text>
              <Text style={styles.locationCoords}>
                {issue.location.latitude.toFixed(4)}, {issue.location.longitude.toFixed(4)}
              </Text>
            </View>
            <TouchableOpacity style={styles.mapButton}>
              <Ionicons name="map" size={16} color={colors.primary} />
              <Text style={styles.mapButtonText}>मैप देखें</Text>
            </TouchableOpacity>
          </View>

          {/* Report Info */}
          <View style={styles.reportInfo}>
            <View style={styles.reportInfoItem}>
              <Ionicons name="calendar-outline" size={16} color={colors.text.secondary} />
              <Text style={styles.reportInfoText}>
                रिपोर्ट की तारीख: {formatDate(issue.reportedAt)}
              </Text>
            </View>
            <View style={styles.reportInfoItem}>
              <Ionicons name="person-outline" size={16} color={colors.text.secondary} />
              <Text style={styles.reportInfoText}>
                रिपोर्टर: {issue.reportedBy}
              </Text>
            </View>
          </View>
        </View>

        {/* Images Section */}
        {issue.images && issue.images.length > 0 && (
          <View style={styles.imagesSection}>
            <Text style={styles.sectionTitle}>संलग्न तस्वीरें / Attached Images</Text>
            <ScrollView 
              horizontal 
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.imagesContainer}
            >
              {issue.images.map((uri, index) => (
                <TouchableOpacity key={index} style={styles.imageContainer}>
                  <View style={styles.imagePlaceholder}>
                    <Ionicons name="image" size={32} color={colors.text.light} />
                    <Text style={styles.imagePlaceholderText}>फोटो {index + 1}</Text>
                  </View>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        )}

        {/* Status Timeline */}
        <View style={styles.timelineSection}>
          <Text style={styles.sectionTitle}>स्थिति अपडेट / Status Updates</Text>
          
          <View style={styles.timeline}>
            {statusUpdates.map((update, index) => (
              <View key={update.id}>
                {renderStatusUpdate({ item: update })}
                {index < statusUpdates.length - 1 && <View style={styles.timelineConnector} />}
              </View>
            ))}
          </View>
        </View>

        {/* Action Buttons */}
        <View style={styles.actionsSection}>
          <Text style={styles.sectionTitle}>कार्रवाई / Actions</Text>
          
          <View style={styles.actionButtons}>
            <TouchableOpacity 
              style={styles.primaryActionButton}
              onPress={() => navigation.navigate('ReportIssue')}
            >
              <LinearGradient
                colors={[colors.primary, colors.primaryDark]}
                style={styles.primaryActionGradient}
              >
                <Ionicons name="add-circle" size={20} color="white" />
                <Text style={styles.primaryActionText}>समान समस्या रिपोर्ट करें</Text>
              </LinearGradient>
            </TouchableOpacity>
            
            <TouchableOpacity 
              style={styles.secondaryActionButton}
              onPress={() => navigation.navigate('Map')}
            >
              <Ionicons name="map-outline" size={20} color={colors.primary} />
              <Text style={styles.secondaryActionText}>मैप पर देखें</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Related Issues */}
        <View style={styles.relatedSection}>
          <Text style={styles.sectionTitle}>संबंधित समस्याएं / Related Issues</Text>
          
          <View style={styles.relatedItem}>
            <View style={styles.relatedIcon}>
              <Ionicons name="car-outline" size={20} color={colors.primary} />
            </View>
            <View style={styles.relatedContent}>
              <Text style={styles.relatedTitle}>अप्पर बाजार में भी सड़क की समस्या</Text>
              <Text style={styles.relatedSubtitle}>Similar road issue in Upper Bazaar</Text>
              <Text style={styles.relatedLocation}>Upper Bazaar, Ranchi • 2 days ago</Text>
            </View>
            <TouchableOpacity>
              <Ionicons name="chevron-forward" size={16} color={colors.text.light} />
            </TouchableOpacity>
          </View>
          
          <TouchableOpacity style={styles.viewMoreRelated}>
            <Text style={styles.viewMoreText}>और भी देखें / View More</Text>
          </TouchableOpacity>
        </View>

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
    backgroundColor: colors.surface,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.xl,
    paddingBottom: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  headerTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  backButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.surfaceVariant,
    justifyContent: 'center',
    alignItems: 'center',
    ...shadows.sm,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: colors.text.primary,
  },
  headerActions: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  headerAction: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.surfaceVariant,
    justifyContent: 'center',
    alignItems: 'center',
  },
  content: {
    flex: 1,
  },
  issueHeaderCard: {
    backgroundColor: colors.surface,
    margin: spacing.lg,
    borderRadius: 20,
    padding: spacing.xl,
    borderWidth: 1,
    borderColor: colors.border,
    ...shadows.md,
  },
  issueMetadata: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.lg,
  },
  badges: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 16,
    gap: 4,
  },
  priorityBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  categoryBadge: {
    backgroundColor: colors.surfaceVariant,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  badgeText: {
    fontSize: 11,
    fontWeight: '600',
    color: 'white',
    textTransform: 'capitalize',
  },
  categoryBadgeText: {
    fontSize: 10,
    fontWeight: '600',
    color: colors.primary,
    textTransform: 'uppercase',
  },
  issueId: {
    fontSize: 12,
    color: colors.text.light,
    fontFamily: 'monospace',
  },
  issueTitle: {
    fontSize: 22,
    fontWeight: '700',
    color: colors.text.primary,
    marginBottom: spacing.md,
    lineHeight: 28,
  },
  issueDescription: {
    fontSize: 15,
    color: colors.text.secondary,
    lineHeight: 22,
    marginBottom: spacing.lg,
  },
  locationCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surfaceVariant,
    borderRadius: 12,
    padding: spacing.md,
    marginBottom: spacing.md,
  },
  locationIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors.surface,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: spacing.md,
  },
  locationInfo: {
    flex: 1,
  },
  locationAddress: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.text.primary,
    marginBottom: 2,
  },
  locationCoords: {
    fontSize: 11,
    color: colors.text.secondary,
    fontFamily: 'monospace',
  },
  mapButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: 8,
    gap: 4,
  },
  mapButtonText: {
    fontSize: 12,
    color: colors.primary,
    fontWeight: '600',
  },
  reportInfo: {
    gap: spacing.sm,
  },
  reportInfoItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  reportInfoText: {
    fontSize: 12,
    color: colors.text.secondary,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.text.primary,
    marginBottom: spacing.lg,
    paddingHorizontal: spacing.lg,
  },
  imagesSection: {
    marginBottom: spacing.lg,
  },
  imagesContainer: {
    paddingHorizontal: spacing.lg,
    gap: spacing.sm,
  },
  imageContainer: {
    borderRadius: 12,
    overflow: 'hidden',
    ...shadows.sm,
  },
  imagePlaceholder: {
    width: 120,
    height: 90,
    backgroundColor: colors.surfaceVariant,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 12,
  },
  imagePlaceholderText: {
    fontSize: 11,
    color: colors.text.secondary,
    marginTop: 4,
  },
  timelineSection: {
    marginBottom: spacing.lg,
  },
  timeline: {
    paddingHorizontal: spacing.lg,
  },
  statusUpdateItem: {
    flexDirection: 'row',
    marginBottom: spacing.lg,
  },
  statusTimeline: {
    alignItems: 'center',
    marginRight: spacing.md,
    paddingTop: spacing.xs,
  },
  statusDot: {
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 3,
    borderColor: colors.surface,
    ...shadows.sm,
  },
  timelineConnector: {
    width: 2,
    height: 40,
    backgroundColor: colors.border,
    marginLeft: 15,
    marginBottom: spacing.md,
  },
  statusContent: {
    flex: 1,
    backgroundColor: colors.surface,
    borderRadius: 12,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
    ...shadows.sm,
  },
  statusHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.xs,
  },
  statusTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.text.primary,
  },
  statusTime: {
    fontSize: 11,
    color: colors.text.light,
  },
  statusSubtitle: {
    fontSize: 12,
    color: colors.text.secondary,
    marginBottom: spacing.xs,
  },
  statusDescription: {
    fontSize: 12,
    color: colors.text.secondary,
    lineHeight: 16,
    marginBottom: spacing.sm,
  },
  assignedToContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  assignedToText: {
    fontSize: 11,
    color: colors.primary,
    fontWeight: '500',
  },
  actionsSection: {
    marginBottom: spacing.lg,
  },
  actionButtons: {
    paddingHorizontal: spacing.lg,
    gap: spacing.md,
  },
  primaryActionButton: {
    borderRadius: 12,
    overflow: 'hidden',
    ...shadows.md,
  },
  primaryActionGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    gap: spacing.sm,
  },
  primaryActionText: {
    fontSize: 16,
    fontWeight: '700',
    color: 'white',
  },
  secondaryActionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surface,
    borderWidth: 2,
    borderColor: colors.border,
    paddingVertical: 14,
    borderRadius: 12,
    gap: spacing.sm,
  },
  secondaryActionText: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.primary,
  },
  relatedSection: {
    marginBottom: spacing.lg,
  },
  relatedItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    marginHorizontal: spacing.lg,
    padding: spacing.lg,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: spacing.sm,
    ...shadows.sm,
  },
  relatedIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.surfaceVariant,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: spacing.md,
  },
  relatedContent: {
    flex: 1,
  },
  relatedTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.text.primary,
    marginBottom: 2,
  },
  relatedSubtitle: {
    fontSize: 12,
    color: colors.text.secondary,
    marginBottom: spacing.xs,
  },
  relatedLocation: {
    fontSize: 11,
    color: colors.text.light,
  },
  viewMoreRelated: {
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
  },
  viewMoreText: {
    fontSize: 14,
    color: colors.primary,
    fontWeight: '600',
  },
});