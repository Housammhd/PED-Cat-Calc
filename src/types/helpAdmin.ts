import { HelpBundle, HelpLang } from '../data/helpContent';

export const AUTHORIZED_HELP_ADMIN_EMAIL = 'housamm81@gmail.com';

export interface CustomGifGuide {
  id: string;
  kind: 'custom-gif';
  title: string;
  subtitle: string;
  badge: string;
  description: string;
  mediaUrl: string; // Uploaded data URL (GIF/WebP/PNG/JPG) or external URL
  hidden?: boolean;
}

export interface EditableHelpBundle extends HelpBundle {
  hiddenAnimationIds?: string[];
  customGifs?: CustomGifGuide[];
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
    | 'open-animations';
  targetLang?: HelpLang;
  payload?: string;
}
