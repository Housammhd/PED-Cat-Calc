import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  Check,
  CheckCircle2,
  Cloud,
  CloudOff,
  Database,
  Download,
  Loader2,
  LogOut,
  Pencil,
  Play,
  Plus,
  RotateCcw,
  Save,
  Settings,
  ShieldCheck,
  Trash2,
  Undo2,
  Upload,
  Users,
  X,
} from 'lucide-react';
import { useFirebaseAuth } from '../contexts/FirebaseAuthContext';
import { DEFAULT_CONFIG } from '../data/defaults';
import { AUTHORIZED_ADMIN_EMAIL, FIREBASE_PROJECT_ID } from '../firebase';
import {
  AppConfig,
  FluidGroup,
  FluidState,
  HeaderMaterial,
  JointType,
  SharedDatabaseRecord,
} from '../types/ped';
import { CloudSaveResult } from '../utils/cloudSync';
import { AdminDatabaseTab, AdminDesignersTab } from './AdminDatabaseTab';

interface AdminSettingsViewProps {
  config: AppConfig;
  cloudMeta: {
    source: 'cloud' | 'local' | 'default';
    updatedAt?: string;
    updatedBy?: string;
    loadError?: string;
  };
  onSaveConfigToCloud: (nextConfig: AppConfig) => Promise<CloudSaveResult>;
  onApplyDefaultsToCalculator: (nextConfig: AppConfig) => void;
  onLoadFromDatabase?: (record: SharedDatabaseRecord) => void;
  onShowToast: (message: string) => void;
}

type AdminSubTab = 'database' | 'config' | 'designers';

export const AdminSettingsView: React.FC<AdminSettingsViewProps> = ({
  config,
  cloudMeta,
  onSaveConfigToCloud,
  onApplyDefaultsToCalculator,
  onLoadFromDatabase,
  onShowToast,
}) => {
  const {
    user,
    authReady,
    isAdmin,
    isSigningIn,
    authError,
    signInWithGoogle,
    signOutAdmin,
  } = useFirebaseAuth();

  const [adminSubTab, setAdminSubTab] = useState<AdminSubTab>('database');

  // Draft editing state (explicit Save to Cloud with live feedback)
  const [draft, setDraft] = useState<AppConfig>(() => structuredClone(config));
  const [isSaving, setIsSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [lastSavedAt, setLastSavedAt] = useState<string | undefined>(
    cloudMeta.updatedAt
  );

  // Sync draft when remote config loads from Firestore and user has no unsaved local edits
  const hasUnsavedChanges = useMemo(
    () =>
      JSON.stringify({
        applications: draft.applications,
        refrigerants: draft.refrigerants,
        defaults: draft.defaults,
      }) !==
      JSON.stringify({
        applications: config.applications,
        refrigerants: config.refrigerants,
        defaults: config.defaults,
      }),
    [draft, config]
  );

  useEffect(() => {
    if (!hasUnsavedChanges) {
      setDraft(structuredClone(config));
    }
  }, [config]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (cloudMeta.updatedAt) {
      setLastSavedAt(cloudMeta.updatedAt);
    }
  }, [cloudMeta.updatedAt]);

  // New application form state
  const [newAppLabel, setNewAppLabel] = useState('');
  const [newAppState, setNewAppState] = useState<FluidState>('GAS');
  const [newAppPiping, setNewAppPiping] = useState(true);
  const [editingAppId, setEditingAppId] = useState<string | null>(null);
  const [editAppLabel, setEditAppLabel] = useState('');
  const [editAppState, setEditAppState] = useState<FluidState>('GAS');
  const [editAppPiping, setEditAppPiping] = useState(true);

  // New refrigerant form state
  const [newRefLabel, setNewRefLabel] = useState('');
  const [newRefGroup, setNewRefGroup] = useState<FluidGroup>(2);
  const [newRefClass, setNewRefClass] = useState('A1');
  const [editingRefId, setEditingRefId] = useState<string | null>(null);
  const [editRefLabel, setEditRefLabel] = useState('');
  const [editRefGroup, setEditRefGroup] = useState<FluidGroup>(2);
  const [editRefClass, setEditRefClass] = useState('A1');

  const [confirmReset, setConfirmReset] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const commitSaveToCloud = async (
    targetConfig: AppConfig,
    successToast?: string
  ) => {
    setSaveError(null);
    setIsSaving(true);
    try {
      const res = await onSaveConfigToCloud(targetConfig);
      if (res.ok) {
        setLastSavedAt(res.updatedAt || new Date().toISOString());
        setDraft(structuredClone(targetConfig));
        onShowToast(
          successToast ||
            'Admin Settings saved to Firebase Cloud (ped-cat-calc).'
        );
      } else {
        setSaveError(res.error || 'Could not save Admin Settings to Firebase.');
      }
    } finally {
      setIsSaving(false);
    }
  };

  const handleSaveDraft = () => {
    void commitSaveToCloud(draft);
  };

  const handleDiscardDraft = () => {
    setDraft(structuredClone(config));
    setSaveError(null);
    onShowToast('Reverted unsaved Admin Settings edits.');
  };

  const handleAddApplication = (e: React.FormEvent) => {
    e.preventDefault();
    const label = newAppLabel.trim();
    if (!label) return;
    const id = `app-${Date.now()}`;
    setDraft((prev) => ({
      ...prev,
      applications: [
        ...prev.applications,
        {
          id,
          label,
          fluidState: newAppState,
          pipingEligible: newAppPiping,
          notes: 'Custom engineering application',
        },
      ],
    }));
    setNewAppLabel('');
    setSaveError(null);
  };

  const handleSaveAppEdit = (id: string) => {
    const label = editAppLabel.trim();
    if (!label) return;
    setDraft((prev) => ({
      ...prev,
      applications: prev.applications.map((a) =>
        a.id === id
          ? {
              ...a,
              label,
              fluidState: editAppState,
              pipingEligible: editAppPiping,
            }
          : a
      ),
    }));
    setEditingAppId(null);
  };

  const handleDeleteApplication = (id: string) => {
    if (draft.applications.length <= 1) {
      onShowToast('At least one application must remain.');
      return;
    }
    const nextApps = draft.applications.filter((a) => a.id !== id);
    const nextDefaultApp =
      draft.defaults.applicationId === id
        ? nextApps[0].id
        : draft.defaults.applicationId;
    setDraft((prev) => ({
      ...prev,
      applications: nextApps,
      defaults: { ...prev.defaults, applicationId: nextDefaultApp },
    }));
  };

  const handleAddRefrigerant = (e: React.FormEvent) => {
    e.preventDefault();
    const label = newRefLabel.trim();
    if (!label) return;
    const id = `ref-${Date.now()}`;
    setDraft((prev) => ({
      ...prev,
      refrigerants: [
        ...prev.refrigerants,
        {
          id,
          label,
          group: newRefGroup,
          safetyClass: newRefClass.trim() || (newRefGroup === 1 ? 'A2L' : 'A1'),
          hazardNote:
            newRefGroup === 1
              ? 'Group 1 — Flammable/Toxic fluid'
              : 'Group 2 — Non-flammable/Non-toxic fluid',
        },
      ],
    }));
    setNewRefLabel('');
    setSaveError(null);
  };

  const handleSaveRefEdit = (id: string) => {
    const label = editRefLabel.trim();
    if (!label) return;
    setDraft((prev) => ({
      ...prev,
      refrigerants: prev.refrigerants.map((r) =>
        r.id === id
          ? {
              ...r,
              label,
              group: editRefGroup,
              safetyClass:
                editRefClass.trim() || (editRefGroup === 1 ? 'A2L' : 'A1'),
              hazardNote:
                editRefGroup === 1
                  ? 'Group 1 — Flammable/Toxic fluid'
                  : 'Group 2 — Non-flammable/Non-toxic fluid',
            }
          : r
      ),
    }));
    setEditingRefId(null);
  };

  const handleDeleteRefrigerant = (id: string) => {
    if (draft.refrigerants.length <= 1) {
      onShowToast('At least one refrigerant must remain.');
      return;
    }
    const nextRefs = draft.refrigerants.filter((r) => r.id !== id);
    const nextDefaultRef =
      draft.defaults.refrigerantId === id
        ? nextRefs[0].id
        : draft.defaults.refrigerantId;
    setDraft((prev) => ({
      ...prev,
      refrigerants: nextRefs,
      defaults: { ...prev.defaults, refrigerantId: nextDefaultRef },
    }));
  };

  const handleExportConfig = () => {
    const blob = new Blob([JSON.stringify(draft, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ped-calculator-config-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    onShowToast('Configuration JSON exported.');
  };

  const handleImportConfig = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result)) as AppConfig;
        if (
          !parsed ||
          !Array.isArray(parsed.applications) ||
          !Array.isArray(parsed.refrigerants) ||
          !parsed.defaults
        ) {
          onShowToast('Invalid configuration JSON structure.');
          return;
        }
        const merged: AppConfig = {
          ...DEFAULT_CONFIG,
          ...parsed,
          defaults: { ...DEFAULT_CONFIG.defaults, ...parsed.defaults },
        };
        setDraft(merged);
        void commitSaveToCloud(
          merged,
          'Imported JSON and saved configuration to Firebase Cloud.'
        );
      } catch {
        onShowToast('Could not parse JSON file. Check formatting.');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  // =========================================================================
  // LOCKED STATE: UNIFIED GOOGLE SIGN-IN GATE
  // =========================================================================
  if (!isAdmin) {
    return (
      <div className="max-w-md mx-auto my-8 bg-white border border-slate-200 rounded-xl shadow-xs p-6 space-y-4">
        <div className="flex items-center gap-3 pb-4 border-b border-slate-200">
          <div className="w-10 h-10 rounded-lg bg-[#e6eef7] text-[#003366] flex items-center justify-center shrink-0">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-base font-bold text-[#003366]">
              Admin Settings — Google Sign-In
            </h1>
            <p className="text-xs text-slate-500">
              Cloud-synced configuration for project{' '}
              <span className="font-mono font-semibold">{FIREBASE_PROJECT_ID}</span>
            </p>
          </div>
        </div>

        <div className="p-3 rounded-lg bg-[#f2f6fb] border border-[#003366]/15 text-xs text-slate-700 space-y-1">
          <div>
            Authorized admin account:{' '}
            <strong className="font-mono text-[#003366]">
              {AUTHORIZED_ADMIN_EMAIL}
            </strong>
          </div>
          <p className="text-[11px] text-slate-600 leading-relaxed">
            Signing in once unlocks both <strong>Admin Settings</strong> and{' '}
            <strong>Help Center Admin Studio</strong> across all tabs, and saves every change to Firebase Cloud so GitHub Pages visitors see updates automatically.
          </p>
        </div>

        {authError && (
          <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700 flex items-start gap-2">
            <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
            <span className="leading-relaxed">{authError}</span>
          </div>
        )}

        <button
          type="button"
          disabled={!authReady || isSigningIn}
          onClick={() => void signInWithGoogle()}
          className="w-full inline-flex items-center justify-center gap-2.5 px-4 py-2.5 text-sm font-semibold text-white bg-[#003366] hover:bg-[#0b3d70] disabled:opacity-60 rounded-lg transition-colors cursor-pointer"
        >
          {isSigningIn || !authReady ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              {!authReady ? 'Checking session…' : 'Opening Google Sign-In…'}
            </>
          ) : (
            <>
              <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                <path
                  fill="#ffffff"
                  d="M21.35 11.1h-9.18v2.98h5.27c-.23 1.46-1.69 4.28-5.27 4.28-3.17 0-5.76-2.63-5.76-5.86s2.59-5.86 5.76-5.86c1.81 0 3.02.77 3.71 1.43l2.53-2.44C16.79 4.1 14.69 3.2 12.17 3.2 7.21 3.2 3.2 7.21 3.2 12.5s4.01 9.3 8.97 9.3c5.18 0 8.61-3.64 8.61-8.77 0-.59-.07-1.26-.16-1.93z"
                />
              </svg>
              Sign in with Google
            </>
          )}
        </button>
      </div>
    );
  }

  // =========================================================================
  // UNLOCKED ADMIN WORKSPACE (Database Manager + Config + Designers)
  // =========================================================================
  return (
    <div className="space-y-5">
      {/* Admin Top Sub-Navigation Bar */}
      <div className="bg-white border border-slate-200 rounded-xl shadow-xs px-4 py-3 flex flex-wrap items-center justify-between gap-3">
        <div
          className="inline-flex flex-wrap items-center gap-1.5 p-1 bg-slate-100 border border-slate-200 rounded-lg"
          role="tablist"
          aria-label="Admin sections"
        >
          {(
            [
              { id: 'database', label: 'Submitted Database', icon: Database },
              { id: 'config', label: 'Configuration & Dropdowns', icon: Settings },
              { id: 'designers', label: 'Registered Designers', icon: Users },
            ] as {
              id: AdminSubTab;
              label: string;
              icon: React.ComponentType<{ className?: string }>;
            }[]
          ).map((tab) => {
            const Icon = tab.icon;
            const active = adminSubTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setAdminSubTab(tab.id)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                  active
                    ? 'bg-[#003366] text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                {tab.label}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-2.5 text-xs">
          <span className="hidden sm:inline text-slate-500">
            Admin:{' '}
            <strong className="font-mono text-[#003366]">
              {user?.email || AUTHORIZED_ADMIN_EMAIL}
            </strong>
          </span>
          <button
            type="button"
            onClick={() => void signOutAdmin()}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            Sign Out
          </button>
        </div>
      </div>

      {adminSubTab === 'database' && (
        <AdminDatabaseTab
          config={config}
          onLoadInCalculator={onLoadFromDatabase}
          onShowToast={onShowToast}
        />
      )}

      {adminSubTab === 'designers' && (
        <AdminDesignersTab onShowToast={onShowToast} />
      )}

      {adminSubTab === 'config' && (
        <div className="space-y-5">
      {/* Header & Live Cloud Save Bar */}
      <div className="bg-white border border-slate-200 rounded-xl shadow-xs p-5 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-lg font-bold text-[#003366]">
                Admin Configuration &amp; Dropdown Lists
              </h1>
              {isSaving ? (
                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md text-[11px] font-semibold bg-blue-50 text-[#003366] border border-blue-200">
                  <Loader2 className="w-3 h-3 animate-spin" />
                  Saving to Cloud…
                </span>
              ) : hasUnsavedChanges ? (
                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md text-[11px] font-semibold bg-amber-50 text-amber-800 border border-amber-300">
                  Unsaved changes
                </span>
              ) : (
                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md text-[11px] font-semibold bg-emerald-50 text-emerald-800 border border-emerald-200">
                  <CheckCircle2 className="w-3 h-3" />
                  {lastSavedAt
                    ? `Saved to Cloud · ${new Date(lastSavedAt).toLocaleTimeString()}`
                    : 'Synced with Firebase'}
                </span>
              )}
            </div>
            <p className="text-xs text-slate-500">
              Signed in as{' '}
              <strong className="font-mono text-[#003366]">
                {user?.email || AUTHORIZED_ADMIN_EMAIL}
              </strong>{' '}
              · Edit defaults, applications, or refrigerants below, then click{' '}
              <strong>Save to Cloud</strong> to publish for all users.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {hasUnsavedChanges && (
              <button
                type="button"
                disabled={isSaving}
                onClick={handleDiscardDraft}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 cursor-pointer"
              >
                <Undo2 className="w-3.5 h-3.5" />
                Discard
              </button>
            )}

            <button
              type="button"
              disabled={!hasUnsavedChanges || isSaving}
              onClick={handleSaveDraft}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#003366] hover:bg-[#0b3d70] disabled:opacity-45 disabled:cursor-not-allowed rounded-lg shadow-xs transition-colors cursor-pointer"
            >
              {isSaving ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Save className="w-3.5 h-3.5" />
              )}
              Save to Cloud
            </button>

            <button
              type="button"
              onClick={() => {
                onApplyDefaultsToCalculator(draft);
              }}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-[#003366] bg-[#e6eef7] border border-[#003366]/25 rounded-lg hover:bg-[#d8e6f4] cursor-pointer"
              title="Apply these default values immediately to the live Calculator workspace"
            >
              <Play className="w-3.5 h-3.5" />
              Apply Defaults to Calculator
            </button>

            <button
              type="button"
              onClick={() => void signOutAdmin()}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              Sign Out
            </button>
          </div>
        </div>

        {/* Secondary Toolbar: Export / Import / Factory Defaults */}
        <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleExportConfig}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#003366] bg-white border border-slate-300 rounded-lg hover:bg-slate-50 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              Export Config JSON
            </button>

            <input
              ref={fileInputRef}
              type="file"
              accept="application/json,.json"
              onChange={handleImportConfig}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#003366] bg-white border border-slate-300 rounded-lg hover:bg-slate-50 cursor-pointer"
            >
              <Upload className="w-3.5 h-3.5" />
              Import Config JSON
            </button>
          </div>

          {!confirmReset ? (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-red-700 bg-red-50 border border-red-200 rounded-lg hover:bg-red-100 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Factory Defaults
            </button>
          ) : (
            <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-red-50 border border-red-300 rounded-lg text-xs">
              <span className="font-semibold text-red-800">
                Restore factory defaults &amp; save to cloud?
              </span>
              <button
                type="button"
                disabled={isSaving}
                onClick={() => {
                  setConfirmReset(false);
                  void commitSaveToCloud(
                    DEFAULT_CONFIG,
                    'Factory defaults restored and saved to Firebase Cloud.'
                  );
                }}
                className="px-2 py-0.5 rounded bg-red-600 text-white font-semibold cursor-pointer"
              >
                Confirm
              </button>
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="px-2 py-0.5 rounded bg-white border border-slate-300 text-slate-700 cursor-pointer"
              >
                Cancel
              </button>
            </div>
          )}
        </div>

        {/* Live Cloud Error Banner (never fails silently!) */}
        {(saveError || cloudMeta.loadError) && (
          <div className="p-3.5 rounded-lg bg-red-50 border border-red-200 text-xs text-red-800 flex items-start gap-2.5">
            <CloudOff className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
            <div className="space-y-1">
              <div className="font-bold">Firebase Cloud Sync Notice</div>
              <p className="leading-relaxed">{saveError || cloudMeta.loadError}</p>
            </div>
          </div>
        )}
      </div>

      {/* Default Parameter Values + Cloud Sync Status */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="lg:col-span-2 bg-white border border-slate-200 rounded-xl shadow-xs p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-slate-100">
            <h2 className="text-sm font-bold text-[#003366]">
              Default Calculator Values
            </h2>
            <span className="text-[11px] text-slate-500">
              Loaded automatically for new sessions &amp; when clicking Reset
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3.5 text-xs">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                Default PS [bar]
              </label>
              <input
                type="number"
                step="0.5"
                value={draft.defaults.psBar}
                onChange={(e) =>
                  setDraft((prev) => ({
                    ...prev,
                    defaults: {
                      ...prev.defaults,
                      psBar: parseFloat(e.target.value) || 0,
                    },
                  }))
                }
                className="w-full px-3 py-2 border border-slate-300 rounded-md font-mono"
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                Default Cu OD [mm]
              </label>
              <input
                type="number"
                step="0.01"
                value={draft.defaults.headerOdMm}
                onChange={(e) =>
                  setDraft((prev) => ({
                    ...prev,
                    defaults: {
                      ...prev.defaults,
                      headerOdMm: parseFloat(e.target.value) || 0,
                    },
                  }))
                }
                className="w-full px-3 py-2 border border-slate-300 rounded-md font-mono"
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                Default Cu Wall [mm]
              </label>
              <input
                type="number"
                step="0.1"
                value={draft.defaults.headerWallMm}
                onChange={(e) =>
                  setDraft((prev) => ({
                    ...prev,
                    defaults: {
                      ...prev.defaults,
                      headerWallMm: parseFloat(e.target.value) || 0,
                    },
                  }))
                }
                className="w-full px-3 py-2 border border-slate-300 rounded-md font-mono"
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                Default Header Length [mm]
              </label>
              <input
                type="number"
                step="50"
                value={draft.defaults.headerLengthMm}
                onChange={(e) =>
                  setDraft((prev) => ({
                    ...prev,
                    defaults: {
                      ...prev.defaults,
                      headerLengthMm: parseFloat(e.target.value) || 0,
                    },
                  }))
                }
                className="w-full px-3 py-2 border border-slate-300 rounded-md font-mono"
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                Default Material
              </label>
              <select
                value={draft.defaults.headerMaterial}
                onChange={(e) =>
                  setDraft((prev) => ({
                    ...prev,
                    defaults: {
                      ...prev.defaults,
                      headerMaterial: e.target.value as HeaderMaterial,
                    },
                  }))
                }
                className="w-full px-3 py-2 border border-slate-300 rounded-md bg-white"
              >
                <option value="Cu">Cu (Copper)</option>
                <option value="AL">AL (Aluminium)</option>
                <option value="Steel">Steel (Stainless Steel)</option>
              </select>
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                Default Joint Type
              </label>
              <select
                value={draft.defaults.jointType}
                onChange={(e) =>
                  setDraft((prev) => ({
                    ...prev,
                    defaults: {
                      ...prev.defaults,
                      jointType: e.target.value as JointType,
                    },
                  }))
                }
                className="w-full px-3 py-2 border border-slate-300 rounded-md bg-white"
              >
                <option value="Brazed">Brazed</option>
                <option value="Welded">Welded</option>
              </select>
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                Auto-Volume Factor (× V_H)
              </label>
              <input
                type="number"
                step="0.5"
                min="1"
                value={draft.defaults.autoVolumeMultiplier}
                onChange={(e) =>
                  setDraft((prev) => ({
                    ...prev,
                    defaults: {
                      ...prev.defaults,
                      autoVolumeMultiplier: Math.max(
                        1,
                        parseFloat(e.target.value) || 4.5
                      ),
                    },
                  }))
                }
                className="w-full px-3 py-2 border border-slate-300 rounded-md font-mono"
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                Default Application
              </label>
              <select
                value={draft.defaults.applicationId}
                onChange={(e) =>
                  setDraft((prev) => ({
                    ...prev,
                    defaults: { ...prev.defaults, applicationId: e.target.value },
                  }))
                }
                className="w-full px-3 py-2 border border-slate-300 rounded-md bg-white"
              >
                {draft.applications.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                Default Refrigerant
              </label>
              <select
                value={draft.defaults.refrigerantId}
                onChange={(e) =>
                  setDraft((prev) => ({
                    ...prev,
                    defaults: { ...prev.defaults, refrigerantId: e.target.value },
                  }))
                }
                className="w-full px-3 py-2 border border-slate-300 rounded-md bg-white"
              >
                {draft.refrigerants.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.label}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Cloud Sync & Security Summary Card */}
        <div className="bg-white border border-slate-200 rounded-xl shadow-xs p-5 space-y-3.5 text-xs">
          <div className="flex items-center gap-2 pb-2 border-b border-slate-100">
            <Cloud className="w-4 h-4 text-[#003366]" />
            <h2 className="text-sm font-bold text-[#003366]">
              Firebase Cloud Sync
            </h2>
          </div>

          <div className="space-y-2 text-slate-700">
            <div className="flex justify-between gap-2">
              <span className="text-slate-500">Project ID</span>
              <span className="font-mono font-semibold text-[#003366]">
                {FIREBASE_PROJECT_ID}
              </span>
            </div>
            <div className="flex justify-between gap-2">
              <span className="text-slate-500">Admin Account</span>
              <span className="font-mono font-semibold text-slate-800 truncate">
                {AUTHORIZED_ADMIN_EMAIL}
              </span>
            </div>
            <div className="flex justify-between gap-2">
              <span className="text-slate-500">Config Source</span>
              <span className="font-mono font-semibold uppercase text-slate-800">
                {cloudMeta.source}
              </span>
            </div>
            <div className="flex justify-between gap-2">
              <span className="text-slate-500">Last Cloud Save</span>
              <span className="font-mono text-slate-700">
                {lastSavedAt ? new Date(lastSavedAt).toLocaleString() : 'Not saved yet'}
              </span>
            </div>
          </div>

          <div className="p-3 rounded-lg bg-slate-50 border border-slate-200 text-[11px] text-slate-600 leading-relaxed space-y-1">
            <div className="font-bold text-slate-800">Shared Admin Session</div>
            <p>
              You stay signed in across <strong>Admin Settings</strong> and{' '}
              <strong>Help Center Admin Studio</strong>. Any save here updates Firestore{' '}
              <code className="font-mono">appConfig/main</code> for all devices and GitHub Pages visitors.
            </p>
          </div>
        </div>
      </div>

      {/* Manage Applications & Refrigerants Lists (with Inline Editing) */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Applications List */}
        <div className="bg-white border border-slate-200 rounded-xl shadow-xs p-5 space-y-4">
          <h2 className="text-sm font-bold text-[#003366] pb-2 border-b border-slate-100">
            Heat Exchanger Applications ({draft.applications.length})
          </h2>

          <form
            onSubmit={handleAddApplication}
            className="grid grid-cols-1 sm:grid-cols-12 gap-2 text-xs"
          >
            <input
              type="text"
              value={newAppLabel}
              onChange={(e) => setNewAppLabel(e.target.value)}
              placeholder="New application label..."
              className="sm:col-span-6 px-3 py-2 border border-slate-300 rounded-md"
            />
            <select
              value={newAppState}
              onChange={(e) => setNewAppState(e.target.value as FluidState)}
              className="sm:col-span-3 px-2 py-2 border border-slate-300 rounded-md bg-white"
            >
              <option value="GAS">GAS</option>
              <option value="LIQUID">LIQUID</option>
            </select>
            <button
              type="submit"
              className="sm:col-span-3 inline-flex items-center justify-center gap-1 px-3 py-2 rounded-md bg-[#003366] text-white font-semibold hover:bg-[#0b3d70] cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" /> Add
            </button>
            <label className="sm:col-span-12 inline-flex items-center gap-2 text-slate-600 cursor-pointer">
              <input
                type="checkbox"
                checked={newAppPiping}
                onChange={(e) => setNewAppPiping(e.target.checked)}
                className="accent-[#003366]"
              />
              Piping-eligible under PED Guideline B-04 (when Secondary Fluid = Air)
            </label>
          </form>

          <div className="divide-y divide-slate-100 border border-slate-200 rounded-lg max-h-80 overflow-y-auto text-xs">
            {draft.applications.map((app) => {
              const isEditing = editingAppId === app.id;
              return (
                <div
                  key={app.id}
                  className="px-3 py-2 hover:bg-slate-50"
                >
                  {isEditing ? (
                    <div className="space-y-2">
                      <div className="flex items-center gap-2">
                        <input
                          type="text"
                          value={editAppLabel}
                          onChange={(e) => setEditAppLabel(e.target.value)}
                          className="flex-1 px-2 py-1 border border-slate-300 rounded bg-white"
                        />
                        <select
                          value={editAppState}
                          onChange={(e) =>
                            setEditAppState(e.target.value as FluidState)
                          }
                          className="px-2 py-1 border border-slate-300 rounded bg-white"
                        >
                          <option value="GAS">GAS</option>
                          <option value="LIQUID">LIQUID</option>
                        </select>
                      </div>
                      <div className="flex items-center justify-between gap-2">
                        <label className="inline-flex items-center gap-1.5 text-[11px] text-slate-600 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={editAppPiping}
                            onChange={(e) => setEditAppPiping(e.target.checked)}
                            className="accent-[#003366]"
                          />
                          B-04 Piping Eligible
                        </label>
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => handleSaveAppEdit(app.id)}
                            className="inline-flex items-center gap-1 px-2 py-1 rounded bg-[#003366] text-white font-semibold cursor-pointer"
                          >
                            <Check className="w-3 h-3" /> Apply
                          </button>
                          <button
                            type="button"
                            onClick={() => setEditingAppId(null)}
                            className="p-1 text-slate-500 hover:text-slate-700 cursor-pointer"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="flex items-center justify-between gap-2">
                      <div className="min-w-0">
                        <div className="font-semibold text-slate-800 truncate">
                          {app.label}
                        </div>
                        <div className="text-[11px] text-slate-500 font-mono">
                          {app.fluidState} ·{' '}
                          {app.pipingEligible ? 'B-04 Eligible' : 'Vessel Only'}
                        </div>
                      </div>
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => {
                            setEditingAppId(app.id);
                            setEditAppLabel(app.label);
                            setEditAppState(app.fluidState);
                            setEditAppPiping(app.pipingEligible);
                          }}
                          className="p-1.5 text-slate-400 hover:text-[#003366] hover:bg-blue-50 rounded cursor-pointer"
                          aria-label={`Edit ${app.label}`}
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteApplication(app.id)}
                          className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded cursor-pointer"
                          aria-label={`Remove ${app.label}`}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Refrigerants List */}
        <div className="bg-white border border-slate-200 rounded-xl shadow-xs p-5 space-y-4">
          <h2 className="text-sm font-bold text-[#003366] pb-2 border-b border-slate-100">
            Refrigerants &amp; Fluids ({draft.refrigerants.length})
          </h2>

          <form
            onSubmit={handleAddRefrigerant}
            className="grid grid-cols-1 sm:grid-cols-12 gap-2 text-xs"
          >
            <input
              type="text"
              value={newRefLabel}
              onChange={(e) => setNewRefLabel(e.target.value)}
              placeholder="New refrigerant name..."
              className="sm:col-span-5 px-3 py-2 border border-slate-300 rounded-md"
            />
            <select
              value={newRefGroup}
              onChange={(e) =>
                setNewRefGroup(Number(e.target.value) as FluidGroup)
              }
              className="sm:col-span-3 px-2 py-2 border border-slate-300 rounded-md bg-white"
            >
              <option value={1}>Group 1</option>
              <option value={2}>Group 2</option>
            </select>
            <input
              type="text"
              value={newRefClass}
              onChange={(e) => setNewRefClass(e.target.value)}
              placeholder="Class (A1)"
              className="sm:col-span-2 px-2 py-2 border border-slate-300 rounded-md font-mono"
            />
            <button
              type="submit"
              className="sm:col-span-2 inline-flex items-center justify-center gap-1 px-2 py-2 rounded-md bg-[#003366] text-white font-semibold hover:bg-[#0b3d70] cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" /> Add
            </button>
          </form>

          <div className="divide-y divide-slate-100 border border-slate-200 rounded-lg max-h-80 overflow-y-auto text-xs">
            {draft.refrigerants.map((ref) => {
              const isEditing = editingRefId === ref.id;
              return (
                <div key={ref.id} className="px-3 py-2 hover:bg-slate-50">
                  {isEditing ? (
                    <div className="flex flex-wrap items-center gap-2">
                      <input
                        type="text"
                        value={editRefLabel}
                        onChange={(e) => setEditRefLabel(e.target.value)}
                        className="flex-1 min-w-[120px] px-2 py-1 border border-slate-300 rounded bg-white"
                      />
                      <select
                        value={editRefGroup}
                        onChange={(e) =>
                          setEditRefGroup(Number(e.target.value) as FluidGroup)
                        }
                        className="px-2 py-1 border border-slate-300 rounded bg-white"
                      >
                        <option value={1}>Group 1</option>
                        <option value={2}>Group 2</option>
                      </select>
                      <input
                        type="text"
                        value={editRefClass}
                        onChange={(e) => setEditRefClass(e.target.value)}
                        className="w-16 px-2 py-1 border border-slate-300 rounded font-mono bg-white"
                      />
                      <button
                        type="button"
                        onClick={() => handleSaveRefEdit(ref.id)}
                        className="inline-flex items-center gap-1 px-2 py-1 rounded bg-[#003366] text-white font-semibold cursor-pointer"
                      >
                        <Check className="w-3 h-3" /> Apply
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditingRefId(null)}
                        className="p-1 text-slate-500 hover:text-slate-700 cursor-pointer"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ) : (
                    <div className="flex items-center justify-between gap-2">
                      <div className="min-w-0">
                        <div className="font-semibold text-slate-800 truncate">
                          {ref.label}
                        </div>
                        <div className="text-[11px] text-slate-500 font-mono">
                          PED Group {ref.group} · {ref.safetyClass}
                        </div>
                      </div>
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => {
                            setEditingRefId(ref.id);
                            setEditRefLabel(ref.label);
                            setEditRefGroup(ref.group);
                            setEditRefClass(ref.safetyClass);
                          }}
                          className="p-1.5 text-slate-400 hover:text-[#003366] hover:bg-blue-50 rounded cursor-pointer"
                          aria-label={`Edit ${ref.label}`}
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteRefrigerant(ref.id)}
                          className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded cursor-pointer"
                          aria-label={`Remove ${ref.label}`}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
        </div>
      )}
    </div>
  );
};
