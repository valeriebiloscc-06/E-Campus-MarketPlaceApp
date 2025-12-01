import { useState, useEffect, useRef } from 'react';
import * as Notifications from 'expo-notifications';
import { useAuth } from '../services/authContext';
import { database } from '../services/firebase';
import { ref, onValue, Unsubscribe } from 'firebase/database';

// Configure notification handler
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: true,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

interface NotificationData {
  type: 'order' | 'message' | 'approval' | 'rejection' | 'general';
  title: string;
  body: string;
  data?: Record<string, any>;
}

export const useNotifications = () => {
  const { user } = useAuth();
  const [expoPushToken, setExpoPushToken] = useState<string>('');
  const [notification, setNotification] = useState<Notifications.Notification | null>(null);
  const notificationListenerRef = useRef<Notifications.EventSubscription | null>(null);
  const responseListenerRef = useRef<Notifications.EventSubscription | null>(null);
  const unsubscribesRef = useRef<Unsubscribe[]>([]);

  // Register for push notifications
  const registerForPushNotifications = async () => {
    try {
      const { status: existingStatus } = await Notifications.getPermissionsAsync();
      let finalStatus = existingStatus;

      if (existingStatus !== 'granted') {
        const { status } = await Notifications.requestPermissionsAsync();
        finalStatus = status;
      }

      if (finalStatus !== 'granted') {
        console.log('Push notification permissions not granted');
        return;
      }

      // Note: Push token registration requires a valid Expo project account
      // For development, we'll use local notifications which work in Expo Go
      console.log('Local notifications enabled');
      return null;
    } catch (error) {
      console.error('Error with notifications setup:', error);
    }
  };

  // Send local notification
  const sendLocalNotification = async (data: NotificationData) => {
    try {
      await Notifications.scheduleNotificationAsync({
        content: {
          title: data.title,
          body: data.body,
          sound: true,
          badge: 1,
          data: {
            type: data.type,
            ...data.data,
          },
        },
        trigger: {
          seconds: 1,
        } as any,
      });
    } catch (error) {
      console.error('Error sending notification:', error);
    }
  };

  // Listen for order updates
  const listenForOrderUpdates = (): Unsubscribe => {
    if (!user?.uid) return () => {};

    const ordersRef = ref(database, `orders`);
    const unsubscribe = onValue(ordersRef, (snapshot) => {
      if (snapshot.exists()) {
        const orders = snapshot.val();
        Object.entries(orders).forEach(([orderId, orderData]: [string, any]) => {
          if (orderData.userId === user.uid) {
            const status = orderData.status;
            let title = '';
            let body = '';

            if (status === 'pending') {
              title = 'Order Received';
              body = `Order #${orderId.slice(0, 8)} is being processed`;
            } else if (status === 'confirmed') {
              title = 'Order Confirmed';
              body = `Order #${orderId.slice(0, 8)} has been confirmed`;
            } else if (status === 'shipped') {
              title = 'Order Shipped';
              body = `Your order #${orderId.slice(0, 8)} is on the way`;
            } else if (status === 'delivered') {
              title = 'Order Delivered';
              body = `Order #${orderId.slice(0, 8)} has been delivered`;
            } else if (status === 'cancelled') {
              title = 'Order Cancelled';
              body = `Order #${orderId.slice(0, 8)} has been cancelled`;
            }

            if (title) {
              sendLocalNotification({
                type: 'order',
                title,
                body,
                data: { orderId, status },
              });
            }
          }
        });
      }
    });

    return unsubscribe;
  };

  // Listen for new messages
  const listenForMessages = (): Unsubscribe => {
    if (!user?.uid) return () => {};

    const messagesRef = ref(database, `messages`);
    const unsubscribe = onValue(messagesRef, (snapshot) => {
      if (snapshot.exists()) {
        const messages = snapshot.val();
        Object.entries(messages).forEach(([conversationId, convMessages]: [string, any]) => {
          if (convMessages && typeof convMessages === 'object') {
            const lastMessage = Object.values(convMessages).pop() as any;
            
            // Only notify if message is from someone else
            if (lastMessage?.senderId && lastMessage.senderId !== user.uid) {
              sendLocalNotification({
                type: 'message',
                title: 'New Message',
                body: lastMessage.text || '📸 Image shared',
                data: { conversationId, senderId: lastMessage.senderId },
              });
            }
          }
        });
      }
    });

    return unsubscribe;
  };

  // Listen for product approvals/rejections
  const listenForProductStatus = (): Unsubscribe => {
    if (!user?.uid) return () => {};

    const productsRef = ref(database, `seller_products/${user.uid}`);
    const unsubscribe = onValue(productsRef, (snapshot) => {
      if (snapshot.exists()) {
        const products = snapshot.val();
        Object.entries(products).forEach(([productId, productData]: [string, any]) => {
          const status = productData.status;

          if (status === 'approved') {
            sendLocalNotification({
              type: 'approval',
              title: '✅ Product Approved',
              body: `Your product "${productData.name}" has been approved and is now live!`,
              data: { productId, status },
            });
          } else if (status === 'rejected') {
            sendLocalNotification({
              type: 'rejection',
              title: '❌ Product Rejected',
              body: `"${productData.name}" - ${productData.rejectionReason || 'Rejected by admin'}`,
              data: { productId, status, reason: productData.rejectionReason },
            });
          }
        });
      }
    });

    return unsubscribe;
  };

  // Setup all listeners
  useEffect(() => {
    // Register for push notifications
    registerForPushNotifications();

    // Setup notification listeners
    notificationListenerRef.current = Notifications.addNotificationReceivedListener((notification: any) => {
      setNotification(notification);
    });

    responseListenerRef.current = Notifications.addNotificationResponseReceivedListener((response: any) => {
      const { notification: notif } = response;
      const notificationData = notif.request.content.data as any;

      // Handle notification tap
      if (notificationData.type === 'message') {
        // Navigate to chat
        console.log('Navigate to message:', notificationData.conversationId);
      } else if (notificationData.type === 'order') {
        // Navigate to order details
        console.log('Navigate to order:', notificationData.orderId);
      } else if (notificationData.type === 'approval' || notificationData.type === 'rejection') {
        // Navigate to products
        console.log('Navigate to products:', notificationData.productId);
      }
    });

    // Setup data listeners
    const orderUnsubscribe = listenForOrderUpdates();
    const messageUnsubscribe = listenForMessages();
    const productUnsubscribe = listenForProductStatus();

    // Store unsubscribers
    unsubscribesRef.current = [orderUnsubscribe, messageUnsubscribe, productUnsubscribe];

    // Cleanup
    return () => {
      if (notificationListenerRef.current) {
        notificationListenerRef.current.remove();
      }
      if (responseListenerRef.current) {
        responseListenerRef.current.remove();
      }

      // Unsubscribe from Firebase listeners
      unsubscribesRef.current.forEach((unsubscribe) => {
        if (unsubscribe) {
          unsubscribe();
        }
      });
    };
  }, [user?.uid]);

  // Send test notification (for development)
  const sendTestNotification = async () => {
    await sendLocalNotification({
      type: 'general',
      title: 'Test Notification',
      body: 'This is a test notification from E-Campus MarketPlace',
    });
  };

  return {
    expoPushToken,
    notification,
    sendLocalNotification,
    sendTestNotification,
  };
};
