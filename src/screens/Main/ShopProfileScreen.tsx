import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  FlatList,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors } from '../../constants/colors';
import { useChat } from '../../hooks/useChat';
import { useAuth } from '../../services/authContext';

interface ShopProfileScreenProps {
  navigation: any;
  route: any;
}

interface ShopProduct {
  id: string;
  name: string;
  image: any;
  price: string;
  rating: number;
}

interface ShopReview {
  id: string;
  reviewer: string;
  rating: number;
  date: string;
  comment: string;
}

const MOCK_SHOP = {
  id: '1',
  name: 'SCC Campus Shop',
  avatar: '🏪',
  isVerified: true,
  bio: 'Official school supplies and merchandise store. Trusted by students since 2020.',
  rating: 4.8,
  totalReviews: 234,
  itemsSold: 1250,
  responseTime: '< 1 hour',
  acceptanceRate: '99%',
  joinDate: 'January 2020',
  followerCount: 5423,
  totalEarnings: '₱ 125,450',
};

const SHOP_PRODUCTS: ShopProduct[] = [
  {
    id: '1',
    name: 'BSTM UNIFORM',
    image: require('../../../assets/images/logoscclink.png'),
    price: '₱ 350.00',
    rating: 4.5,
  },
  {
    id: '2',
    name: 'Booklet',
    image: require('../../../assets/images/logoscclink.png'),
    price: '₱ 9.00',
    rating: 4.0,
  },
  {
    id: '3',
    name: 'School ID',
    image: require('../../../assets/images/logoscclink.png'),
    price: '₱ 50.00',
    rating: 4.8,
  },
  {
    id: '4',
    name: 'Textbook',
    image: require('../../../assets/images/logoscclink.png'),
    price: '₱ 250.00',
    rating: 4.2,
  },
];

const SHOP_REVIEWS: ShopReview[] = [
  {
    id: '1',
    reviewer: 'Maria Santos',
    rating: 5,
    date: '2 days ago',
    comment: 'Great quality items! Very fast shipping and excellent communication.',
  },
  {
    id: '2',
    reviewer: 'John Reyes',
    rating: 5,
    date: '1 week ago',
    comment: 'Best uniforms in campus. Authentic and affordable prices.',
  },
  {
    id: '3',
    reviewer: 'Ana Cruz',
    rating: 4,
    date: '2 weeks ago',
    comment: 'Good items but took a bit longer to arrive. Still satisfied!',
  },
];

export const ShopProfileScreen: React.FC<ShopProfileScreenProps> = ({ navigation, route }) => {
  const insets = useSafeAreaInsets();
  const [isFollowing, setIsFollowing] = useState(false);
  const [messagingLoading, setMessagingLoading] = useState(false);
  const shopData = route?.params?.shop || MOCK_SHOP;
  const { user } = useAuth();

  const handleFollowPress = () => {
    setIsFollowing(!isFollowing);
    Alert.alert(isFollowing ? 'Unfollowed' : 'Followed', 
      isFollowing ? `You unfollowed ${shopData.name}` : `You followed ${shopData.name}!`
    );
  };

  const handleMessageShop = async () => {
    if (!user?.uid) {
      Alert.alert('Error', 'You must be logged in to message');
      return;
    }

    setMessagingLoading(true);
    try {
      // Generate conversation ID from both user IDs (consistent ordering)
      const conversationId = [user.uid, shopData.id].sort().join('_');

      // Navigate to ChatDetail screen
      navigation.navigate('ChatDetail', {
        conversation: {
          id: conversationId,
          participantId: shopData.id,
          participantName: shopData.name,
          participantAvatar: shopData.avatar,
          lastMessage: '',
          lastMessageTime: Date.now(),
          unreadCount: 0,
          isOnline: true,
        },
      });
    } catch (error: any) {
      Alert.alert('Error', 'Failed to open chat. Please try again.');
      console.error('Chat error:', error);
    } finally {
      setMessagingLoading(false);
    }
  };

  const handleProductPress = (product: ShopProduct) => {
    navigation.navigate('ProductDetail', { product });
  };

  const renderProductCard = ({ item }: { item: ShopProduct }) => (
    <TouchableOpacity
      style={styles.productCard}
      onPress={() => handleProductPress(item)}
    >
      <Image source={item.image} style={styles.productImage} resizeMode="contain" />
      <Text style={styles.productName} numberOfLines={2}>
        {item.name}
      </Text>
      <Text style={styles.productPrice}>{item.price}</Text>
      <View style={styles.ratingContainer}>
        <Text style={styles.rating}>⭐ {item.rating}</Text>
      </View>
    </TouchableOpacity>
  );

  const renderReviewItem = ({ item }: { item: ShopReview }) => (
    <View style={styles.reviewCard}>
      <View style={styles.reviewHeader}>
        <Text style={styles.reviewerName}>{item.reviewer}</Text>
        <Text style={styles.reviewDate}>{item.date}</Text>
      </View>
      <View style={styles.ratingStars}>
        {[...Array(5)].map((_, i) => (
          <Text key={i} style={styles.star}>
            {i < item.rating ? '⭐' : '☆'}
          </Text>
        ))}
      </View>
      <Text style={styles.reviewComment}>{item.comment}</Text>
    </View>
  );

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScrollView style={styles.scrollView} contentContainerStyle={{ paddingBottom: 20 }}>
        {/* Back Button */}
        <View style={styles.backButtonContainer}>
          <TouchableOpacity onPress={() => navigation.goBack()}>
            <Text style={styles.backButton}>← Back</Text>
          </TouchableOpacity>
        </View>

        {/* Shop Header */}
        <View style={styles.shopHeader}>
          <Text style={styles.shopAvatar}>{shopData.avatar}</Text>
          <View style={styles.shopInfo}>
            <View style={styles.nameRow}>
              <Text style={styles.shopName}>{shopData.name}</Text>
              {shopData.isVerified && <Text style={styles.verified}>✓ Verified</Text>}
            </View>
            <Text style={styles.shopBio}>{shopData.bio}</Text>
          </View>
        </View>

        {/* Rating Section */}
        <View style={styles.ratingSection}>
          <View style={styles.ratingBox}>
            <Text style={styles.ratingNumber}>{shopData.rating}</Text>
            <View style={styles.starsContainer}>
              {[...Array(5)].map((_, i) => (
                <Text key={i} style={styles.starIcon}>
                  {i < Math.floor(shopData.rating) ? '⭐' : '☆'}
                </Text>
              ))}
            </View>
            <Text style={styles.reviewCount}>({shopData.totalReviews} reviews)</Text>
          </View>

          <View style={styles.statsGrid}>
            <View style={styles.statItem}>
              <Text style={styles.statValue}>{shopData.itemsSold}</Text>
              <Text style={styles.statLabel}>Sold</Text>
            </View>
            <View style={styles.statItem}>
              <Text style={styles.statValue}>{shopData.responseTime}</Text>
              <Text style={styles.statLabel}>Response</Text>
            </View>
            <View style={styles.statItem}>
              <Text style={styles.statValue}>{shopData.acceptanceRate}</Text>
              <Text style={styles.statLabel}>Acceptance</Text>
            </View>
          </View>
        </View>

        {/* Shop Stats */}
        <View style={styles.statsContainer}>
          <View style={styles.statRow}>
            <Text style={styles.statLabelLeft}>💰 Total Earnings</Text>
            <Text style={styles.statValueRight}>{shopData.totalEarnings}</Text>
          </View>
          <View style={styles.statRow}>
            <Text style={styles.statLabelLeft}>📅 Member Since</Text>
            <Text style={styles.statValueRight}>{shopData.joinDate}</Text>
          </View>
          <View style={styles.statRow}>
            <Text style={styles.statLabelLeft}>👥 Followers</Text>
            <Text style={styles.statValueRight}>{shopData.followerCount.toLocaleString()}</Text>
          </View>
        </View>

        {/* Action Buttons */}
        <View style={styles.actionButtons}>
          <TouchableOpacity
            style={[styles.button, styles.messageButton, messagingLoading && styles.buttonDisabled]}
            onPress={handleMessageShop}
            disabled={messagingLoading}
          >
            {messagingLoading ? (
              <ActivityIndicator size="small" color={colors.white} />
            ) : (
              <Text style={styles.messageButtonText}>💬 Message</Text>
            )}
          </TouchableOpacity>
          <TouchableOpacity
            style={[
              styles.button,
              isFollowing ? styles.followingButton : styles.followButton,
            ]}
            onPress={handleFollowPress}
          >
            <Text
              style={[
                styles.followButtonText,
                isFollowing && styles.followingButtonText,
              ]}
            >
              {isFollowing ? '✓ Following' : '+ Follow'}
            </Text>
          </TouchableOpacity>
        </View>

        {/* Shop Products */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Shop Items ({SHOP_PRODUCTS.length})</Text>
          <FlatList
            data={SHOP_PRODUCTS}
            renderItem={renderProductCard}
            keyExtractor={(item) => item.id}
            numColumns={2}
            columnWrapperStyle={styles.productRow}
            scrollEnabled={false}
          />
        </View>

        {/* Shop Reviews */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Customer Reviews</Text>
          <FlatList
            data={SHOP_REVIEWS}
            renderItem={renderReviewItem}
            keyExtractor={(item) => item.id}
            scrollEnabled={false}
          />
        </View>

        {/* View All Reviews Button */}
        <TouchableOpacity style={styles.viewAllButton}>
          <Text style={styles.viewAllText}>View All Reviews →</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.white,
  },
  scrollView: {
    flex: 1,
  },
  backButtonContainer: {
    paddingHorizontal: 24,
    paddingVertical: 12,
  },
  backButton: {
    fontSize: 16,
    color: colors.primary,
    fontWeight: '600',
  },
  shopHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingBottom: 20,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  shopAvatar: {
    fontSize: 64,
    marginRight: 16,
  },
  shopInfo: {
    flex: 1,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
    flexWrap: 'wrap',
  },
  shopName: {
    fontSize: 20,
    fontWeight: '700',
    color: colors.textPrimary,
    marginRight: 8,
    flex: 0,
  },
  verified: {
    fontSize: 12,
    color: colors.success,
    fontWeight: '600',
    paddingVertical: 2,
    paddingHorizontal: 6,
    backgroundColor: '#F0FFF4',
    borderRadius: 4,
  },
  shopBio: {
    fontSize: 13,
    color: colors.textSecondary,
    lineHeight: 18,
  },
  ratingSection: {
    paddingHorizontal: 24,
    paddingVertical: 20,
  },
  ratingBox: {
    backgroundColor: colors.background,
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    alignItems: 'center',
  },
  ratingNumber: {
    fontSize: 32,
    fontWeight: '700',
    color: colors.primary,
    marginBottom: 4,
  },
  starsContainer: {
    flexDirection: 'row',
    marginBottom: 4,
  },
  starIcon: {
    fontSize: 16,
    marginHorizontal: 2,
  },
  reviewCount: {
    fontSize: 13,
    color: colors.textSecondary,
  },
  statsGrid: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  statItem: {
    alignItems: 'center',
  },
  statValue: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.textPrimary,
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 12,
    color: colors.textSecondary,
  },
  statsContainer: {
    paddingHorizontal: 24,
    paddingBottom: 20,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  statRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 12,
  },
  statLabelLeft: {
    fontSize: 14,
    color: colors.textSecondary,
  },
  statValueRight: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.textPrimary,
  },
  actionButtons: {
    flexDirection: 'row',
    paddingHorizontal: 24,
    paddingVertical: 20,
    gap: 12,
  },
  button: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  messageButton: {
    backgroundColor: colors.primary,
  },
  messageButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.white,
  },
  followButton: {
    backgroundColor: colors.background,
    borderWidth: 1,
    borderColor: colors.border,
  },
  followingButton: {
    backgroundColor: colors.primary,
  },
  followButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.primary,
  },
  followingButtonText: {
    color: colors.white,
  },
  section: {
    paddingHorizontal: 24,
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.textPrimary,
    marginBottom: 16,
  },
  productRow: {
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  productCard: {
    flex: 1,
    backgroundColor: colors.background,
    borderRadius: 10,
    padding: 12,
    marginHorizontal: 4,
    borderWidth: 1,
    borderColor: colors.border,
  },
  productImage: {
    width: '100%',
    height: 120,
    marginBottom: 8,
    backgroundColor: colors.white,
    borderRadius: 8,
  },
  productName: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.textPrimary,
    marginBottom: 4,
  },
  productPrice: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.primary,
    marginBottom: 4,
  },
  ratingContainer: {
    marginTop: 4,
  },
  rating: {
    fontSize: 12,
    color: colors.textSecondary,
  },
  reviewCard: {
    backgroundColor: colors.background,
    borderRadius: 10,
    padding: 12,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: colors.border,
  },
  reviewHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  reviewerName: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.textPrimary,
  },
  reviewDate: {
    fontSize: 12,
    color: colors.textTertiary,
  },
  ratingStars: {
    flexDirection: 'row',
    marginBottom: 8,
  },
  star: {
    fontSize: 12,
    marginRight: 2,
  },
  reviewComment: {
    fontSize: 13,
    color: colors.textSecondary,
    lineHeight: 18,
  },
  viewAllButton: {
    marginHorizontal: 24,
    paddingVertical: 12,
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  viewAllText: {
    fontSize: 14,
    color: colors.primary,
    fontWeight: '600',
  },
});
