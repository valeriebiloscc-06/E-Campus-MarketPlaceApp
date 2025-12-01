import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Alert,
  FlatList,
  Image,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors } from '../../constants/colors';

interface CheckoutScreenProps {
  navigation: any;
  route: any;
}

interface CartItem {
  id: string;
  name: string;
  price: number;
  quantity: number;
  image: any;
}

export const CheckoutScreen: React.FC<CheckoutScreenProps> = ({ navigation, route }) => {
  const { cartItems = [] } = route.params || {};
  
  const [fullName, setFullName] = useState('');
  const [contactNumber, setContactNumber] = useState('');
  const [schoolLevel, setSchoolLevel] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('gcash'); // gcash, instapay, paymaya
  const [loading, setLoading] = useState(false);

  const subtotal = cartItems.reduce((sum: number, item: CartItem) => sum + item.price * item.quantity, 0);
  const shipping = 0; // No shipping - pickup at physical store
  const tax = subtotal * 0.08; // 8% tax
  const total = subtotal + tax;

  const validateForm = () => {
    if (!fullName.trim()) {
      Alert.alert('Error', 'Please enter your full name');
      return false;
    }
    if (!contactNumber.trim()) {
      Alert.alert('Error', 'Please enter your contact number');
      return false;
    }
    if (!schoolLevel.trim()) {
      Alert.alert('Error', 'Please enter your school level/course');
      return false;
    }

    if (paymentMethod === 'gcash' || paymentMethod === 'instapay' || paymentMethod === 'paymaya') {
      // These are valid payment methods
      return true;
    }

    return true;
  };  const handlePlaceOrder = async () => {
    if (!validateForm()) return;

    setLoading(true);
    // Simulate API call
    setTimeout(() => {
      setLoading(false);
      Alert.alert(
        'Order Placed Successfully',
        `Order ID: #${Math.random().toString(36).substr(2, 9).toUpperCase()}\n\nTotal: ₱${total.toFixed(2)}\n\nWe will contact you soon for delivery details.`,
        [
          {
            text: 'View Orders',
            onPress: () => {
              navigation.navigate('Profile');
            },
          },
          {
            text: 'Continue Shopping',
            onPress: () => {
              navigation.navigate('Home');
            },
          },
        ]
      );
    }, 2000);
  };

  const renderCartItem = ({ item }: { item: CartItem }) => (
    <View style={styles.orderItem}>
      <Image source={item.image} style={styles.orderItemImage} resizeMode="contain" />
      <View style={styles.orderItemInfo}>
        <Text style={styles.orderItemName} numberOfLines={1}>{item.name}</Text>
        <Text style={styles.orderItemQuantity}>Qty: {item.quantity}</Text>
      </View>
      <Text style={styles.orderItemPrice}>₱{(item.price * item.quantity).toFixed(2)}</Text>
    </View>
  );

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text style={styles.backButton}>← Back</Text>
        </TouchableOpacity>
        <Text style={styles.title}>Checkout</Text>
        <View style={{ width: 50 }} />
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={{ paddingBottom: 130 }}
        showsVerticalScrollIndicator={false}
      >
        {/* Order Summary */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Order Summary</Text>
          <View style={styles.orderSummaryCard}>
            <FlatList
              data={cartItems}
              renderItem={renderCartItem}
              keyExtractor={(item) => item.id}
              scrollEnabled={false}
            />
            <View style={styles.summaryDivider} />
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Subtotal</Text>
              <Text style={styles.summaryValue}>₱{subtotal.toFixed(2)}</Text>
            </View>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Tax (8%)</Text>
              <Text style={styles.summaryValue}>₱{tax.toFixed(2)}</Text>
            </View>
            <View style={[styles.summaryRow, styles.totalRow]}>
              <Text style={styles.totalLabel}>Total</Text>
              <Text style={styles.totalValue}>₱{total.toFixed(2)}</Text>
            </View>
            <View style={styles.pickupNotice}>
              <Text style={styles.pickupNoticeText}>📍 Pickup at school physical store</Text>
            </View>
          </View>
        </View>

        {/* Student Information */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Student Information</Text>
          <TextInput
            style={styles.input}
            placeholder="Full Name"
            value={fullName}
            onChangeText={setFullName}
            placeholderTextColor={colors.textTertiary}
          />
          <TextInput
            style={styles.input}
            placeholder="Contact Number"
            value={contactNumber}
            onChangeText={setContactNumber}
            keyboardType="phone-pad"
            placeholderTextColor={colors.textTertiary}
          />
          <TextInput
            style={styles.input}
            placeholder="School Level/Course"
            value={schoolLevel}
            onChangeText={setSchoolLevel}
            placeholderTextColor={colors.textTertiary}
          />
        </View>

        {/* Payment Method */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Payment Method</Text>
          
          {/* GCash */}
          <TouchableOpacity
            style={[styles.paymentOption, paymentMethod === 'gcash' && styles.paymentOptionActive]}
            onPress={() => setPaymentMethod('gcash')}
          >
            <View style={[styles.radioButton, paymentMethod === 'gcash' && styles.radioButtonActive]} />
            <View>
              <Text style={styles.paymentOptionTitle}>GCash</Text>
              <Text style={styles.paymentOptionSubtitle}>Mobile wallet - Fast and secure</Text>
            </View>
          </TouchableOpacity>

          {/* InstaPay */}
          <TouchableOpacity
            style={[styles.paymentOption, paymentMethod === 'instapay' && styles.paymentOptionActive]}
            onPress={() => setPaymentMethod('instapay')}
          >
            <View style={[styles.radioButton, paymentMethod === 'instapay' && styles.radioButtonActive]} />
            <View>
              <Text style={styles.paymentOptionTitle}>InstaPay</Text>
              <Text style={styles.paymentOptionSubtitle}>Instant bank transfer</Text>
            </View>
          </TouchableOpacity>

          {/* PayMaya */}
          <TouchableOpacity
            style={[styles.paymentOption, paymentMethod === 'paymaya' && styles.paymentOptionActive]}
            onPress={() => setPaymentMethod('paymaya')}
          >
            <View style={[styles.radioButton, paymentMethod === 'paymaya' && styles.radioButtonActive]} />
            <View>
              <Text style={styles.paymentOptionTitle}>PayMaya</Text>
              <Text style={styles.paymentOptionSubtitle}>Digital wallet and credit card</Text>
            </View>
          </TouchableOpacity>

          {/* Payment Info Section */}
          <View style={styles.paymentInfoContainer}>
            <Text style={styles.paymentInfoTitle}>
              {paymentMethod === 'gcash' && 'GCash Instructions'}
              {paymentMethod === 'instapay' && 'InstaPay Instructions'}
              {paymentMethod === 'paymaya' && 'PayMaya Instructions'}
            </Text>
            <Text style={styles.paymentInfoText}>
              {paymentMethod === 'gcash' && 'You will be redirected to GCash to complete your payment securely.'}
              {paymentMethod === 'instapay' && 'You will be redirected to InstaPay to complete your bank transfer securely.'}
              {paymentMethod === 'paymaya' && 'You will be redirected to PayMaya to complete your payment securely.'}
            </Text>
          </View>
        </View>

        {/* Terms and Conditions */}
        <View style={styles.section}>
          <View style={styles.termsContainer}>
            <Text style={styles.termsText}>
              By placing this order, you agree to our Terms and Conditions and Privacy Policy
            </Text>
          </View>
        </View>
      </ScrollView>

      {/* Place Order Button */}
      <TouchableOpacity
        style={[styles.placeOrderButton, loading && styles.placeOrderButtonDisabled]}
        onPress={handlePlaceOrder}
        disabled={loading}
      >
        <Text style={styles.placeOrderButtonText}>
          {loading ? 'Processing...' : `Place Order • ₱${total.toFixed(2)}`}
        </Text>
      </TouchableOpacity>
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
  backButton: {
    fontSize: 16,
    color: colors.primary,
    fontWeight: '600',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: colors.textPrimary,
  },
  scrollView: {
    flex: 1,
  },
  section: {
    paddingHorizontal: 24,
    paddingVertical: 16,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.textPrimary,
    marginBottom: 12,
  },
  orderSummaryCard: {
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
  summaryDivider: {
    height: 1,
    backgroundColor: colors.border,
    marginVertical: 12,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  summaryLabel: {
    fontSize: 13,
    color: colors.textSecondary,
  },
  summaryValue: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.textPrimary,
  },
  totalRow: {
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingTop: 12,
    marginTop: 8,
  },
  totalLabel: {
    fontSize: 15,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  totalValue: {
    fontSize: 15,
    fontWeight: '700',
    color: colors.primary,
  },
  pickupNotice: {
    backgroundColor: '#F0F8F0',
    borderRadius: 6,
    padding: 10,
    marginTop: 12,
    borderLeftWidth: 3,
    borderLeftColor: colors.success,
  },
  pickupNoticeText: {
    fontSize: 12,
    color: colors.success,
    fontWeight: '600',
  },
  input: {
    backgroundColor: colors.background,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 12,
    marginBottom: 12,
    fontSize: 14,
    color: colors.textPrimary,
  },
  rowInputs: {
    flexDirection: 'row',
  },
  paymentOption: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 8,
    padding: 12,
    marginBottom: 12,
    backgroundColor: colors.background,
  },
  paymentOptionActive: {
    backgroundColor: '#FFF8F8',
    borderColor: colors.primary,
  },
  radioButton: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: colors.border,
    marginRight: 12,
    marginTop: 2,
  },
  radioButtonActive: {
    borderColor: colors.primary,
    backgroundColor: colors.primary,
  },
  paymentOptionTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.textPrimary,
    marginBottom: 2,
  },
  paymentOptionSubtitle: {
    fontSize: 12,
    color: colors.textSecondary,
  },
  cardDetailsContainer: {
    backgroundColor: '#FFF8F8',
    borderRadius: 8,
    padding: 12,
    marginTop: 8,
  },
  paymentInfoContainer: {
    backgroundColor: '#FFF8F8',
    borderRadius: 8,
    padding: 12,
    marginTop: 16,
    borderLeftWidth: 4,
    borderLeftColor: colors.primary,
  },
  paymentInfoTitle: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.primary,
    marginBottom: 6,
  },
  paymentInfoText: {
    fontSize: 12,
    color: colors.textSecondary,
    lineHeight: 18,
  },
  termsContainer: {
    backgroundColor: colors.background,
    borderRadius: 8,
    padding: 12,
    borderLeftWidth: 4,
    borderLeftColor: colors.primary,
  },
  termsText: {
    fontSize: 12,
    color: colors.textSecondary,
    lineHeight: 18,
  },
  placeOrderButton: {
    backgroundColor: colors.primary,
    marginHorizontal: 24,
    marginBottom: 24,
    paddingVertical: 16,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  placeOrderButtonDisabled: {
    opacity: 0.6,
  },
  placeOrderButtonText: {
    color: colors.white,
    fontSize: 16,
    fontWeight: '700',
  },
});
