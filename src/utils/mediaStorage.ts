import { useEffect, useState } from 'react';
import {
  collection,
  doc,
  getDoc,
  getDocs,
  orderBy,
  query,
  setDoc,
} from 'firebase/firestore';
import {
  getDownloadURL,
  ref as storageRef,
  uploadBytesResumable,
} from 'firebase/storage';
import {
  auth,
  db,
  formatFriendlyFirebaseError,
  OperationType,
  storage,
  buildFirestoreErrorInfo,
} from '../firebase';

export const FIRESTORE_MEDIA_PREFIX = 'firestore-media://';
export const MAX_STORAGE_UPLOAD_BYTES = 100 * 1024 * 1024; // 100 MB via Firebase Storage
export const MAX_FIRESTORE_FALLBACK_BYTES = 15 * 1024 * 1024; // 15 MB via chunked Firestore fallback
const FIRESTORE_CHUNK_CHAR_SIZE = 520_000; // <= 520 KB base64 chars per doc (safe under 1 MiB limit)

const IDB_NAME = 'ped_calc_media_cache_v1';
const IDB_STORE = 'blobs';

export type MediaStorageMode = 'firebase-storage' | 'firestore-chunked' | 'external';

export interface UploadedMediaResult {
  url: string;
  storageMode: MediaStorageMode;
  fileName: string;
  mimeType: string;
  sizeBytes: number;
  fallbackNotice?: string;
}

export function formatFileSize(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 B';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function isVideoMimeOrUrl(url: string, mimeType?: string): boolean {
  if (mimeType && mimeType.toLowerCase().startsWith('video/')) return true;
  const clean = url.split('?')[0].toLowerCase();
  return clean.endsWith('.mp4') || clean.endsWith('.webm') || clean.endsWith('.ogg') || clean.endsWith('.mov');
}

export function isPdfMimeOrUrl(url: string, mimeType?: string): boolean {
  if (mimeType && mimeType.toLowerCase() === 'application/pdf') return true;
  const clean = url.split('?')[0].toLowerCase();
  return clean.endsWith('.pdf');
}

// ============================================================================
// IndexedDB Blob Cache (fast repeat playback without extra Firestore reads)
// ============================================================================
function openMediaDb(): Promise<IDBDatabase | null> {
  if (typeof indexedDB === 'undefined') return Promise.resolve(null);
  return new Promise((resolve) => {
    try {
      const req = indexedDB.open(IDB_NAME, 1);
      req.onupgradeneeded = () => {
        const database = req.result;
        if (!database.objectStoreNames.contains(IDB_STORE)) {
          database.createObjectStore(IDB_STORE);
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

async function putCachedBlob(key: string, blob: Blob): Promise<void> {
  const database = await openMediaDb();
  if (!database) return;
  await new Promise<void>((resolve) => {
    try {
      const tx = database.transaction(IDB_STORE, 'readwrite');
      tx.objectStore(IDB_STORE).put(blob, key);
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    } catch {
      resolve();
    }
  });
}

async function getCachedBlob(key: string): Promise<Blob | null> {
  const database = await openMediaDb();
  if (!database) return null;
  return new Promise((resolve) => {
    try {
      const tx = database.transaction(IDB_STORE, 'readonly');
      const req = tx.objectStore(IDB_STORE).get(key);
      req.onsuccess = () => resolve((req.result as Blob) || null);
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

// ============================================================================
// Base64 helpers for chunked Firestore fallback
// ============================================================================
function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = String(reader.result || '');
      const commaIdx = result.indexOf(',');
      resolve(commaIdx >= 0 ? result.slice(commaIdx + 1) : result);
    };
    reader.onerror = () => reject(new Error('Could not read selected file.'));
    reader.readAsDataURL(file);
  });
}

function base64ToBlob(base64: string, mimeType: string): Blob {
  const binaryString = atob(base64);
  const len = binaryString.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return new Blob([bytes], { type: mimeType || 'application/octet-stream' });
}

// ============================================================================
// Primary Upload: Firebase Storage (up to 100 MB) + Chunked Firestore Fallback
// ============================================================================
function uploadViaFirebaseStorage(
  file: File,
  folder: string,
  onProgress?: (percent: number) => void
): Promise<string> {
  return new Promise((resolve, reject) => {
    const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_').slice(0, 80);
    const objectPath = `help-media/${folder}/${Date.now()}-${safeName}`;
    const fileRef = storageRef(storage, objectPath);
    const task = uploadBytesResumable(fileRef, file, {
      contentType: file.type || 'application/octet-stream',
    });

    // If Storage is uninitialized or blocked by CORS, fail fast after 8s with 0 progress
    let hasProgressed = false;
    const stallTimer = window.setTimeout(() => {
      if (!hasProgressed) {
        try {
          task.cancel();
        } catch {
          // ignore
        }
        reject(new Error('storage/unavailable-timeout'));
      }
    }, 9000);

    task.on(
      'state_changed',
      (snapshot) => {
        if (snapshot.bytesTransferred > 0) {
          hasProgressed = true;
          window.clearTimeout(stallTimer);
        }
        if (snapshot.totalBytes > 0 && onProgress) {
          const pct = Math.min(
            99,
            Math.round((snapshot.bytesTransferred / snapshot.totalBytes) * 100)
          );
          onProgress(pct);
        }
      },
      (error) => {
        window.clearTimeout(stallTimer);
        reject(error);
      },
      async () => {
        window.clearTimeout(stallTimer);
        try {
          const downloadUrl = await getDownloadURL(task.snapshot.ref);
          onProgress?.(100);
          resolve(downloadUrl);
        } catch (err) {
          reject(err);
        }
      }
    );
  });
}

async function uploadViaFirestoreChunks(
  file: File,
  onProgress?: (percent: number) => void
): Promise<string> {
  if (file.size > MAX_FIRESTORE_FALLBACK_BYTES) {
    throw new Error(
      `File is ${formatFileSize(file.size)}. To upload files larger than ${formatFileSize(
        MAX_FIRESTORE_FALLBACK_BYTES
      )}, enable Firebase Storage in Firebase Console (ped-cat-calc) and publish storage.rules.`
    );
  }

  const email = auth.currentUser?.email;
  if (!email) {
    throw new Error('Sign in with Google (housamm81@gmail.com) before uploading files.');
  }

  const mediaId = `media_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
  const base64 = await fileToBase64(file);
  const chunks: string[] = [];
  for (let offset = 0; offset < base64.length; offset += FIRESTORE_CHUNK_CHAR_SIZE) {
    chunks.push(base64.slice(offset, offset + FIRESTORE_CHUNK_CHAR_SIZE));
  }

  if (chunks.length > 55) {
    throw new Error(
      'File exceeds chunked Firestore limit. Enable Firebase Storage in Firebase Console for files up to 100 MB.'
    );
  }

  const metaPath = `helpMedia/${mediaId}`;
  try {
    await setDoc(doc(db, 'helpMedia', mediaId), {
      fileName: file.name.slice(0, 240),
      mimeType: file.type || 'application/octet-stream',
      sizeBytes: file.size,
      chunkCount: chunks.length,
      uploadedAt: new Date().toISOString(),
      uploadedBy: email,
    });
  } catch (err) {
    console.error('Firestore Error:', JSON.stringify(buildFirestoreErrorInfo(err, OperationType.CREATE, metaPath)));
    throw new Error(formatFriendlyFirebaseError(err));
  }

  for (let i = 0; i < chunks.length; i++) {
    const chunkPath = `helpMedia/${mediaId}/chunks/${i}`;
    try {
      await setDoc(doc(db, 'helpMedia', mediaId, 'chunks', String(i)), {
        index: i,
        data: chunks[i],
      });
    } catch (err) {
      console.error('Firestore Error:', JSON.stringify(buildFirestoreErrorInfo(err, OperationType.CREATE, chunkPath)));
      throw new Error(formatFriendlyFirebaseError(err));
    }
    if (onProgress) {
      onProgress(Math.min(99, Math.round(((i + 1) / chunks.length) * 100)));
    }
  }

  // Cache locally in IndexedDB immediately so preview is instantaneous
  await putCachedBlob(mediaId, file);
  onProgress?.(100);
  return `${FIRESTORE_MEDIA_PREFIX}${mediaId}`;
}

export async function uploadHelpMediaFile(
  file: File,
  folder: 'pictures' | 'gifs' | 'attachments',
  onProgress?: (percent: number) => void
): Promise<UploadedMediaResult> {
  if (file.size > MAX_STORAGE_UPLOAD_BYTES) {
    throw new Error(
      `File (${formatFileSize(file.size)}) exceeds the 100 MB maximum upload limit. For larger videos, paste a hosted URL instead.`
    );
  }

  const mimeType = file.type || 'application/octet-stream';

  // 1. Try Firebase Cloud Storage first (supports up to 100 MB cleanly)
  try {
    const downloadUrl = await uploadViaFirebaseStorage(file, folder, onProgress);
    return {
      url: downloadUrl,
      storageMode: 'firebase-storage',
      fileName: file.name,
      mimeType,
      sizeBytes: file.size,
    };
  } catch (storageErr) {
    console.warn(
      'Firebase Storage upload failed; falling back to chunked Firestore media:',
      storageErr
    );
    // 2. Resilient fallback to chunked Firestore (up to 15 MB) if Storage isn't enabled yet
    onProgress?.(5);
    const mediaRef = await uploadViaFirestoreChunks(file, onProgress);
    return {
      url: mediaRef,
      storageMode: 'firestore-chunked',
      fileName: file.name,
      mimeType,
      sizeBytes: file.size,
      fallbackNotice:
        'Uploaded via chunked Cloud Firestore (enable Firebase Storage + storage.rules in Firebase Console for 100 MB direct uploads).',
    };
  }
}

// ============================================================================
// Resolve media URLs (including firestore-media://<id> via IndexedDB + Firestore)
// ============================================================================
const activeObjectUrlCache = new Map<string, string>();
const inflightResolutions = new Map<string, Promise<string>>();

export async function resolveMediaUrl(urlOrRef: string): Promise<string> {
  if (!urlOrRef) return '';
  if (!urlOrRef.startsWith(FIRESTORE_MEDIA_PREFIX)) {
    return urlOrRef;
  }

  const mediaId = urlOrRef.slice(FIRESTORE_MEDIA_PREFIX.length);
  const cachedObjectUrl = activeObjectUrlCache.get(mediaId);
  if (cachedObjectUrl) return cachedObjectUrl;

  const existingPromise = inflightResolutions.get(mediaId);
  if (existingPromise) return existingPromise;

  const promise = (async () => {
    try {
      // 1. Check IndexedDB local cache first
      const cachedBlob = await getCachedBlob(mediaId);
      if (cachedBlob) {
        const objUrl = URL.createObjectURL(cachedBlob);
        activeObjectUrlCache.set(mediaId, objUrl);
        return objUrl;
      }

      // 2. Fetch metadata + ordered chunks from Firestore
      const metaSnap = await getDoc(doc(db, 'helpMedia', mediaId));
      if (!metaSnap.exists()) {
        return '';
      }
      const meta = metaSnap.data() as { mimeType?: string };
      const chunksQuery = query(
        collection(db, 'helpMedia', mediaId, 'chunks'),
        orderBy('index', 'asc')
      );
      const chunkSnaps = await getDocs(chunksQuery);
      const parts: string[] = [];
      chunkSnaps.forEach((snap) => {
        const d = snap.data() as { data?: string };
        if (typeof d.data === 'string') parts.push(d.data);
      });

      const blob = base64ToBlob(parts.join(''), meta.mimeType || 'application/octet-stream');
      await putCachedBlob(mediaId, blob);
      const objUrl = URL.createObjectURL(blob);
      activeObjectUrlCache.set(mediaId, objUrl);
      return objUrl;
    } catch (err) {
      console.error('Failed to resolve chunked Firestore media:', mediaId, err);
      return '';
    } finally {
      inflightResolutions.delete(mediaId);
    }
  })();

  inflightResolutions.set(mediaId, promise);
  return promise;
}

export function useResolvedMediaUrl(urlOrRef: string | undefined): {
  resolvedUrl: string;
  loading: boolean;
} {
  const needsAsync = Boolean(urlOrRef && urlOrRef.startsWith(FIRESTORE_MEDIA_PREFIX));
  const [resolvedUrl, setResolvedUrl] = useState<string>(() =>
    needsAsync ? '' : urlOrRef || ''
  );
  const [loading, setLoading] = useState<boolean>(needsAsync);

  useEffect(() => {
    if (!urlOrRef) {
      setResolvedUrl('');
      setLoading(false);
      return;
    }
    if (!urlOrRef.startsWith(FIRESTORE_MEDIA_PREFIX)) {
      setResolvedUrl(urlOrRef);
      setLoading(false);
      return;
    }

    let cancelled = false;
    setLoading(true);
    void resolveMediaUrl(urlOrRef).then((url) => {
      if (!cancelled) {
        setResolvedUrl(url);
        setLoading(false);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [urlOrRef]);

  return { resolvedUrl, loading };
}
