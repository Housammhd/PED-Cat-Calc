import { initializeApp, getApps, getApp } from 'firebase/app';
import {
  initializeFirestore,
  getFirestore,
  doc,
  getDocFromServer,
  type Firestore,
} from 'firebase/firestore';
import { getAuth, GoogleAuthProvider } from 'firebase/auth';
import { getStorage } from 'firebase/storage';

export const FIREBASE_PROJECT_ID = 'ped-cat-calc';
export const AUTHORIZED_ADMIN_EMAIL = 'housamm81@gmail.com';

export const firebaseConfig = {
  apiKey: 'AIzaSyD87HVZsfpNpsi1KlDIhA6pr98LRQyP_qk',
  authDomain: 'ped-cat-calc.firebaseapp.com',
  projectId: 'ped-cat-calc',
  storageBucket: 'ped-cat-calc.firebasestorage.app',
  messagingSenderId: '884696437663',
  appId: '1:884696437663:web:6ed7952f47e6075ac8e3aa',
  measurementId: 'G-JDVHB2TF7W',
};

export const app = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);

function initFirestoreSafe(): Firestore {
  try {
    return initializeFirestore(app, {
      experimentalAutoDetectLongPolling: true,
    });
  } catch {
    return getFirestore(app);
  }
}

export const db = initFirestoreSafe();
export const auth = getAuth(app);
export const storage = getStorage(app);

export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({
  prompt: 'select_account',
});

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId: string | undefined;
    email: string | null | undefined;
    emailVerified: boolean | undefined;
    isAnonymous: boolean | undefined;
    tenantId: string | null | undefined;
    providerInfo: {
      providerId: string;
      displayName: string | null;
      email: string | null;
      photoUrl: string | null;
    }[];
  };
}

export function buildFirestoreErrorInfo(
  error: unknown,
  operationType: OperationType,
  path: string | null
): FirestoreErrorInfo {
  return {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData.map((provider) => ({
          providerId: provider.providerId,
          displayName: provider.displayName,
          email: provider.email,
          photoUrl: provider.photoURL,
        })) || [],
    },
    operationType,
    path,
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errInfo = buildFirestoreErrorInfo(error, operationType, path);
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

export function formatFriendlyFirebaseError(error: unknown): string {
  const raw = error instanceof Error ? error.message : String(error);
  let extracted = raw;
  try {
    const parsed = JSON.parse(raw) as Partial<FirestoreErrorInfo>;
    if (parsed && typeof parsed.error === 'string') {
      extracted = parsed.error;
    }
  } catch {
    // plain error message
  }

  const lower = extracted.toLowerCase();
  if (lower.includes('permission-denied') || lower.includes('missing or insufficient permissions')) {
    return 'Permission denied by Firebase security rules. Publish the latest firestore.rules / storage.rules in Firebase Console for project "ped-cat-calc".';
  }
  if (lower.includes('unauthorized-domain')) {
    return 'This domain is not yet in Firebase Authentication → Settings → Authorized domains. Add this host (and housammhd.github.io) in Firebase Console.';
  }
  if (lower.includes('popup-closed-by-user')) {
    return 'Google Sign-In popup was closed before finishing.';
  }
  if (lower.includes('popup-blocked')) {
    return 'Browser blocked the Google Sign-In popup. Allow popups for this site and try again.';
  }
  if (lower.includes('operation-not-allowed')) {
    return 'This sign-in method is not enabled yet. Enable Google and Email/Password under Firebase Console → Authentication → Sign-in method.';
  }
  if (lower.includes('invalid-credential') || lower.includes('wrong-password') || lower.includes('user-not-found')) {
    return 'Invalid email address or password. Check your credentials or use "Forgot password?" to reset.';
  }
  if (lower.includes('email-already-in-use')) {
    return 'An account with this email already exists. Switch to "Sign In" or reset your password.';
  }
  if (lower.includes('weak-password')) {
    return 'Password is too weak. Please choose at least 6 characters.';
  }
  if (lower.includes('invalid-email')) {
    return 'Please enter a valid email address.';
  }
  if (lower.includes('too-many-requests')) {
    return 'Too many failed attempts. Please wait a minute and try again.';
  }
  if (lower.includes('client is offline') || lower.includes('unavailable')) {
    return 'Could not reach Cloud Firestore. Verify Firestore Database is created in Firebase Console and check your network connection.';
  }
  if (lower.includes('storage/unauthorized') || lower.includes('storage/bucket-not-found') || lower.includes('storage/unknown')) {
    return 'Firebase Storage rejected the upload or is not initialized yet. Enable Storage in Firebase Console and publish storage.rules.';
  }
  return extracted;
}

export async function testConnection(): Promise<{
  connected: boolean;
  reason?: string;
}> {
  try {
    await getDocFromServer(doc(db, 'appConfig', 'main'));
    return { connected: true };
  } catch (error) {
    return {
      connected: false,
      reason: formatFriendlyFirebaseError(error),
    };
  }
}
