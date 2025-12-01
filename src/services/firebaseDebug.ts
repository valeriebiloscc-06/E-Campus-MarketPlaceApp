// Firebase Testing & Setup Utilities
// This file helps verify Firebase is working correctly

import { database, storage } from '../services/firebase';
import { ref, set, get, onValue } from 'firebase/database';
import { ref as storageRef, listAll } from 'firebase/storage';

/**
 * Test Firebase Realtime Database connectivity
 */
export const testDatabaseConnection = async () => {
  try {
    console.log('🧪 Testing Firebase Database Connection...');
    
    // Try to write test data
    const testRef = ref(database, 'test/connection');
    const testData = {
      timestamp: Date.now(),
      message: 'Connection test successful',
    };
    
    await set(testRef, testData);
    console.log('✅ Database write successful');
    
    // Try to read test data
    const snapshot = await get(testRef);
    if (snapshot.exists()) {
      console.log('✅ Database read successful:', snapshot.val());
      return true;
    } else {
      console.log('❌ Database read failed: No data');
      return false;
    }
  } catch (error: any) {
    console.error('❌ Database connection error:', error.message);
    return false;
  }
};

/**
 * Test Firebase Storage connectivity
 */
export const testStorageConnection = async () => {
  try {
    console.log('🧪 Testing Firebase Storage Connection...');
    
    const bucketRef = storageRef(storage, 'chat/');
    const list = await listAll(bucketRef);
    
    console.log('✅ Storage connection successful');
    console.log(`📁 Found ${list.items.length} items in chat folder`);
    return true;
  } catch (error: any) {
    console.error('❌ Storage connection error:', error.message);
    return false;
  }
};

/**
 * Get conversation data for debugging
 */
export const debugConversation = async (userId: string, conversationId: string) => {
  try {
    const convRef = ref(database, `conversations/${userId}/${conversationId}`);
    const snapshot = await get(convRef);
    
    if (snapshot.exists()) {
      console.log('📋 Conversation Data:', snapshot.val());
      return snapshot.val();
    } else {
      console.log('❌ Conversation not found');
      return null;
    }
  } catch (error: any) {
    console.error('❌ Error reading conversation:', error.message);
    return null;
  }
};

/**
 * Get all messages for a conversation
 */
export const debugMessages = async (conversationId: string) => {
  try {
    const messagesRef = ref(database, `messages/${conversationId}`);
    const snapshot = await get(messagesRef);
    
    if (snapshot.exists()) {
      const messages = snapshot.val();
      console.log(`📨 Messages (${Object.keys(messages).length} total):`, messages);
      return messages;
    } else {
      console.log('❌ No messages found');
      return null;
    }
  } catch (error: any) {
    console.error('❌ Error reading messages:', error.message);
    return null;
  }
};

/**
 * Listen to a conversation in real-time for debugging
 */
export const debugListenConversation = (userId: string, conversationId: string) => {
  try {
    const convRef = ref(database, `conversations/${userId}/${conversationId}`);
    
    const unsubscribe = onValue(convRef, (snapshot) => {
      if (snapshot.exists()) {
        console.log('🔄 Conversation updated:', snapshot.val());
      } else {
        console.log('ℹ️ Conversation empty');
      }
    });
    
    return unsubscribe;
  } catch (error: any) {
    console.error('❌ Error listening to conversation:', error.message);
    return () => {};
  }
};

/**
 * Create demo conversation between two users
 * Useful for testing without needing two separate devices
 */
export const createDemoConversation = async (user1Id: string, user1Name: string, user2Id: string, user2Name: string) => {
  try {
    console.log('🎭 Creating demo conversation...');
    
    const conversationId = [user1Id, user2Id].sort().join('_');
    const timestamp = Date.now();
    
    // Create for user 1
    const user1ConvRef = ref(database, `conversations/${user1Id}/${conversationId}`);
    await set(user1ConvRef, {
      participantId: user2Id,
      participantName: user2Name,
      participantAvatar: '🧑',
      lastMessage: 'Demo conversation started',
      lastMessageTime: timestamp,
      unreadCount: 0,
      isOnline: true,
    });
    
    // Create for user 2
    const user2ConvRef = ref(database, `conversations/${user2Id}/${conversationId}`);
    await set(user2ConvRef, {
      participantId: user1Id,
      participantName: user1Name,
      participantAvatar: '👤',
      lastMessage: 'Demo conversation started',
      lastMessageTime: timestamp,
      unreadCount: 0,
      isOnline: true,
    });
    
    console.log('✅ Demo conversation created:', conversationId);
    return conversationId;
  } catch (error: any) {
    console.error('❌ Error creating demo conversation:', error.message);
    return null;
  }
};

/**
 * Send a demo message
 */
export const sendDemoMessage = async (conversationId: string, senderId: string, senderName: string, text: string) => {
  try {
    console.log('💬 Sending demo message...');
    
    const messagesRef = ref(database, `messages/${conversationId}`);
    const messageData = {
      senderId,
      senderName,
      text,
      timestamp: Date.now(),
      messageType: 'text',
      isRead: false,
    };
    
    // This would normally use push(), but for demo we'll use set
    await set(ref(database, `messages/${conversationId}/${Date.now()}`), messageData);
    
    console.log('✅ Demo message sent');
    return true;
  } catch (error: any) {
    console.error('❌ Error sending demo message:', error.message);
    return false;
  }
};

/**
 * Run all diagnostic tests
 */
export const runDiagnostics = async () => {
  console.log('🔍 Running Firebase Diagnostics...\n');
  
  const results = {
    database: await testDatabaseConnection(),
    storage: await testStorageConnection(),
  };
  
  console.log('\n📊 Diagnostic Results:');
  console.log(`Database: ${results.database ? '✅ OK' : '❌ Failed'}`);
  console.log(`Storage: ${results.storage ? '✅ OK' : '❌ Failed'}`);
  
  return results;
};

// Export all for easy access in console
if (typeof window !== 'undefined') {
  (window as any).firebaseDebug = {
    testDatabaseConnection,
    testStorageConnection,
    debugConversation,
    debugMessages,
    debugListenConversation,
    createDemoConversation,
    sendDemoMessage,
    runDiagnostics,
  };
  
  console.log('🔧 Firebase debug tools available at: window.firebaseDebug');
}
