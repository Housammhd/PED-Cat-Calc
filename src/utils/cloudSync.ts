import {
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  setDoc,
} from 'firebase/firestore';
import {
  confineApplications,
  DEFAULT_CONFIG,
  normalizeApplicationId,
  STORAGE_KEYS,
} from '../data/defaults';
import { HELP_CONTENT, HelpLang, LEGACY_HELP_IMAGE_MAP } from '../data/helpContent';
import {
  auth,
  buildFirestoreErrorInfo,
  db,
  formatFriendlyFirebaseError,
  OperationType,
} from '../firebase';
import {
  EditableHelpBundle,
  EditableHelpStore,
  HelpAdminAuditEntry,
} from '../types/helpAdmin';
import { AppConfig } from '../types/ped';
import { createDefaultHelpStore } from './helpStorage';

export interface CloudLoadResult<T> {
  data: T | null;
  source: 'cloud' | 'local' | 'default';
  updatedAt?: string;
  updatedBy?: string;
  error?: string;
}

export interface CloudSaveResult {
  ok: boolean;
  updatedAt?: string;
  error?: string;
}

function normalizeImageSrc(src: string): string {
  return LEGACY_HELP_IMAGE_MAP[src] ?? src;
}

function mergeAppConfig(raw: Partial<AppConfig> | null | undefined): AppConfig {
  if (!raw) return DEFAULT_CONFIG;
  const mergedDefaults = {
    ...DEFAULT_CONFIG.defaults,
    ...(raw.defaults ?? {}),
  };
  return {
    applications: confineApplications(),
    refrigerants:
      Array.isArray(raw.refrigerants) && raw.refrigerants.length > 0
        ? raw.refrigerants
        : DEFAULT_CONFIG.refrigerants,
    defaults: {
      ...mergedDefaults,
      applicationId: normalizeApplicationId(mergedDefaults.applicationId),
    },
    adminPin:
      typeof raw.adminPin === 'string' && raw.adminPin.length >= 4
        ? raw.adminPin
        : DEFAULT_CONFIG.adminPin,
  };
}

function mergeHelpBundle(
  lang: HelpLang,
  raw: Partial<EditableHelpBundle> | null | undefined
): EditableHelpBundle {
  const base = createDefaultHelpStore()[lang];
  if (!raw) return base;
  return {
    ...base,
    ...raw,
    tabs: { ...base.tabs, ...(raw.tabs ?? {}) },
    ui: { ...base.ui, ...(raw.ui ?? {}) },
    glossary: Array.isArray(raw.glossary) ? raw.glossary : base.glossary,
    pictures: Array.isArray(raw.pictures)
      ? raw.pictures.map((pic) => ({
          ...pic,
          imageSrc: normalizeImageSrc(pic.imageSrc),
        }))
      : base.pictures,
    animations: Array.isArray(raw.animations) ? raw.animations : base.animations,
    examples: Array.isArray(raw.examples) ? raw.examples : base.examples,
    hiddenAnimationIds: Array.isArray(raw.hiddenAnimationIds)
      ? raw.hiddenAnimationIds
      : [],
    customGifs: Array.isArray(raw.customGifs) ? raw.customGifs : [],
    attachments: Array.isArray(raw.attachments) ? raw.attachments : [],
  };
}

// ============================================================================
// 1. Admin Settings Cloud Sync (appConfig/main)
// ============================================================================
export async function loadCloudAppConfig(): Promise<CloudLoadResult<AppConfig>> {
  try {
    const snap = await getDoc(doc(db, 'appConfig', 'main'));
    if (!snap.exists()) {
      return { data: null, source: 'default' };
    }
    const raw = snap.data() as Partial<AppConfig> & {
      updatedAt?: string;
      updatedBy?: string;
    };
    const merged = mergeAppConfig(raw);
    try {
      localStorage.setItem(STORAGE_KEYS.CONFIG, JSON.stringify(merged));
    } catch {
      // Cache write is optional; cloud is source of truth
    }
    return {
      data: merged,
      source: 'cloud',
      updatedAt: raw.updatedAt,
      updatedBy: raw.updatedBy,
    };
  } catch (err) {
    console.warn(
      'Could not load appConfig/main from Firestore (using local/default fallback):',
      err
    );
    return {
      data: null,
      source: 'local',
      error: formatFriendlyFirebaseError(err),
    };
  }
}

export async function saveCloudAppConfig(config: AppConfig): Promise<CloudSaveResult> {
  const email = auth.currentUser?.email;
  if (!email) {
    return {
      ok: false,
      error: 'Please sign in with Google (housamm81@gmail.com) to save Admin Settings to Firebase.',
    };
  }

  const updatedAt = new Date().toISOString();
  const payload = {
    applications: config.applications,
    refrigerants: config.refrigerants,
    defaults: config.defaults,
    updatedAt,
    updatedBy: email,
  };

  try {
    await setDoc(doc(db, 'appConfig', 'main'), payload);
    try {
      localStorage.setItem(STORAGE_KEYS.CONFIG, JSON.stringify(config));
    } catch {
      // ignore local cache quota errors — cloud save succeeded
    }
    return { ok: true, updatedAt };
  } catch (err) {
    console.error(
      'Firestore Error:',
      JSON.stringify(buildFirestoreErrorInfo(err, OperationType.WRITE, 'appConfig/main'))
    );
    return {
      ok: false,
      error: formatFriendlyFirebaseError(err),
    };
  }
}

// ============================================================================
// 2. Help Center Cloud Sync (helpBundles/{en,it,pl,cs})
// ============================================================================
const HELP_LANGS: HelpLang[] = ['en', 'it', 'pl', 'cs'];

export async function loadCloudHelpStore(): Promise<CloudLoadResult<EditableHelpStore>> {
  try {
    const defaults = createDefaultHelpStore();
    const merged: EditableHelpStore = { ...defaults };
    let foundAny = false;
    let latestUpdatedAt: string | undefined;
    let latestUpdatedBy: string | undefined;

    await Promise.all(
      HELP_LANGS.map(async (lang) => {
        const snap = await getDoc(doc(db, 'helpBundles', lang));
        if (snap.exists()) {
          foundAny = true;
          const d = snap.data() as {
            bundle?: Partial<EditableHelpBundle>;
            updatedAt?: string;
            updatedBy?: string;
          };
          merged[lang] = mergeHelpBundle(lang, d.bundle);
          if (d.updatedAt && (!latestUpdatedAt || d.updatedAt > latestUpdatedAt)) {
            latestUpdatedAt = d.updatedAt;
            latestUpdatedBy = d.updatedBy;
          }
        }
      })
    );

    if (!foundAny) {
      return { data: null, source: 'default' };
    }

    return {
      data: merged,
      source: 'cloud',
      updatedAt: latestUpdatedAt,
      updatedBy: latestUpdatedBy,
    };
  } catch (err) {
    console.warn(
      'Could not load helpBundles from Firestore (using built-in/local fallback):',
      err
    );
    return {
      data: null,
      source: 'local',
      error: formatFriendlyFirebaseError(err),
    };
  }
}

function sanitizeBundleForFirestore(bundle: EditableHelpBundle): EditableHelpBundle {
  // Remove undefined values recursively so Firestore setDoc never rejects optional undefined fields
  return JSON.parse(JSON.stringify(bundle)) as EditableHelpBundle;
}

export async function saveCloudHelpLanguage(
  lang: HelpLang,
  bundle: EditableHelpBundle
): Promise<CloudSaveResult> {
  const email = auth.currentUser?.email;
  if (!email) {
    return {
      ok: false,
      error: 'Please sign in with Google (housamm81@gmail.com) to publish Help changes to Firebase.',
    };
  }

  const updatedAt = new Date().toISOString();
  const path = `helpBundles/${lang}`;
  try {
    await setDoc(doc(db, 'helpBundles', lang), {
      lang,
      bundle: sanitizeBundleForFirestore(bundle),
      updatedAt,
      updatedBy: email,
    });
    return { ok: true, updatedAt };
  } catch (err) {
    console.error(
      'Firestore Error:',
      JSON.stringify(buildFirestoreErrorInfo(err, OperationType.WRITE, path))
    );
    return {
      ok: false,
      error: formatFriendlyFirebaseError(err),
    };
  }
}

export async function saveCloudHelpStore(
  store: EditableHelpStore,
  langsToSave: HelpLang[] = HELP_LANGS
): Promise<CloudSaveResult> {
  const email = auth.currentUser?.email;
  if (!email) {
    return {
      ok: false,
      error: 'Please sign in with Google (housamm81@gmail.com) to publish Help changes to Firebase.',
    };
  }

  const updatedAt = new Date().toISOString();
  try {
    await Promise.all(
      langsToSave.map((lang) =>
        setDoc(doc(db, 'helpBundles', lang), {
          lang,
          bundle: sanitizeBundleForFirestore(store[lang]),
          updatedAt,
          updatedBy: email,
        })
      )
    );
    return { ok: true, updatedAt };
  } catch (err) {
    console.error(
      'Firestore Error:',
      JSON.stringify(buildFirestoreErrorInfo(err, OperationType.WRITE, 'helpBundles'))
    );
    return {
      ok: false,
      error: formatFriendlyFirebaseError(err),
    };
  }
}

// ============================================================================
// 3. Help Admin Audit Log Cloud Sync (helpAuditLogs)
// ============================================================================
export async function loadCloudAuditLog(): Promise<HelpAdminAuditEntry[]> {
  if (!auth.currentUser) return [];
  try {
    const q = query(
      collection(db, 'helpAuditLogs'),
      orderBy('timestamp', 'desc'),
      limit(50)
    );
    const snaps = await getDocs(q);
    const items: HelpAdminAuditEntry[] = [];
    snaps.forEach((snap) => {
      const d = snap.data() as {
        id?: string;
        timestamp?: string;
        lang?: HelpLang | 'ALL';
        section?: string;
        action?: string;
        summary?: string;
        actorEmail?: string;
      };
      if (d.id && d.timestamp && d.summary) {
        items.push({
          id: d.id,
          timestamp: d.timestamp,
          actor: d.actorEmail || 'housamm81@gmail.com',
          lang: d.lang || 'ALL',
          action: d.action || 'Edit',
          detail: d.summary,
        });
      }
    });
    return items;
  } catch (err) {
    console.warn('Could not load cloud audit log:', err);
    return [];
  }
}

export async function appendCloudAuditEntry(
  entry: HelpAdminAuditEntry,
  section = 'help'
): Promise<void> {
  const email = auth.currentUser?.email;
  if (!email) return;
  const safeId = entry.id.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 96);
  try {
    await setDoc(doc(db, 'helpAuditLogs', safeId), {
      id: safeId,
      timestamp: entry.timestamp,
      lang: entry.lang,
      section: section.slice(0, 60),
      action: entry.action.slice(0, 30),
      summary: entry.detail.slice(0, 390),
      actorEmail: email,
    });
  } catch (err) {
    console.warn('Could not write cloud audit log entry:', err);
  }
}

// Keep unused import warning clean while preserving fallback reference
export const DEFAULT_HELP_BUNDLE_LANGS = Object.keys(HELP_CONTENT) as HelpLang[];
