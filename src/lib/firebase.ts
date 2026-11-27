import AsyncStorage from '@react-native-async-storage/async-storage';
import { getApp, getApps, initializeApp } from 'firebase/app';
import { type Auth, getAuth, initializeAuth } from 'firebase/auth';
// The React Native build exports this. TypeScript reads the web typings for 'firebase/auth', so it cannot see it.
// @ts-expect-error getReactNativePersistence exists at runtime in the React Native bundle
import { getReactNativePersistence } from 'firebase/auth';
import { type Firestore, getFirestore } from 'firebase/firestore';
import { Platform } from 'react-native';

// Values come from .env.local (EXPO_PUBLIC_* is the name Expo exposes to the app).
const config = {
  apiKey: process.env.EXPO_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN,
  databaseURL: process.env.EXPO_PUBLIC_FIREBASE_DATABASE_URL,
  projectId: process.env.EXPO_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.EXPO_PUBLIC_FIREBASE_APP_ID,
};

export const firebaseApp = getApps().length ? getApp() : initializeApp(config);

// Native keeps the signed-in session across app restarts. Web uses the browser's storage.
function createAuth(): Auth {
  if (Platform.OS === 'web') return getAuth(firebaseApp);
  return initializeAuth(firebaseApp, {
    persistence: getReactNativePersistence(AsyncStorage),
  });
}

export const auth: Auth = createAuth();
export const db: Firestore = getFirestore(firebaseApp);
