import React, { useState, useEffect } from 'react';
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
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors } from '../../constants/colors';
import { PAYMENT_METHODS } from '../../constants/paymentMethods';
import { useAuth } from '../../services/authContext';
import { useCartFirebase } from '../../hooks/useCartFirebase';
import { ref, set, push } from 'firebase/database';
import { database } from '../../services/firebase';

interface CheckoutStepScreenProps {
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

interface CheckoutData {
  fullName: string;
  contactNumber: string;
  schoolLevel: string;
  paymentMethod: string;
}

export const CheckoutStepScreen: React.FC<CheckoutStepScreenProps> = ({ navigation, route }) => {
  const { cartItems = [] } = route.params || {};
  const { user, userProfile } = useAuth();
  const { clearCart } = useCartFirebase();
  
  const [currentStep, setCurrentStep] = useState(1); // 1: Info, 2: Payment, 3: Confirmation
  const [fullName, setFullName] = useState(userProfile?.name || '');
  const [contactNumber, setContactNumber] = useState('');
  const [schoolLevel, setSchoolLevel] = useState(userProfile?.course || '');
  const [paymentMethod, setPaymentMethod] = useState('gcash');
  const [loading, setLoading] = useState(false);

  const subtotal = cartItems.reduce((sum: number, item: CartItem) => sum + item.price * item.quantity, 0);
  const tax = subtotal * 0.08;
  const total = subtotal + tax;

  const validateStep1 = () => {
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
    return true;
  };

  const validateStep2 = () => {
    if (!paymentMethod) {
      Alert.alert('Error', 'Please select a payment method');
      return false;
    }
    return true;
  };

  const handleNextStep = () => {
    if (currentStep === 1 && !validateStep1()) return;
    if (currentStep === 2 && !validateStep2()) return;
    if (currentStep < 3) {
      setCurrentStep(currentStep + 1);
    }
  };

  const handlePreviousStep = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handlePlaceOrder = async () => {
    if (!user) {
      Alert.alert('Error', 'User not authenticated');
      return;
    }

    setLoading(true);
    try {
      // Generate order ID
      const ordersRef = ref(database, `orders/${user.uid}`);
      const newOrderRef = push(ordersRef);
      const orderID = newOrderRef.key || '';

      if (!orderID) {
        throw new Error('Failed to generate order ID');
      }

      // Create order object
      const order = {
        orderId: orderID,
        userId: user.uid,
        customerInfo: {
          fullName,
          contactNumber,
          schoolLevel,
        },
        items: cartItems.map((item: CartItem) => ({
          id: item.id,
          name: item.name,
          price: item.price,
          quantity: item.quantity,
        })),
        paymentMethod,
        subtotal: cartItems.reduce((sum: number, item: CartItem) => sum + item.price * item.quantity, 0),
        tax: cartItems.reduce((sum: number, item: CartItem) => sum + item.price * item.quantity, 0) * 0.08,
        total,
        status: 'pending',
        proofOfPaymentUploaded: false,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      // Save order to Firebase
      await set(newOrderRef, order);

      // Clear the cart
      await clearCart();

      // Navigate to payment proof screen
      setLoading(false);
      navigation.navigate('PaymentProof', {
        order,
        paymentMethod,
      });
    } catch (error) {
      console.error('Error placing order:', error);
      Alert.alert('Error', 'Failed to place order. Please try again.');
      setLoading(false);
    }
  };

  const renderOrderItem = ({ item }: { item: CartItem }) => (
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

      {/* Step Indicator */}
      <View style={styles.stepIndicator}>
        <View style={[styles.stepCircle, currentStep >= 1 && styles.stepCircleActive]}>
          <Text style={[styles.stepNumber, currentStep >= 1 && styles.stepNumberActive]}>1</Text>
        </View>
        <View style={[styles.stepLine, currentStep >= 2 && styles.stepLineActive]} />
        <View style={[styles.stepCircle, currentStep >= 2 && styles.stepCircleActive]}>
          <Text style={[styles.stepNumber, currentStep >= 2 && styles.stepNumberActive]}>2</Text>
        </View>
        <View style={[styles.stepLine, currentStep >= 3 && styles.stepLineActive]} />
        <View style={[styles.stepCircle, currentStep >= 3 && styles.stepCircleActive]}>
          <Text style={[styles.stepNumber, currentStep >= 3 && styles.stepNumberActive]}>3</Text>
        </View>
      </View>

      <View style={styles.stepLabels}>
        <Text style={[styles.stepLabel, currentStep === 1 && styles.stepLabelActive]}>Info</Text>
        <Text style={[styles.stepLabel, currentStep === 2 && styles.stepLabelActive]}>Payment</Text>
        <Text style={[styles.stepLabel, currentStep === 3 && styles.stepLabelActive]}>Confirm</Text>
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={{ paddingBottom: 130 }}
        showsVerticalScrollIndicator={false}
      >
        {/* STEP 1: Student Information */}
        {currentStep === 1 && (
          <>
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Order Summary</Text>
              <View style={styles.orderSummaryCard}>
                <FlatList
                  data={cartItems}
                  renderItem={renderOrderItem}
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
          </>
        )}

        {/* STEP 2: Payment Method */}
        {currentStep === 2 && (
          <>
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Order Summary</Text>
              <View style={styles.orderSummaryCard}>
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
              </View>
            </View>

            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Payment Method</Text>
              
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
          </>
        )}

        {/* STEP 3: Order Confirmation */}
        {currentStep === 3 && (
          <>
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Review Your Order</Text>
              
              <View style={styles.reviewCard}>
                <Text style={styles.reviewTitle}>Student Information</Text>
                <View style={styles.reviewRow}>
                  <Text style={styles.reviewLabel}>Name:</Text>
                  <Text style={styles.reviewValue}>{fullName}</Text>
                </View>
                <View style={styles.reviewRow}>
                  <Text style={styles.reviewLabel}>Contact:</Text>
                  <Text style={styles.reviewValue}>{contactNumber}</Text>
                </View>
                <View style={styles.reviewRow}>
                  <Text style={styles.reviewLabel}>Course:</Text>
                  <Text style={styles.reviewValue}>{schoolLevel}</Text>
                </View>
              </View>

              <View style={styles.reviewCard}>
                <Text style={styles.reviewTitle}>Payment Method</Text>
                <View style={styles.reviewRow}>
                  <Text style={styles.reviewLabel}>Method:</Text>
                  <Text style={styles.reviewValue}>{paymentMethod.toUpperCase()}</Text>
                </View>
              </View>

              <View style={styles.reviewCard}>
                <Text style={styles.reviewTitle}>Order Items</Text>
                <FlatList
                  data={cartItems}
                  renderItem={renderOrderItem}
                  keyExtractor={(item) => item.id}
                  scrollEnabled={false}
                />
              </View>

              <View style={[styles.reviewCard, styles.totalCard]}>
                <View style={styles.summaryRow}>
                  <Text style={styles.summaryLabel}>Subtotal</Text>
                  <Text style={styles.summaryValue}>₱{subtotal.toFixed(2)}</Text>
                </View>
                <View style={styles.summaryRow}>
                  <Text style={styles.summaryLabel}>Tax (8%)</Text>
                  <Text style={styles.summaryValue}>₱{tax.toFixed(2)}</Text>
                </View>
                <View style={[styles.summaryRow, styles.totalRow]}>
                  <Text style={styles.totalLabel}>Total Amount</Text>
                  <Text style={styles.totalValue}>₱{total.toFixed(2)}</Text>
                </View>
              </View>

              <View style={styles.termsContainer}>
                <Text style={styles.termsText}>
                  By placing this order, you agree to our Terms and Conditions and Privacy Policy
                </Text>
              </View>
            </View>
          </>
        )}
      </ScrollView>

      {/* Navigation Buttons */}
      <View style={styles.buttonContainer}>
        {currentStep > 1 && (
          <TouchableOpacity
            style={styles.previousButton}
            onPress={handlePreviousStep}
          >
            <Text style={styles.previousButtonText}>Previous</Text>
          </TouchableOpacity>
        )}
        
        {currentStep < 3 && (
          <TouchableOpacity
            style={[styles.nextButton, currentStep > 1 && { flex: 1 }]}
            onPress={handleNextStep}
          >
            <Text style={styles.nextButtonText}>Next</Text>
          </TouchableOpacity>
        )}

        {currentStep === 3 && (
          <TouchableOpacity
            style={[styles.placeOrderButton]}
            onPress={handlePlaceOrder}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator size="small" color={colors.white} />
            ) : (
              <Text style={styles.placeOrderButtonText}>
                Place Order • ₱{total.toFixed(2)}
              </Text>
            )}
          </TouchableOpacity>
        )}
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
  stepIndicator: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 20,
    paddingHorizontal: 24,
  },
  stepCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.background,
    borderWidth: 2,
    borderColor: colors.border,
    justifyContent: 'center',
    alignItems: 'center',
  },
  stepCircleActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  stepNumber: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.textSecondary,
  },
  stepNumberActive: {
    color: colors.white,
  },
  stepLine: {
    width: 40,
    height: 2,
    backgroundColor: colors.border,
    marginHorizontal: 8,
  },
  stepLineActive: {
    backgroundColor: colors.primary,
  },
  stepLabels: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingHorizontal: 24,
    marginBottom: 16,
  },
  stepLabel: {
    fontSize: 12,
    color: colors.textSecondary,
    fontWeight: '500',
  },
  stepLabelActive: {
    color: colors.primary,
    fontWeight: '700',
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
  reviewCard: {
    backgroundColor: colors.background,
    borderRadius: 10,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: colors.border,
  },
  reviewTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.textPrimary,
    marginBottom: 12,
  },
  reviewRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
    paddingBottom: 8,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  reviewLabel: {
    fontSize: 13,
    color: colors.textSecondary,
    fontWeight: '500',
  },
  reviewValue: {
    fontSize: 13,
    color: colors.textPrimary,
    fontWeight: '600',
  },
  totalCard: {
    backgroundColor: '#FFF8F8',
    borderColor: colors.primary,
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
  buttonContainer: {
    flexDirection: 'row',
    paddingHorizontal: 24,
    paddingVertical: 16,
    paddingBottom: 24,
    gap: 12,
  },
  previousButton: {
    flex: 0,
    minWidth: 100,
    backgroundColor: colors.background,
    borderWidth: 1,
    borderColor: colors.border,
    paddingVertical: 16,
    paddingHorizontal: 20,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  previousButtonText: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  nextButton: {
    flex: 1,
    backgroundColor: colors.primary,
    paddingVertical: 16,
    paddingHorizontal: 20,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  nextButtonText: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.white,
  },
  placeOrderButton: {
    flex: 1,
    backgroundColor: colors.primary,
    paddingVertical: 16,
    paddingHorizontal: 20,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  placeOrderButtonDisabled: {
    opacity: 0.6,
  },
  placeOrderButtonText: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.white,
  },
});
