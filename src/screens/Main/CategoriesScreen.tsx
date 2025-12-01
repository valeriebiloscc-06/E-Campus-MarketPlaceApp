import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  FlatList,
  Image,
  Alert,
  useWindowDimensions,
  TextInput,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';
import { colors } from '../../constants/colors';
import { Product, PRODUCTS_DATABASE } from '../../constants/products';

interface CategoriesScreenProps {
  navigation: any;
}

interface SubItem {
  id: string;
  name: string;
}

interface Subcategory {
  id: string;
  name: string;
  items: SubItem[];
}

interface Category {
  id: string;
  name: string;
  subcategories: Subcategory[];
}

const CATEGORIES: Category[] = [
  {
    id: '1',
    name: 'Grade School',
    subcategories: [
      { id: '1-1', name: 'Formal Uniforms', items: [] },
      { id: '1-2', name: 'P.E Uniform', items: [] },
      { id: '1-3', name: 'Books', items: [] },
      { id: '1-4', name: 'Accessories', items: [] },
    ],
  },
  {
    id: '2',
    name: 'Junior High',
    subcategories: [
      { id: '2-1', name: 'Uniforms', items: [] },
      { id: '2-2', name: 'P.E Uniforms', items: [] },
      { id: '2-3', name: 'Books', items: [] },
      { id: '2-4', name: 'Accessories', items: [] },
    ],
  },
  {
    id: '3',
    name: 'Senior High',
    subcategories: [
      { id: '3-1', name: 'Uniforms', items: [] },
      { id: '3-2', name: 'P.E Uniforms', items: [] },
      { id: '3-3', name: 'Books', items: [] },
      { id: '3-4', name: 'Accessories', items: [] },
    ],
  },
  {
    id: '4',
    name: 'Tertiary',
    subcategories: [
      {
        id: '4-1',
        name: 'BSCS',
        items: [
          { id: '4-1-1', name: 'Department Shirts' },
          { id: '4-1-2', name: 'Uniform' },
          { id: '4-1-3', name: 'Accessories' },
        ],
      },
      {
        id: '4-2',
        name: 'BSTM',
        items: [
          { id: '4-2-1', name: 'Department Shirts' },
          { id: '4-2-2', name: 'Uniform' },
          { id: '4-2-3', name: 'Accessories' },
        ],
      },
      {
        id: '4-3',
        name: 'BSHM',
        items: [
          { id: '4-3-1', name: 'Department Shirts' },
          { id: '4-3-2', name: 'Uniform' },
          { id: '4-3-3', name: 'Accessories' },
        ],
      },
      {
        id: '4-4',
        name: 'BSBA',
        items: [
          { id: '4-4-1', name: 'Department Shirts' },
          { id: '4-4-2', name: 'Uniform' },
          { id: '4-4-3', name: 'Accessories' },
        ],
      },
      {
        id: '4-5',
        name: 'EDUC',
        items: [
          { id: '4-5-1', name: 'Department Shirts' },
          { id: '4-5-2', name: 'Uniform' },
          { id: '4-5-3', name: 'Accessories' },
        ],
      },
      {
        id: '4-6',
        name: 'AB POLSCI',
        items: [
          { id: '4-6-1', name: 'Department Shirts' },
          { id: '4-6-2', name: 'Uniform' },
          { id: '4-6-3', name: 'Accessories' },
        ],
      },
    ],
  },
  {
    id: '5',
    name: 'School Supplies',
    subcategories: [
      { id: '5-1', name: 'School Supplies', items: [] },
    ],
  },
];

export const CategoriesScreen: React.FC<CategoriesScreenProps> = ({ navigation }) => {
  const insets = useSafeAreaInsets();
  const dimensions = useWindowDimensions();
  const [forceUpdate, setForceUpdate] = useState(0);
  const [expandedCategory, setExpandedCategory] = useState<string | null>(null);
  const [expandedSubcategory, setExpandedSubcategory] = useState<string | null>(null);
  const [selectedSubcategory, setSelectedSubcategory] = useState<{ categoryName: string; subcategoryName: string } | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<Product[]>([]);

  useFocusEffect(
    React.useCallback(() => {
      setForceUpdate((prev) => prev + 1);
    }, [])
  );

  const handleSearch = (text: string) => {
    setSearchQuery(text);
    
    if (text.trim() === '') {
      setSearchResults([]);
    } else {
      const searchTerm = text.toLowerCase().trim();
      const results: Product[] = [];
      
      // Search across all products in the database
      Object.values(PRODUCTS_DATABASE).forEach((categoryProducts) => {
        categoryProducts.forEach((product) => {
          // Search by name
          const nameMatch = product.name.toLowerCase().includes(searchTerm);
          // Search by price
          const priceMatch = product.price.toLowerCase().includes(searchTerm);
          // Search by category
          const categoryMatch = product.category.toLowerCase().includes(searchTerm);
          
          if ((nameMatch || priceMatch || categoryMatch) && !results.find(p => p.id === product.id)) {
            results.push(product);
          }
        });
      });
      
      setSearchResults(results);
    }
  };

  const handleCategoryPress = (categoryId: string) => {
    setExpandedCategory(expandedCategory === categoryId ? null : categoryId);
  };

  const handleSubcategoryExpand = (subcategoryId: string) => {
    setExpandedSubcategory(expandedSubcategory === subcategoryId ? null : subcategoryId);
  };

  const handleSubcategoryPress = (categoryName: string, subcategoryName: string) => {
    setSelectedSubcategory({ categoryName, subcategoryName });
  };

  const handleItemPress = (categoryName: string, itemName: string, departmentName?: string) => {
    let finalSubcategoryName = itemName;
    if (categoryName === 'Tertiary' && departmentName) {
      finalSubcategoryName = `${departmentName}-${itemName}`;
    }
    setSelectedSubcategory({ categoryName, subcategoryName: finalSubcategoryName });
  };

  const handleBackFromProducts = () => {
    setSelectedSubcategory(null);
  };

  const renderProductGrid = () => {
    if (!selectedSubcategory) return null;

    const productKey = `${selectedSubcategory.categoryName}-${selectedSubcategory.subcategoryName}`;
    const products = PRODUCTS_DATABASE[productKey] || [];

    return (
      <View style={styles.gridContainer}>
        <View style={styles.gridHeader}>
          <TouchableOpacity onPress={handleBackFromProducts} style={styles.gridBackButton}>
            <Text style={styles.gridBackArrow}>←</Text>
          </TouchableOpacity>
          <Text style={styles.gridTitle}>{selectedSubcategory.subcategoryName}</Text>
          <View style={{ width: 40 }} />
        </View>

        {products.length > 0 ? (
          <FlatList
            data={products}
            renderItem={({ item }) => (
              <TouchableOpacity
                style={styles.productCard}
                onPress={() => navigation.navigate('ProductDetail', { product: item })}
              >
                <View style={styles.productImageContainer}>
                  <Image source={item.image} style={styles.productImage} resizeMode="cover" />
                  <TouchableOpacity style={styles.favoriteButton}>
                    <Text style={styles.favoriteIcon}>♡</Text>
                  </TouchableOpacity>
                </View>
                <Text style={styles.productName} numberOfLines={2}>
                  {item.name}
                </Text>
                <View style={styles.productFooter}>
                  <Text style={styles.productPrice}>{item.price}</Text>
                  <View style={styles.ratingContainer}>
                    <Text style={styles.ratingIcon}>★</Text>
                    <Text style={styles.ratingText}>{item.rating}</Text>
                  </View>
                </View>
              </TouchableOpacity>
            )}
            keyExtractor={(item) => item.id}
            numColumns={2}
            columnWrapperStyle={styles.gridColumnWrapper}
            contentContainerStyle={[styles.gridContent, { paddingBottom: 130 }]}
            scrollEnabled={true}
          />
        ) : (
          <View style={styles.emptyState}>
            <Text style={styles.emptyText}>No products available</Text>
            <TouchableOpacity
              style={styles.emptyButton}
              onPress={handleBackFromProducts}
            >
              <Text style={styles.emptyButtonText}>Back to Categories</Text>
            </TouchableOpacity>
          </View>
        )}
      </View>
    );
  };

  if (selectedSubcategory) {
    return (
      <SafeAreaView style={styles.container} edges={['top']}>
        {renderProductGrid()}
      </SafeAreaView>
    );
  }

  const renderCategory = ({ item }: { item: Category }) => (
    <View style={styles.categorySection}>
      <TouchableOpacity
        style={styles.categoryHeader}
        onPress={() => handleCategoryPress(item.id)}
      >
        <View style={styles.categoryHeaderLeft}>
          <Text style={styles.categoryName}>{item.name}</Text>
        </View>
        <Text style={styles.expandIcon}>
          {expandedCategory === item.id ? '▼' : '▶'}
        </Text>
      </TouchableOpacity>

      {expandedCategory === item.id && (
        <View style={styles.subcategoriesContainer}>
          {item.subcategories.map((subcat) => (
            <View key={subcat.id}>
              {subcat.items && subcat.items.length > 0 ? (
                <>
                  <TouchableOpacity
                    style={styles.subcategoryItem}
                    onPress={() => handleSubcategoryExpand(subcat.id)}
                  >
                    <Text style={styles.subcategoryName}>• {subcat.name}</Text>
                    <Text style={styles.expandIcon}>
                      {expandedSubcategory === subcat.id ? '▼' : '▶'}
                    </Text>
                  </TouchableOpacity>

                  {expandedSubcategory === subcat.id && (
                    <View style={styles.itemsContainer}>
                      {subcat.items.map((subItem) => (
                        <TouchableOpacity
                          key={subItem.id}
                          style={styles.itemRow}
                          onPress={() => handleItemPress(item.name, subItem.name, item.name === 'Tertiary' ? subcat.name : undefined)}
                        >
                          <Text style={styles.itemName}>  {subItem.name}</Text>
                          <Text style={styles.itemArrow}>→</Text>
                        </TouchableOpacity>
                      ))}
                    </View>
                  )}
                </>
              ) : (
                <TouchableOpacity
                  style={styles.subcategoryItem}
                  onPress={() => handleSubcategoryPress(item.name, subcat.name)}
                >
                  <Text style={styles.subcategoryName}>• {subcat.name}</Text>
                  <Text style={styles.arrow}>→</Text>
                </TouchableOpacity>
              )}
            </View>
          ))}
        </View>
      )}
    </View>
  );

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <Text style={styles.title}>Categories</Text>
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

      {/* Show search results if searching */}
      {searchQuery.trim() && (
        <View style={styles.searchResultsContainer}>
          {searchResults.length > 0 ? (
            <FlatList
              data={searchResults}
              renderItem={({ item }) => (
                <TouchableOpacity
                  style={styles.searchResultItem}
                  onPress={() => navigation.navigate('ProductDetail', { product: item })}
                >
                  <Image 
                    source={item.image} 
                    style={styles.searchResultImage} 
                    resizeMode="contain"
                  />
                  <View style={styles.searchResultInfo}>
                    <Text style={styles.searchResultName} numberOfLines={1}>
                      {item.name}
                    </Text>
                    <Text style={styles.searchResultCategory} numberOfLines={1}>
                      {item.category}
                    </Text>
                    <Text style={styles.searchResultPrice}>
                      {item.price}
                    </Text>
                  </View>
                  <Text style={styles.searchResultRating}>
                    ⭐ {item.rating}
                  </Text>
                </TouchableOpacity>
              )}
              keyExtractor={(item) => item.id}
              contentContainerStyle={[styles.searchResultsList, { paddingBottom: 130 }]}
              scrollEnabled={true}
            />
          ) : (
            <View style={styles.noResultsContainer}>
              <Text style={styles.noResultsText}>No products found</Text>
              <Text style={styles.noResultsSubtext}>Try searching with different keywords</Text>
            </View>
          )}
        </View>
      )}

      {/* Show categories if not searching */}
      {!searchQuery.trim() && (
        <FlatList
          data={CATEGORIES}
          renderItem={renderCategory}
          keyExtractor={(item) => item.id}
          contentContainerStyle={[styles.listContainer, { paddingBottom: 130 }]}
          scrollEnabled={true}
        />
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.white,
  },
  header: {
    paddingHorizontal: 24,
    paddingTop: 16,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: colors.textPrimary,
  },
  searchContainer: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: colors.white,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  searchInput: {
    backgroundColor: colors.background,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 10,
    paddingHorizontal: 16,
    paddingVertical: 12,
    color: colors.textPrimary,
    fontSize: 14,
  },
  searchResultsContainer: {
    flex: 1,
    backgroundColor: colors.white,
  },
  searchResultsList: {
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  searchResultItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  searchResultImage: {
    width: 60,
    height: 60,
    borderRadius: 8,
    backgroundColor: colors.background,
    marginRight: 12,
  },
  searchResultInfo: {
    flex: 1,
    justifyContent: 'center',
  },
  searchResultName: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.textPrimary,
    marginBottom: 4,
  },
  searchResultCategory: {
    fontSize: 12,
    color: colors.textSecondary,
    marginBottom: 4,
  },
  searchResultPrice: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.primary,
  },
  searchResultRating: {
    fontSize: 12,
    marginLeft: 8,
  },
  noResultsContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 24,
  },
  noResultsText: {
    fontSize: 18,
    fontWeight: '600',
    color: colors.textPrimary,
    marginBottom: 8,
  },
  noResultsSubtext: {
    fontSize: 14,
    color: colors.textSecondary,
    textAlign: 'center',
  },
  listContainer: {
    padding: 16,
    paddingBottom: 0, // Will be set dynamically with insets
  },
  categorySection: {
    marginBottom: 8,
    borderRadius: 10,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.white,
  },
  categoryHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.background,
    padding: 16,
  },
  categoryHeaderLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  categoryName: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  expandIcon: {
    fontSize: 12,
    color: colors.primary,
    fontWeight: 'bold',
  },
  subcategoriesContainer: {
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  subcategoryItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 10,
    paddingHorizontal: 8,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  subcategoryName: {
    fontSize: 14,
    color: colors.textPrimary,
    fontWeight: '500',
  },
  arrow: {
    fontSize: 16,
    color: colors.primary,
    fontWeight: 'bold',
  },
  itemsContainer: {
    backgroundColor: colors.background,
    marginLeft: 8,
    borderRadius: 4,
    overflow: 'hidden',
  },
  itemRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
    paddingHorizontal: 8,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  itemName: {
    fontSize: 13,
    color: colors.textSecondary,
    fontWeight: '400',
  },
  itemArrow: {
    fontSize: 14,
    color: colors.primary,
    fontWeight: '600',
  },
  // Grid Styles
  gridContainer: {
    flex: 1,
    backgroundColor: colors.white,
  },
  gridHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  gridBackButton: {
    padding: 8,
  },
  gridBackArrow: {
    fontSize: 24,
    color: colors.textPrimary,
    fontWeight: '600',
  },
  gridTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  gridColumnWrapper: {
    justifyContent: 'space-between',
    paddingHorizontal: 8,
    marginBottom: 16,
  },
  gridContent: {
    paddingHorizontal: 8,
    paddingTop: 16,
  },
  productCard: {
    width: '48%',
    backgroundColor: colors.white,
  },
  productImageContainer: {
    width: '100%',
    height: 140,
    backgroundColor: '#F5F5F5',
    borderRadius: 12,
    marginBottom: 8,
    overflow: 'hidden',
    position: 'relative',
    justifyContent: 'center',
    alignItems: 'center',
  },
  productImage: {
    width: 80,
    height: 80,
    resizeMode: 'contain',
  },
  favoriteButton: {
    position: 'absolute',
    top: 8,
    right: 8,
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    borderRadius: 16,
    width: 32,
    height: 32,
    justifyContent: 'center',
    alignItems: 'center',
  },
  favoriteIcon: {
    fontSize: 16,
    color: colors.primary,
  },
  productName: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.textPrimary,
    marginBottom: 4,
    minHeight: 32,
  },
  productFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  productPrice: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.primary,
  },
  ratingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  ratingIcon: {
    fontSize: 12,
    color: '#FFA500',
    marginRight: 2,
  },
  ratingText: {
    fontSize: 12,
    color: colors.textSecondary,
    fontWeight: '500',
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 24,
  },
  emptyText: {
    fontSize: 16,
    color: colors.textSecondary,
    marginBottom: 16,
  },
  emptyButton: {
    paddingHorizontal: 24,
    paddingVertical: 12,
    backgroundColor: colors.primary,
    borderRadius: 8,
  },
  emptyButtonText: {
    color: colors.white,
    fontWeight: '600',
    fontSize: 14,
  },
});
