import React from 'react';
import { Text, BackHandler } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createStackNavigator } from '@react-navigation/stack';
import { useFocusEffect } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { HomeScreen } from '../screens/Main/HomeScreen';
import { ProductDetailScreen } from '../screens/Main/ProductDetailScreen';
import { ShopProfileScreen } from '../screens/Main/ShopProfileScreen';
import { CategoriesScreen } from '../screens/Main/CategoriesScreen';
import { MyCartScreen } from '../screens/Main/MyCartScreen';
import { CheckoutStepScreen } from '../screens/Main/CheckoutStepScreen';
import { OrderStatusScreen } from '../screens/Main/OrderStatusScreen';
import { ChatScreen } from '../screens/Main/ChatScreen';
import { ChatDetailScreen } from '../screens/Main/ChatDetailScreen';
import { PaymentProofScreen } from '../screens/Main/PaymentProofScreen';
import { ProfileScreen } from '../screens/Main/ProfileScreen';
import { EditProfileScreen } from '../screens/Main/EditProfileScreen';
import { SettingsScreen } from '../screens/Main/SettingsScreen';
import { SellItemScreen } from '../screens/Main/SellItemScreen';
import { MyItemsScreen } from '../screens/Main/MyItemsScreen';
import { ItemStatusDetailScreen } from '../screens/Main/ItemStatusDetailScreen';
import { SellerProfileScreen } from '../screens/Main/SellerProfileScreen';
import { MyOrdersScreen } from '../screens/Main/MyOrdersScreen';
import { CategoryProductsScreen } from '../screens/Main/CategoryProductsScreen';
import { AdminProductsScreen } from '../screens/Main/AdminProductsScreen';
import {
  HomeIcon,
  CategoriesIcon,
  CartIcon,
  ChatIcon,
  ProfileIcon,
} from '../components/Icons';

const Tab = createBottomTabNavigator();
const Stack = createStackNavigator();

const HomeStack = () => (
  <Stack.Navigator
    screenOptions={{
      headerShown: false,
      cardStyle: { backgroundColor: '#FFFFFF' },
    }}
  >
    <Stack.Screen
      name="HomeMain"
      component={HomeScreen}
      options={{ gestureEnabled: false }}
    />
    <Stack.Screen
      name="ProductDetail"
      component={ProductDetailScreen}
      options={{ gestureEnabled: true }}
    />
    <Stack.Screen
      name="ShopProfile"
      component={ShopProfileScreen}
      options={{ gestureEnabled: true }}
    />
  </Stack.Navigator>
);

const ProfileStack = () => (
  <Stack.Navigator
    screenOptions={{
      headerShown: false,
      cardStyle: { backgroundColor: '#FFFFFF' },
    }}
  >
    <Stack.Screen
      name="ProfileHome"
      component={ProfileScreen}
      options={{ gestureEnabled: false }}
    />
    <Stack.Screen
      name="EditProfile"
      component={EditProfileScreen}
      options={{ gestureEnabled: true }}
    />
    <Stack.Screen
      name="Settings"
      component={SettingsScreen}
      options={{ gestureEnabled: true }}
    />
    <Stack.Screen
      name="SellItem"
      component={SellItemScreen}
      options={{ gestureEnabled: true }}
    />
    <Stack.Screen
      name="MyItems"
      component={MyItemsScreen}
      options={{ gestureEnabled: true }}
    />
    <Stack.Screen
      name="ItemStatusDetail"
      component={ItemStatusDetailScreen}
      options={{ gestureEnabled: true }}
    />
    <Stack.Screen
      name="SellerProfile"
      component={SellerProfileScreen}
      options={{ gestureEnabled: true }}
    />
    <Stack.Screen
      name="MyOrders"
      component={MyOrdersScreen}
      options={{ gestureEnabled: true }}
    />
    <Stack.Screen
      name="OrderStatus"
      component={OrderStatusScreen}
      options={{ gestureEnabled: true }}
    />
    <Stack.Screen
      name="AdminProducts"
      component={AdminProductsScreen}
      options={{ gestureEnabled: true }}
    />
  </Stack.Navigator>
);

const CartStack = () => (
  <Stack.Navigator
    screenOptions={{
      headerShown: false,
      cardStyle: { backgroundColor: '#FFFFFF' },
    }}
  >
    <Stack.Screen
      name="CartMain"
      component={MyCartScreen}
      options={{ gestureEnabled: false }}
    />
    <Stack.Screen
      name="CheckoutStep"
      component={CheckoutStepScreen}
      options={{ gestureEnabled: true }}
    />
    <Stack.Screen
      name="PaymentProof"
      component={PaymentProofScreen}
      options={{ gestureEnabled: true }}
    />
    <Stack.Screen
      name="OrderStatus"
      component={OrderStatusScreen}
      options={{ gestureEnabled: false }}
    />
  </Stack.Navigator>
);

const CategoriesStack = () => (
  <Stack.Navigator
    screenOptions={{
      headerShown: false,
      cardStyle: { backgroundColor: '#FFFFFF' },
    }}
  >
    <Stack.Screen
      name="CategoriesMain"
      component={CategoriesScreen}
      options={{ gestureEnabled: false }}
    />
    <Stack.Screen
      name="CategoryProducts"
      component={CategoryProductsScreen}
      options={{ gestureEnabled: true }}
    />
    <Stack.Screen
      name="ProductDetail"
      component={ProductDetailScreen}
      options={{ gestureEnabled: true }}
    />
    <Stack.Screen
      name="ShopProfile"
      component={ShopProfileScreen}
      options={{ gestureEnabled: true }}
    />
  </Stack.Navigator>
);

const ChatStack = () => (
  <Stack.Navigator
    screenOptions={{
      headerShown: false,
      cardStyle: { backgroundColor: '#FFFFFF' },
    }}
  >
    <Stack.Screen
      name="ChatMain"
      component={ChatScreen}
      options={{ gestureEnabled: false }}
    />
    <Stack.Screen
      name="ChatDetail"
      component={ChatDetailScreen}
      options={{ gestureEnabled: true }}
    />
  </Stack.Navigator>
);

export const MainNavigator: React.FC = () => {
  const insets = useSafeAreaInsets();

  useFocusEffect(
    React.useCallback(() => {
      const onBackPress = () => {
        return true;
      };

      const subscription = BackHandler.addEventListener('hardwareBackPress', onBackPress);

      return () => {
        subscription.remove();
      };
    }, [])
  );

  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: '#A73D3D',
        tabBarInactiveTintColor: '#999999',
        tabBarStyle: {
          backgroundColor: '#FFFFFF',
          borderTopWidth: 1,
          borderTopColor: '#E0E0E0',
          paddingBottom: Math.max(insets.bottom, 8),
          paddingTop: 8,
          height: 60 + Math.max(insets.bottom, 0),
        },
        tabBarLabelStyle: {
          fontSize: 12,
          fontWeight: '600',
          marginTop: 4,
        },
      }}
    >
      <Tab.Screen
        name="Home"
        component={HomeStack}
        options={{
          tabBarLabel: 'Home',
          tabBarIcon: ({ color }) => <HomeIcon size={24} color={color} />,
        }}
      />
      <Tab.Screen
        name="Categories"
        component={CategoriesStack}
        options={{
          tabBarLabel: 'Categories',
          tabBarIcon: ({ color }) => <CategoriesIcon size={24} color={color} />,
        }}
      />
      <Tab.Screen
        name="MyCart"
        component={CartStack}
        options={{
          tabBarLabel: 'My Cart',
          tabBarIcon: ({ color }) => <CartIcon size={24} color={color} />,
        }}
      />
      <Tab.Screen
        name="Chat"
        component={ChatStack}
        options={{
          tabBarLabel: 'Chat',
          tabBarIcon: ({ color }) => <ChatIcon size={24} color={color} />,
        }}
      />
      <Tab.Screen
        name="Profile"
        component={ProfileStack}
        options={{
          tabBarLabel: 'Profile',
          tabBarIcon: ({ color }) => <ProfileIcon size={24} color={color} />,
        }}
      />
    </Tab.Navigator>
  );
};
