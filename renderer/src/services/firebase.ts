import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

// Placeholder config - these should be replaced with real configuration in .env
const firebaseConfig = {
    apiKey: import.meta.env.VITE_FIREBASE_API_KEY || "AIzaSy_DEV_MOCK_KEY_DO_NOT_USE_IN_PROD",
    authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || "mock-nidhibook.firebaseapp.com",
    projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || "mock-nidhibook",
    storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || "mock-nidhibook.appspot.com",
    messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || "1234567890",
    appId: import.meta.env.VITE_FIREBASE_APP_ID || "1:1234567890:web:abcdef123456"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
