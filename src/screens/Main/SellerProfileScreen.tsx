import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  useWindowDimensions,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors } from '../../constants/colors';
import { useChat } from '../../hooks/useChat';
import { BackArrowIcon, MessageIcon } from '../../components/Icons';

interface SellerProfileScreenProps {
  navigation: any;
  route?: any;
}

interface SellerStats {
  rating: number;
  reviewCount: number;
  itemsSold: number;
  responseTime: string;
  joinedDate: string;
  totalEarnings: string;
  acceptanceRate: number;
}

// Mock seller data - in real app this would come from route params or API
const mockSellerData = {
  name: 'Juan Dela Cruz',
  avatar: '👤',
  bio: 'Selling quality items from campus. Fast delivery guaranteed!',
  verified: true,
  stats: {
    rating: 4.8,
    reviewCount: 145,
    itemsSold: 32,
    responseTime: '< 2 hours',
    joinedDate: '3 months ago',
    totalEarnings: '₱ 12,500',
    acceptanceRate: 98,
  } as SellerStats,
};

export const SellerProfileScreen: React.FC<SellerProfileScreenProps> = ({ navigation, route }) => {
  const insets = useSafeAreaInsets();
  const { startConversation } = useChat();
  const sellerData = route?.params?.seller || mockSellerData;
  const sellerId = route?.params?.sellerId || 'seller_1';

  const handleMessageSeller = async () => {
    const conversationId = await startConversation(
      sellerId,
      sellerData.name,
      sellerData.avatar
    );
    
    if (conversationId) {
      navigation.navigate('ChatDetail', {
        conversation: {
          id: conversationId,
          participantId: sellerId,
          participantName: sellerData.name,
          participantAvatar: sellerData.avatar,
          lastMessage: '',
          lastMessageTime: Date.now(),
          unreadCount: 0,
          isOnline: true,
        },
      });
    }
  };

  const renderStars = (rating: number) => {
    return (
      <View style={styles.starsContainer}>
        {[1, 2, 3, 4, 5].map((star) => (
          <Text key={star} style={styles.star}>
            {star <= Math.round(rating) ? '⭐' : '☆'}
          </Text>
        ))}
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <BackArrowIcon size={24} color={colors.textPrimary} />
        </TouchableOpacity>
        <Text style={styles.title}>Seller Profile</Text>
        <TouchableOpacity>
          <Text style={styles.moreIcon}>⋯</Text>
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={[styles.content, { paddingBottom: 130 }]}>
        {/* Seller Header */}
        <View style={styles.sellerHeader}>
          <Text style={styles.avatar}>{sellerData.avatar}</Text>
          <View style={styles.sellerInfo}>
            <View style={styles.nameContainer}>
              <Text style={styles.sellerName}>{sellerData.name}</Text>
              {sellerData.verified && (
                <Text style={styles.verifiedBadge}>✓ Verified</Text>
              )}
            </View>
            <Text style={styles.bio}>{sellerData.bio}</Text>
          </View>
        </View>

        {/* Rating Section */}
        <View style={styles.section}>
          <View style={styles.ratingBox}>
            <View style={styles.ratingLeft}>
              <Text style={styles.ratingNumber}>{sellerData.stats.rating}</Text>
              {renderStars(sellerData.stats.rating)}
              <Text style={styles.reviewCount}>({sellerData.stats.reviewCount} reviews)</Text>
            </View>
            <View style={styles.ratingStats}>
              <View style={styles.ratingStat}>
                <Text style={styles.ratingStatLabel}>Items Sold</Text>
                <Text style={styles.ratingStatValue}>{sellerData.stats.itemsSold}</Text>
              </View>
              <View style={styles.ratingStat}>
                <Text style={styles.ratingStatLabel}>Response Time</Text>
                <Text style={styles.ratingStatValue}>{sellerData.stats.responseTime}</Text>
              </View>
              <View style={styles.ratingStat}>
                <Text style={styles.ratingStatLabel}>Acceptance</Text>
                <Text style={styles.ratingStatValue}>{sellerData.stats.acceptanceRate}%</Text>
              </View>
            </View>
          </View>
        </View>

        {/* Stats Grid */}
        <View style={styles.statsGrid}>
          <View style={styles.statCard}>
            <Text style={styles.statIcon}>💰</Text>
            <Text style={styles.statValue}>{sellerData.stats.totalEarnings}</Text>
            <Text style={styles.statLabel}>Total Earnings</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statIcon}>📅</Text>
            <Text style={styles.statValue}>{sellerData.stats.joinedDate}</Text>
            <Text style={styles.statLabel}>Member Since</Text>
          </View>
        </View>

        {/* Performance Indicators */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Performance</Text>
          <View style={styles.performanceBox}>
            <View style={styles.performanceItem}>
              <View style={styles.performanceBar}>
                <View 
                  style={[
                    styles.performanceBarFill,
                    { width: '98%', backgroundColor: colors.success }
                  ]} 
                />
              </View>
              <Text style={styles.performanceLabel}>Acceptance Rate: {sellerData.stats.acceptanceRate}%</Text>
            </View>
            <View style={styles.performanceItem}>
              <View style={styles.performanceBar}>
                <View 
                  style={[
                    styles.performanceBarFill,
                    { width: '100%', backgroundColor: colors.success }
                  ]} 
                />
              </View>
              <Text style={styles.performanceLabel}>Completion Rate: 100%</Text>
            </View>
          </View>
        </View>

        {/* About Seller */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>About</Text>
          <View style={styles.aboutBox}>
            <View style={styles.aboutItem}>
              <Text style={styles.aboutItemIcon}>⏱️</Text>
              <View style={styles.aboutItemContent}>
                <Text style={styles.aboutItemTitle}>Response Time</Text>
                <Text style={styles.aboutItemValue}>{sellerData.stats.responseTime}</Text>
              </View>
            </View>
            <View style={styles.aboutItem}>
              <Text style={styles.aboutItemIcon}>🚚</Text>
              <View style={styles.aboutItemContent}>
                <Text style={styles.aboutItemTitle}>Shipping Time</Text>
                <Text style={styles.aboutItemValue}>1-2 days</Text>
              </View>
            </View>
            <View style={styles.aboutItem}>
              <Text style={styles.aboutItemIcon}>↩️</Text>
              <View style={styles.aboutItemContent}>
                <Text style={styles.aboutItemTitle}>Return Policy</Text>
                <Text style={styles.aboutItemValue}>7 days money-back guarantee</Text>
              </View>
            </View>
          </View>
        </View>

        {/* Action Buttons */}
        <View style={styles.actionSection}>
          <TouchableOpacity style={styles.primaryButton} onPress={handleMessageSeller}>
            <MessageIcon size={18} color={colors.white} />
            <Text style={styles.primaryButtonText}>Message Seller</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.secondaryButton}>
            <Text style={styles.secondaryButtonText}>👁️ View All Items</Text>
          </TouchableOpacity>
        </View>

        {/* Reviews Summary */}
        <View style={styles.section}>
          <View style={styles.reviewsHeader}>
            <Text style={styles.sectionTitle}>Recent Reviews</Text>
            <TouchableOpacity>
              <Text style={styles.seeAllLink}>See all →</Text>
            </TouchableOpacity>
          </View>
          
          <View style={styles.reviewCard}>
            <View style={styles.reviewCardHeader}>
              <Text style={styles.reviewerName}>Maria Santos</Text>
              <View style={styles.reviewStars}>
                {[1, 2, 3, 4, 5].map((star) => (
                  <Text key={star} style={styles.smallStar}>
                    {star <= 5 ? '⭐' : '☆'}
                  </Text>
                ))}
              </View>
            </View>
            <Text style={styles.reviewDate}>2 days ago</Text>
            <Text style={styles.reviewComment}>Great item quality and very fast delivery. Highly recommended!</Text>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.white,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  title: {
    fontSize: 20,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  moreIcon: {
    fontSize: 20,
    color: colors.textSecondary,
  },
  content: {
    paddingBottom: 30,
  },
  sellerHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    paddingHorizontal: 24,
    paddingVertical: 20,
    backgroundColor: colors.background,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  avatar: {
    fontSize: 48,
    marginRight: 16,
  },
  sellerInfo: {
    flex: 1,
  },
  nameContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  sellerName: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.textPrimary,
    marginRight: 8,
  },
  verifiedBadge: {
    fontSize: 12,
    color: colors.success,
    fontWeight: '600',
  },
  bio: {
    fontSize: 13,
    color: colors.textSecondary,
    lineHeight: 18,
  },
  section: {
    paddingHorizontal: 24,
    marginVertical: 16,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.textPrimary,
    marginBottom: 12,
  },
  ratingBox: {
    backgroundColor: colors.background,
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: colors.border,
    flexDirection: 'row',
  },
  ratingLeft: {
    alignItems: 'center',
    marginRight: 20,
  },
  ratingNumber: {
    fontSize: 32,
    fontWeight: '700',
    color: colors.primary,
  },
  starsContainer: {
    flexDirection: 'row',
    marginVertical: 4,
  },
  star: {
    fontSize: 14,
    marginRight: 2,
  },
  reviewCount: {
    fontSize: 11,
    color: colors.textSecondary,
  },
  ratingStats: {
    flex: 1,
    gap: 12,
  },
  ratingStat: {
    alignItems: 'center',
  },
  ratingStatLabel: {
    fontSize: 11,
    color: colors.textSecondary,
    marginBottom: 4,
  },
  ratingStatValue: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  statsGrid: {
    flexDirection: 'row',
    paddingHorizontal: 24,
    gap: 12,
  },
  statCard: {
    flex: 1,
    backgroundColor: colors.background,
    borderRadius: 10,
    padding: 16,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.border,
  },
  statIcon: {
    fontSize: 28,
    marginBottom: 8,
  },
  statValue: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.textPrimary,
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 11,
    color: colors.textSecondary,
    textAlign: 'center',
  },
  performanceBox: {
    backgroundColor: colors.background,
    borderRadius: 10,
    padding: 16,
    gap: 16,
    borderWidth: 1,
    borderColor: colors.border,
  },
  performanceItem: {
    gap: 8,
  },
  performanceBar: {
    height: 8,
    backgroundColor: '#E0E0E0',
    borderRadius: 4,
    overflow: 'hidden',
  },
  performanceBarFill: {
    height: '100%',
  },
  performanceLabel: {
    fontSize: 12,
    color: colors.textSecondary,
    fontWeight: '600',
  },
  aboutBox: {
    gap: 12,
  },
  aboutItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: colors.background,
    borderRadius: 8,
    padding: 12,
    borderWidth: 1,
    borderColor: colors.border,
  },
  aboutItemIcon: {
    fontSize: 20,
    marginRight: 12,
  },
  aboutItemContent: {
    flex: 1,
  },
  aboutItemTitle: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.textSecondary,
    marginBottom: 2,
  },
  aboutItemValue: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.textPrimary,
  },
  actionSection: {
    paddingHorizontal: 24,
    marginVertical: 16,
    gap: 12,
  },
  primaryButton: {
    backgroundColor: colors.primary,
    paddingVertical: 14,
    borderRadius: 10,
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 8,
  },
  primaryButtonText: {
    color: colors.white,
    fontSize: 16,
    fontWeight: '700',
  },
  secondaryButton: {
    backgroundColor: colors.background,
    borderWidth: 1,
    borderColor: colors.border,
    paddingVertical: 14,
    borderRadius: 10,
    alignItems: 'center',
  },
  secondaryButtonText: {
    color: colors.primary,
    fontSize: 16,
    fontWeight: '700',
  },
  reviewsHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  seeAllLink: {
    fontSize: 12,
    color: colors.primary,
    fontWeight: '600',
  },
  reviewCard: {
    backgroundColor: colors.background,
    borderRadius: 10,
    padding: 12,
    borderWidth: 1,
    borderColor: colors.border,
  },
  reviewCardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  reviewerName: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.textPrimary,
  },
  reviewStars: {
    flexDirection: 'row',
  },
  smallStar: {
    fontSize: 12,
    marginRight: 2,
  },
  reviewDate: {
    fontSize: 11,
    color: colors.textTertiary,
    marginBottom: 6,
  },
  reviewComment: {
    fontSize: 12,
    color: colors.textSecondary,
    lineHeight: 18,
  },
});
