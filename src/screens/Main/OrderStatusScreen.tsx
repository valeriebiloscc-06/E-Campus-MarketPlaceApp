import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  FlatList,
  ScrollView,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors } from '../../constants/colors';
import { useAuth } from '../../services/authContext';
import { ref, onValue, off, update } from 'firebase/database';
import { database } from '../../services/firebase';

interface OrderStatusScreenProps {
  navigation: any;
  route: any;
}

interface CartItem {
  id: string;
  name: string;
  price: number;
  quantity: number;
}

interface Order {
  orderId: string;
  userId: string;
  customerInfo: {
    fullName: string;
    studentID: string;
    contactNumber: string;
    schoolLevel: string;
  };
  items: CartItem[];
  paymentMethod: string;
  subtotal: number;
  tax: number;
  total: number;
  status: 'pending' | 'preparing' | 'ready' | 'completed';
  createdAt: string;
  updatedAt: string;
}

export const OrderStatusScreen: React.FC<OrderStatusScreenProps> = ({ navigation, route }) => {
  const { user } = useAuth();
  const { orderId } = route.params || {};
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);

  useEffect(() => {
    if (!user || !orderId) {
      setLoading(false);
      return;
    }

    const orderRef = ref(database, `orders/${user.uid}/${orderId}`);

    const unsubscribe = onValue(
      orderRef,
      (snapshot) => {
        if (snapshot.exists()) {
          setOrder(snapshot.val());
        }
        setLoading(false);
      },
      (error) => {
        console.error('Error fetching order:', error);
        setLoading(false);
      }
    );

    return () => off(orderRef, 'value', unsubscribe);
  }, [user, orderId]);

  const handleMarkAsPickedUp = async () => {
    if (!user || !orderId || !order) return;

    setUpdating(true);
    try {
      const orderRef = ref(database, `orders/${user.uid}/${orderId}`);
      await update(orderRef, {
        status: 'completed',
        updatedAt: new Date().toISOString(),
      });

      setTimeout(() => {
        setUpdating(false);
        // Navigate to MyOrders screen in Profile stack
        navigation.navigate('MyOrders');
      }, 500);
    } catch (error) {
      console.error('Error updating order:', error);
      setUpdating(false);
    }
  };

  const renderOrderItem = ({ item }: { item: CartItem }) => (
    <View style={styles.orderItem}>
      <View style={[styles.orderItemImage, { backgroundColor: colors.background }]} />
      <View style={styles.orderItemInfo}>
        <Text style={styles.orderItemName} numberOfLines={1}>{item.name}</Text>
        <Text style={styles.orderItemQuantity}>Qty: {item.quantity}</Text>
      </View>
      <Text style={styles.orderItemPrice}>₱{(item.price * item.quantity).toFixed(2)}</Text>
    </View>
  );

  const getStatusIcon = () => {
    switch (order?.status) {
      case 'pending':
        return '⏳';
      case 'preparing':
        return '⏳';
      case 'ready':
        return '✅';
      case 'completed':
        return '🎉';
      default:
        return '📦';
    }
  };

  const getStatusColor = () => {
    switch (order?.status) {
      case 'pending':
        return colors.warning;
      case 'preparing':
        return colors.warning;
      case 'ready':
        return colors.success;
      case 'completed':
        return colors.success;
      default:
        return colors.primary;
    }
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.container} edges={['top']}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={colors.primary} />
          <Text style={styles.loadingText}>Loading order details...</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (!order) {
    return (
      <SafeAreaView style={styles.container} edges={['top']}>
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>Order not found</Text>
          <TouchableOpacity
            style={styles.errorButton}
            onPress={() => navigation.goBack()}
          >
            <Text style={styles.errorButtonText}>Go Back</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={{ paddingBottom: 100 }}
        showsVerticalScrollIndicator={false}
      >
        {/* Status Card */}
        <View style={styles.statusCard}>
          <Text style={styles.statusIcon}>{getStatusIcon()}</Text>
          <Text style={styles.statusTitle}>
            {order.status === 'pending' && 'Order Received'}
            {order.status === 'preparing' && 'Order is Being Prepared'}
            {order.status === 'ready' && 'Order is Ready for Pickup'}
            {order.status === 'completed' && 'Order Completed'}
          </Text>
          <Text style={[styles.statusMessage, { color: getStatusColor() }]}>
            {order.status === 'pending' && 'Your order has been received and will be processed shortly.'}
            {order.status === 'preparing' && 'Your order is being prepared. Please wait.'}
            {order.status === 'ready' && 'Your order is ready! Please visit our store to pick it up.'}
            {order.status === 'completed' && 'Thank you for your purchase!'}
          </Text>
        </View>

        {/* Order Number */}
        <View style={styles.orderNumberSection}>
          <Text style={styles.orderNumberLabel}>Order Number</Text>
          <View style={styles.orderNumberBox}>
            <Text style={styles.orderNumber}>#{order.orderId.toUpperCase()}</Text>
          </View>
        </View>

        {/* Student Information */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Student Information</Text>
          <View style={styles.infoCard}>
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Name</Text>
              <Text style={styles.infoValue}>{order.customerInfo.fullName}</Text>
            </View>
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Student ID</Text>
              <Text style={styles.infoValue}>{order.customerInfo.studentID}</Text>
            </View>
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Total Amount</Text>
              <Text style={[styles.infoValue, { color: colors.primary, fontWeight: '700' }]}>₱{order.total.toFixed(2)}</Text>
            </View>
          </View>
        </View>

        {/* Order Items */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Order Items</Text>
          <View style={styles.itemsCard}>
            <FlatList
              data={order.items}
              renderItem={renderOrderItem}
              keyExtractor={(item) => item.id}
              scrollEnabled={false}
            />
          </View>
        </View>

        {/* Pickup Instructions */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Pickup Instructions</Text>
          <View style={styles.instructionsCard}>
            <View style={styles.instructionStep}>
              <View style={styles.stepNumber}>
                <Text style={styles.stepNumberText}>1</Text>
              </View>
              <Text style={styles.instructionText}>Visit our school physical store</Text>
            </View>
            <View style={styles.instructionStep}>
              <View style={styles.stepNumber}>
                <Text style={styles.stepNumberText}>2</Text>
              </View>
              <Text style={styles.instructionText}>Show your order number to the cashier</Text>
            </View>
            <View style={styles.instructionStep}>
              <View style={styles.stepNumber}>
                <Text style={styles.stepNumberText}>3</Text>
              </View>
              <Text style={styles.instructionText}>Collect your items and complete the transaction</Text>
            </View>
          </View>
        </View>

        {/* Status Timeline */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Order Status</Text>
          <View style={styles.timeline}>
            <View style={[styles.timelineItem, { opacity: order.status !== 'pending' ? 1 : 0.5 }]}>
              <View style={[styles.timelineDot, order.status !== 'pending' ? styles.timelineDotActive : null]} />
              <Text style={styles.timelineText}>Order Received</Text>
            </View>
            <View style={styles.timelineConnector} />
            <View style={[styles.timelineItem, { opacity: order.status === 'preparing' || order.status === 'ready' || order.status === 'completed' ? 1 : 0.5 }]}>
              <View style={[styles.timelineDot, order.status === 'preparing' || order.status === 'ready' || order.status === 'completed' ? styles.timelineDotActive : null]} />
              <Text style={styles.timelineText}>Preparing Order</Text>
            </View>
            <View style={styles.timelineConnector} />
            <View style={[styles.timelineItem, { opacity: order.status === 'ready' || order.status === 'completed' ? 1 : 0.5 }]}>
              <View style={[styles.timelineDot, order.status === 'ready' || order.status === 'completed' ? styles.timelineDotActive : null]} />
              <Text style={styles.timelineText}>Ready for Pickup</Text>
            </View>
            <View style={styles.timelineConnector} />
            <View style={[styles.timelineItem, { opacity: order.status === 'completed' ? 1 : 0.5 }]}>
              <View style={[styles.timelineDot, order.status === 'completed' ? styles.timelineDotActive : null]} />
              <Text style={styles.timelineText}>Completed</Text>
            </View>
          </View>
        </View>
      </ScrollView>

      {/* Bottom Buttons */}
      <View style={styles.buttonContainer}>
        {order.status === 'ready' && (
          <TouchableOpacity
            style={[styles.primaryButton, updating && styles.buttonDisabled]}
            onPress={handleMarkAsPickedUp}
            disabled={updating}
          >
            {updating ? (
              <ActivityIndicator size="small" color={colors.white} />
            ) : (
              <Text style={styles.primaryButtonText}>Mark as Picked Up</Text>
            )}
          </TouchableOpacity>
        )}
        <TouchableOpacity
          style={[styles.secondaryButton, order.status === 'ready' && { marginTop: 8 }]}
          onPress={() => navigation.navigate('MyOrders')}
        >
          <Text style={styles.secondaryButtonText}>
            {order.status === 'ready' ? 'Continue Shopping' : 'View All Orders'}
          </Text>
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
  scrollView: {
    flex: 1,
  },
  statusCard: {
    backgroundColor: '#FFF8F8',
    marginHorizontal: 24,
    marginTop: 20,
    borderRadius: 12,
    padding: 20,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: colors.primary,
  },
  statusIcon: {
    fontSize: 60,
    marginBottom: 12,
  },
  statusTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: colors.textPrimary,
    marginBottom: 8,
    textAlign: 'center',
  },
  statusMessage: {
    fontSize: 14,
    textAlign: 'center',
    fontWeight: '500',
  },
  orderNumberSection: {
    paddingHorizontal: 24,
    paddingVertical: 16,
  },
  orderNumberLabel: {
    fontSize: 12,
    color: colors.textSecondary,
    fontWeight: '600',
    marginBottom: 8,
  },
  orderNumberBox: {
    backgroundColor: colors.background,
    borderWidth: 2,
    borderColor: colors.primary,
    borderRadius: 10,
    padding: 16,
    alignItems: 'center',
  },
  orderNumber: {
    fontSize: 20,
    fontWeight: '700',
    color: colors.primary,
    letterSpacing: 2,
  },
  section: {
    paddingHorizontal: 24,
    paddingVertical: 12,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.textPrimary,
    marginBottom: 12,
  },
  infoCard: {
    backgroundColor: colors.background,
    borderRadius: 10,
    padding: 16,
    borderWidth: 1,
    borderColor: colors.border,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  infoLabel: {
    fontSize: 13,
    color: colors.textSecondary,
    fontWeight: '500',
  },
  infoValue: {
    fontSize: 13,
    color: colors.textPrimary,
    fontWeight: '600',
  },
  itemsCard: {
    backgroundColor: colors.background,
    borderRadius: 10,
    padding: 16,
    borderWidth: 1,
    borderColor: colors.border,
  },
  orderItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  orderItemImage: {
    width: 50,
    height: 50,
    borderRadius: 6,
    marginRight: 12,
    backgroundColor: colors.white,
  },
  orderItemInfo: {
    flex: 1,
  },
  orderItemName: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.textPrimary,
    marginBottom: 2,
  },
  orderItemQuantity: {
    fontSize: 12,
    color: colors.textSecondary,
  },
  orderItemPrice: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.primary,
  },
  instructionsCard: {
    backgroundColor: colors.background,
    borderRadius: 10,
    padding: 16,
    borderWidth: 1,
    borderColor: colors.border,
  },
  instructionStep: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 16,
  },
  stepNumber: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  stepNumberText: {
    color: colors.white,
    fontWeight: '700',
    fontSize: 14,
  },
  instructionText: {
    flex: 1,
    fontSize: 13,
    color: colors.textPrimary,
    fontWeight: '500',
    marginTop: 4,
  },
  timeline: {
    backgroundColor: colors.background,
    borderRadius: 10,
    padding: 16,
    borderWidth: 1,
    borderColor: colors.border,
  },
  timelineItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  timelineDot: {
    width: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: colors.border,
    marginRight: 12,
  },
  timelineDotActive: {
    backgroundColor: colors.primary,
  },
  timelineConnector: {
    width: 2,
    height: 30,
    backgroundColor: colors.border,
    marginLeft: 6,
    marginVertical: 4,
  },
  timelineText: {
    fontSize: 13,
    color: colors.textSecondary,
    fontWeight: '500',
  },
  buttonContainer: {
    paddingHorizontal: 24,
    paddingBottom: 24,
  },
  primaryButton: {
    backgroundColor: colors.primary,
    paddingVertical: 14,
    borderRadius: 10,
    alignItems: 'center',
  },
  primaryButtonText: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.white,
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
    fontSize: 16,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 100,
  },
  loadingText: {
    marginTop: 12,
    fontSize: 16,
    color: colors.textSecondary,
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 24,
  },
  errorText: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.textPrimary,
    marginBottom: 24,
  },
  errorButton: {
    backgroundColor: colors.primary,
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 8,
  },
  errorButtonText: {
    color: colors.white,
    fontWeight: '600',
    fontSize: 14,
  },
  buttonDisabled: {
    opacity: 0.6,
  },
});
