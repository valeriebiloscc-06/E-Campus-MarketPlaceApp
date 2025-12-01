import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Alert,
  Image,
  useWindowDimensions,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import * as ImagePicker from 'expo-image-picker';
import { colors } from '../../constants/colors';
import { BackArrowIcon } from '../../components/Icons';
import { useSellerProducts } from '../../hooks/useSellerProducts';

interface SellItemScreenProps {
  navigation: any;
}

export const SellItemScreen: React.FC<SellItemScreenProps> = ({ navigation }) => {
  const insets = useSafeAreaInsets();
  const { addProduct, loading: uploadLoading } = useSellerProducts();
  
  const [itemName, setItemName] = useState('');
  const [category, setCategory] = useState('');
  const [price, setPrice] = useState('');
  const [description, setDescription] = useState('');
  const [condition, setCondition] = useState('like-new');
  const [imageUri, setImageUri] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const categories = ['Electronics', 'Books', 'Uniforms', 'Supplies', 'Notes', 'Other'];
  const conditions = ['Like New', 'Good', 'Fair', 'Poor'];

  const handleChooseImage = async () => {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      Alert.alert('Permission Required', 'Please allow access to your photo library');
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.7,
    });

    if (!result.canceled && result.assets[0]) {
      setImageUri(result.assets[0].uri);
    }
  };

  const handleSubmit = async () => {
    if (!itemName.trim()) {
      Alert.alert('Error', 'Please enter item name');
      return;
    }
    if (!category) {
      Alert.alert('Error', 'Please select a category');
      return;
    }
    if (!price.trim() || isNaN(parseFloat(price))) {
      Alert.alert('Error', 'Please enter a valid price');
      return;
    }
    if (!description.trim()) {
      Alert.alert('Error', 'Please enter a description');
      return;
    }
    if (!imageUri) {
      Alert.alert('Error', 'Please select an image');
      return;
    }

    setLoading(true);
    const conditionValue = condition as 'like-new' | 'good' | 'fair' | 'poor';
    const success = await addProduct(
      itemName,
      category,
      parseFloat(price),
      description,
      conditionValue,
      imageUri
    );

    if (success) {
      Alert.alert('Success', 'Item submitted for review! It will appear once approved by admin.', [
        {
          text: 'OK',
          onPress: () => {
            setLoading(false);
            navigation.goBack();
          },
        },
      ]);
    } else {
      Alert.alert('Error', 'Failed to submit item. Please try again.');
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <BackArrowIcon size={24} color={colors.textPrimary} />
        </TouchableOpacity>
        <Text style={styles.title}>Sell an Item</Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView contentContainerStyle={[styles.content, { paddingBottom: 130 }]}>
        {/* Image Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Item Photo</Text>
          <TouchableOpacity 
            style={styles.imageUploadBox}
            onPress={handleChooseImage}
          >
            {imageUri ? (
              <>
                <Image 
                  source={{ uri: imageUri }} 
                  style={styles.itemImage}
                  resizeMode="cover"
                />
                <Text style={styles.uploadText}>Tap to change photo</Text>
              </>
            ) : (
              <>
                <Text style={styles.emptyIcon}>📸</Text>
                <Text style={styles.uploadText}>Tap to upload photo</Text>
              </>
            )}
          </TouchableOpacity>
          <Text style={styles.hint}>Clear, well-lit photos help sell faster</Text>
        </View>

        {/* Item Name */}
        <View style={styles.section}>
          <Text style={styles.label}>Item Name *</Text>
          <TextInput
            style={styles.input}
            placeholder="e.g., Used Physics Textbook"
            placeholderTextColor={colors.textTertiary}
            value={itemName}
            onChangeText={setItemName}
          />
          <Text style={styles.charCount}>{itemName.length}/100</Text>
        </View>

        {/* Category */}
        <View style={styles.section}>
          <Text style={styles.label}>Category *</Text>
          <View style={styles.categoryContainer}>
            {categories.map((cat) => (
              <TouchableOpacity
                key={cat}
                style={[
                  styles.categoryButton,
                  category === cat && styles.categoryButtonActive,
                ]}
                onPress={() => setCategory(cat)}
              >
                <Text
                  style={[
                    styles.categoryButtonText,
                    category === cat && styles.categoryButtonTextActive,
                  ]}
                >
                  {cat}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Price */}
        <View style={styles.section}>
          <Text style={styles.label}>Price (₱) *</Text>
          <TextInput
            style={styles.input}
            placeholder="0.00"
            placeholderTextColor={colors.textTertiary}
            value={price}
            onChangeText={setPrice}
            keyboardType="decimal-pad"
          />
        </View>

        {/* Condition */}
        <View style={styles.section}>
          <Text style={styles.label}>Condition *</Text>
          <View style={styles.conditionContainer}>
            {conditions.map((cond, idx) => (
              <TouchableOpacity
                key={cond}
                style={[
                  styles.conditionButton,
                  condition === cond.toLowerCase().replace(' ', '-') && styles.conditionButtonActive,
                ]}
                onPress={() => setCondition(cond.toLowerCase().replace(' ', '-'))}
              >
                <Text
                  style={[
                    styles.conditionText,
                    condition === cond.toLowerCase().replace(' ', '-') && styles.conditionTextActive,
                  ]}
                >
                  {cond}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Description */}
        <View style={styles.section}>
          <Text style={styles.label}>Description *</Text>
          <TextInput
            style={[styles.input, styles.textarea]}
            placeholder="Describe the item, condition, any defects, etc."
            placeholderTextColor={colors.textTertiary}
            value={description}
            onChangeText={setDescription}
            multiline
            numberOfLines={5}
            textAlignVertical="top"
          />
          <Text style={styles.charCount}>{description.length}/500</Text>
        </View>

        {/* Info Box */}
        <View style={styles.infoBox}>
          <Text style={styles.infoTitle}>📋 Approval Process</Text>
          <Text style={styles.infoText}>
            • Items are reviewed by school admin within 24 hours{'\n'}
            • Only approved items will be visible to buyers{'\n'}
            • You'll receive a notification when approved/rejected
          </Text>
        </View>
      </ScrollView>

      {/* Submit Button */}
      <View style={styles.actionContainer}>
        <TouchableOpacity
          style={[styles.submitButton, (loading || uploadLoading) && styles.buttonDisabled]}
          onPress={handleSubmit}
          disabled={loading || uploadLoading}
        >
          {loading || uploadLoading ? (
            <ActivityIndicator size="small" color={colors.white} />
          ) : (
            <Text style={styles.submitButtonText}>Submit for Review</Text>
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
  title: {
    fontSize: 20,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  content: {
    padding: 24,
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.textPrimary,
    marginBottom: 12,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.textPrimary,
    marginBottom: 8,
  },
  imageUploadBox: {
    borderWidth: 2,
    borderStyle: 'dashed',
    borderColor: colors.border,
    borderRadius: 12,
    padding: 20,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.background,
    minHeight: 200,
  },
  itemImage: {
    width: 120,
    height: 120,
    marginBottom: 12,
  },
  emptyIcon: {
    fontSize: 48,
    marginBottom: 12,
  },
  uploadText: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.primary,
  },
  hint: {
    fontSize: 12,
    color: colors.textTertiary,
    marginTop: 8,
  },
  input: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 8,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 14,
    color: colors.textPrimary,
    backgroundColor: colors.background,
  },
  textarea: {
    textAlignVertical: 'top',
    paddingVertical: 12,
  },
  charCount: {
    fontSize: 11,
    color: colors.textTertiary,
    marginTop: 4,
    textAlign: 'right',
  },
  categoryContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  categoryButton: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: colors.background,
    borderWidth: 1,
    borderColor: colors.border,
  },
  categoryButtonActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  categoryButtonText: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.textPrimary,
  },
  categoryButtonTextActive: {
    color: colors.white,
  },
  conditionContainer: {
    flexDirection: 'row',
    gap: 8,
    flexWrap: 'wrap',
  },
  conditionButton: {
    flex: 1,
    minWidth: '45%',
    paddingVertical: 10,
    borderRadius: 8,
    backgroundColor: colors.background,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
  },
  conditionButtonActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  conditionText: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.textPrimary,
  },
  conditionTextActive: {
    color: colors.white,
  },
  infoBox: {
    backgroundColor: '#F0F8FF',
    borderRadius: 10,
    padding: 16,
    borderLeftWidth: 4,
    borderLeftColor: colors.info,
    marginTop: 12,
  },
  infoTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.textPrimary,
    marginBottom: 8,
  },
  infoText: {
    fontSize: 12,
    color: colors.textSecondary,
    lineHeight: 18,
  },
  actionContainer: {
    paddingHorizontal: 24,
    paddingVertical: 12,
    backgroundColor: colors.white,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  submitButton: {
    backgroundColor: colors.primary,
    paddingVertical: 14,
    borderRadius: 10,
    alignItems: 'center',
  },
  submitButtonText: {
    color: colors.white,
    fontSize: 16,
    fontWeight: '700',
  },
  buttonDisabled: {
    opacity: 0.6,
  },
});
