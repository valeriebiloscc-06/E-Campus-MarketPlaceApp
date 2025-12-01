import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  Alert,
  useWindowDimensions,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors } from '../../constants/colors';
import { BackArrowIcon, MessageIcon } from '../../components/Icons';
import { useCartFirebase } from '../../hooks/useCartFirebase';
import { useChat } from '../../hooks/useChat';

interface ProductDetailScreenProps {
  navigation: any;
  route: any;
}

interface Review {
  id: string;
  author: string;
  rating: number;
  comment: string;
  date: string;
}

const mockReviews: Review[] = [
  {
    id: '1',
    author: 'Maria Santos',
    rating: 5,
    comment: 'Excellent quality! Very satisfied with my purchase.',
    date: '2 days ago',
  },
  {
    id: '2',
    author: 'John Reyes',
    rating: 4,
    comment: 'Good product, delivery was fast.',
    date: '1 week ago',
  },
  {
    id: '3',
    author: 'Ana Lopez',
    rating: 5,
    comment: 'Perfect fit and great price!',
    date: '2 weeks ago',
  },
];

export const ProductDetailScreen: React.FC<ProductDetailScreenProps> = ({ navigation, route }) => {
  const insets = useSafeAreaInsets();
  const { product } = route.params;
  const { addItem, loading: cartLoading } = useCartFirebase();
  const { startConversation } = useChat();
  const [quantity, setQuantity] = useState(1);
  const [isFavorite, setIsFavorite] = useState(false);
  const [isAdding, setIsAdding] = useState(false);

  const handleAddToCart = async () => {
    if (isAdding) return; // Prevent multiple taps
    
    setIsAdding(true);
    try {
      // Parse price and create cart item
      const priceValue = product.price.replace('₱ ', '').replace(/,/g, '');
      
      // Only include defined fields
      const cartItem: any = {
        id: product.id,
        name: product.name,
        price: parseFloat(priceValue),
        quantity: quantity,
        image: product.image,
      };
      
      // Only add category if it exists
      if (product.category) {
        cartItem.category = product.category;
      }
      
      await addItem(cartItem);
      
      Alert.alert('Success', `${quantity} x ${product.name} added to your cart!`, [
        { text: 'Continue Shopping', style: 'default' },
        { text: 'Go to Cart', onPress: () => navigation.navigate('MyCart') },
      ]);
      setQuantity(1); // Reset quantity after adding
    } catch (error) {
      Alert.alert('Error', 'Failed to add item to cart. Please try again.');
    } finally {
      setIsAdding(false);
    }
  };

  const handleBuyNow = () => {
    Alert.alert('Order Confirmed', `${quantity} x ${product.name} - Total: ₱${(parseFloat(product.price.replace('₱ ', '').replace(/,/g, '')) * quantity).toFixed(2)}`, [
      { text: 'Continue Shopping', style: 'default' },
      { text: 'View Orders', style: 'default' },
    ]);
  };

  const handleContactSeller = async () => {
    const sellerId = 'seller_campus_official';
    const sellerName = 'Campus Store Official';
    const conversationId = await startConversation(sellerId, sellerName, '🏪');
    
    if (conversationId) {
      navigation.navigate('ChatDetail', {
        conversation: {
          id: conversationId,
          participantId: sellerId,
          participantName: sellerName,
          participantAvatar: '🏪',
          lastMessage: '',
          lastMessageTime: Date.now(),
          unreadCount: 0,
          isOnline: true,
        },
      });
    }
  };

  const handleVisitShop = () => {
    const shopData = {
      id: '1',
      name: 'Campus Store Official',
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
    navigation.navigate('ShopProfile', { shop: shopData });
  };

  const renderStars = (rating: number) => {
    return (
      <View style={styles.starsContainer}>
        {[1, 2, 3, 4, 5].map((star) => (
          <Text key={star} style={styles.star}>
            {star <= Math.round(rating) ? '⭐' : '☆'}
          </Text>
        ))}
        <Text style={styles.ratingText}>({rating})</Text>
      </View>
    );
  };

  const renderReview = (review: Review) => (
    <View key={review.id} style={styles.reviewCard}>
      <View style={styles.reviewHeader}>
        <View style={styles.reviewAuthor}>
          <Text style={styles.reviewAuthorName}>{review.author}</Text>
          <Text style={styles.reviewDate}>{review.date}</Text>
        </View>
        <View style={styles.reviewStars}>
          {[1, 2, 3, 4, 5].map((star) => (
            <Text key={star} style={styles.smallStar}>
              {star <= review.rating ? '⭐' : '☆'}
            </Text>
          ))}
        </View>
      </View>
      <Text style={styles.reviewComment}>{review.comment}</Text>
    </View>
  );

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <BackArrowIcon size={24} color={colors.textPrimary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>{product.name}</Text>
        <TouchableOpacity onPress={() => setIsFavorite(!isFavorite)}>
          <Text style={styles.favoriteIcon}>{isFavorite ? '❤️' : '🤍'}</Text>
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={[styles.content, { paddingBottom: 130 }]}>
        {/* Product Image */}
        <View style={styles.imageContainer}>
          <Image
            source={product.image}
            style={styles.productImage}
            resizeMode="contain"
          />
          <View style={styles.badgeContainer}>
            <Text style={styles.badge}>Featured</Text>
          </View>
        </View>

        {/* Product Info */}
        <View style={styles.infoSection}>
          <Text style={styles.productName}>{product.name}</Text>
          
          {/* Rating */}
          <View style={styles.ratingSection}>
            {renderStars(product.rating)}
            <Text style={styles.ratingCount}>1,234 reviews</Text>
          </View>

          {/* Price */}
          <View style={styles.priceSection}>
            <Text style={styles.price}>{product.price}</Text>
            <Text style={styles.originalPrice}>₱ 450.00</Text>
            <View style={styles.discountBadge}>
              <Text style={styles.discountText}>-22%</Text>
            </View>
          </View>

          {/* Seller Info */}
          <View style={styles.sellerSection}>
            <View style={styles.sellerInfo}>
              <Text style={styles.sellerAvatar}>🏪</Text>
              <View style={styles.sellerDetails}>
                <Text style={styles.sellerName}>Campus Store Official</Text>
                <Text style={styles.sellerRating}>⭐ 4.8 • 5.2K followers</Text>
              </View>
            </View>
            <View style={styles.sellerButtonsContainer}>
              <TouchableOpacity style={styles.messageButton} onPress={handleContactSeller}>
                <MessageIcon size={18} color={colors.white} />
              </TouchableOpacity>
              <TouchableOpacity style={styles.visitButton} onPress={handleVisitShop}>
                <Text style={styles.visitButtonText}>Visit</Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* Description */}
          <View style={styles.descriptionSection}>
            <Text style={styles.sectionTitle}>Description</Text>
            <Text style={styles.description}>
              Official BSTM uniform with high-quality fabric. Perfect for school activities and events. 
              Available in various sizes. Machine washable and durable.
            </Text>
          </View>

          {/* Quantity Selector */}
          <View style={styles.quantitySection}>
            <Text style={styles.sectionTitle}>Quantity</Text>
            <View style={styles.quantityContainer}>
              <TouchableOpacity
                style={styles.quantityButton}
                onPress={() => quantity > 1 && setQuantity(quantity - 1)}
              >
                <Text style={styles.quantityButtonText}>−</Text>
              </TouchableOpacity>
              <Text style={styles.quantityValue}>{quantity}</Text>
              <TouchableOpacity
                style={styles.quantityButton}
                onPress={() => setQuantity(quantity + 1)}
              >
                <Text style={styles.quantityButtonText}>+</Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* Specifications */}
          <View style={styles.specsSection}>
            <Text style={styles.sectionTitle}>Specifications</Text>
            <View style={styles.specItem}>
              <Text style={styles.specLabel}>Material:</Text>
              <Text style={styles.specValue}>100% Cotton</Text>
            </View>
            <View style={styles.specItem}>
              <Text style={styles.specLabel}>Size:</Text>
              <Text style={styles.specValue}>S, M, L, XL, XXL</Text>
            </View>
            <View style={styles.specItem}>
              <Text style={styles.specLabel}>Shipping:</Text>
              <Text style={styles.specValue}>₱ 0.00 (Free)</Text>
            </View>
            <View style={styles.specItem}>
              <Text style={styles.specLabel}>Returns:</Text>
              <Text style={styles.specValue}>7 days money-back guarantee</Text>
            </View>
          </View>

          {/* Reviews Section */}
          <View style={styles.reviewsSection}>
            <View style={styles.reviewsHeader}>
              <Text style={styles.sectionTitle}>Reviews</Text>
              <TouchableOpacity>
                <Text style={styles.seeAllLink}>See all →</Text>
              </TouchableOpacity>
            </View>
            {mockReviews.map((review) => renderReview(review))}
          </View>
        </View>
      </ScrollView>

      {/* Action Buttons */}
      <View style={styles.actionButtons}>
        <TouchableOpacity
          style={[styles.button, styles.addToCartButton, isAdding && styles.disabledButton]}
          onPress={handleAddToCart}
          disabled={isAdding || cartLoading}
        >
          {isAdding ? (
            <ActivityIndicator size="small" color={colors.primary} />
          ) : (
            <Text style={styles.addToCartText}>🛒 Add to Cart</Text>
          )}
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.button, styles.buyNowButton]}
          onPress={handleBuyNow}
          disabled={isAdding}
        >
          <Text style={styles.buyNowText}>Buy Now</Text>
        </TouchableOpacity>
      </View>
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
  headerTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.textPrimary,
    flex: 1,
    marginHorizontal: 16,
    textAlign: 'center',
  },
  favoriteIcon: {
    fontSize: 20,
  },
  content: {
    paddingBottom: 30,
  },
  imageContainer: {
    position: 'relative',
    backgroundColor: colors.background,
    padding: 20,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 300,
  },
  productImage: {
    width: 250,
    height: 250,
  },
  badgeContainer: {
    position: 'absolute',
    top: 12,
    right: 12,
  },
  badge: {
    backgroundColor: colors.primary,
    color: colors.white,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    fontSize: 12,
    fontWeight: '600',
  },
  infoSection: {
    padding: 24,
  },
  productName: {
    fontSize: 20,
    fontWeight: '700',
    color: colors.textPrimary,
    marginBottom: 12,
  },
  ratingSection: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  starsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 8,
  },
  star: {
    fontSize: 14,
    marginRight: 2,
  },
  ratingText: {
    fontSize: 12,
    color: colors.textSecondary,
    marginLeft: 4,
  },
  ratingCount: {
    fontSize: 12,
    color: colors.textSecondary,
  },
  priceSection: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  price: {
    fontSize: 24,
    fontWeight: '700',
    color: colors.primary,
    marginRight: 12,
  },
  originalPrice: {
    fontSize: 14,
    color: colors.textTertiary,
    textDecorationLine: 'line-through',
  },
  discountBadge: {
    backgroundColor: colors.error,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
    marginLeft: 12,
  },
  discountText: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.white,
  },
  sellerSection: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 12,
    backgroundColor: colors.background,
    borderRadius: 10,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: colors.border,
  },
  sellerInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  sellerAvatar: {
    fontSize: 32,
    marginRight: 12,
  },
  sellerDetails: {
    flex: 1,
  },
  sellerName: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.textPrimary,
    marginBottom: 2,
  },
  sellerRating: {
    fontSize: 12,
    color: colors.textSecondary,
  },
  sellerButtonsContainer: {
    flexDirection: 'row',
    gap: 8,
    alignItems: 'center',
  },
  messageButton: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: colors.primary,
    backgroundColor: colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  messageButtonText: {
    fontSize: 16,
  },
  visitButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: colors.primary,
  },
  visitButtonText: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.primary,
  },
  descriptionSection: {
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.textPrimary,
    marginBottom: 8,
  },
  description: {
    fontSize: 13,
    color: colors.textSecondary,
    lineHeight: 20,
  },
  quantitySection: {
    marginBottom: 20,
  },
  quantityContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 8,
    width: 120,
  },
  quantityButton: {
    width: 36,
    height: 36,
    justifyContent: 'center',
    alignItems: 'center',
  },
  quantityButtonText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: colors.textPrimary,
  },
  quantityValue: {
    flex: 1,
    textAlign: 'center',
    fontSize: 14,
    fontWeight: '600',
    color: colors.textPrimary,
  },
  specsSection: {
    marginBottom: 20,
    paddingBottom: 20,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  specItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 8,
  },
  specLabel: {
    fontSize: 13,
    color: colors.textSecondary,
    fontWeight: '500',
  },
  specValue: {
    fontSize: 13,
    color: colors.textPrimary,
    fontWeight: '600',
    flex: 1,
    textAlign: 'right',
  },
  reviewsSection: {
    marginTop: 12,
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
    borderRadius: 8,
    padding: 12,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: colors.border,
  },
  reviewHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  reviewAuthor: {
    flex: 1,
  },
  reviewAuthorName: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.textPrimary,
    marginBottom: 2,
  },
  reviewDate: {
    fontSize: 11,
    color: colors.textTertiary,
  },
  reviewStars: {
    flexDirection: 'row',
  },
  smallStar: {
    fontSize: 12,
    marginRight: 2,
  },
  reviewComment: {
    fontSize: 12,
    color: colors.textSecondary,
    lineHeight: 18,
  },
  actionButtons: {
    flexDirection: 'row',
    paddingHorizontal: 24,
    paddingVertical: 12,
    backgroundColor: colors.white,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    gap: 12,
  },
  button: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  addToCartButton: {
    backgroundColor: colors.background,
    borderWidth: 2,
    borderColor: colors.primary,
  },
  addToCartText: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.primary,
  },
  buyNowButton: {
    backgroundColor: colors.primary,
  },
  buyNowText: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.white,
  },
  disabledButton: {
    opacity: 0.6,
  },
});
