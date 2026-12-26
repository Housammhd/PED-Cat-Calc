import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile,
  type User,
} from 'firebase/auth';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import {
  AUTHORIZED_ADMIN_EMAIL,
  auth,
  db,
  formatFriendlyFirebaseError,
  googleProvider,
} from '../firebase';

interface FirebaseAuthContextValue {
  user: User | null;
  authReady: boolean;
  isSignedIn: boolean;
  isAdmin: boolean;
  isDesigner: boolean;
  userDisplayName: string;
  isSigningIn: boolean;
  authError: string | null;
  clearAuthError: () => void;
  signInWithGoogle: () => Promise<boolean>;
  signInWithEmail: (email: string, password: string) => Promise<boolean>;
  registerDesigner: (
    email: string,
    password: string,
    displayName: string
  ) => Promise<boolean>;
  sendPasswordReset: (email: string) => Promise<{ ok: boolean; error?: string }>;
  signOutAdmin: () => Promise<void>;
  signOutUser: () => Promise<void>;
}

const FirebaseAuthContext = createContext<FirebaseAuthContextValue | null>(null);

async function upsertDesignerProfile(user: User, preferredName?: string): Promise<void> {
  if (!user.uid || !user.email) return;
  const now = new Date().toISOString();
  const displayName = (
    preferredName ||
    user.displayName ||
    user.email.split('@')[0] ||
    'Designer'
  )
    .trim()
    .slice(0, 120);

  try {
    const profileRef = doc(db, 'users', user.uid);
    const snap = await getDoc(profileRef);
    if (snap.exists()) {
      const existing = snap.data() as { createdAt?: string; role?: string };
      await setDoc(profileRef, {
        uid: user.uid,
        email: user.email,
        displayName,
        role: existing.role || 'designer',
        createdAt: existing.createdAt || now,
        lastLoginAt: now,
      });
    } else {
      await setDoc(profileRef, {
        uid: user.uid,
        email: user.email,
        displayName,
        role: 'designer',
        createdAt: now,
        lastLoginAt: now,
      });
    }
  } catch (err) {
    // Non-blocking: profile directory sync fails gracefully if rules are not published yet
    console.warn('Could not sync designer profile document:', err);
  }
}

export const FirebaseAuthProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [isSigningIn, setIsSigningIn] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (nextUser) => {
      setUser(nextUser);
      setAuthReady(true);
    });
    return () => unsubscribe();
  }, []);

  const normalizedEmail = user?.email?.trim().toLowerCase() ?? '';
  const isSignedIn = Boolean(user);
  const isAdmin =
    Boolean(user) &&
    normalizedEmail === AUTHORIZED_ADMIN_EMAIL.toLowerCase() &&
    Boolean(user?.emailVerified);
  const isDesigner = isSignedIn && !isAdmin;
  const userDisplayName =
    user?.displayName?.trim() ||
    user?.email?.split('@')[0] ||
    (isAdmin ? 'Admin' : '');

  const signInWithGoogle = async (): Promise<boolean> => {
    setAuthError(null);
    setIsSigningIn(true);
    try {
      const cred = await signInWithPopup(auth, googleProvider);
      const signedEmail = cred.user.email?.trim().toLowerCase() ?? '';
      if (
        signedEmail !== AUTHORIZED_ADMIN_EMAIL.toLowerCase() ||
        !cred.user.emailVerified
      ) {
        setAuthError(
          `Signed in as "${cred.user.email ?? 'unknown'}", which is not the Admin account. Only ${AUTHORIZED_ADMIN_EMAIL} can access Admin Settings. Designers should use Email & Password Sign-In from the top bar.`
        );
        await signOut(auth);
        return false;
      }
      return true;
    } catch (error) {
      setAuthError(formatFriendlyFirebaseError(error));
      return false;
    } finally {
      setIsSigningIn(false);
    }
  };

  const signInWithEmail = async (
    email: string,
    password: string
  ): Promise<boolean> => {
    setAuthError(null);
    setIsSigningIn(true);
    try {
      const cred = await signInWithEmailAndPassword(auth, email.trim(), password);
      void upsertDesignerProfile(cred.user);
      return true;
    } catch (error) {
      setAuthError(formatFriendlyFirebaseError(error));
      return false;
    } finally {
      setIsSigningIn(false);
    }
  };

  const registerDesigner = async (
    email: string,
    password: string,
    displayName: string
  ): Promise<boolean> => {
    setAuthError(null);
    setIsSigningIn(true);
    try {
      const trimmedName = displayName.trim();
      const cred = await createUserWithEmailAndPassword(
        auth,
        email.trim(),
        password
      );
      if (trimmedName) {
        await updateProfile(cred.user, { displayName: trimmedName });
      }
      await upsertDesignerProfile(cred.user, trimmedName);
      return true;
    } catch (error) {
      setAuthError(formatFriendlyFirebaseError(error));
      return false;
    } finally {
      setIsSigningIn(false);
    }
  };

  const sendPasswordReset = async (
    email: string
  ): Promise<{ ok: boolean; error?: string }> => {
    setAuthError(null);
    setIsSigningIn(true);
    try {
      await sendPasswordResetEmail(auth, email.trim());
      return { ok: true };
    } catch (error) {
      const msg = formatFriendlyFirebaseError(error);
      setAuthError(msg);
      return { ok: false, error: msg };
    } finally {
      setIsSigningIn(false);
    }
  };

  const signOutUser = async (): Promise<void> => {
    setAuthError(null);
    try {
      await signOut(auth);
    } catch (error) {
      setAuthError(formatFriendlyFirebaseError(error));
    }
  };

  return (
    <FirebaseAuthContext.Provider
      value={{
        user,
        authReady,
        isSignedIn,
        isAdmin,
        isDesigner,
        userDisplayName,
        isSigningIn,
        authError,
        clearAuthError: () => setAuthError(null),
        signInWithGoogle,
        signInWithEmail,
        registerDesigner,
        sendPasswordReset,
        signOutAdmin: signOutUser,
        signOutUser,
      }}
    >
      {children}
    </FirebaseAuthContext.Provider>
  );
};

export function useFirebaseAuth(): FirebaseAuthContextValue {
  const ctx = useContext(FirebaseAuthContext);
  if (!ctx) {
    throw new Error('useFirebaseAuth must be used inside FirebaseAuthProvider');
  }
  return ctx;
}
