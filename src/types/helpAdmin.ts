import { HelpBundle, HelpLang } from '../data/helpContent';

export const AUTHORIZED_HELP_ADMIN_EMAIL = 'housamm81@gmail.com';

export interface CustomGifGuide {
  id: string;
  kind: 'custom-gif';
  title: string;
  subtitle: string;
  badge: string;
  description: string;
  mediaUrl: string; // Firebase Storage HTTPS URL, firestore-media://<id>, or external URL
  mediaType?: 'image' | 'video';
  mimeType?: string;
  fileName?: string;
  sizeBytes?: number;
  storageMode?: 'firebase-storage' | 'firestore-chunked' | 'external';
  hidden?: boolean;
}

export type HelpAttachmentCategory =
  | 'standard'
  | 'manual'
  | 'video'
  | 'drawing'
  | 'other';

export interface HelpAttachment {
  id: string;
  title: string;
  description: string;
  category: HelpAttachmentCategory;
  fileName: string;
  mimeType: string;
  sizeBytes: number;
  mediaUrl: string;
  storageMode?: 'firebase-storage' | 'firestore-chunked' | 'external';
  uploadedAt: string;
}

export interface EditableHelpBundle extends HelpBundle {
  hiddenAnimationIds?: string[];
  customGifs?: CustomGifGuide[];
  attachments?: HelpAttachment[];
}

export type EditableHelpStore = Record<HelpLang, EditableHelpBundle>;

export interface HelpAdminAuditEntry {
  id: string;
  timestamp: string;
  actor: string;
  lang: HelpLang | 'ALL';
  action: string;
  detail: string;
}

export interface HelpRecommendation {
  id: string;
  severity: 'high' | 'medium' | 'tip';
  category: 'sync' | 'verification' | 'coverage' | 'media' | 'training';
  title: string;
  description: string;
  actionLabel?: string;
  actionType?:
    | 'sync-missing-to-lang'
    | 'reverify-examples'
    | 'add-example-for-ref'
    | 'open-glossary'
    | 'open-pictures'
    | 'open-animations'
    | 'open-attachments';
  targetLang?: HelpLang;
  payload?: string;
}
