import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  useWindowDimensions,
  Alert,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';
import { colors } from '../../constants/colors';
import { useAuth } from '../../services/authContext';
import {
  OrdersIcon,
  ItemsIcon,
  SalesIcon,
  AddressIcon,
  PaymentIcon,
  NotificationsIcon,
  HelpIcon,
  SettingsIcon,
  EditIcon,
} from '../../components/Icons';

interface ProfileScreenProps {
  navigation: any;
}

export const ProfileScreen: React.FC<ProfileScreenProps> = ({ navigation }) => {
  const insets = useSafeAreaInsets();
  const dimensions = useWindowDimensions();
  const [forceUpdate, setForceUpdate] = React.useState(0);
  const { userProfile, logout } = useAuth();
  
  const [user, setUser] = React.useState({
    name: userProfile?.name || 'User',
    email: userProfile?.email || 'user@email.com',
    phone: '+63 912 345 6789',
    address: userProfile?.address || 'Not set',
  });

  // Update user profile whenever userProfile changes
  React.useEffect(() => {
    if (userProfile) {
      setUser({
        name: userProfile.name || 'User',
        email: userProfile.email || 'user@email.com',
        phone: '+63 912 345 6789',
        address: userProfile.address || 'Not set',
      });
    }
  }, [userProfile]);

  const handleLogout = () => {
    Alert.alert('Logout', 'Are you sure you want to logout?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Logout',
        style: 'destructive',
        onPress: async () => {
          try {
            await logout();
            // Navigation will happen automatically via AppNavigator conditional rendering
          } catch (err) {
            Alert.alert('Error', 'Failed to logout');
          }
        },
      },
    ]);
  };

  const menuItems = [
    { id: '1', title: 'My Orders', icon: OrdersIcon },
    { id: '2', title: 'My Items', icon: ItemsIcon, section: 'selling' },
    { id: '3', title: 'My Sales', icon: SalesIcon, section: 'selling' },
    { id: '4', title: 'My Addresses', icon: AddressIcon },
    { id: '5', title: 'Payment Methods', icon: PaymentIcon },
    { id: '6', title: 'Notifications', icon: NotificationsIcon },
    { id: '7', title: 'Help & Support', icon: HelpIcon },
    { id: '8', title: 'Settings', icon: SettingsIcon },
  ];

  const handleEditProfile = () => {
    navigation.navigate('EditProfile');
  };

  const handleMenuItemPress = (menuTitle: string) => {
    switch (menuTitle) {
      case 'My Orders':
        navigation.navigate('MyOrders');
        break;
      case 'Settings':
        navigation.navigate('Settings');
        break;
      case 'My Items':
        navigation.navigate('MyItems');
        break;
      case 'My Sales':
        Alert.alert('My Sales', 'View your completed sales and earnings', [
          { text: 'OK', style: 'default' },
        ]);
        break;
      default:
        Alert.alert(menuTitle, `${menuTitle} feature coming soon!`, [
          { text: 'OK', style: 'default' },
        ]);
    }
  };

  useFocusEffect(
    React.useCallback(() => {
      setForceUpdate((prev) => prev + 1);
    }, [])
  );

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScrollView contentContainerStyle={[styles.content, { paddingBottom: 130 }]}>
        {/* Profile Header */}
        <View style={styles.profileHeader}>
          <View style={styles.avatarContainer}>
            <Text style={styles.avatar}>👤</Text>
          </View>
          <View style={styles.profileInfo}>
            <Text style={styles.name}>{user.name}</Text>
            <Text style={styles.email}>{user.email}</Text>
          </View>
          <TouchableOpacity 
            style={styles.editButton}
            onPress={handleEditProfile}
          >
            <EditIcon size={20} color={colors.primary} />
          </TouchableOpacity>
        </View>

        {/* Contact Info */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Contact Information</Text>
          <View style={styles.infoCard}>
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Phone</Text>
              <Text style={styles.infoValue}>{user.phone}</Text>
            </View>
            <View style={[styles.infoRow, styles.borderTop]}>
              <Text style={styles.infoLabel}>Address</Text>
              <Text style={styles.infoValue}>{user.address}</Text>
            </View>
          </View>
        </View>

        {/* Menu Items */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Account</Text>
          {menuItems.map((item, index) => (
            <TouchableOpacity
              key={item.id}
              style={[
                styles.menuItem,
                index === menuItems.length - 1 && styles.lastMenuItem,
              ]}
              onPress={() => handleMenuItemPress(item.title)}
            >
              <item.icon size={24} color={colors.primary} />
              <Text style={styles.menuTitle}>{item.title}</Text>
              <Text style={styles.menuArrow}>→</Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Logout Button */}
        <TouchableOpacity
          style={styles.logoutButton}
          onPress={handleLogout}
        >
          <Text style={styles.logoutButtonText}>Logout</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.white,
  },
  content: {
    paddingBottom: 30,
  },
  profileHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingVertical: 16,
    backgroundColor: colors.background,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  avatarContainer: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  avatar: {
    fontSize: 28,
  },
  profileInfo: {
    flex: 1,
  },
  name: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.textPrimary,
    marginBottom: 4,
  },
  email: {
    fontSize: 13,
    color: colors.textSecondary,
  },
  editButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.white,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.border,
  },
  editIcon: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  section: {
    paddingHorizontal: 24,
    marginTop: 24,
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.textPrimary,
    marginBottom: 12,
    textTransform: 'uppercase',
  },
  infoCard: {
    backgroundColor: colors.background,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: 'hidden',
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  borderTop: {
    borderTopWidth: 1,
    borderTopColor: colors.border,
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
    flex: 1,
    textAlign: 'right',
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 14,
    backgroundColor: colors.background,
    borderWidth: 1,
    borderColor: colors.border,
    borderBottomWidth: 0,
  },
  lastMenuItem: {
    borderBottomLeftRadius: 10,
    borderBottomRightRadius: 10,
    borderBottomWidth: 1,
  },
  menuIcon: {
    marginRight: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  menuTitle: {
    flex: 1,
    fontSize: 14,
    fontWeight: '600',
    color: colors.textPrimary,
  },
  menuArrow: {
    fontSize: 16,
    color: colors.primary,
    fontWeight: 'bold',
  },
  logoutButton: {
    marginHorizontal: 24,
    marginTop: 32,
    backgroundColor: colors.primary,
    paddingVertical: 14,
    borderRadius: 10,
    alignItems: 'center',
  },
  logoutButtonText: {
    color: colors.white,
    fontSize: 16,
    fontWeight: '700',
  },
});
