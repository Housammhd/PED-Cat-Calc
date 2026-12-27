import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  ArrowUpRight,
  BookOpen,
  CheckCircle2,
  Cloud,
  CloudOff,
  Copy,
  FileText,
  Film,
  Globe,
  GraduationCap,
  Image as ImageIcon,
  Loader2,
  LogOut,
  Pencil,
  Plus,
  Search,
  ShieldCheck,
  Sparkles,
  Trash2,
  Undo2,
  X,
} from 'lucide-react';
import { useFirebaseAuth } from '../contexts/FirebaseAuthContext';
import { CATEGORY_META, createDefaultInput } from '../data/defaults';
import {
  GlossaryGroupId,
  GlossaryItem,
  HELP_LANGUAGES,
  HelpAnimationText,
  HelpLang,
  HelpPictureGuide,
  TrainingExample,
} from '../data/helpContent';
import { AppConfig, CalculatorInput } from '../types/ped';
import {
  AUTHORIZED_HELP_ADMIN_EMAIL,
  CustomGifGuide,
  EditableHelpStore,
  HelpAdminAuditEntry,
  HelpAttachment,
  HelpRecommendation,
} from '../types/helpAdmin';
import {
  appendCloudAuditEntry,
  loadCloudAuditLog,
  loadCloudHelpStore,
  saveCloudHelpStore,
} from '../utils/cloudSync';
import {
  buildHelpRecommendations,
  createDefaultHelpStore,
  loadHelpAuditLog,
  loadStoredHelpStore,
  saveHelpAuditLog,
  saveHelpStore,
} from '../utils/helpStorage';
import { calculatePedClassification } from '../utils/pedCalculator';
import { HelpAdminSignInModal } from './HelpAdminSignInModal';
import { HelpAdminStudioTab } from './HelpAdminStudioTab';
import { HelpAnimatedCard, HelpCustomGifCard } from './HelpAnimatedVisuals';
import { HelpAnnotatedPicture } from './HelpAnnotatedPicture';
import { HelpAttachmentCard } from './HelpAttachmentCard';
import {
  AttachmentEditorModal,
  BuiltinAnimEditorModal,
  CustomGifEditorModal,
  ExampleEditorModal,
  GlossaryEditorModal,
  PictureEditorModal,
} from './HelpItemEditors';

interface HelpCenterModalProps {
  isOpen: boolean;
  language: HelpLang;
  config: AppConfig;
  currentCalculatorInput: CalculatorInput;
  onChangeLanguage: (lang: HelpLang) => void;
  onClose: () => void;
  onLoadExample: (example: TrainingExample) => void;
  onShowToast: (msg: string) => void;
}

type HelpSubTab =
  | 'glossary'
  | 'pictures'
  | 'animations'
  | 'examples'
  | 'attachments'
  | 'admin-studio';

const ATTACHMENTS_TAB_LABELS: Record<HelpLang, string> = {
  en: 'Documents & Files',
  it: 'Documenti e File',
  pl: 'Dokumenty i Pliki',
  cs: 'Dokumenty a Soubory',
};

export const HelpCenterModal: React.FC<HelpCenterModalProps> = ({
  isOpen,
  language,
  config,
  currentCalculatorInput,
  onChangeLanguage,
  onClose,
  onLoadExample,
  onShowToast,
}) => {
  const { user, isAdmin, signOutAdmin } = useFirebaseAuth();

  const [store, setStore] = useState<EditableHelpStore>(() => loadStoredHelpStore());
  const [undoStack, setUndoStack] = useState<EditableHelpStore[]>([]);
  const [auditLog, setAuditLog] = useState<HelpAdminAuditEntry[]>(() => loadHelpAuditLog());
  const [signInOpen, setSignInOpen] = useState(false);

  // Firebase Cloud Sync State
  const [cloudStatus, setCloudStatus] = useState<{
    syncing: boolean;
    source: 'cloud' | 'local' | 'default';
    lastSavedAt?: string;
    error?: string | null;
  }>({
    syncing: false,
    source: 'local',
    lastSavedAt: undefined,
    error: null,
  });

  const [subTab, setSubTab] = useState<HelpSubTab>('glossary');
  const [searchQuery, setSearchQuery] = useState('');
  const [groupFilter, setGroupFilter] = useState<GlossaryGroupId | 'ALL'>('ALL');
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);

  // Active editor modal states
  const [glossaryEditor, setGlossaryEditor] = useState<{
    open: boolean;
    item: GlossaryItem | null;
  }>({ open: false, item: null });
  const [pictureEditor, setPictureEditor] = useState<{
    open: boolean;
    item: HelpPictureGuide | null;
  }>({ open: false, item: null });
  const [builtinAnimEditor, setBuiltinAnimEditor] = useState<HelpAnimationText | null>(null);
  const [customGifEditor, setCustomGifEditor] = useState<{
    open: boolean;
    item: CustomGifGuide | null;
  }>({ open: false, item: null });
  const [exampleEditor, setExampleEditor] = useState<{
    open: boolean;
    item: TrainingExample | null;
  }>({ open: false, item: null });
  const [attachmentEditor, setAttachmentEditor] = useState<{
    open: boolean;
    item: HelpAttachment | null;
  }>({ open: false, item: null });

  const content = store[language];

  // Hydrate Help Center from Firebase Firestore on mount
  useEffect(() => {
    let active = true;
    void loadCloudHelpStore().then((res) => {
      if (!active) return;
      if (res.data) {
        setStore(res.data);
        saveHelpStore(res.data);
        setCloudStatus({
          syncing: false,
          source: 'cloud',
          lastSavedAt: res.updatedAt,
          error: null,
        });
      } else if (res.error) {
        setCloudStatus((prev) => ({ ...prev, error: res.error }));
      }
    });
    return () => {
      active = false;
    };
  }, []);

  // Load cloud audit log once admin is signed in
  useEffect(() => {
    if (!isAdmin) return;
    let active = true;
    void loadCloudAuditLog().then((cloudEntries) => {
      if (active && cloudEntries.length > 0) {
        setAuditLog(cloudEntries);
        saveHelpAuditLog(cloudEntries);
      }
    });
    return () => {
      active = false;
    };
  }, [isAdmin]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      const hasNestedModal =
        signInOpen ||
        glossaryEditor.open ||
        pictureEditor.open ||
        Boolean(builtinAnimEditor) ||
        customGifEditor.open ||
        exampleEditor.open ||
        attachmentEditor.open;
      if (e.key === 'Escape' && !hasNestedModal) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [
    isOpen,
    onClose,
    signInOpen,
    glossaryEditor.open,
    pictureEditor.open,
    builtinAnimEditor,
    customGifEditor.open,
    exampleEditor.open,
    attachmentEditor.open,
  ]);

  const syncLangsToCloud = async (
    nextStore: EditableHelpStore,
    langs: HelpLang[],
    entry?: HelpAdminAuditEntry
  ) => {
    if (!isAdmin) return;
    setCloudStatus((prev) => ({ ...prev, syncing: true, error: null }));
    const res = await saveCloudHelpStore(nextStore, langs);
    if (res.ok) {
      setCloudStatus({
        syncing: false,
        source: 'cloud',
        lastSavedAt: res.updatedAt || new Date().toISOString(),
        error: null,
      });
      if (entry) {
        void appendCloudAuditEntry(entry, 'help');
      }
    } else {
      setCloudStatus((prev) => ({
        ...prev,
        syncing: false,
        error: res.error || 'Could not save Help Center edits to Firebase Cloud.',
      }));
      onShowToast(
        res.error || 'Could not save Help Center edits to Firebase Cloud.'
      );
    }
  };

  // Helper to commit store mutation with Undo snapshot, Cloud Firestore sync & Audit Log
  const commitStore = (
    mutator: (draft: EditableHelpStore) => EditableHelpStore,
    action: string,
    detail: string,
    auditLang: HelpLang | 'ALL' = language
  ) => {
    setUndoStack((prev) => [structuredClone(store), ...prev].slice(0, 20));
    const next = mutator(structuredClone(store));
    setStore(next);
    saveHelpStore(next);

    const entry: HelpAdminAuditEntry = {
      id: `audit_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      timestamp: new Date().toISOString(),
      actor: user?.email ?? AUTHORIZED_HELP_ADMIN_EMAIL,
      lang: auditLang,
      action,
      detail,
    };
    setAuditLog((prev) => {
      const updated = [entry, ...prev].slice(0, 60);
      saveHelpAuditLog(updated);
      return updated;
    });

    const langsToSave: HelpLang[] =
      auditLang === 'ALL' ? ['en', 'it', 'pl', 'cs'] : [auditLang];
    void syncLangsToCloud(next, langsToSave, entry);
  };

  const handleUndo = () => {
    if (undoStack.length === 0) return;
    const [previous, ...rest] = undoStack;
    setUndoStack(rest);
    setStore(previous);
    saveHelpStore(previous);
    void syncLangsToCloud(previous, ['en', 'it', 'pl', 'cs']);
    onShowToast('Reverted last Help Center change and synced to Firebase Cloud.');
  };

  const handleSyncAllToCloud = () => {
    void syncLangsToCloud(store, ['en', 'it', 'pl', 'cs']).then(() => {
      onShowToast('Published all 4 Help Center languages (EN, IT, PL, CS) to Firebase Cloud.');
    });
  };

  const handleAdminSignInSuccess = (email: string) => {
    setSignInOpen(false);
    onShowToast(`Signed in via Google as ${email}. Admin Settings & Help Studio unlocked.`);
  };

  const handleAdminSignOut = async () => {
    await signOutAdmin();
    if (subTab === 'admin-studio') {
      setSubTab('glossary');
    }
    onShowToast('Signed out of Admin session.');
  };

  const recommendations = useMemo(
    () => (isAdmin ? buildHelpRecommendations(store, language, config) : []),
    [isAdmin, store, language, config]
  );

  const filteredGlossary = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return content.glossary.filter((item) => {
      if (groupFilter !== 'ALL' && item.group !== groupFilter) return false;
      if (!q) return true;
      return (
        item.term.toLowerCase().includes(q) ||
        item.code.toLowerCase().includes(q) ||
        item.meaning.toLowerCase().includes(q) ||
        item.ruleOrFormula.toLowerCase().includes(q) ||
        item.example.toLowerCase().includes(q)
      );
    });
  }, [content.glossary, searchQuery, groupFilter]);

  /* ---------------- CRUD HANDLERS ---------------- */

  const reorderArray = <T,>(arr: T[], idx: number, dir: -1 | 1): T[] => {
    const target = idx + dir;
    if (target < 0 || target >= arr.length) return arr;
    const copy = [...arr];
    const [item] = copy.splice(idx, 1);
    copy.splice(target, 0, item);
    return copy;
  };

  // Glossary
  const handleSaveGlossary = (item: GlossaryItem, cloneAll: boolean) => {
    const isEdit = Boolean(glossaryEditor.item);
    commitStore(
      (draft) => {
        const langsToUpdate: HelpLang[] = cloneAll ? ['en', 'it', 'pl', 'cs'] : [language];
        for (const l of langsToUpdate) {
          const exists = draft[l].glossary.some((g) => g.id === item.id);
          if (exists) {
            draft[l].glossary = draft[l].glossary.map((g) => (g.id === item.id ? item : g));
          } else {
            draft[l].glossary = [item, ...draft[l].glossary];
          }
        }
        return draft;
      },
      isEdit ? 'Edited Glossary' : 'Added Glossary',
      `"${item.term}"${cloneAll ? ' (all 4 languages)' : ''}`,
      cloneAll ? 'ALL' : language
    );
    setGlossaryEditor({ open: false, item: null });
    onShowToast(`Saved glossary term "${item.term}".`);
  };

  const handleDuplicateGlossary = (item: GlossaryItem) => {
    const copy: GlossaryItem = {
      ...item,
      id: `term-${Date.now()}`,
      term: `${item.term} (Copy)`,
    };
    commitStore(
      (draft) => {
        const idx = draft[language].glossary.findIndex((g) => g.id === item.id);
        draft[language].glossary.splice(idx + 1, 0, copy);
        return draft;
      },
      'Duplicated Glossary',
      `"${item.term}"`
    );
    onShowToast(`Duplicated "${item.term}".`);
  };

  const handleDeleteGlossary = (item: GlossaryItem) => {
    commitStore(
      (draft) => {
        draft[language].glossary = draft[language].glossary.filter((g) => g.id !== item.id);
        return draft;
      },
      'Deleted Glossary',
      `"${item.term}"`
    );
    setDeleteConfirmId(null);
    onShowToast(`Removed glossary term "${item.term}".`);
  };

  const handleMoveGlossary = (id: string, dir: -1 | 1) => {
    commitStore(
      (draft) => {
        const idx = draft[language].glossary.findIndex((g) => g.id === id);
        draft[language].glossary = reorderArray(draft[language].glossary, idx, dir);
        return draft;
      },
      'Reordered Glossary',
      `Moved term ${dir === -1 ? 'up' : 'down'}`
    );
  };

  // Pictures
  const handleSavePicture = (pic: HelpPictureGuide, cloneAll: boolean) => {
    const isEdit = Boolean(pictureEditor.item);
    commitStore(
      (draft) => {
        const langs: HelpLang[] = cloneAll ? ['en', 'it', 'pl', 'cs'] : [language];
        for (const l of langs) {
          const exists = draft[l].pictures.some((p) => p.id === pic.id);
          if (exists) {
            draft[l].pictures = draft[l].pictures.map((p) => (p.id === pic.id ? pic : p));
          } else {
            draft[l].pictures = [...draft[l].pictures, pic];
          }
        }
        return draft;
      },
      isEdit ? 'Edited Picture' : 'Added Picture',
      `"${pic.title}"`,
      cloneAll ? 'ALL' : language
    );
    setPictureEditor({ open: false, item: null });
    onShowToast(`Saved picture guide "${pic.title}".`);
  };

  const handleDeletePicture = (pic: HelpPictureGuide) => {
    commitStore(
      (draft) => {
        draft[language].pictures = draft[language].pictures.filter((p) => p.id !== pic.id);
        return draft;
      },
      'Deleted Picture',
      `"${pic.title}"`
    );
    onShowToast(`Removed picture guide "${pic.title}".`);
  };

  const handleMovePicture = (idx: number, dir: -1 | 1) => {
    commitStore(
      (draft) => {
        draft[language].pictures = reorderArray(draft[language].pictures, idx, dir);
        return draft;
      },
      'Reordered Pictures',
      `Moved figure ${dir === -1 ? 'up' : 'down'}`
    );
  };

  // Built-in Animations & Custom GIFs
  const handleSaveBuiltinAnim = (updated: HelpAnimationText) => {
    commitStore(
      (draft) => {
        draft[language].animations = draft[language].animations.map((a) =>
          a.id === updated.id ? updated : a
        );
        return draft;
      },
      'Edited Animation',
      `"${updated.title}"`
    );
    setBuiltinAnimEditor(null);
    onShowToast(`Updated animated guide "${updated.title}".`);
  };

  const handleToggleBuiltinAnimHidden = (animId: string) => {
    commitStore(
      (draft) => {
        const hidden = new Set(draft[language].hiddenAnimationIds ?? []);
        if (hidden.has(animId)) hidden.delete(animId);
        else hidden.add(animId);
        draft[language].hiddenAnimationIds = [...hidden];
        return draft;
      },
      'Toggled Animation Visibility',
      animId
    );
  };

  const handleSaveCustomGif = (gif: CustomGifGuide, cloneAll: boolean) => {
    const isEdit = Boolean(customGifEditor.item);
    commitStore(
      (draft) => {
        const langs: HelpLang[] = cloneAll ? ['en', 'it', 'pl', 'cs'] : [language];
        for (const l of langs) {
          const list = draft[l].customGifs ?? [];
          const exists = list.some((g) => g.id === gif.id);
          draft[l].customGifs = exists
            ? list.map((g) => (g.id === gif.id ? gif : g))
            : [gif, ...list];
        }
        return draft;
      },
      isEdit ? 'Edited Custom GIF' : 'Added Custom GIF',
      `"${gif.title}"`,
      cloneAll ? 'ALL' : language
    );
    setCustomGifEditor({ open: false, item: null });
    onShowToast(`Saved custom GIF "${gif.title}".`);
  };

  const handleDeleteCustomGif = (gif: CustomGifGuide) => {
    commitStore(
      (draft) => {
        draft[language].customGifs = (draft[language].customGifs ?? []).filter(
          (g) => g.id !== gif.id
        );
        return draft;
      },
      'Deleted Custom GIF',
      `"${gif.title}"`
    );
    onShowToast(`Removed custom GIF "${gif.title}".`);
  };

  const handleToggleCustomGifHidden = (gifId: string) => {
    commitStore(
      (draft) => {
        draft[language].customGifs = (draft[language].customGifs ?? []).map((g) =>
          g.id === gifId ? { ...g, hidden: !g.hidden } : g
        );
        return draft;
      },
      'Toggled Custom GIF Visibility',
      gifId
    );
  };

  // Training Examples
  const handleSaveExample = (ex: TrainingExample, cloneAll: boolean) => {
    const isEdit = Boolean(exampleEditor.item);
    commitStore(
      (draft) => {
        const langs: HelpLang[] = cloneAll ? ['en', 'it', 'pl', 'cs'] : [language];
        for (const l of langs) {
          const exists = draft[l].examples.some((e) => e.id === ex.id);
          if (exists) {
            draft[l].examples = draft[l].examples.map((e) => (e.id === ex.id ? ex : e));
          } else {
            draft[l].examples = [...draft[l].examples, ex];
          }
        }
        return draft;
      },
      isEdit ? 'Edited Example' : 'Added Example',
      `"${ex.title}"`,
      cloneAll ? 'ALL' : language
    );
    setExampleEditor({ open: false, item: null });
    onShowToast(`Saved training example "${ex.title}".`);
  };

  const handleDuplicateExample = (ex: TrainingExample) => {
    const copy: TrainingExample = {
      ...ex,
      id: `ex-${Date.now()}`,
      title: `${ex.title} (Copy)`,
    };
    commitStore(
      (draft) => {
        const idx = draft[language].examples.findIndex((e) => e.id === ex.id);
        draft[language].examples.splice(idx + 1, 0, copy);
        return draft;
      },
      'Duplicated Example',
      `"${ex.title}"`
    );
    onShowToast(`Duplicated "${ex.title}".`);
  };

  const handleDeleteExample = (ex: TrainingExample) => {
    commitStore(
      (draft) => {
        draft[language].examples = draft[language].examples.filter((e) => e.id !== ex.id);
        return draft;
      },
      'Deleted Example',
      `"${ex.title}"`
    );
    setDeleteConfirmId(null);
    onShowToast(`Removed training example "${ex.title}".`);
  };

  const handleMoveExample = (idx: number, dir: -1 | 1) => {
    commitStore(
      (draft) => {
        draft[language].examples = reorderArray(draft[language].examples, idx, dir);
        return draft;
      },
      'Reordered Examples',
      `Moved example ${dir === -1 ? 'up' : 'down'}`
    );
  };

  // Recommendations One-Click Execution
  const handleRunRecommendation = (rec: HelpRecommendation) => {
    switch (rec.actionType) {
      case 'sync-missing-to-lang': {
        const target = rec.targetLang;
        if (!target) return;
        commitStore(
          (draft) => {
            const src = draft[language];
            const dst = draft[target];
            for (const g of src.glossary) {
              if (!dst.glossary.some((x) => x.id === g.id)) {
                dst.glossary.push({ ...g });
              }
            }
            for (const p of src.pictures) {
              if (!dst.pictures.some((x) => x.id === p.id)) {
                dst.pictures.push(structuredClone(p));
              }
            }
            for (const ex of src.examples) {
              if (!dst.examples.some((x) => x.id === ex.id)) {
                dst.examples.push(structuredClone(ex));
              }
            }
            return draft;
          },
          'Synced Cross-Language Parity',
          `Copied missing items from ${language.toUpperCase()} to ${target.toUpperCase()}`,
          target
        );
        onShowToast(
          `Synced missing items into ${target.toUpperCase()}. Switch to ${target.toUpperCase()} to localize them.`
        );
        break;
      }
      case 'reverify-examples': {
        const base = createDefaultInput(config);
        commitStore(
          (draft) => {
            draft[language].examples = draft[language].examples.map((ex) => {
              const res = calculatePedClassification({ ...base, ...ex.patch }, config);
              return {
                ...ex,
                expectedOutcome: `${CATEGORY_META[res.finalCategory].label} · ${res.equipmentType} · Table ${res.activeTableId} · EN 14276-2 Cat. ${res.en14276Category}`,
              };
            });
            return draft;
          },
          'Auto-Verified Examples',
          `Synced expected PED outcomes in ${language.toUpperCase()}`
        );
        onShowToast('All training example expected outcomes verified against PED engine.');
        break;
      }
      case 'add-example-for-ref': {
        const refObj = config.refrigerants.find((r) => r.id === rec.payload);
        if (!refObj) return;
        const samplePatch: Partial<CalculatorInput> = {
          projectName: `${refObj.label} Training Coil`,
          applicationId: 'evaporator',
          refrigerantId: refObj.id,
          secondaryFluidAir: true,
          psBar: refObj.group === 1 ? 30 : 45,
          headerMaterial: 'Cu',
          headerOdMm: 42,
          headerWallMm: 2,
          headerLengthMm: 1400,
          jointType: 'Brazed',
          useManualTotalVolume: false,
        };
        const res = calculatePedClassification(
          { ...createDefaultInput(config), ...samplePatch },
          config
        );
        setExampleEditor({
          open: true,
          item: {
            id: `ex-${Date.now()}`,
            title: `Example — ${refObj.label} Coil (${CATEGORY_META[res.finalCategory].shortLabel})`,
            expectedOutcome: `${CATEGORY_META[res.finalCategory].label} · ${res.equipmentType} · Table ${res.activeTableId} · EN 14276-2 Cat. ${res.en14276Category}`,
            scenario: `Air-cooled coil operating with ${refObj.label} (PED Group ${refObj.group}, ${refObj.safetyClass}) at PS = ${samplePatch.psBar} bar.`,
            keyTakeaway: `Demonstrates how ${refObj.label} maps to Annex II Table ${res.activeTableId} (${res.equipmentType}) and ${res.pressureTestTitle}.`,
            patch: samplePatch,
          },
        });
        break;
      }
      case 'open-pictures':
        setSubTab('pictures');
        break;
      case 'open-animations':
        setSubTab('animations');
        break;
      case 'open-glossary':
        setSubTab('glossary');
        break;
    }
  };

  // Studio Backup / Reset / Passcode
  const handleExportHelpJson = () => {
    const blob = new Blob([JSON.stringify(store, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ped-help-multilingual-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    onShowToast('Exported complete 4-language Help library JSON.');
  };

  const handleImportHelpJson = (jsonText: string) => {
    try {
      const parsed = JSON.parse(jsonText) as Partial<EditableHelpStore>;
      if (!parsed.en || !parsed.it || !parsed.pl || !parsed.cs) {
        onShowToast('Invalid Help JSON: expected en, it, pl, and cs language sections.');
        return;
      }
      commitStore(
        () => parsed as EditableHelpStore,
        'Imported Help JSON',
        'Restored all 4 languages from JSON file',
        'ALL'
      );
      onShowToast('Imported 4-language Help library successfully.');
    } catch {
      onShowToast('Could not parse Help JSON file.');
    }
  };

  const handleResetLanguage = (lang: HelpLang) => {
    const fresh = createDefaultHelpStore();
    commitStore(
      (draft) => {
        draft[lang] = fresh[lang];
        return draft;
      },
      'Reset Language',
      `Restored ${lang.toUpperCase()} to factory defaults`,
      lang
    );
    onShowToast(`Restored ${lang.toUpperCase()} Help content to defaults.`);
  };

  const handleResetAllLanguages = () => {
    commitStore(
      () => createDefaultHelpStore(),
      'Factory Reset',
      'Restored all 4 languages to factory defaults',
      'ALL'
    );
    onShowToast('Restored all 4 Help languages to factory defaults.');
  };

  // Large Document / Media Attachments CRUD
  const handleSaveAttachment = (att: HelpAttachment, cloneAll: boolean) => {
    const isEdit = Boolean(attachmentEditor.item);
    commitStore(
      (draft) => {
        const langs: HelpLang[] = cloneAll ? ['en', 'it', 'pl', 'cs'] : [language];
        for (const l of langs) {
          const list = draft[l].attachments ?? [];
          const exists = list.some((a) => a.id === att.id);
          draft[l].attachments = exists
            ? list.map((a) => (a.id === att.id ? att : a))
            : [att, ...list];
        }
        return draft;
      },
      isEdit ? 'Edited Attachment' : 'Uploaded Attachment',
      `"${att.title}" (${att.fileName})`,
      cloneAll ? 'ALL' : language
    );
    setAttachmentEditor({ open: false, item: null });
    onShowToast(`Saved "${att.title}" to Firebase Cloud.`);
  };

  const handleDeleteAttachment = (att: HelpAttachment) => {
    commitStore(
      (draft) => {
        draft[language].attachments = (draft[language].attachments ?? []).filter(
          (a) => a.id !== att.id
        );
        return draft;
      },
      'Deleted Attachment',
      `"${att.title}"`
    );
    onShowToast(`Removed "${att.title}".`);
  };

  if (!isOpen) return null;

  const hiddenAnimIds = new Set(content.hiddenAnimationIds ?? []);
  const customGifs = content.customGifs ?? [];
  const attachments = content.attachments ?? [];

  return (
    <div
      className="no-print fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-0 sm:p-5"
      role="dialog"
      aria-modal="true"
      aria-labelledby="help-modal-title"
      onClick={onClose}
    >
      <div
        className="bg-[#f4f6f9] sm:border sm:border-slate-300 rounded-none sm:rounded-xl shadow-2xl w-full max-w-6xl h-[100dvh] sm:h-[92vh] flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Modal Header + 4-Language Switcher + ADMIN BUTTON */}
        <div className="bg-[#003366] text-white px-3.5 sm:px-5 py-3 sm:py-4 flex flex-wrap items-center justify-between gap-2.5 sm:gap-3 shrink-0">
          <div className="min-w-0 flex-1">
            <h2 id="help-modal-title" className="text-sm sm:text-lg font-bold tracking-tight truncate sm:whitespace-normal">
              {content.modalTitle}
            </h2>
            <p className="hidden sm:block text-xs text-blue-100 mt-0.5 max-w-2xl">
              {content.modalSubtitle}
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0 w-full sm:w-auto justify-between sm:justify-end">
            <div className="flex items-center gap-2 min-w-0">
              {/* 4-Language Selector (EN / IT / PL / CS) */}
              <div
                className="inline-flex items-center gap-0.5 sm:gap-1 bg-[#002244] p-1 rounded-lg border border-white/15"
                role="group"
                aria-label={content.ui.languageLabel}
              >
                <Globe className="w-3.5 h-3.5 text-blue-200 ml-1.5 mr-0.5 hidden sm:block" />
                {HELP_LANGUAGES.map((lang) => {
                  const active = language === lang.code;
                  return (
                    <button
                      key={lang.code}
                      type="button"
                      onClick={() => onChangeLanguage(lang.code)}
                      className={`px-2 py-1.5 sm:py-1 rounded-md text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                        active
                          ? 'bg-white text-[#003366]'
                          : 'text-blue-100 hover:text-white hover:bg-white/10'
                      }`}
                      title={lang.englishName}
                    >
                      <span className="font-mono">{lang.shortCode}</span>
                      <span className="hidden lg:inline ml-1">{lang.nativeLabel}</span>
                    </button>
                  );
                })}
              </div>

              {/* ADMIN SIGN-IN / ACTIVE ADMIN CONTROLS */}
              {!isAdmin ? (
                <button
                  type="button"
                  onClick={() => setSignInOpen(true)}
                  className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 min-h-[36px] rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-bold transition-colors whitespace-nowrap cursor-pointer"
                  title={`Sign in as ${AUTHORIZED_HELP_ADMIN_EMAIL} for full Help admin control`}
                >
                  <ShieldCheck className="w-3.5 h-3.5" />
                  Admin
                </button>
              ) : (
                <div className="inline-flex items-center gap-1.5 bg-emerald-600/25 border border-emerald-300/40 rounded-lg px-2 py-1 text-xs">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-300 shrink-0" />
                  <span className="font-mono text-[11px] text-emerald-100 hidden md:inline">
                    {AUTHORIZED_HELP_ADMIN_EMAIL}
                  </span>
                  <button
                    type="button"
                    onClick={handleAdminSignOut}
                    className="ml-0.5 inline-flex items-center gap-1 px-2 py-1 rounded bg-white/15 hover:bg-white/25 text-white font-semibold cursor-pointer"
                    title="Sign out of Help Admin"
                  >
                    <LogOut className="w-3 h-3" />
                    <span className="hidden sm:inline">Sign Out</span>
                  </button>
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={onClose}
              className="p-2 min-w-[40px] min-h-[40px] inline-flex items-center justify-center rounded-lg text-blue-100 hover:text-white hover:bg-white/10 transition-colors cursor-pointer shrink-0"
              aria-label={content.ui.closeLabel}
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Admin Mode Quick Action Ribbon (visible only when signed in as housamm81@gmail.com) */}
        {isAdmin && (
          <div className="bg-[#e6eef7] border-b border-[#003366]/20 px-5 py-2 flex flex-wrap items-center justify-between gap-2 text-xs shrink-0">
            <div className="flex flex-wrap items-center gap-2 text-[#003366] font-semibold">
              <span>Admin Cloud Editing ({language.toUpperCase()})</span>
              <span aria-hidden="true" className="text-slate-400">·</span>
              {cloudStatus.syncing ? (
                <span className="inline-flex items-center gap-1 text-[#003366]">
                  <Loader2 className="w-3 h-3 animate-spin" />
                  Syncing to Firebase…
                </span>
              ) : cloudStatus.error ? (
                <span className="inline-flex items-center gap-1 text-red-700">
                  <CloudOff className="w-3 h-3" />
                  Cloud sync error (open Admin Studio)
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 text-emerald-800">
                  <CheckCircle2 className="w-3 h-3" />
                  {cloudStatus.lastSavedAt
                    ? `Saved to Cloud · ${new Date(cloudStatus.lastSavedAt).toLocaleTimeString()}`
                    : 'Connected to Firebase Cloud'}
                </span>
              )}
            </div>
            <div className="flex items-center gap-2">
              {undoStack.length > 0 && (
                <button
                  type="button"
                  onClick={handleUndo}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-white border border-[#003366]/30 text-[#003366] font-semibold hover:bg-slate-50 cursor-pointer"
                >
                  <Undo2 className="w-3 h-3" />
                  Undo ({undoStack.length})
                </button>
              )}
              <button
                type="button"
                onClick={() => setSubTab('admin-studio')}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-[#003366] text-white font-semibold hover:bg-[#0b3d70] cursor-pointer"
              >
                <Sparkles className="w-3 h-3" />
                Admin Studio ({recommendations.length})
              </button>
            </div>
          </div>
        )}

        {/* Section Tabs Bar */}
        <div className="bg-white border-b border-slate-200 px-3.5 sm:px-5 shrink-0 overflow-x-auto no-scrollbar">
          <div className="flex items-center gap-5 sm:gap-6" role="tablist">
            {(
              [
                { id: 'glossary', label: content.tabs.glossary, icon: BookOpen },
                { id: 'pictures', label: content.tabs.pictures, icon: ImageIcon },
                { id: 'animations', label: content.tabs.animations, icon: Film },
                { id: 'examples', label: content.tabs.examples, icon: GraduationCap },
                {
                  id: 'attachments' as HelpSubTab,
                  label:
                    attachments.length > 0
                      ? `${ATTACHMENTS_TAB_LABELS[language]} (${attachments.length})`
                      : ATTACHMENTS_TAB_LABELS[language],
                  icon: FileText,
                },
                ...(isAdmin
                  ? [
                      {
                        id: 'admin-studio' as HelpSubTab,
                        label: `Admin Studio & Cloud Sync`,
                        icon: ShieldCheck,
                      },
                    ]
                  : []),
              ] as {
                id: HelpSubTab;
                label: string;
                icon: React.ComponentType<{ className?: string }>;
              }[]
            ).map((tab) => {
              const Icon = tab.icon;
              const active = subTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setSubTab(tab.id)}
                  className={`relative py-3.5 inline-flex items-center gap-2 text-xs sm:text-sm font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    active ? 'text-[#003366]' : 'text-slate-500 hover:text-slate-800'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{tab.label}</span>
                  {active && (
                    <span className="absolute bottom-0 left-0 right-0 h-[3px] bg-[#003366] rounded-t" />
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 overflow-y-auto overscroll-contain p-3.5 sm:p-6 pb-safe">
          {/* TAB 1: SEARCHABLE GLOSSARY + ADMIN CRUD */}
          {subTab === 'glossary' && (
            <div className="space-y-4">
              <div className="bg-white border border-slate-200 rounded-xl p-3.5 sm:p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
                <div className="relative flex-1 max-w-lg">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder={content.ui.searchPlaceholder}
                    className="w-full pl-9 pr-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-[#003366] focus:ring-1 focus:ring-[#003366]"
                  />
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg border border-slate-200 overflow-x-auto no-scrollbar max-w-full">
                    <button
                      type="button"
                      onClick={() => setGroupFilter('ALL')}
                      className={`px-2.5 py-1.5 min-h-[34px] text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        groupFilter === 'ALL'
                          ? 'bg-[#003366] text-white'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      {content.ui.allGroups}
                    </button>
                    {(
                      [
                        'inputs',
                        'geometry',
                        'classification',
                        'compliance',
                        'workspace',
                      ] as GlossaryGroupId[]
                    ).map((gid) => (
                      <button
                        key={gid}
                        type="button"
                        onClick={() => setGroupFilter(gid)}
                        className={`px-2.5 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                          groupFilter === gid
                            ? 'bg-[#003366] text-white'
                            : 'text-slate-600 hover:text-slate-900'
                        }`}
                      >
                        {content.ui.groups[gid]}
                      </button>
                    ))}
                  </div>

                  {isAdmin && (
                    <button
                      type="button"
                      onClick={() => setGlossaryEditor({ open: true, item: null })}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#003366] text-white text-xs font-semibold hover:bg-[#0b3d70] whitespace-nowrap cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      Add Term
                    </button>
                  )}
                </div>
              </div>

              {filteredGlossary.length === 0 ? (
                <div className="bg-white border border-slate-200 rounded-xl p-10 text-center text-sm text-slate-500">
                  {content.ui.noResults}
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {filteredGlossary.map((item) => {
                    const globalIdx = content.glossary.findIndex((g) => g.id === item.id);
                    return (
                      <article
                        key={item.id}
                        className="bg-white border border-slate-200 rounded-xl p-4 flex flex-col justify-between gap-3"
                      >
                        <div className="space-y-2">
                          <div className="flex items-start justify-between gap-2 border-b border-slate-100 pb-2">
                            <div className="min-w-0">
                              <h3 className="text-sm font-bold text-[#003366] leading-snug">
                                {item.term}
                              </h3>
                              <span className="text-[11px] font-mono font-semibold text-slate-500">
                                {item.code}
                              </span>
                            </div>

                            {isAdmin && (
                              <div className="flex items-center gap-1 shrink-0">
                                <button
                                  type="button"
                                  disabled={globalIdx <= 0}
                                  onClick={() => handleMoveGlossary(item.id, -1)}
                                  className="p-1 rounded border border-slate-200 text-slate-500 hover:text-[#003366] disabled:opacity-30 cursor-pointer"
                                  title="Move up"
                                >
                                  <ArrowUp className="w-3 h-3" />
                                </button>
                                <button
                                  type="button"
                                  disabled={globalIdx >= content.glossary.length - 1}
                                  onClick={() => handleMoveGlossary(item.id, 1)}
                                  className="p-1 rounded border border-slate-200 text-slate-500 hover:text-[#003366] disabled:opacity-30 cursor-pointer"
                                  title="Move down"
                                >
                                  <ArrowDown className="w-3 h-3" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleDuplicateGlossary(item)}
                                  className="p-1 rounded border border-slate-200 text-slate-500 hover:text-[#003366] cursor-pointer"
                                  title="Duplicate term"
                                >
                                  <Copy className="w-3 h-3" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setGlossaryEditor({ open: true, item })}
                                  className="inline-flex items-center gap-1 px-2 py-1 rounded bg-[#e6eef7] text-[#003366] text-[11px] font-semibold hover:bg-[#003366] hover:text-white cursor-pointer"
                                >
                                  <Pencil className="w-3 h-3" />
                                  Edit
                                </button>
                                {deleteConfirmId === item.id ? (
                                  <div className="inline-flex items-center gap-1 bg-red-50 border border-red-300 rounded px-1.5 py-0.5 text-[11px]">
                                    <button
                                      type="button"
                                      onClick={() => handleDeleteGlossary(item)}
                                      className="px-1.5 py-0.5 rounded bg-red-600 text-white font-semibold cursor-pointer"
                                    >
                                      Delete
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => setDeleteConfirmId(null)}
                                      className="text-slate-600 cursor-pointer"
                                    >
                                      Cancel
                                    </button>
                                  </div>
                                ) : (
                                  <button
                                    type="button"
                                    onClick={() => setDeleteConfirmId(item.id)}
                                    className="p-1 rounded border border-red-200 bg-red-50 text-red-700 hover:bg-red-100 cursor-pointer"
                                    title="Delete term"
                                  >
                                    <Trash2 className="w-3 h-3" />
                                  </button>
                                )}
                              </div>
                            )}
                          </div>
                          <p className="text-xs text-slate-700 leading-relaxed">
                            {item.meaning}
                          </p>
                        </div>

                        <div className="space-y-2 pt-2 border-t border-slate-100 text-xs">
                          {item.ruleOrFormula && (
                            <div className="bg-slate-50 border border-slate-200/80 rounded-lg p-2.5">
                              <div className="text-[11px] font-bold text-[#003366]">
                                {content.ui.formulaLabel}
                              </div>
                              <p className="text-slate-700 mt-0.5 leading-relaxed">
                                {item.ruleOrFormula}
                              </p>
                            </div>
                          )}

                          {item.example && (
                            <div className="bg-[#f2f6fb] border border-[#003366]/15 rounded-lg p-2.5">
                              <div className="text-[11px] font-bold text-[#0b3d70]">
                                {content.ui.exampleLabel}
                              </div>
                              <p className="text-slate-700 mt-0.5 leading-relaxed">
                                {item.example}
                              </p>
                            </div>
                          )}
                        </div>
                      </article>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* TAB 2: ANNOTATED TECHNICAL PICTURES + ADMIN CRUD */}
          {subTab === 'pictures' && (
            <div className="space-y-4">
              {isAdmin && (
                <div className="bg-white border border-slate-200 rounded-xl p-4 flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <div className="text-sm font-bold text-[#003366]">
                      Manage Technical Pictures &amp; Callout Pins ({content.pictures.length})
                    </div>
                    <p className="text-xs text-slate-500">
                      Upload custom engineering drawings or photos, position numbered callouts visually, or reorder figures.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setPictureEditor({ open: true, item: null })}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#003366] text-white text-xs font-semibold hover:bg-[#0b3d70] cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Add Technical Picture
                  </button>
                </div>
              )}

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                {content.pictures.map((pic, idx) => (
                  <HelpAnnotatedPicture
                    key={`${language}-${pic.id}`}
                    guide={pic}
                    clickHint={content.ui.clickCalloutHint}
                    adminMode={isAdmin}
                    canMoveUp={idx > 0}
                    canMoveDown={idx < content.pictures.length - 1}
                    onEdit={() => setPictureEditor({ open: true, item: pic })}
                    onDelete={() => handleDeletePicture(pic)}
                    onMoveUp={() => handleMovePicture(idx, -1)}
                    onMoveDown={() => handleMovePicture(idx, 1)}
                  />
                ))}
              </div>
            </div>
          )}

          {/* TAB 3: ANIMATED GUIDES & CUSTOM GIFS + ADMIN CRUD */}
          {subTab === 'animations' && (
            <div className="space-y-4">
              {isAdmin && (
                <div className="bg-white border border-slate-200 rounded-xl p-4 flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <div className="text-sm font-bold text-[#003366]">
                      Manage Animated Loops &amp; Custom GIF Uploads
                    </div>
                    <p className="text-xs text-slate-500">
                      Edit localized labels on the built-in interactive animations, hide/show items, or upload your own animated GIFs.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setCustomGifEditor({ open: true, item: null })}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#003366] text-white text-xs font-semibold hover:bg-[#0b3d70] cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Upload / Add Custom GIF
                  </button>
                </div>
              )}

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                {/* Custom Uploaded GIF Guides */}
                {customGifs
                  .filter((gif) => isAdmin || !gif.hidden)
                  .map((gif) => (
                    <HelpCustomGifCard
                      key={`${language}-${gif.id}`}
                      gif={gif}
                      adminMode={isAdmin}
                      onEdit={() => setCustomGifEditor({ open: true, item: gif })}
                      onToggleHidden={() => handleToggleCustomGifHidden(gif.id)}
                      onDelete={() => handleDeleteCustomGif(gif)}
                    />
                  ))}

                {/* Built-in Interactive Looping Diagrams */}
                {content.animations
                  .filter((anim) => isAdmin || !hiddenAnimIds.has(anim.id))
                  .map((anim) => (
                    <HelpAnimatedCard
                      key={`${language}-${anim.id}`}
                      anim={anim}
                      playLabel={content.ui.playLabel}
                      pauseLabel={content.ui.pauseLabel}
                      stepLabel={content.ui.stepLabel}
                      animatedLoopTag={content.ui.animatedLoopTag}
                      adminMode={isAdmin}
                      isHidden={hiddenAnimIds.has(anim.id)}
                      onEdit={() => setBuiltinAnimEditor(anim)}
                      onToggleHidden={() => handleToggleBuiltinAnimHidden(anim.id)}
                    />
                  ))}
              </div>
            </div>
          )}

          {/* TAB 4: WORKED TRAINING EXAMPLES + ADMIN CRUD */}
          {subTab === 'examples' && (
            <div className="space-y-4">
              {isAdmin && (
                <div className="bg-white border border-slate-200 rounded-xl p-4 flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <div className="text-sm font-bold text-[#003366]">
                      Manage Worked Training Examples ({content.examples.length})
                    </div>
                    <p className="text-xs text-slate-500">
                      Create new training cases from scratch or capture your current Calculator inputs in one click.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setExampleEditor({ open: true, item: null })}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#003366] text-white text-xs font-semibold hover:bg-[#0b3d70] cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Add Training Example
                  </button>
                </div>
              )}

              {content.examples.map((ex, idx) => (
                <div
                  key={ex.id}
                  className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
                >
                  <div className="space-y-2.5 flex-1 min-w-0">
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <h3 className="text-sm sm:text-base font-bold text-[#003366]">
                        {ex.title}
                      </h3>
                      <span className="text-xs font-mono font-semibold text-emerald-800">
                        {content.ui.expectedResultLabel}: {ex.expectedOutcome}
                      </span>
                    </div>

                    <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                      {ex.scenario}
                    </p>

                    <div className="p-3 rounded-lg bg-[#f2f6fb] border border-[#003366]/15 text-xs text-slate-700 leading-relaxed">
                      <strong className="text-[#003366]">{content.ui.takeawayLabel}:</strong>{' '}
                      {ex.keyTakeaway}
                    </div>
                  </div>

                  <div className="flex flex-col gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => onLoadExample(ex)}
                      className="w-full lg:w-auto inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-[#003366] hover:bg-[#0b3d70] text-white text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer"
                    >
                      <ArrowUpRight className="w-4 h-4" />
                      {content.ui.tryInCalculator}
                    </button>

                    {isAdmin && (
                      <div className="flex items-center justify-end gap-1">
                        <button
                          type="button"
                          disabled={idx === 0}
                          onClick={() => handleMoveExample(idx, -1)}
                          className="p-1.5 rounded border border-slate-200 text-slate-500 hover:text-[#003366] disabled:opacity-30 cursor-pointer"
                          title="Move up"
                        >
                          <ArrowUp className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          disabled={idx === content.examples.length - 1}
                          onClick={() => handleMoveExample(idx, 1)}
                          className="p-1.5 rounded border border-slate-200 text-slate-500 hover:text-[#003366] disabled:opacity-30 cursor-pointer"
                          title="Move down"
                        >
                          <ArrowDown className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDuplicateExample(ex)}
                          className="p-1.5 rounded border border-slate-200 text-slate-500 hover:text-[#003366] cursor-pointer"
                          title="Duplicate example"
                        >
                          <Copy className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setExampleEditor({ open: true, item: ex })}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded bg-[#e6eef7] text-[#003366] text-xs font-semibold hover:bg-[#003366] hover:text-white cursor-pointer"
                        >
                          <Pencil className="w-3 h-3" />
                          Edit
                        </button>
                        {deleteConfirmId === ex.id ? (
                          <div className="inline-flex items-center gap-1 bg-red-50 border border-red-300 rounded px-1.5 py-1 text-[11px]">
                            <button
                              type="button"
                              onClick={() => handleDeleteExample(ex)}
                              className="px-1.5 py-0.5 rounded bg-red-600 text-white font-semibold cursor-pointer"
                            >
                              Delete
                            </button>
                            <button
                              type="button"
                              onClick={() => setDeleteConfirmId(null)}
                              className="text-slate-600 cursor-pointer"
                            >
                              Cancel
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setDeleteConfirmId(ex.id)}
                            className="p-1.5 rounded border border-red-200 bg-red-50 text-red-700 hover:bg-red-100 cursor-pointer"
                            title="Delete example"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* TAB 5: DOCUMENTS & LARGE FILES LIBRARY (PDFs, Videos, Manuals, Drawings) */}
          {subTab === 'attachments' && (
            <div className="space-y-4">
              <div className="bg-white border border-slate-200 rounded-xl p-4 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <div className="text-sm font-bold text-[#003366] flex items-center gap-2">
                    <Cloud className="w-4 h-4 text-[#003366]" />
                    {ATTACHMENTS_TAB_LABELS[language]} ({attachments.length})
                  </div>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Cloud-hosted PED / EN standards, engineering manuals, technical drawings, and training videos (up to 100 MB per file).
                  </p>
                </div>
                {isAdmin && (
                  <button
                    type="button"
                    onClick={() => setAttachmentEditor({ open: true, item: null })}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#003366] text-white text-xs font-semibold hover:bg-[#0b3d70] cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Upload Large File (PDF / Video / Image)
                  </button>
                )}
              </div>

              {attachments.length === 0 ? (
                <div className="bg-white border border-slate-200 rounded-xl p-10 text-center space-y-2">
                  <FileText className="w-8 h-8 text-slate-300 mx-auto" />
                  <p className="text-sm font-semibold text-slate-700">
                    No uploaded documents or media files in {language.toUpperCase()} yet.
                  </p>
                  <p className="text-xs text-slate-500 max-w-md mx-auto">
                    {isAdmin
                      ? 'Click "Upload Large File" above to upload PDFs, standards extracts, high-resolution drawings, or MP4/WebM training clips to Firebase Cloud.'
                      : 'Sign in as administrator to upload shared PDFs, manuals, and training videos for your team.'}
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                  {attachments.map((att) => (
                    <HelpAttachmentCard
                      key={`${language}-${att.id}`}
                      attachment={att}
                      adminMode={isAdmin}
                      onEdit={() => setAttachmentEditor({ open: true, item: att })}
                      onDelete={() => handleDeleteAttachment(att)}
                    />
                  ))}
                </div>
              )}
            </div>
          )}

          {/* TAB 6 (ADMIN ONLY): ADMIN STUDIO & CLOUD SYNC */}
          {subTab === 'admin-studio' && isAdmin && (
            <HelpAdminStudioTab
              store={store}
              activeLang={language}
              recommendations={recommendations}
              auditLog={auditLog}
              undoCount={undoStack.length}
              cloudStatus={cloudStatus}
              onSyncAllToCloud={handleSyncAllToCloud}
              onUndo={handleUndo}
              onRunRecommendation={handleRunRecommendation}
              onUpdateHeaderMeta={(title, subtitle) => {
                commitStore(
                  (draft) => {
                    if (title) draft[language].modalTitle = title;
                    draft[language].modalSubtitle = subtitle;
                    return draft;
                  },
                  'Updated Help Header',
                  `"${title}"`
                );
                onShowToast(`Saved ${language.toUpperCase()} Help header copy to Firebase Cloud.`);
              }}
              onExportJson={handleExportHelpJson}
              onImportJson={handleImportHelpJson}
              onResetLanguage={handleResetLanguage}
              onResetAllLanguages={handleResetAllLanguages}
              onSelectLanguage={onChangeLanguage}
            />
          )}
        </div>
      </div>

      {/* NESTED ADMIN MODALS */}
      <HelpAdminSignInModal
        isOpen={signInOpen}
        onSuccess={handleAdminSignInSuccess}
        onClose={() => setSignInOpen(false)}
      />

      {glossaryEditor.open && (
        <GlossaryEditorModal
          initial={glossaryEditor.item}
          onSave={handleSaveGlossary}
          onClose={() => setGlossaryEditor({ open: false, item: null })}
        />
      )}

      {pictureEditor.open && (
        <PictureEditorModal
          initial={pictureEditor.item}
          onSave={handleSavePicture}
          onClose={() => setPictureEditor({ open: false, item: null })}
        />
      )}

      {builtinAnimEditor && (
        <BuiltinAnimEditorModal
          initial={builtinAnimEditor}
          onSave={handleSaveBuiltinAnim}
          onClose={() => setBuiltinAnimEditor(null)}
        />
      )}

      {customGifEditor.open && (
        <CustomGifEditorModal
          initial={customGifEditor.item}
          onSave={handleSaveCustomGif}
          onClose={() => setCustomGifEditor({ open: false, item: null })}
        />
      )}

      {exampleEditor.open && (
        <ExampleEditorModal
          initial={exampleEditor.item}
          config={config}
          currentCalculatorInput={currentCalculatorInput}
          onSave={handleSaveExample}
          onClose={() => setExampleEditor({ open: false, item: null })}
        />
      )}

      {attachmentEditor.open && (
        <AttachmentEditorModal
          initial={attachmentEditor.item}
          onSave={handleSaveAttachment}
          onClose={() => setAttachmentEditor({ open: false, item: null })}
        />
      )}
    </div>
  );
};
