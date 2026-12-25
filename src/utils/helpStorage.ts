import { CATEGORY_META, createDefaultInput } from '../data/defaults';
import {
  HELP_CONTENT,
  HELP_LANGUAGES,
  HelpLang,
  LEGACY_HELP_IMAGE_MAP,
} from '../data/helpContent';
import { AppConfig, CalculatorInput } from '../types/ped';
import {
  EditableHelpStore,
  HelpAdminAuditEntry,
  HelpRecommendation,
} from '../types/helpAdmin';
import { calculatePedClassification } from './pedCalculator';

export const HELP_ADMIN_STORAGE_KEYS = {
  CONTENT: 'ped_calc_help_content_v1',
  AUDIT: 'ped_calc_help_audit_v1',
  PASSCODE: 'ped_calc_help_admin_passcode_v1',
  SESSION: 'ped_calc_help_admin_session_v1',
};

function normalizeHelpImageSrc(src: string): string {
  return LEGACY_HELP_IMAGE_MAP[src] ?? src;
}

export function createDefaultHelpStore(): EditableHelpStore {
  return {
    en: {
      ...structuredClone(HELP_CONTENT.en),
      hiddenAnimationIds: [],
      customGifs: [],
      attachments: [],
    },
    it: {
      ...structuredClone(HELP_CONTENT.it),
      hiddenAnimationIds: [],
      customGifs: [],
      attachments: [],
    },
    pl: {
      ...structuredClone(HELP_CONTENT.pl),
      hiddenAnimationIds: [],
      customGifs: [],
      attachments: [],
    },
    cs: {
      ...structuredClone(HELP_CONTENT.cs),
      hiddenAnimationIds: [],
      customGifs: [],
      attachments: [],
    },
  };
}

export function loadStoredHelpStore(): EditableHelpStore {
  const defaults = createDefaultHelpStore();
  try {
    const raw = localStorage.getItem(HELP_ADMIN_STORAGE_KEYS.CONTENT);
    if (!raw) return defaults;
    const parsed = JSON.parse(raw) as Partial<EditableHelpStore>;
    const langs: HelpLang[] = ['en', 'it', 'pl', 'cs'];
    const merged = { ...defaults };
    for (const lang of langs) {
      if (parsed[lang]) {
        merged[lang] = {
          ...defaults[lang],
          ...parsed[lang],
          tabs: { ...defaults[lang].tabs, ...(parsed[lang]?.tabs ?? {}) },
          ui: { ...defaults[lang].ui, ...(parsed[lang]?.ui ?? {}) },
          glossary: Array.isArray(parsed[lang]?.glossary)
            ? parsed[lang]!.glossary
            : defaults[lang].glossary,
          pictures: Array.isArray(parsed[lang]?.pictures)
            ? parsed[lang]!.pictures.map((pic) => ({
                ...pic,
                imageSrc: normalizeHelpImageSrc(pic.imageSrc),
              }))
            : defaults[lang].pictures,
          animations: Array.isArray(parsed[lang]?.animations)
            ? parsed[lang]!.animations
            : defaults[lang].animations,
          examples: Array.isArray(parsed[lang]?.examples)
            ? parsed[lang]!.examples
            : defaults[lang].examples,
          hiddenAnimationIds: Array.isArray(parsed[lang]?.hiddenAnimationIds)
            ? parsed[lang]!.hiddenAnimationIds
            : [],
          customGifs: Array.isArray(parsed[lang]?.customGifs)
            ? parsed[lang]!.customGifs
            : [],
          attachments: Array.isArray(parsed[lang]?.attachments)
            ? parsed[lang]!.attachments
            : [],
        };
      }
    }
    return merged;
  } catch {
    return defaults;
  }
}

export function saveHelpStore(store: EditableHelpStore): boolean {
  try {
    const serialized = JSON.stringify(store);
    // Avoid filling the 5 MB localStorage quota if legacy base64 strings exist;
    // Firebase Cloud Firestore + Storage + IndexedDB handle large files.
    if (serialized.length > 2_000_000) {
      return true;
    }
    localStorage.setItem(HELP_ADMIN_STORAGE_KEYS.CONTENT, serialized);
    return true;
  } catch {
    return false;
  }
}

export function loadHelpAuditLog(): HelpAdminAuditEntry[] {
  try {
    const raw = localStorage.getItem(HELP_ADMIN_STORAGE_KEYS.AUDIT);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveHelpAuditLog(entries: HelpAdminAuditEntry[]): void {
  try {
    localStorage.setItem(
      HELP_ADMIN_STORAGE_KEYS.AUDIT,
      JSON.stringify(entries.slice(0, 60))
    );
  } catch {
    // ignore storage quota errors
  }
}

export function loadHelpAdminPasscode(fallbackPin: string): string {
  try {
    const saved = localStorage.getItem(HELP_ADMIN_STORAGE_KEYS.PASSCODE);
    if (saved && saved.trim().length >= 4) return saved;
  } catch {
    // ignore
  }
  return fallbackPin || 'admin123';
}

export function saveHelpAdminPasscode(passcode: string): void {
  try {
    localStorage.setItem(HELP_ADMIN_STORAGE_KEYS.PASSCODE, passcode);
  } catch {
    // ignore
  }
}

/**
 * Generates live, actionable engineering & content recommendations for the Help Admin Studio.
 */
export function buildHelpRecommendations(
  store: EditableHelpStore,
  activeLang: HelpLang,
  config: AppConfig
): HelpRecommendation[] {
  const recs: HelpRecommendation[] = [];
  const activeBundle = store[activeLang];

  // 1. Cross-language parity check against active language
  const activeGlossaryIds = new Set(activeBundle.glossary.map((g) => g.id));
  const activeExampleIds = new Set(activeBundle.examples.map((e) => e.id));
  const activePictureIds = new Set(activeBundle.pictures.map((p) => p.id));

  for (const langMeta of HELP_LANGUAGES) {
    if (langMeta.code === activeLang) continue;
    const other = store[langMeta.code];
    const missingGlossary = [...activeGlossaryIds].filter(
      (id) => !other.glossary.some((g) => g.id === id)
    );
    const missingExamples = [...activeExampleIds].filter(
      (id) => !other.examples.some((e) => e.id === id)
    );
    const missingPictures = [...activePictureIds].filter(
      (id) => !other.pictures.some((p) => p.id === id)
    );
    const totalMissing =
      missingGlossary.length + missingExamples.length + missingPictures.length;

    if (totalMissing > 0) {
      recs.push({
        id: `sync-${langMeta.code}`,
        severity: 'high',
        category: 'sync',
        title: `${langMeta.nativeLabel} (${langMeta.shortCode}) is missing ${totalMissing} item(s) present in ${activeLang.toUpperCase()}`,
        description: `Missing ${missingGlossary.length} glossary term(s), ${missingPictures.length} picture(s), and ${missingExamples.length} training example(s). Sync them to keep all 4 languages aligned, then translate the copied entries.`,
        actionLabel: `Sync Missing to ${langMeta.shortCode}`,
        actionType: 'sync-missing-to-lang',
        targetLang: langMeta.code,
      });
    }
  }

  // 2. Verify every training example against the live PED 2014/68/EU calculation engine
  const baseInput = createDefaultInput(config);
  const driftedExamples: string[] = [];
  for (const ex of activeBundle.examples) {
    const mergedInput: CalculatorInput = { ...baseInput, ...ex.patch };
    const computed = calculatePedClassification(mergedInput, config);
    const actualTableToken = `Table ${computed.activeTableId}`;
    const actualCatShort = CATEGORY_META[computed.finalCategory].shortLabel;
    // Check if expectedOutcome mentions the actual table number (works across EN/IT/PL/CS via digits)
    if (!ex.expectedOutcome.includes(String(computed.activeTableId))) {
      driftedExamples.push(
        `"${ex.title}" computes to ${actualCatShort} (${computed.equipmentType}, ${actualTableToken})`
      );
    }
  }
  if (driftedExamples.length > 0) {
    recs.push({
      id: 'verify-examples',
      severity: 'high',
      category: 'verification',
      title: `${driftedExamples.length} training example(s) differ from current PED engine table outputs`,
      description: `${driftedExamples.join('; ')}. Click below to synchronize expected classification badges with live PED 2014/68/EU math.`,
      actionLabel: 'Auto-Update Expected Outcomes',
      actionType: 'reverify-examples',
    });
  }

  // 3. Check if any custom refrigerants added in Admin Settings lack a training example
  const coveredRefIds = new Set(
    activeBundle.examples.map((ex) => ex.patch.refrigerantId).filter(Boolean)
  );
  const priorityUncovered = config.refrigerants.find(
    (r) => !coveredRefIds.has(r.id) && (r.group === 1 || r.id === 'r717' || r.id === 'r32')
  );
  if (priorityUncovered) {
    recs.push({
      id: `coverage-ref-${priorityUncovered.id}`,
      severity: 'medium',
      category: 'coverage',
      title: `Add a worked training example for ${priorityUncovered.label} (Group ${priorityUncovered.group})`,
      description: `${priorityUncovered.label} (${priorityUncovered.safetyClass}) is available in the calculator dropdown but does not yet have a dedicated training example in ${activeLang.toUpperCase()}.`,
      actionLabel: `Create ${priorityUncovered.label} Example`,
      actionType: 'add-example-for-ref',
      payload: priorityUncovered.id,
    });
  }

  // 4. Check picture callout density
  const sparsePic = activeBundle.pictures.find((p) => p.callouts.length < 2);
  if (sparsePic) {
    recs.push({
      id: `pic-sparse-${sparsePic.id}`,
      severity: 'medium',
      category: 'media',
      title: `Add more callout pins to "${sparsePic.title}"`,
      description:
        'Technical pictures with 2–4 clickable callout pins help trainees connect physical coil features directly to PED parameters.',
      actionLabel: 'Edit Technical Pictures',
      actionType: 'open-pictures',
    });
  }

  // 5. Custom GIF recommendation
  if (!activeBundle.customGifs || activeBundle.customGifs.length === 0) {
    recs.push({
      id: 'custom-gif-tip',
      severity: 'tip',
      category: 'media',
      title: 'Upload company-specific GIFs or shop-floor inspection clips',
      description:
        'You can upload custom animated GIFs (e.g. brazing inspection, nameplate CE stamping, hydrostatic test bench) directly in the Animated Guides tab.',
      actionLabel: 'Open Animated Guides',
      actionType: 'open-animations',
    });
  }

  // 6. Training best-practice recommendation (always helpful)
  recs.push({
    id: 'training-sop-tip',
    severity: 'tip',
    category: 'training',
    title: 'Recommended: Export a JSON backup after major multilingual edits',
    description:
      'Use "Export All 4 Languages JSON" in Admin Studio to version-control your Help library or share the exact same multilingual training pack with your engineering team.',
  });

  return recs;
}
