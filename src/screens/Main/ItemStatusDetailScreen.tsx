import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  useWindowDimensions,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors } from '../../constants/colors';
import { BackArrowIcon } from '../../components/Icons';

interface ItemStatusDetailScreenProps {
  navigation: any;
  route: any;
}

export const ItemStatusDetailScreen: React.FC<ItemStatusDetailScreenProps> = ({ navigation, route }) => {
  const insets = useSafeAreaInsets();
  const { item } = route.params;

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <BackArrowIcon size={24} color={colors.textPrimary} />
        </TouchableOpacity>
        <Text style={styles.title}>Item Status</Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView contentContainerStyle={[styles.content, { paddingBottom: 130 }]}>
        {/* Item Image */}
        <View style={styles.imageContainer}>
          <Image
            source={item.image}
            style={styles.itemImage}
            resizeMode="contain"
          />
        </View>

        {/* Item Info */}
        <View style={styles.section}>
          <Text style={styles.itemName}>{item.name}</Text>
          <Text style={styles.itemPrice}>{item.price}</Text>
          <Text style={styles.itemCategory}>{item.category}</Text>
        </View>

        {/* Status Card */}
        <View style={[styles.statusCard, styles.rejectedStatus]}>
          <View style={styles.statusHeader}>
            <Text style={styles.statusIcon}>❌</Text>
            <View style={styles.statusTextContainer}>
              <Text style={styles.statusTitle}>Rejected</Text>
              <Text style={styles.statusDate}>Submitted: {item.submittedAt}</Text>
            </View>
          </View>
        </View>

        {/* Rejection Reason */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Rejection Reason</Text>
          <View style={styles.reasonBox}>
            <Text style={styles.reasonText}>
              {item.rejectionReason}
            </Text>
          </View>
        </View>

        {/* Guidelines */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>How to Resubmit</Text>
          <View style={styles.guidelineBox}>
            <View style={styles.guidelineItem}>
              <Text style={styles.guidelineNumber}>1</Text>
              <View style={styles.guidelineContent}>
                <Text style={styles.guidelineTitle}>Address the Issue</Text>
                <Text style={styles.guidelineText}>Follow the rejection reason provided above</Text>
              </View>
            </View>
            <View style={styles.guidelineItem}>
              <Text style={styles.guidelineNumber}>2</Text>
              <View style={styles.guidelineContent}>
                <Text style={styles.guidelineTitle}>Update Details</Text>
                <Text style={styles.guidelineText}>Edit your item information and photos</Text>
              </View>
            </View>
            <View style={styles.guidelineItem}>
              <Text style={styles.guidelineNumber}>3</Text>
              <View style={styles.guidelineContent}>
                <Text style={styles.guidelineTitle}>Submit Again</Text>
                <Text style={styles.guidelineText}>Click resubmit and wait for admin review</Text>
              </View>
            </View>
          </View>
        </View>

        {/* Tips */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Tips for Approval</Text>
          <View style={styles.tipsBox}>
            <Text style={styles.tipItem}>✓ Use clear, well-lit photos</Text>
            <Text style={styles.tipItem}>✓ Provide detailed descriptions</Text>
            <Text style={styles.tipItem}>✓ Be honest about item condition</Text>
            <Text style={styles.tipItem}>✓ Use accurate pricing</Text>
            <Text style={styles.tipItem}>✓ Avoid misleading information</Text>
          </View>
        </View>

        {/* Contact Support */}
        <View style={styles.section}>
          <View style={styles.supportBox}>
            <Text style={styles.supportIcon}>💬</Text>
            <View style={styles.supportContent}>
              <Text style={styles.supportTitle}>Still Have Questions?</Text>
              <Text style={styles.supportText}>Contact support for more help</Text>
            </View>
            <TouchableOpacity style={styles.contactButton}>
              <Text style={styles.contactButtonText}>Contact</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>

      {/* Action Button */}
      <View style={styles.actionContainer}>
        <TouchableOpacity
          style={styles.resubmitButton}
          onPress={() => {
            navigation.navigate('SellItem', { editItem: item });
          }}
        >
          <Text style={styles.resubmitButtonText}>Edit & Resubmit</Text>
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
  title: {
    fontSize: 20,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  content: {
    paddingBottom: 30,
  },
  imageContainer: {
    backgroundColor: colors.background,
    padding: 20,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 200,
  },
  itemImage: {
    width: 150,
    height: 150,
  },
  section: {
    paddingHorizontal: 24,
    marginVertical: 12,
  },
  itemName: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.textPrimary,
    marginBottom: 4,
  },
  itemPrice: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.primary,
    marginBottom: 4,
  },
  itemCategory: {
    fontSize: 12,
    color: colors.textSecondary,
  },
  statusCard: {
    marginHorizontal: 24,
    marginVertical: 16,
    borderRadius: 12,
    padding: 16,
  },
  rejectedStatus: {
    backgroundColor: '#FFE8E8',
    borderWidth: 1,
    borderColor: colors.error,
  },
  statusHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  statusIcon: {
    fontSize: 32,
    marginRight: 12,
  },
  statusTextContainer: {
    flex: 1,
  },
  statusTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.error,
    marginBottom: 2,
  },
  statusDate: {
    fontSize: 12,
    color: colors.textSecondary,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.textPrimary,
    marginBottom: 12,
  },
  reasonBox: {
    backgroundColor: colors.background,
    borderRadius: 8,
    padding: 12,
    borderLeftWidth: 4,
    borderLeftColor: colors.error,
  },
  reasonText: {
    fontSize: 13,
    color: colors.textPrimary,
    lineHeight: 20,
  },
  guidelineBox: {
    gap: 12,
  },
  guidelineItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  guidelineNumber: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: colors.primary,
    color: colors.white,
    fontWeight: '700',
    textAlign: 'center',
    textAlignVertical: 'center',
    marginRight: 12,
    fontSize: 12,
  },
  guidelineContent: {
    flex: 1,
  },
  guidelineTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.textPrimary,
    marginBottom: 2,
  },
  guidelineText: {
    fontSize: 12,
    color: colors.textSecondary,
  },
  tipsBox: {
    backgroundColor: '#F0F8FF',
    borderRadius: 8,
    padding: 12,
    gap: 8,
    borderLeftWidth: 4,
    borderLeftColor: colors.info,
  },
  tipItem: {
    fontSize: 12,
    color: colors.textPrimary,
    lineHeight: 18,
  },
  supportBox: {
    backgroundColor: colors.background,
    borderRadius: 10,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.border,
    gap: 12,
  },
  supportIcon: {
    fontSize: 28,
  },
  supportContent: {
    flex: 1,
  },
  supportTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.textPrimary,
    marginBottom: 2,
  },
  supportText: {
    fontSize: 12,
    color: colors.textSecondary,
  },
  contactButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: colors.primary,
  },
  contactButtonText: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.primary,
  },
  actionContainer: {
    paddingHorizontal: 24,
    paddingVertical: 12,
    backgroundColor: colors.white,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  resubmitButton: {
    backgroundColor: colors.primary,
    paddingVertical: 14,
    borderRadius: 10,
    alignItems: 'center',
  },
  resubmitButtonText: {
    color: colors.white,
    fontSize: 16,
    fontWeight: '700',
  },
});
