import { initializeApp, getApps, getApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getDatabase } from 'firebase/database';
import { getStorage } from 'firebase/storage';

let auth: any;

const firebaseConfig = {
  apiKey: "AIzaSyC75Zmb17vj7K3HeQKiHxbKvAzGIQmqQw4",
  authDomain: "e-campus-marketplace.firebaseapp.com",
  projectId: "e-campus-marketplace",
  storageBucket: "e-campus-marketplace.appspot.com",
  messagingSenderId: "920245597144",
  appId: "1:920245597144:web:b2d1b5a74d562968f478ad"
};

// Initialize Firebase - only if not already initialized
let app: any;
if (getApps().length === 0) {
  app = initializeApp(firebaseConfig);
} else {
  app = getApp();
}

// Get auth instance (Firebase handles persistence automatically in React Native)
auth = getAuth(app);

// Initialize Realtime Database
export const database = getDatabase(app);

// Initialize Firebase Storage
export const storage = getStorage(app);

export { auth };
export default app;
