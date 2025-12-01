import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  Alert,
  FlatList,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors } from '../../constants/colors';
import { BackArrowIcon } from '../../components/Icons';
import { useSellerProducts, SellerProduct } from '../../hooks/useSellerProducts';

interface MyItemsScreenProps {
  navigation: any;
}

export const MyItemsScreen: React.FC<MyItemsScreenProps> = ({ navigation }) => {
  const { products, loading, deleteProduct } = useSellerProducts();
  const [filterStatus, setFilterStatus] = useState<'all' | 'pending' | 'approved' | 'rejected'>('all');

  const filteredProducts = products.filter((p) => {
    if (filterStatus === 'all') return !p.sold;
    return p.status === filterStatus && !p.sold;
  });

  const getStatusBadgeColor = (status: string) => {
    switch (status) {
      case 'pending':
        return { bg: '#FEF3C7', text: '#D97706' };
      case 'approved':
        return { bg: '#DCFCE7', text: '#16A34A' };
      case 'rejected':
        return { bg: '#FEE2E2', text: '#DC2626' };
      default:
        return { bg: colors.background, text: colors.textPrimary };
    }
  };

  const handleDeleteProduct = (product: SellerProduct) => {
    Alert.alert(
      'Mark as Sold',
      `Mark "${product.name}" as sold?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Mark Sold',
          style: 'destructive',
          onPress: async () => {
            const success = await deleteProduct(product.id);
            if (success) {
              Alert.alert('Success', 'Item marked as sold');
            } else {
              Alert.alert('Error', 'Failed to update item');
            }
          },
        },
      ]
    );
  };

  const renderProductCard = ({ item }: { item: SellerProduct }) => {
    const statusColor = getStatusBadgeColor(item.status);

    return (
      <View style={styles.productCard}>
        <Image
          source={{ uri: item.imageUrl }}
          style={styles.productImage}
          resizeMode="cover"
        />

        <View style={[styles.statusBadge, { backgroundColor: statusColor.bg }]}>
          <Text style={[styles.statusBadgeText, { color: statusColor.text }]}>
            {item.status.charAt(0).toUpperCase() + item.status.slice(1)}
          </Text>
        </View>

        <View style={styles.productInfo}>
          <Text style={styles.productName} numberOfLines={2}>{item.name}</Text>

          <View style={styles.priceRow}>
            <Text style={styles.price}>₱{item.price.toFixed(2)}</Text>
            <Text style={styles.condition}>{item.condition.replace('-', ' ')}</Text>
          </View>

          <Text style={styles.category}>{item.category}</Text>

          <Text style={styles.description} numberOfLines={2}>{item.description}</Text>

          {item.status === 'rejected' && item.rejectionReason && (
            <View style={styles.rejectionBox}>
              <Text style={styles.rejectionLabel}>Reason</Text>
              <Text style={styles.rejectionText}>{item.rejectionReason}</Text>
            </View>
          )}

          <View style={styles.actionButtons}>
            {item.status === 'approved' && (
              <TouchableOpacity
                style={[styles.button, styles.soldButton]}
                onPress={() => handleDeleteProduct(item)}
              >
                <Text style={styles.soldButtonText}>Mark Sold</Text>
              </TouchableOpacity>
            )}
            {item.status === 'pending' && (
              <TouchableOpacity
                style={[styles.button, styles.waitingButton]}
                disabled
              >
                <Text style={styles.waitingButtonText}>Waiting for Review</Text>
              </TouchableOpacity>
            )}
            {item.status === 'rejected' && (
              <TouchableOpacity
                style={[styles.button, styles.relistButton]}
                onPress={() => {
                  Alert.alert('Relist', 'Relist this item (coming soon)');
                }}
              >
                <Text style={styles.relistButtonText}>Relist</Text>
              </TouchableOpacity>
            )}
          </View>
        </View>
      </View>
    );
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()}>
            <BackArrowIcon size={24} color={colors.textPrimary} />
          </TouchableOpacity>
          <Text style={styles.title}>My Items</Text>
          <View style={{ width: 24 }} />
        </View>
        <View style={styles.centerContainer}>
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <BackArrowIcon size={24} color={colors.textPrimary} />
        </TouchableOpacity>
        <Text style={styles.title}>My Items ({products.filter((p) => !p.sold).length})</Text>
        <View style={{ width: 24 }} />
      </View>

      {/* Filter Tabs */}
      <View style={styles.filterContainer}>
        {(['all', 'pending', 'approved', 'rejected'] as const).map((status) => (
          <TouchableOpacity
            key={status}
            style={[
              styles.filterButton,
              filterStatus === status && styles.filterButtonActive,
            ]}
            onPress={() => setFilterStatus(status)}
          >
            <Text
              style={[
                styles.filterButtonText,
                filterStatus === status && styles.filterButtonTextActive,
              ]}
            >
              {status.charAt(0).toUpperCase() + status.slice(1)}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {filteredProducts.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyIcon}>📦</Text>
          <Text style={styles.emptyTitle}>No Items</Text>
          <Text style={styles.emptyText}>
            {filterStatus === 'all'
              ? 'Start selling by adding your first item'
              : `No ${filterStatus} items`}
          </Text>
          {filterStatus === 'all' && (
            <TouchableOpacity
              style={styles.addButton}
              onPress={() => navigation.navigate('SellItem')}
            >
              <Text style={styles.addButtonText}>+ Add Item</Text>
            </TouchableOpacity>
          )}
        </View>
      ) : (
        <FlatList
          data={filteredProducts}
          renderItem={renderProductCard}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContent}
          scrollEnabled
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
  filterContainer: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    paddingVertical: 12,
    gap: 8,
  },
  filterButton: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: colors.background,
    borderWidth: 1,
    borderColor: colors.border,
  },
  filterButtonActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  filterButtonText: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.textPrimary,
  },
  filterButtonTextActive: {
    color: colors.white,
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 24,
  },
  emptyIcon: {
    fontSize: 48,
    marginBottom: 12,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.textPrimary,
    marginBottom: 8,
  },
  emptyText: {
    fontSize: 14,
    color: colors.textSecondary,
    textAlign: 'center',
    marginBottom: 20,
  },
  addButton: {
    backgroundColor: colors.primary,
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
    marginTop: 12,
  },
  addButtonText: {
    color: colors.white,
    fontWeight: '600',
    fontSize: 14,
  },
  listContent: {
    padding: 16,
    gap: 12,
  },
  productCard: {
    backgroundColor: colors.white,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: 'hidden',
  },
  productImage: {
    width: '100%',
    height: 150,
    backgroundColor: colors.background,
  },
  statusBadge: {
    position: 'absolute',
    top: 10,
    right: 10,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 20,
  },
  statusBadgeText: {
    fontSize: 11,
    fontWeight: '700',
  },
  productInfo: {
    padding: 12,
  },
  productName: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.textPrimary,
    marginBottom: 6,
  },
  priceRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  price: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.primary,
  },
  condition: {
    fontSize: 11,
    color: colors.textTertiary,
    backgroundColor: colors.background,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 4,
  },
  category: {
    fontSize: 11,
    color: colors.textSecondary,
    marginBottom: 6,
  },
  description: {
    fontSize: 12,
    color: colors.textSecondary,
    lineHeight: 16,
    marginBottom: 8,
  },
  rejectionBox: {
    backgroundColor: '#FEE2E2',
    padding: 10,
    borderRadius: 6,
    borderLeftWidth: 3,
    borderLeftColor: '#DC2626',
    marginBottom: 8,
  },
  rejectionLabel: {
    fontSize: 10,
    fontWeight: '700',
    color: '#DC2626',
    marginBottom: 2,
  },
  rejectionText: {
    fontSize: 11,
    color: '#991B1B',
  },
  actionButtons: {
    flexDirection: 'row',
    gap: 8,
  },
  button: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 8,
    alignItems: 'center',
    fontWeight: '600',
  },
  soldButton: {
    backgroundColor: '#DCFCE7',
    borderWidth: 1,
    borderColor: '#BBEF63',
  },
  soldButtonText: {
    color: '#16A34A',
    fontWeight: '600',
    fontSize: 12,
  },
  waitingButton: {
    backgroundColor: colors.background,
    borderWidth: 1,
    borderColor: colors.border,
  },
  waitingButtonText: {
    color: colors.textTertiary,
    fontWeight: '600',
    fontSize: 12,
  },
  relistButton: {
    backgroundColor: '#DBEAFE',
    borderWidth: 1,
    borderColor: '#93C5FD',
  },
  relistButtonText: {
    color: '#1E40AF',
    fontWeight: '600',
    fontSize: 12,
  },
});
