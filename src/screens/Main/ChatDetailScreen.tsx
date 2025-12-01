import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  FlatList,
  TextInput,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
  Image,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';
import * as ImagePicker from 'expo-image-picker';
import { colors } from '../../constants/colors';
import { useChat, Message, Conversation } from '../../hooks/useChat';
import { useAuth } from '../../services/authContext';
import { BackArrowIcon, SendIcon, ImageIcon } from '../../components/Icons';

interface ChatDetailScreenProps {
  navigation: any;
  route: any;
}

const formatMessageTime = (timestamp: number): string => {
  const date = new Date(timestamp);
  return date.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  });
};

export const ChatDetailScreen: React.FC<ChatDetailScreenProps> = ({ navigation, route }) => {
  const insets = useSafeAreaInsets();
  const { conversation } = route.params as { conversation: Conversation };
  const { user, userProfile } = useAuth();
  const { messages, sendMessage, sendImageMessage, fetchMessages, loading, setTypingStatus, markMessagesAsRead, listenToConversation } = useChat();
  const [messageText, setMessageText] = useState('');
  const [sending, setSending] = useState(false);
  const [currentConversation, setCurrentConversation] = useState<Conversation>(conversation);
  const flatListRef = useRef<FlatList>(null);
  const typingTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const conversationListenerRef = useRef<(() => void) | null>(null);

  // Fetch messages when component mounts
  useEffect(() => {
    const initChat = async () => {
      await fetchMessages(conversation.id);
      // Mark messages as read when opening the chat
      await markMessagesAsRead(conversation.id, conversation.participantId);
    };
    initChat();

    // Listen to conversation updates (typing status, etc.)
    const unsubscribe = listenToConversation(conversation.id, setCurrentConversation);
    if (unsubscribe) {
      conversationListenerRef.current = unsubscribe;
    }

    return () => {
      if (conversationListenerRef.current) {
        conversationListenerRef.current();
      }
    };
  }, [conversation.id, fetchMessages, markMessagesAsRead, listenToConversation]);

  // Mark messages as read when screen is focused
  useFocusEffect(
    React.useCallback(() => {
      markMessagesAsRead(conversation.id, conversation.participantId);
      return () => {
        // Clear typing indicator when leaving
        if (messageText.trim()) {
          setTypingStatus(conversation.id, conversation.participantId, false);
        }
      };
    }, [conversation.id, conversation.participantId, messageText, markMessagesAsRead, setTypingStatus])
  );

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    if (messages.length > 0) {
      setTimeout(() => {
        flatListRef.current?.scrollToEnd({ animated: true });
      }, 100);
    }
  }, [messages]);

  const handleTyping = (text: string) => {
    setMessageText(text);

    // Clear existing timeout
    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }

    // Show typing indicator
    if (text.trim()) {
      setTypingStatus(conversation.id, conversation.participantId, true);

      // Hide typing indicator after 2 seconds of inactivity
      typingTimeoutRef.current = setTimeout(() => {
        setTypingStatus(conversation.id, conversation.participantId, false);
      }, 2000);
    } else {
      setTypingStatus(conversation.id, conversation.participantId, false);
    }
  };

  const handleSendMessage = async () => {
    if (!messageText.trim() || !user?.uid || sending) return;

    console.log('Sending message:', {
      user: user?.uid,
      userProfile: userProfile?.name,
      messageText: messageText.trim(),
      conversationId: conversation.id
    });

    // Clear typing indicator
    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }
    await setTypingStatus(conversation.id, conversation.participantId, false);

    setSending(true);
    const success = await sendMessage(
      conversation.id,
      conversation.participantId,
      conversation.participantName,
      messageText.trim()
    );

    console.log('Send result:', success);

    if (success) {
      setMessageText('');
    }
    setSending(false);
  };

  const handlePickImage = async () => {
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [4, 3],
        quality: 0.8,
      });

      if (!result.canceled && result.assets[0]) {
        setSending(true);
        const imageUri = result.assets[0].uri;
        const success = await sendImageMessage(
          conversation.id,
          conversation.participantId,
          conversation.participantName,
          imageUri,
          messageText.trim() || undefined
        );

        if (success) {
          setMessageText('');
        }
        setSending(false);
      }
    } catch (error) {
      console.error('Error picking image:', error);
    }
  };

  const renderMessage = ({ item, index }: { item: Message; index: number }) => {
    const isUserMessage = item.senderId === user?.uid;
    const showTimestamp =
      index === 0 ||
      messages[index - 1].timestamp - item.timestamp > 60000 ||
      messages[index - 1].senderId !== item.senderId;

    return (
      <View>
        {showTimestamp && (
          <Text style={styles.timestampSeparator}>
            {formatMessageTime(item.timestamp)}
          </Text>
        )}
        <View
          style={[
            styles.messageContainer,
            isUserMessage ? styles.userMessageContainer : styles.otherMessageContainer,
          ]}
        >
          {!isUserMessage && (
            <View style={styles.messageSenderAvatar}>
              <Text style={styles.avatarEmoji}>
                {conversation.participantName.charAt(0).toUpperCase()}
              </Text>
            </View>
          )}
          <View>
            <View
              style={[
                styles.messageBubble,
                isUserMessage ? styles.userBubble : styles.otherBubble,
              ]}
            >
              {item.imageUrl ? (
                <View>
                  <Image
                    source={{ uri: item.imageUrl }}
                    style={styles.messageImage}
                    resizeMode="cover"
                  />
                  {item.text && item.text !== '[Image]' && (
                    <Text
                      style={[styles.messageText, isUserMessage && styles.userMessageText]}
                    >
                      {item.text}
                    </Text>
                  )}
                </View>
              ) : (
                <Text style={[styles.messageText, isUserMessage && styles.userMessageText]}>
                  {item.text}
                </Text>
              )}
            </View>
            {isUserMessage && (
              <View style={styles.readReceiptContainer}>
                <Text style={styles.readReceipt}>
                  {item.isRead ? '✓✓' : '✓'}
                </Text>
              </View>
            )}
          </View>
        </View>
      </View>
    );
  };

  if (loading && messages.length === 0) {
    return (
      <SafeAreaView style={styles.container} edges={['top']}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()}>
            <BackArrowIcon size={24} color={colors.textPrimary} />
          </TouchableOpacity>
          <View style={styles.headerInfo}>
            <View style={styles.headerAvatar}>
              <Text style={styles.avatarEmoji}>
                {conversation.participantName.charAt(0).toUpperCase()}
              </Text>
            </View>
            <View>
              <Text style={styles.headerName}>{conversation.participantName}</Text>
              {conversation.isOnline && (
                <Text style={styles.onlineStatus}>🟢 Online</Text>
              )}
            </View>
          </View>
          <View style={{ width: 24 }} />
        </View>
        <View style={styles.centerContainer}>
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <BackArrowIcon size={24} color={colors.textPrimary} />
        </TouchableOpacity>
        <View style={styles.headerInfo}>
          <View style={styles.headerAvatar}>
            <Text style={styles.avatarEmoji}>
              {conversation.participantName.charAt(0).toUpperCase()}
            </Text>
          </View>
          <View>
            <Text style={styles.headerName}>{conversation.participantName}</Text>
            {currentConversation.typingStatus ? (
              <Text style={styles.typingStatus}>typing...</Text>
            ) : conversation.isOnline ? (
              <Text style={styles.onlineStatus}>🟢 Online</Text>
            ) : null}
          </View>
        </View>
        <View style={{ width: 24 }} />
      </View>

      <KeyboardAvoidingView
        style={styles.chatContainer}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 0}
      >
        {messages.length === 0 ? (
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyIcon}>💬</Text>
            <Text style={styles.emptyText}>Start a conversation</Text>
            <Text style={styles.emptySubtext}>
              Send a message to {conversation.participantName}
            </Text>
          </View>
        ) : (
          <FlatList
            ref={flatListRef}
            data={messages}
            renderItem={renderMessage}
            keyExtractor={(item) => item.id}
            contentContainerStyle={styles.messagesContent}
            scrollEnabled
            onContentSizeChange={() =>
              flatListRef.current?.scrollToEnd({ animated: true })
            }
          />
        )}

        <View style={[styles.inputContainer, { paddingBottom: insets.bottom || 12 }]}>
          <TouchableOpacity
            style={[styles.sendButton, sending && styles.sendButtonDisabled]}
            onPress={handlePickImage}
            disabled={sending}
          >
            <ImageIcon size={20} color={colors.white} />
          </TouchableOpacity>
          <TextInput
            style={styles.messageInput}
            placeholder="Type a message..."
            placeholderTextColor={colors.textTertiary}
            value={messageText}
            onChangeText={handleTyping}
            multiline
            editable={!sending}
          />
          <TouchableOpacity
            style={[
              styles.sendButton,
              (messageText.trim().length === 0 || sending) && styles.sendButtonDisabled,
            ]}
            onPress={handleSendMessage}
            disabled={messageText.trim().length === 0 || sending}
          >
            {sending ? (
              <ActivityIndicator size="small" color={colors.white} />
            ) : (
              <SendIcon size={20} color={colors.white} />
            )}
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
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
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  headerInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    marginLeft: 12,
  },
  headerAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.background,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  avatarImage: {
    width: 40,
    height: 40,
    borderRadius: 20,
  },
  avatarEmoji: {
    fontSize: 18,
    fontWeight: '600',
    color: colors.primary,
  },
  headerName: {
    fontSize: 15,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  onlineStatus: {
    fontSize: 11,
    color: '#10B981',
    marginTop: 2,
  },
  typingStatus: {
    fontSize: 11,
    color: colors.primary,
    marginTop: 2,
    fontStyle: 'italic',
  },
  chatContainer: {
    flex: 1,
  },
  messagesContent: {
    paddingHorizontal: 16,
    paddingVertical: 20,
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 24,
  },
  emptyIcon: {
    fontSize: 48,
    marginBottom: 12,
  },
  emptyText: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.textPrimary,
    marginBottom: 4,
  },
  emptySubtext: {
    fontSize: 13,
    color: colors.textSecondary,
    textAlign: 'center',
  },
  messageContainer: {
    flexDirection: 'row',
    marginBottom: 12,
    alignItems: 'flex-end',
  },
  userMessageContainer: {
    justifyContent: 'flex-end',
  },
  otherMessageContainer: {
    justifyContent: 'flex-start',
  },
  messageSenderAvatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: colors.background,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 8,
  },
  messageBubble: {
    maxWidth: '90%',
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 16,
  },
  userBubble: {
    backgroundColor: colors.primary,
  },
  otherBubble: {
    backgroundColor: colors.background,
    borderWidth: 1,
    borderColor: colors.border,
  },
  messageText: {
    fontSize: 14,
    color: colors.textPrimary,
    lineHeight: 20,
  },
  userMessageText: {
    color: colors.white,
  },
  timestampSeparator: {
    fontSize: 11,
    color: colors.textTertiary,
    textAlign: 'center',
    marginVertical: 12,
  },
  readReceiptContainer: {
    marginTop: 4,
    marginRight: 4,
  },
  readReceipt: {
    fontSize: 10,
    color: colors.primary,
  },
  messageImage: {
    width: 220,
    height: 220,
    borderRadius: 12,
    marginBottom: 4,
  },
  imagePickerButton: {
    marginRight: 8,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 16,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    backgroundColor: colors.white,
    gap: 8,
  },
  messageInput: {
    flex: 1,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 24,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 14,
    color: colors.textPrimary,
    backgroundColor: colors.background,
    maxHeight: 100,
    minHeight: 44,
  },
  sendButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 3,
  },
  sendButtonDisabled: {
    opacity: 0.5,
    shadowOpacity: 0,
    elevation: 0,
  },
  sendButtonText: {
    fontSize: 16,
    color: colors.white,
    fontWeight: 'bold',
  },
});
