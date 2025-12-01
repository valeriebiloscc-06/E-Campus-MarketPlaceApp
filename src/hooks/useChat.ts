import { useState, useCallback, useEffect, useRef } from 'react';
import { database, storage } from '../services/firebase';
import { ref, onValue, off, push, update, set, get } from 'firebase/database';
import { ref as storageRef, uploadBytes, getDownloadURL } from 'firebase/storage';
import { useAuth } from '../services/authContext';

export interface Message {
  id: string;
  senderId: string;
  senderName: string;
  text: string;
  timestamp: number;
  avatar?: string;
  imageUrl?: string; // For image messages
  messageType?: 'text' | 'image'; // Type of message
  isRead?: boolean; // Read status
}

export interface Conversation {
  id: string;
  participantId: string;
  participantName: string;
  participantAvatar?: string;
  lastMessage: string;
  lastMessageTime: number;
  unreadCount: number;
  isOnline?: boolean;
  typingStatus?: boolean; // Is user currently typing
}

export const useChat = () => {
  const { user, userProfile } = useAuth();
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const conversationListenersRef = useRef<{ [key: string]: () => void }>({});
  const messagesListenerRef = useRef<(() => void) | null>(null);

  // Get conversation ID from two user IDs (consistent ordering)
  const getConversationId = useCallback((userId1: string, userId2: string) => {
    return [userId1, userId2].sort().join('_');
  }, []);

  // Fetch all conversations for current user
  useEffect(() => {
    if (!user?.uid) return;

    setLoading(true);
    const conversationsRef = ref(database, `conversations/${user.uid}`);

    const unsubscribe = onValue(
      conversationsRef,
      (snapshot) => {
        if (snapshot.exists()) {
          const data = snapshot.val();
          const conversationsList: Conversation[] = Object.keys(data).map((key) => ({
            id: key,
            ...data[key],
          }));
          
          // Sort by last message time (newest first)
          conversationsList.sort((a, b) => b.lastMessageTime - a.lastMessageTime);
          setConversations(conversationsList);
        } else {
          setConversations([]);
        }
        setLoading(false);
      },
      (err) => {
        setError(err.message);
        setLoading(false);
      }
    );

    return () => off(conversationsRef, 'value', unsubscribe);
  }, [user?.uid]);

  // Fetch messages for a specific conversation
  const fetchMessages = useCallback(
    async (conversationId: string) => {
      if (!user?.uid) return;

      setLoading(true);
      const messagesRef = ref(database, `messages/${conversationId}`);

      // Clean up previous listener
      if (messagesListenerRef.current) {
        messagesListenerRef.current();
      }

      const unsubscribe = onValue(
        messagesRef,
        (snapshot) => {
          if (snapshot.exists()) {
            const data = snapshot.val();
            const messagesList: Message[] = Object.keys(data)
              .map((key) => ({
                id: key,
                ...data[key],
              }))
              .sort((a, b) => a.timestamp - b.timestamp);
            setMessages(messagesList);
          } else {
            setMessages([]);
          }
          setLoading(false);
        },
        (err) => {
          setError(err.message);
          setLoading(false);
        }
      );

      messagesListenerRef.current = () => off(messagesRef, 'value', unsubscribe);
      return unsubscribe;
    },
    [user?.uid]
  );

  // Send a message
  const sendMessage = useCallback(
    async (conversationId: string, recipientId: string, recipientName: string, messageText: string) => {
      console.log('useChat.sendMessage called:', {
        user: user?.uid,
        userProfile: userProfile?.name,
        conversationId,
        recipientId,
        messageText
      });

      if (!user?.uid || !userProfile?.name) {
        console.error('User not authenticated:', { user: user?.uid, userProfile: userProfile?.name });
        setError('User not authenticated');
        return false;
      }

      try {
        const timestamp = Date.now();
        const messageData: any = {
          senderId: user.uid,
          senderName: userProfile.name,
          text: messageText,
          timestamp,
        };
        // Only include senderImage if it exists
        if (userProfile.profileImage) {
          messageData.senderImage = userProfile.profileImage;
        }

        console.log('Sending message data:', messageData);

        // Add message to messages collection
        const messagesRef = ref(database, `messages/${conversationId}`);
        await push(messagesRef, messageData);

        // Update sender's conversation
        const senderConvRef = ref(
          database,
          `conversations/${user.uid}/${conversationId}`
        );
        await update(senderConvRef, {
          lastMessage: messageText,
          lastMessageTime: timestamp,
        });

        // Update recipient's conversation
        const recipientConvRef = ref(
          database,
          `conversations/${recipientId}/${conversationId}`
        );
        
        // Check if recipient already has this conversation
        const recipientConvSnapshot = await get(recipientConvRef);
        
        if (recipientConvSnapshot.exists()) {
          await update(recipientConvRef, {
            lastMessage: messageText,
            lastMessageTime: timestamp,
            unreadCount: (recipientConvSnapshot.val().unreadCount || 0) + 1,
          });
        } else {
          // Create new conversation for recipient
          await set(recipientConvRef, {
            participantId: user.uid,
            participantName: userProfile.name,
            participantAvatar: userProfile.profileImage,
            lastMessage: messageText,
            lastMessageTime: timestamp,
            unreadCount: 1,
          });
        }

        setError(null);
        return true;
      } catch (err: any) {
        console.error('Send message error:', err);
        setError(err.message);
        return false;
      }
    },
    [user?.uid, userProfile]
  );

  // Start a new conversation
  const startConversation = useCallback(
    async (participantId: string, participantName: string, participantAvatar?: string) => {
      if (!user?.uid) {
        setError('User not authenticated');
        return null;
      }

      try {
        const conversationId = getConversationId(user.uid, participantId);
        const timestamp = Date.now();

        // Check if conversation already exists
        const existingConv = conversations.find((c) => c.id === conversationId);
        if (existingConv) {
          return conversationId;
        }

        // Create conversation for sender
        const senderConvRef = ref(
          database,
          `conversations/${user.uid}/${conversationId}`
        );
        await set(senderConvRef, {
          participantId,
          participantName,
          participantAvatar,
          lastMessage: '',
          lastMessageTime: timestamp,
          unreadCount: 0,
        });

        // Create conversation for recipient
        const recipientConvRef = ref(
          database,
          `conversations/${participantId}/${conversationId}`
        );
        await set(recipientConvRef, {
          participantId: user.uid,
          participantName: userProfile?.name || 'Unknown',
          participantAvatar: userProfile?.profileImage,
          lastMessage: '',
          lastMessageTime: timestamp,
          unreadCount: 0,
        });

        setError(null);
        return conversationId;
      } catch (err: any) {
        setError(err.message);
        return null;
      }
    },
    [user?.uid, userProfile, conversations, getConversationId]
  );

  // Mark conversation as read
  const markAsRead = useCallback(
    async (conversationId: string) => {
      if (!user?.uid) return;

      try {
        const conversationRef = ref(
          database,
          `conversations/${user.uid}/${conversationId}`
        );
        await update(conversationRef, {
          unreadCount: 0,
        });
      } catch (err: any) {
        setError(err.message);
      }
    },
    [user?.uid]
  );

  // Set typing status
  const setTypingStatus = useCallback(
    async (conversationId: string, recipientId: string, isTyping: boolean) => {
      if (!user?.uid) return;

      try {
        const conversationRef = ref(
          database,
          `conversations/${recipientId}/${conversationId}`
        );
        await update(conversationRef, {
          typingStatus: isTyping,
        });
      } catch (err: any) {
        setError(err.message);
      }
    },
    [user?.uid]
  );

  // Mark messages as read
  const markMessagesAsRead = useCallback(
    async (conversationId: string, recipientId: string) => {
      if (!user?.uid) return;

      try {
        const messagesRef = ref(database, `messages/${conversationId}`);
        const snapshot = await get(messagesRef);

        if (snapshot.exists()) {
          const data = snapshot.val();
          const updates: { [key: string]: boolean } = {};

          Object.keys(data).forEach((messageId) => {
            // Mark all messages from recipient as read
            if (data[messageId].senderId === recipientId && !data[messageId].isRead) {
              updates[`${messageId}/isRead`] = true;
            }
          });

          if (Object.keys(updates).length > 0) {
            await update(messagesRef, updates);
          }
        }

        // Mark conversation as read
        await markAsRead(conversationId);
      } catch (err: any) {
        setError(err.message);
      }
    },
    [user?.uid, markAsRead]
  );

  // Clean up listeners on unmount
  useEffect(() => {
    return () => {
      if (messagesListenerRef.current) {
        messagesListenerRef.current();
      }
      Object.values(conversationListenersRef.current).forEach((unsubscribe) => {
        if (unsubscribe) unsubscribe();
      });
    };
  }, []);

  // Listen to a specific conversation for typing status and updates
  const listenToConversation = useCallback(
    (conversationId: string, onUpdate: (conversation: Conversation) => void) => {
      if (!user?.uid) return;

      const conversationRef = ref(
        database,
        `conversations/${user.uid}/${conversationId}`
      );

      const unsubscribe = onValue(
        conversationRef,
        (snapshot) => {
          if (snapshot.exists()) {
            const data = snapshot.val();
            const updatedConversation: Conversation = {
              id: conversationId,
              ...data,
            };
            onUpdate(updatedConversation);
          }
        }
      );

      return () => off(conversationRef, 'value', unsubscribe);
    },
    [user?.uid]
  );

  // Send an image message
  const sendImageMessage = useCallback(
    async (
      conversationId: string,
      recipientId: string,
      recipientName: string,
      imageUri: string,
      caption?: string
    ) => {
      if (!user?.uid || !userProfile?.name) {
        setError('User not authenticated');
        return false;
      }

      try {
        // Convert image URI to blob
        const response = await fetch(imageUri);
        const blob = await response.blob();

        // Upload image to Firebase Storage
        const timestamp = Date.now();
        const fileName = `chat/${conversationId}/${timestamp}_${Math.random().toString(36).substr(2, 9)}.jpg`;
        const imageStorageRef = storageRef(storage, fileName);

        await uploadBytes(imageStorageRef, blob);
        const imageUrl = await getDownloadURL(imageStorageRef);

        // Create message object with image
        const messageData: any = {
          senderId: user.uid,
          senderName: userProfile.name,
          text: caption || '[Image]',
          imageUrl,
          messageType: 'image',
          timestamp,
        };
        // Only include senderImage if it exists
        if (userProfile.profileImage) {
          messageData.senderImage = userProfile.profileImage;
        }

        // Add message to messages collection
        const messagesRef = ref(database, `messages/${conversationId}`);
        await push(messagesRef, messageData);

        // Update sender's conversation
        const senderConvRef = ref(
          database,
          `conversations/${user.uid}/${conversationId}`
        );
        await update(senderConvRef, {
          lastMessage: '[Image]',
          lastMessageTime: timestamp,
        });

        // Update recipient's conversation
        const recipientConvRef = ref(
          database,
          `conversations/${recipientId}/${conversationId}`
        );

        const recipientConvSnapshot = await get(recipientConvRef);

        if (recipientConvSnapshot.exists()) {
          await update(recipientConvRef, {
            lastMessage: '[Image]',
            lastMessageTime: timestamp,
            unreadCount: (recipientConvSnapshot.val().unreadCount || 0) + 1,
          });
        } else {
          await set(recipientConvRef, {
            participantId: user.uid,
            participantName: userProfile.name,
            participantAvatar: userProfile.profileImage,
            lastMessage: '[Image]',
            lastMessageTime: timestamp,
            unreadCount: 1,
          });
        }

        setError(null);
        return true;
      } catch (err: any) {
        setError(err.message);
        return false;
      }
    },
    [user?.uid, userProfile]
  );

  return {
    conversations,
    messages,
    loading,
    error,
    fetchMessages,
    sendMessage,
    sendImageMessage,
    startConversation,
    markAsRead,
    setTypingStatus,
    markMessagesAsRead,
    listenToConversation,
  };
};
