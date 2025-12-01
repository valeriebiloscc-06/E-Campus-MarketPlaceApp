import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Image,
  ActivityIndicator,
  Alert,
  Clipboard,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import * as ImagePicker from 'expo-image-picker';
import { colors } from '../../constants/colors';
import { PAYMENT_METHODS } from '../../constants/paymentMethods';
import { BackArrowIcon } from '../../components/Icons';

// Cloudinary configuration
const CLOUDINARY_CLOUD_NAME = 'dirc4eqom';
const CLOUDINARY_UPLOAD_PRESET = 'ecampus_marketplace';

interface PaymentProofScreenProps {
  navigation: any;
  route: any;
}

export const PaymentProofScreen: React.FC<PaymentProofScreenProps> = ({
  navigation,
  route,
}) => {
  const insets = useSafeAreaInsets();
  const { order, paymentMethod } = route.params || {};
  const [proofImage, setProofImage] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);

  if (!order || !paymentMethod) {
    return (
      <SafeAreaView style={styles.container} edges={['top']}>
        <Text style={styles.errorText}>Invalid payment data</Text>
      </SafeAreaView>
    );
  }

  const payment = PAYMENT_METHODS[paymentMethod];

  const pickImage = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [4, 3],
      quality: 1,
    });

    if (!result.canceled) {
      setProofImage(result.assets[0].uri);
    }
  };

  const handleSubmitProof = async () => {
    if (!proofImage) {
      Alert.alert('Missing Proof', 'Please upload a proof of payment screenshot');
      return;
    }

    setUploading(true);
    try {
      // Convert file URI to blob for Cloudinary upload
      const response = await fetch(proofImage);
      const blob = await response.blob();

      // Create FormData for Cloudinary upload
      const formData = new FormData();
      formData.append('file', blob as any);
      formData.append('upload_preset', CLOUDINARY_UPLOAD_PRESET);
      formData.append('folder', `ecampus/payments/${order.orderId}`);
      formData.append('tags', 'payment_proof');

      console.log('Uploading payment proof to Cloudinary...');
      const uploadResponse = await fetch(
        `https://api.cloudinary.com/v1_1/${CLOUDINARY_CLOUD_NAME}/image/upload`,
        {
          method: 'POST',
          body: formData,
        }
      );

      if (!uploadResponse.ok) {
        throw new Error(`Upload failed: ${uploadResponse.status}`);
      }

      const uploadData = await uploadResponse.json();
      const downloadURL = uploadData.secure_url;
      console.log('✅ Payment proof uploaded:', downloadURL);

      // Navigate to order confirmation
      navigation.replace('OrderStatus', {
        orderId: order.orderId,
        order,
        proofOfPaymentUploaded: true,
        proofUrl: downloadURL,
      });
    } catch (error: any) {
      console.error('❌ Upload error:', error);
      Alert.alert(
        'Upload Failed',
        error.message || 'Failed to upload proof of payment. Please check your connection and try again.'
      );
    } finally {
      setUploading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <BackArrowIcon size={24} color={colors.textPrimary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Payment Details</Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView
        contentContainerStyle={[styles.content, { paddingBottom: 100 + insets.bottom }]}
        showsVerticalScrollIndicator={false}
      >
        {/* Order Summary */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Order Summary</Text>
          <View style={styles.summaryCard}>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Order Amount:</Text>
              <Text style={styles.summaryValue}>₱{order.total.toFixed(2)}</Text>
            </View>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Payment Method:</Text>
              <Text style={styles.summaryValue}>{payment.displayName}</Text>
            </View>
          </View>
        </View>

        {/* Payment Instructions */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Payment Instructions</Text>
          <View style={styles.instructionCard}>
            <Text style={styles.instructionTitle}>
              {payment.icon} {payment.displayName}
            </Text>
            <Text style={styles.instructionText}>{payment.description}</Text>

            {/* Account Details */}
            <View style={styles.accountDetailsContainer}>
              <View style={styles.detailItem}>
                <Text style={styles.detailLabel}>Account Name:</Text>
                <Text style={styles.detailValue}>{payment.schoolAccountName}</Text>
              </View>
              <View style={styles.detailItem}>
                <Text style={styles.detailLabel}>
                  {paymentMethod === 'gcash' ? 'Mobile Number:' : 'Account Number:'}
                </Text>
                <View style={styles.accountNumberContainer}>
                  <Text style={styles.detailValue}>{payment.schoolAccountNumber}</Text>
                  <TouchableOpacity
                    style={styles.copyButton}
                    onPress={() => {
                      Clipboard.setString(payment.schoolAccountNumber);
                      Alert.alert('Copied', 'Account number copied to clipboard');
                    }}
                  >
                    <Text style={styles.copyButtonText}>Copy</Text>
                  </TouchableOpacity>
                </View>
              </View>
            </View>

            {/* QR Code Section */}
            {payment.qrCodeUrl && (
              <View style={styles.qrCodeContainer}>
                <Text style={styles.qrCodeLabel}>Scan to Pay</Text>
                <Image
                  source={{ uri: payment.qrCodeUrl }}
                  style={styles.qrCode}
                />
              </View>
            )}

            <View style={styles.warningContainer}>
              <Text style={styles.warningIcon}>⚠️</Text>
              <Text style={styles.warningText}>
                Make sure to transfer the exact amount (₱{order.total.toFixed(2)}) to avoid
                discrepancies.
              </Text>
            </View>
          </View>
        </View>

        {/* Proof of Payment Upload */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Upload Proof of Payment</Text>

          {proofImage ? (
            <View style={styles.proofImageContainer}>
              <Image source={{ uri: proofImage }} style={styles.proofImage} />
              <TouchableOpacity
                style={styles.removeImageButton}
                onPress={() => setProofImage(null)}
              >
                <Text style={styles.removeImageButtonText}>✕ Change</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <TouchableOpacity style={styles.uploadButton} onPress={pickImage}>
              <Text style={styles.uploadIcon}>📸</Text>
              <Text style={styles.uploadButtonText}>Upload Proof of Payment</Text>
              <Text style={styles.uploadSubtext}>Take a screenshot of your payment</Text>
            </TouchableOpacity>
          )}

          <View style={styles.instructionsContainer}>
            <Text style={styles.instructionsTitle}>How to upload proof:</Text>
            <Text style={styles.instructionItem}>1. Make the payment transfer</Text>
            <Text style={styles.instructionItem}>2. Take a screenshot of the receipt</Text>
            <Text style={styles.instructionItem}>3. Upload the screenshot here</Text>
            <Text style={styles.instructionItem}>4. Verify your order</Text>
          </View>
        </View>
      </ScrollView>

      {/* Submit Button */}
      <View style={[styles.bottomButtonContainer, { paddingBottom: insets.bottom || 12 }]}>
        <TouchableOpacity
          style={[
            styles.submitButton,
            (!proofImage || uploading) && styles.submitButtonDisabled,
          ]}
          onPress={handleSubmitProof}
          disabled={!proofImage || uploading}
        >
          {uploading ? (
            <ActivityIndicator size="small" color={colors.white} />
          ) : (
            <Text style={styles.submitButtonText}>Verify Payment</Text>
          )}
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
  },
  content: {
    paddingHorizontal: 24,
    paddingTop: 24,
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.textPrimary,
    marginBottom: 12,
  },
  summaryCard: {
    backgroundColor: colors.background,
    borderRadius: 10,
    padding: 16,
    borderWidth: 1,
    borderColor: colors.border,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  summaryRow_last: {
    marginBottom: 0,
  },
  summaryLabel: {
    fontSize: 13,
    color: colors.textSecondary,
    fontWeight: '500',
  },
  summaryValue: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  instructionCard: {
    backgroundColor: '#F0F8FF',
    borderRadius: 10,
    padding: 16,
    borderLeftWidth: 4,
    borderLeftColor: colors.primary,
  },
  instructionTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: colors.textPrimary,
    marginBottom: 8,
  },
  instructionText: {
    fontSize: 13,
    color: colors.textSecondary,
    marginBottom: 16,
    lineHeight: 20,
  },
  accountDetailsContainer: {
    backgroundColor: colors.white,
    borderRadius: 8,
    padding: 12,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: colors.border,
  },
  detailItem: {
    marginBottom: 12,
  },
  detailItem_last: {
    marginBottom: 0,
  },
  detailLabel: {
    fontSize: 12,
    color: colors.textTertiary,
    fontWeight: '600',
    marginBottom: 4,
  },
  detailValue: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.textPrimary,
    fontFamily: 'monospace',
  },
  accountNumberContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  copyButton: {
    backgroundColor: colors.primary,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
    marginLeft: 8,
  },
  copyButtonText: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.white,
  },
  qrCodeContainer: {
    alignItems: 'center',
    marginBottom: 16,
  },
  qrCodeLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.textSecondary,
    marginBottom: 8,
  },
  qrCode: {
    width: 150,
    height: 150,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.border,
  },
  warningContainer: {
    flexDirection: 'row',
    backgroundColor: '#FFF3CD',
    borderRadius: 8,
    padding: 12,
    borderLeftWidth: 4,
    borderLeftColor: '#FF9800',
  },
  warningIcon: {
    fontSize: 18,
    marginRight: 8,
  },
  warningText: {
    flex: 1,
    fontSize: 12,
    color: '#856404',
    lineHeight: 18,
  },
  uploadButton: {
    borderWidth: 2,
    borderStyle: 'dashed',
    borderColor: colors.primary,
    borderRadius: 10,
    padding: 24,
    alignItems: 'center',
    backgroundColor: '#F5F5F5',
  },
  uploadIcon: {
    fontSize: 40,
    marginBottom: 12,
  },
  uploadButtonText: {
    fontSize: 15,
    fontWeight: '700',
    color: colors.primary,
    marginBottom: 4,
  },
  uploadSubtext: {
    fontSize: 12,
    color: colors.textSecondary,
  },
  proofImageContainer: {
    position: 'relative',
    marginBottom: 12,
  },
  proofImage: {
    width: '100%',
    height: 300,
    borderRadius: 10,
    backgroundColor: colors.background,
  },
  removeImageButton: {
    position: 'absolute',
    top: 8,
    right: 8,
    backgroundColor: colors.error,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
  },
  removeImageButtonText: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.white,
  },
  instructionsContainer: {
    backgroundColor: colors.background,
    borderRadius: 8,
    padding: 12,
    marginTop: 12,
  },
  instructionsTitle: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.textPrimary,
    marginBottom: 8,
  },
  instructionItem: {
    fontSize: 12,
    color: colors.textSecondary,
    marginBottom: 6,
    lineHeight: 18,
  },
  bottomButtonContainer: {
    paddingHorizontal: 24,
    paddingTop: 12,
    backgroundColor: colors.white,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  submitButton: {
    backgroundColor: colors.primary,
    paddingVertical: 14,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  submitButtonDisabled: {
    opacity: 0.5,
  },
  submitButtonText: {
    fontSize: 15,
    fontWeight: '700',
    color: colors.white,
  },
  errorText: {
    fontSize: 14,
    color: colors.error,
    textAlign: 'center',
    padding: 24,
  },
});
