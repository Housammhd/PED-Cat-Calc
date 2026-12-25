import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  type User,
} from 'firebase/auth';
import {
  AUTHORIZED_ADMIN_EMAIL,
  auth,
  formatFriendlyFirebaseError,
  googleProvider,
} from '../firebase';

interface FirebaseAuthContextValue {
  user: User | null;
  authReady: boolean;
  isAdmin: boolean;
  isUnauthorizedUser: boolean;
  isSigningIn: boolean;
  authError: string | null;
  clearAuthError: () => void;
  signInWithGoogle: () => Promise<boolean>;
  signOutAdmin: () => Promise<void>;
}

const FirebaseAuthContext = createContext<FirebaseAuthContextValue | null>(null);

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
  const isAdmin =
    Boolean(user) &&
    normalizedEmail === AUTHORIZED_ADMIN_EMAIL.toLowerCase() &&
    Boolean(user?.emailVerified);
  const isUnauthorizedUser = Boolean(user) && !isAdmin;

  const signInWithGoogle = async (): Promise<boolean> => {
    setAuthError(null);
    setIsSigningIn(true);
    try {
      const cred = await signInWithPopup(auth, googleProvider);
      const signedEmail = cred.user.email?.trim().toLowerCase() ?? '';
      if (signedEmail !== AUTHORIZED_ADMIN_EMAIL.toLowerCase() || !cred.user.emailVerified) {
        setAuthError(
          `Signed in as "${cred.user.email ?? 'unknown'}", which is not authorized. Only ${AUTHORIZED_ADMIN_EMAIL} can manage Admin Settings and Help Center content.`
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

  const signOutAdmin = async (): Promise<void> => {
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
        isAdmin,
        isUnauthorizedUser,
        isSigningIn,
        authError,
        clearAuthError: () => setAuthError(null),
        signInWithGoogle,
        signOutAdmin,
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
