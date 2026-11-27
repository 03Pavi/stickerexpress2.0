import { GoogleSignin } from '@react-native-google-signin/google-signin';
import {
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithCredential,
  signInWithPopup,
  signOut as fbSignOut,
  type User,
} from 'firebase/auth';
import { createContext, type ReactNode, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { Platform } from 'react-native';

import { auth } from '@/lib/firebase';

const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });

// Native (Android/iOS) needs the Web client ID from Firebase (Authentication, Sign-in method, Google).
// It goes in .env.local as EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID.
if (Platform.OS !== 'web') {
  GoogleSignin.configure({ webClientId: process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID });
}

type AuthValue = {
  /** False until Firebase has reported the stored session (or none). */
  ready: boolean;
  user: User | null;
  /** Google sign-in. Web uses a popup. Phones need a Google client ID, which is not set up yet. */
  signInWithGoogle: () => Promise<void>;
  signOut: () => Promise<void>;
};

const AuthContext = createContext<AuthValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    return onAuthStateChanged(auth, (u) => {
      setUser(u);
      setReady(true);
    });
  }, []);

  const signInWithGoogle = useCallback(async () => {
    if (Platform.OS === 'web') {
      await signInWithPopup(auth, googleProvider);
      return;
    }

    // Android/iOS: Google account picker, then the ID token goes to Firebase.
    await GoogleSignin.hasPlayServices({ showPlayServicesUpdateDialog: true });
    const result = await GoogleSignin.signIn();
    if (result.type === 'cancelled') {
      const err = new Error('Sign-in was cancelled');
      (err as Error & { code: string }).code = 'auth/popup-closed-by-user';
      throw err;
    }
    const idToken = result.data.idToken;
    if (!idToken) {
      const err = new Error('Google did not return a sign-in token');
      (err as Error & { code: string }).code = 'native-google-unavailable';
      throw err;
    }
    await signInWithCredential(auth, GoogleAuthProvider.credential(idToken));
  }, []);

  const signOut = useCallback(async () => {
    await fbSignOut(auth);
  }, []);

  const value = useMemo(
    () => ({ ready, user, signInWithGoogle, signOut }),
    [ready, user, signInWithGoogle, signOut],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthValue {
  const value = useContext(AuthContext);
  if (!value) throw new Error('useAuth must be used inside AuthProvider');
  return value;
}
