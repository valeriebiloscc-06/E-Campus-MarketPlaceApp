import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Image,
  TouchableOpacity,
  FlatList,
  TextInput,
  Alert,
  useWindowDimensions,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';
import { colors } from '../../constants/colors';
import { NotificationIcon } from '../../components/Icons';
import { useCartFirebase } from '../../hooks/useCartFirebase';

interface HomeScreenProps {
  navigation: any;
}

interface Product {
  id: string;
  name: string;
  image: any;
  price: string;
  rating: number;
}

const PRODUCTS: Product[] = [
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

const CATEGORIES = ['Uniforms', 'Books', 'Supplies'];

export const HomeScreen: React.FC<HomeScreenProps> = ({ navigation }) => {
  const insets = useSafeAreaInsets();
  const dimensions = useWindowDimensions();
  const { addItem, loading: cartLoading } = useCartFirebase();
  const [forceUpdate, setForceUpdate] = useState(0);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [filteredProducts, setFilteredProducts] = useState(PRODUCTS);
  const [addingProductId, setAddingProductId] = useState<string | null>(null);

  useFocusEffect(
    React.useCallback(() => {
      setForceUpdate((prev) => prev + 1);
    }, [])
  );

  const handleSearch = (text: string) => {
    setSearchQuery(text);
    setSelectedCategory(null); // Clear category filter when searching
    
    if (text.trim() === '') {
      setFilteredProducts(PRODUCTS);
    } else {
      const searchTerm = text.toLowerCase().trim();
      const filtered = PRODUCTS.filter((product) => {
        // Search by name
        const nameMatch = product.name.toLowerCase().includes(searchTerm);
        
        // Search by price (e.g., "350" or "₱350")
        const priceMatch = product.price.toLowerCase().includes(searchTerm);
        
        return nameMatch || priceMatch;
      });
      setFilteredProducts(filtered);
    }
  };

  const handleCategorySelect = (category: string) => {
    if (selectedCategory === category) {
      setSelectedCategory(null);
      setFilteredProducts(PRODUCTS);
    } else {
      setSelectedCategory(category);
      // Filter products by category (simplified mapping)
      const categoryMap: { [key: string]: string[] } = {
        Uniforms: ['BSTM UNIFORM'],
        Books: ['Booklet', 'Textbook'],
        Supplies: ['School ID'],
      };
      const filtered = PRODUCTS.filter((p) =>
        categoryMap[category]?.includes(p.name)
      );
      setFilteredProducts(filtered);
    }
  };

  const handleAddToCart = async (product: Product) => {
    if (addingProductId) return; // Prevent multiple taps
    
    setAddingProductId(product.id);
    try {
      const priceValue = product.price.replace('₱ ', '').replace(/,/g, '');
      await addItem({
        id: product.id,
        name: product.name,
        price: parseFloat(priceValue),
        quantity: 1,
        image: product.image,
        category: 'Home',
      });
      
      Alert.alert('Success', `${product.name} added to cart!`, [
        { text: 'OK', onPress: () => {} },
      ]);
    } catch (error) {
      Alert.alert('Error', 'Failed to add item to cart. Please try again.');
    } finally {
      setAddingProductId(null);
    }
  };

  const handleProductPress = (product: Product) => {
    navigation.navigate('ProductDetail', { product });
  };

  const handleNotificationPress = () => {
    Alert.alert('Notifications', 'You have no new notifications', [
      { text: 'OK', onPress: () => {} },
    ]);
  };

  const handlePromoPress = () => {
    Alert.alert('Special Offer', 'Get 20% off on your next purchase!', [
      { text: 'Cancel', onPress: () => {} },
      {
        text: 'Shop Now',
        onPress: () => setSelectedCategory('Uniforms'),
      },
    ]);
  };

  const handleViewAllProducts = () => {
    setSelectedCategory(null);
    setSearchQuery('');
    setFilteredProducts(PRODUCTS);
  };

  const handleViewAllCategories = () => {
    navigation.navigate('Categories');
  };

  const renderProductCard = ({ item }: { item: Product }) => (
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

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScrollView 
        style={styles.scrollView}
        contentContainerStyle={[styles.content, { paddingBottom: 130 }]}
      >
        {/* Header */}
        <View style={styles.header}>
          <Image
            source={require('../../../assets/images/logoscclink.png')}
            style={styles.logoImage}
            resizeMode="contain"
          />
          <TouchableOpacity
            style={styles.notificationIcon}
            onPress={handleNotificationPress}
          >
            <NotificationIcon size={20} color={colors.primary} />
          </TouchableOpacity>
        </View>

        {/* Search Bar */}
        <View style={styles.searchContainer}>
          <TextInput
            style={styles.searchInput}
            placeholder="🔍 Search products..."
            placeholderTextColor={colors.textTertiary}
            value={searchQuery}
            onChangeText={handleSearch}
          />
        </View>

        {/* Promo Banner - Hidden when searching */}
        {!searchQuery.trim() && (
          <TouchableOpacity
            style={styles.promoBanner}
            onPress={handlePromoPress}
            activeOpacity={0.8}
          >
            <Text style={styles.promoTitle}>Special Offer</Text>
            <Text style={styles.promoSubtitle}>Get 20% off on first order</Text>
            <TouchableOpacity style={styles.promoButton}>
              <Text style={styles.promoButtonText}>Shop Now</Text>
            </TouchableOpacity>
          </TouchableOpacity>
        )}

        {/* Categories Section - Hidden when searching */}
        {!searchQuery.trim() && (
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Categories</Text>
              <TouchableOpacity onPress={handleViewAllCategories}>
                <Text style={styles.seeAll}>See All →</Text>
              </TouchableOpacity>
            </View>
            <View style={styles.categoriesGrid}>
              {CATEGORIES.map((cat, idx) => (
                <TouchableOpacity
                  key={idx}
                  style={[
                    styles.categoryTag,
                    selectedCategory === cat && styles.categoryTagActive,
                  ]}
                  onPress={() => handleCategorySelect(cat)}
                >
                  <Text
                    style={[
                      styles.categoryText,
                      selectedCategory === cat && styles.categoryTextActive,
                    ]}
                  >
                    {cat}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        )}

        {/* Featured Products / Search Results */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>{searchQuery.trim() ? 'Search Results' : 'Featured Products'}</Text>
            <TouchableOpacity onPress={handleViewAllProducts}>
              <Text style={styles.seeAll}>See All →</Text>
            </TouchableOpacity>
          </View>
          {filteredProducts.length > 0 ? (
            <FlatList
              data={filteredProducts}
              renderItem={renderProductCard}
              keyExtractor={(item) => item.id}
              numColumns={2}
              columnWrapperStyle={styles.productRow}
              scrollEnabled={false}
            />
          ) : (
            <View style={styles.noResultsContainer}>
              <Text style={styles.noResultsText}>No products found</Text>
            </View>
          )}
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
  scrollView: {
    flex: 1,
  },
  content: {
    paddingBottom: 0, // Will be set dynamically with insets
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingTop: 16,
    paddingBottom: 16,
  },
  greeting: {
    fontSize: 36,
    color: colors.primary,
    fontFamily: 'SukajanBrushDemoRegular',
    letterSpacing: 1,
    textShadowColor: 'rgba(167, 61, 61, 0.2)',
    textShadowOffset: { width: 2, height: 2 },
    textShadowRadius: 3,
  },
  logoImage: {
    width: 120,
    height: 60,
  },
  notificationIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.background,
    justifyContent: 'center',
    alignItems: 'center',
  },
  notificationBell: {
    fontSize: 20,
  },
  searchContainer: {
    paddingHorizontal: 24,
    marginBottom: 20,
  },
  searchInput: {
    backgroundColor: colors.background,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 10,
    paddingHorizontal: 16,
    paddingVertical: 12,
    color: colors.textPrimary,
    fontSize: 16,
  },
  promoBanner: {
    marginHorizontal: 24,
    backgroundColor: colors.primary,
    borderRadius: 12,
    padding: 20,
    marginBottom: 24,
  },
  promoTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: colors.white,
    marginBottom: 4,
  },
  promoSubtitle: {
    fontSize: 14,
    color: colors.white,
    opacity: 0.9,
    marginBottom: 12,
  },
  promoButton: {
    backgroundColor: colors.white,
    borderRadius: 8,
    paddingVertical: 8,
    paddingHorizontal: 16,
    alignSelf: 'flex-start',
  },
  promoButtonText: {
    color: colors.primary,
    fontWeight: '600',
    fontSize: 14,
  },
  section: {
    paddingHorizontal: 24,
    marginBottom: 24,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  seeAll: {
    fontSize: 14,
    color: colors.primary,
    fontWeight: '600',
  },
  categoriesGrid: {
    flexDirection: 'row',
    gap: 8,
    flexWrap: 'wrap',
  },
  categoryTag: {
    backgroundColor: colors.background,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  categoryTagActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  categoryText: {
    fontSize: 14,
    color: colors.textPrimary,
    fontWeight: '500',
  },
  categoryTextActive: {
    color: colors.white,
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
  noResultsContainer: {
    paddingVertical: 40,
    alignItems: 'center',
  },
  noResultsText: {
    fontSize: 16,
    color: colors.textSecondary,
    fontWeight: '500',
  },
});
