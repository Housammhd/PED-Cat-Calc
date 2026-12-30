import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  BookOpen,
  Calculator,
  CheckCircle2,
  ClipboardCopy,
  Gauge,
  HelpCircle,
  History,
  LogIn,
  Printer,
  Settings,
  ShieldAlert,
  ShieldCheck,
  User as UserIcon,
  X,
} from 'lucide-react';
import { AdminSettingsView } from './components/AdminSettingsView';
import { CalculatorWorkspace } from './components/CalculatorWorkspace';
import { DesignerAuthModal } from './components/DesignerAuthModal';
import { DisclaimerModal } from './components/DisclaimerModal';
import { EmailReportModal } from './components/EmailReportModal';
import { HelpCenterModal } from './components/HelpCenterModal';
import { PrintReportSheet } from './components/PrintReportSheet';
import { ReferenceTablesView, RefSubTab } from './components/ReferenceTablesView';
import { SavedHistoryView } from './components/SavedHistoryView';
import { useFirebaseAuth } from './contexts/FirebaseAuthContext';
import { FOOTER_DISCLAIMER_SUMMARY } from './data/disclaimer';
import {
  CATEGORY_META,
  confineApplications,
  DEFAULT_CONFIG,
  formatReferenceLabel,
  normalizeApplicationId,
  STORAGE_KEYS,
  createDefaultInput,
} from './data/defaults';
import { HelpLang, TrainingExample } from './data/helpContent';
import {
  ActiveTab,
  AppConfig,
  CalculatorInput,
  SavedCalculation,
  SharedDatabaseRecord,
} from './types/ped';
import {
  clearUserCloudHistory,
  deleteUserCloudHistoryItem,
  importLocalHistoryToCloud,
  loadUserCloudHistory,
  saveUserCloudHistoryItem,
  submitCalculationToDatabase,
} from './utils/calculationsDb';
import {
  CloudSaveResult,
  loadCloudAppConfig,
  saveCloudAppConfig,
} from './utils/cloudSync';
import {
  buildPlainTextReport,
  calculatePedClassification,
  describeInputChange,
} from './utils/pedCalculator';
import {
  GeneratedPdfReport,
  generatePedReportPdf,
} from './utils/pdfReportGenerator';

interface ToastState {
  message: string;
  copyText?: string;
}

function loadStoredConfig(): AppConfig {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.CONFIG);
    if (!raw) return DEFAULT_CONFIG;
    const parsed = JSON.parse(raw) as Partial<AppConfig>;
    const mergedDefaults = {
      ...DEFAULT_CONFIG.defaults,
      ...(parsed.defaults ?? {}),
    };
    return {
      applications: confineApplications(),
      refrigerants:
        Array.isArray(parsed.refrigerants) && parsed.refrigerants.length > 0
          ? parsed.refrigerants
          : DEFAULT_CONFIG.refrigerants,
      defaults: {
        ...mergedDefaults,
        applicationId: normalizeApplicationId(mergedDefaults.applicationId),
      },
      adminPin:
        typeof parsed.adminPin === 'string' && parsed.adminPin.length >= 4
          ? parsed.adminPin
          : DEFAULT_CONFIG.adminPin,
    };
  } catch {
    return DEFAULT_CONFIG;
  }
}

function loadStoredHistory(): SavedCalculation[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.HISTORY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export default function App() {
  const { user, isSignedIn, isAdmin, userDisplayName } = useFirebaseAuth();
  const [activeTab, setActiveTab] = useState<ActiveTab>('calculator');
  const [refSubTab, setRefSubTab] = useState<RefSubTab>('flowchart');
  const [config, setConfig] = useState<AppConfig>(() => loadStoredConfig());
  const [configCloudMeta, setConfigCloudMeta] = useState<{
    source: 'cloud' | 'local' | 'default';
    updatedAt?: string;
    updatedBy?: string;
    loadError?: string;
  }>({
    source: 'local',
  });
  const [input, setInput] = useState<CalculatorInput>(() =>
    createDefaultInput(loadStoredConfig())
  );
  const userEditedInputRef = useRef(false);

  // Separate local guest history vs signed-in user's private Firebase cloud history
  const [localHistory, setLocalHistory] = useState<SavedCalculation[]>(() =>
    loadStoredHistory()
  );
  const [cloudHistory, setCloudHistory] = useState<SavedCalculation[]>([]);
  const [isLoadingCloudHistory, setIsLoadingCloudHistory] = useState(false);
  const [isSavingToDatabase, setIsSavingToDatabase] = useState(false);
  const [isPreparingEmail, setIsPreparingEmail] = useState(false);
  const [emailModalState, setEmailModalState] = useState<{
    recipientEmail: string;
    usedSignedInFallback: boolean;
    subject: string;
    body: string;
    pdfReport: GeneratedPdfReport;
  } | null>(null);
  const [authModalOpen, setAuthModalOpen] = useState(false);

  const activeHistory = isSignedIn ? cloudHistory : localHistory;

  const [changeNote, setChangeNote] = useState<string>(
    'Default configuration loaded: Condenser with R410A (Group 2, GAS), Secondary Fluid Air = Yes, PS = 45 bar, Copper header 22.23 × 1.5 mm (DN 19.2 mm). Edit any parameter to see live PED 2014/68/EU classification updates.'
  );
  const [highlightResult, setHighlightResult] = useState(false);
  const [toast, setToast] = useState<ToastState | null>(null);
  const [helpOpen, setHelpOpen] = useState(false);
  const [disclaimerOpen, setDisclaimerOpen] = useState(false);
  const [helpLang, setHelpLang] = useState<HelpLang>(() => {
    try {
      const saved = localStorage.getItem('ped_calc_help_lang_v1');
      if (saved === 'en' || saved === 'it' || saved === 'pl' || saved === 'cs') {
        return saved;
      }
    } catch {
      // ignore storage errors
    }
    return 'en';
  });

  const toastTimerRef = useRef<number | null>(null);

  // Hydrate Admin Settings from Firebase Cloud Firestore on startup
  useEffect(() => {
    let active = true;
    void loadCloudAppConfig().then((res) => {
      if (!active) return;
      if (res.data) {
        setConfig(res.data);
        setConfigCloudMeta({
          source: 'cloud',
          updatedAt: res.updatedAt,
          updatedBy: res.updatedBy,
        });
        if (!userEditedInputRef.current) {
          setInput(createDefaultInput(res.data));
        }
      } else {
        setConfigCloudMeta({
          source: res.source,
          loadError: res.error,
        });
      }
    });
    return () => {
      active = false;
    };
  }, []);

  // Load signed-in user's private cloud history whenever authentication user changes
  const refreshCloudHistory = useCallback(async (uid: string) => {
    setIsLoadingCloudHistory(true);
    const res = await loadUserCloudHistory(uid);
    if (res.ok) {
      setCloudHistory(res.items);
    }
    setIsLoadingCloudHistory(false);
  }, []);

  useEffect(() => {
    if (!user?.uid) {
      setCloudHistory([]);
      setIsLoadingCloudHistory(false);
      return;
    }
    void refreshCloudHistory(user.uid);
  }, [user?.uid, refreshCloudHistory]);

  useEffect(() => {
    try {
      localStorage.setItem('ped_calc_help_lang_v1', helpLang);
    } catch {
      // ignore
    }
  }, [helpLang]);

  // Persist guest local history in localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.HISTORY, JSON.stringify(localHistory));
    } catch {
      // Ignore storage quota errors
    }
  }, [localHistory]);

  const result = useMemo(
    () => calculatePedClassification(input, config),
    [input, config]
  );

  const showToast = (message: string, copyText?: string) => {
    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current);
    }
    setToast({ message, copyText });
    toastTimerRef.current = window.setTimeout(
      () => setToast(null),
      copyText ? 9000 : 4200
    );
  };

  const handleSaveConfigToCloud = async (
    nextConfig: AppConfig
  ): Promise<CloudSaveResult> => {
    const res = await saveCloudAppConfig(nextConfig);
    if (res.ok) {
      setConfig(nextConfig);
      setConfigCloudMeta({
        source: 'cloud',
        updatedAt: res.updatedAt,
        updatedBy: 'housamm81@gmail.com',
      });
    }
    return res;
  };

  const handleApplyDefaultsToCalculator = (nextConfig: AppConfig) => {
    setConfig(nextConfig);
    const fresh = createDefaultInput(nextConfig);
    const nextRes = calculatePedClassification(fresh, nextConfig);
    userEditedInputRef.current = true;
    setInput(fresh);
    setActiveTab('calculator');
    setChangeNote(
      `Applied Admin default parameters to calculator → ${CATEGORY_META[nextRes.finalCategory].label} (${nextRes.equipmentType}, Annex II Table ${nextRes.activeTableId}).`
    );
    triggerHighlight();
    showToast('Applied Admin default parameters to the live Calculator.');
  };

  const handleUpdateInput = (patch: Partial<CalculatorInput>) => {
    userEditedInputRef.current = true;
    setInput((prev) => {
      const next: CalculatorInput = { ...prev, ...patch };
      const prevRes = calculatePedClassification(prev, config);
      const nextRes = calculatePedClassification(next, config);
      setChangeNote(describeInputChange(prev, next, prevRes, nextRes));
      return next;
    });
  };

  const handleReset = () => {
    const fresh = createDefaultInput(config);
    const prevRes = result;
    const nextRes = calculatePedClassification(fresh, config);
    setInput(fresh);
    setChangeNote(
      `Reset all design parameters to configured defaults → ${CATEGORY_META[nextRes.finalCategory].label} (${nextRes.equipmentType}, Annex II Table ${nextRes.activeTableId}).`
    );
    if (prevRes.finalCategory !== nextRes.finalCategory) {
      triggerHighlight();
    }
  };

  const triggerHighlight = () => {
    setHighlightResult(false);
    window.requestAnimationFrame(() => {
      setHighlightResult(true);
      window.setTimeout(() => setHighlightResult(false), 800);
    });
  };

  const handleSaveToHistory = async () => {
    const sap = (input.sapCode ?? '').trim();
    if (sap.length > 0 && sap.length !== 8) {
      showToast('SAP Code must be exactly 8 numeric digits (or leave it blank).');
      return;
    }
    const projectName =
      formatReferenceLabel(input.sapCode, input.customerPartNumber, input.projectName) ||
      `${result.application.label} — ${result.refrigerant.label} (${input.psBar} bar)`;

    const entry: SavedCalculation = {
      id: `calc_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      savedAt: new Date().toISOString(),
      projectName,
      input: {
        ...input,
        sapCode: sap,
        customerPartNumber: (input.customerPartNumber ?? '').trim(),
        projectName,
      },
      result,
    };

    triggerHighlight();

    if (isSignedIn && user?.uid) {
      setCloudHistory((prev) => [entry, ...prev]);
      const res = await saveUserCloudHistoryItem(user.uid, entry);
      if (res.ok) {
        showToast(
          `Saved "${projectName}" (${CATEGORY_META[result.finalCategory].label}) privately to your cloud History (${user.email}).`
        );
      } else {
        setCloudHistory((prev) => prev.filter((item) => item.id !== entry.id));
        showToast(
          `Could not save to cloud History: ${res.error || 'Check Firebase rules.'}`
        );
      }
    } else {
      setLocalHistory((prev) => [entry, ...prev]);
      showToast(
        `Saved "${projectName}" (${CATEGORY_META[result.finalCategory].label}) to local browser History.`
      );
    }
  };

  const handleSaveToDatabase = async () => {
    const sap = (input.sapCode ?? '').trim();
    if (sap.length > 0 && sap.length !== 8) {
      showToast('SAP Code must be exactly 8 numeric digits (or leave it blank).');
      return;
    }
    if (result.validationWarnings.length > 0) {
      showToast(`Validation check: ${result.validationWarnings[0]}`);
      return;
    }
    setIsSavingToDatabase(true);
    try {
      const res = await submitCalculationToDatabase(input, result, user);
      triggerHighlight();
      if (res.ok && res.record) {
        showToast(
          `Saved "${res.record.projectName}" (${CATEGORY_META[result.finalCategory].label}) to the shared Firebase Database for Admin review & export.`
        );
      } else {
        showToast(
          `Could not save to shared Database: ${res.error || 'Please publish updated firestore.rules in Firebase Console.'}`
        );
      }
    } finally {
      setIsSavingToDatabase(false);
    }
  };

  const handleDeleteHistoryItem = async (id: string) => {
    if (isSignedIn && user?.uid) {
      setCloudHistory((prev) => prev.filter((item) => item.id !== id));
      const res = await deleteUserCloudHistoryItem(user.uid, id);
      if (res.ok) {
        showToast('Calculation deleted from your private cloud History.');
      } else {
        void refreshCloudHistory(user.uid);
        showToast(res.error || 'Could not delete record from cloud History.');
      }
    } else {
      setLocalHistory((prev) => prev.filter((item) => item.id !== id));
      showToast('Calculation deleted from local history.');
    }
  };

  const handleClearHistory = async () => {
    if (isSignedIn && user?.uid) {
      const ids = cloudHistory.map((item) => item.id);
      setCloudHistory([]);
      const res = await clearUserCloudHistory(user.uid, ids);
      if (res.ok) {
        showToast('All private cloud history cleared.');
      } else {
        void refreshCloudHistory(user.uid);
        showToast(res.error || 'Could not clear cloud History.');
      }
    } else {
      setLocalHistory([]);
      showToast('All local saved history cleared.');
    }
  };

  const handleImportLocalToCloud = async () => {
    if (!user?.uid || localHistory.length === 0) return;
    const res = await importLocalHistoryToCloud(user.uid, localHistory);
    if (res.ok) {
      setLocalHistory([]);
      await refreshCloudHistory(user.uid);
      showToast(
        `Imported ${res.importedCount} local ${res.importedCount === 1 ? 'calculation' : 'calculations'} into your private cloud History.`
      );
    } else {
      showToast(res.error || 'Could not import local calculations to cloud.');
    }
  };

  const handlePrintPdf = () => {
    window.print();
  };

  const handleSendEmail = async (
    recipientEmail: string,
    usedSignedInFallback: boolean
  ) => {
    const projectLabel =
      formatReferenceLabel(input.sapCode, input.customerPartNumber, input.projectName) ||
      `${result.application.label} (${result.refrigerant.label})`;
    const subject = `PED 2014/68/EU Classification Report: ${projectLabel} — ${CATEGORY_META[result.finalCategory].label}`;
    const body = buildPlainTextReport(input, result);

    setIsPreparingEmail(true);
    try {
      const pdfReport = await generatePedReportPdf(input, result);
      setEmailModalState({
        recipientEmail,
        usedSignedInFallback,
        subject,
        body,
        pdfReport,
      });
    } catch (err) {
      console.error('Failed to build PDF report for email:', err);
      showToast(
        `Could not generate PDF attachment. You can copy the formatted report below for ${recipientEmail}.`,
        `To: ${recipientEmail}\nSubject: ${subject}\n\n${body}`
      );
    } finally {
      setIsPreparingEmail(false);
    }
  };

  const handleCopyText = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      showToast('Email report copied to clipboard.');
    } catch {
      showToast('Clipboard access unavailable in this browser context.');
    }
  };

  const handleLoadFromHistory = (item: SavedCalculation) => {
    userEditedInputRef.current = true;
    setInput({
      ...createDefaultInput(config),
      ...item.input,
      sapCode: item.input.sapCode ?? '',
      customerPartNumber: item.input.customerPartNumber ?? '',
      applicationId: normalizeApplicationId(item.input.applicationId),
    });
    setActiveTab('calculator');
    setChangeNote(
      `Loaded saved record "${item.projectName}" (${new Date(
        item.savedAt
      ).toLocaleDateString()}) → ${CATEGORY_META[item.result.finalCategory].label} (${item.result.equipmentType}, Table ${item.result.activeTableId}).`
    );
    triggerHighlight();
  };

  const handleLoadFromDatabase = (record: SharedDatabaseRecord) => {
    userEditedInputRef.current = true;
    setInput({
      ...createDefaultInput(config),
      ...record.input,
      sapCode: record.input.sapCode ?? '',
      customerPartNumber: record.input.customerPartNumber ?? '',
      applicationId: normalizeApplicationId(record.input.applicationId),
    });
    setActiveTab('calculator');
    setChangeNote(
      `Loaded shared database record "${record.projectName}" submitted by ${record.submittedByName} (${record.submittedByEmail}) → ${CATEGORY_META[record.result.finalCategory].label} (${record.result.equipmentType}, Table ${record.result.activeTableId}).`
    );
    triggerHighlight();
    showToast(`Loaded "${record.projectName}" into the Calculator workspace.`);
  };

  const handleApplyAnnexJFromRef = (dn: number, approxId: number) => {
    const targetMaterial = input.headerMaterial === 'Cu' ? 'Steel' : input.headerMaterial;
    handleUpdateInput({
      headerMaterial: targetMaterial,
      nominalDnMm: dn,
      customIdMm: approxId,
    });
    setActiveTab('calculator');
    showToast(`Applied DN ${dn} (${targetMaterial}) from EN 14276-1 Annex J.`);
  };

  const handleLoadHelpExample = (example: TrainingExample) => {
    handleUpdateInput(example.patch);
    setActiveTab('calculator');
    setHelpOpen(false);
    triggerHighlight();
    showToast(`Loaded training example: ${example.title}`);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#f4f6f9] text-slate-900">
      {/* TOP NAVIGATION BAR (3-zone contract: Brand — 4 Single-Line Tabs — Actions) */}
      <header className="no-print md:sticky md:top-0 z-40 bg-[#003366] text-white border-b border-[#002244] shadow-xs">
        <div className="max-w-[1440px] mx-auto px-3 sm:px-6 h-14 flex items-center justify-between gap-2 sm:gap-6">
          {/* Zone 1: Brand Title (single line, safe at 360px) */}
          <button
            type="button"
            onClick={() => setActiveTab('calculator')}
            className="inline-flex items-center gap-2 text-sm sm:text-base font-bold tracking-tight text-white whitespace-nowrap min-w-0 cursor-pointer py-1"
          >
            <Gauge className="w-5 h-5 text-blue-200 shrink-0" />
            <span className="sm:hidden truncate">PED Calc</span>
            <span className="hidden sm:inline">PED Category Calculator</span>
          </button>

          {/* Zone 2: 4 Clean Single-Line Navigation Tabs (Desktop md+) */}
          <nav
            className="hidden md:flex items-center gap-6 h-full"
            aria-label="Primary navigation"
          >
            {(
              [
                { id: 'calculator', label: 'Calculator & Live Training' },
                {
                  id: 'history',
                  label:
                    activeHistory.length > 0
                      ? `Saved History (${activeHistory.length})`
                      : 'Saved History',
                },
                { id: 'reference', label: 'Reference Tables' },
                { id: 'admin', label: 'Admin Settings' },
              ] as { id: ActiveTab; label: string }[]
            ).map((tab) => {
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`relative h-full inline-flex items-center text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'text-white font-semibold'
                      : 'text-blue-200 hover:text-white'
                  }`}
                >
                  <span className="inline-flex items-center gap-1.5">
                    {tab.id === 'admin' && isAdmin && (
                      <ShieldCheck className="w-3.5 h-3.5 text-emerald-300 shrink-0" />
                    )}
                    {tab.label}
                  </span>
                  {active && (
                    <span className="absolute bottom-0 left-0 right-0 h-[3px] bg-white rounded-t" />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Designer Sign-In, Help & Export PDF Actions (touch-friendly at 360px+) */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setAuthModalOpen(true)}
              className={`inline-flex items-center justify-center gap-1.5 min-h-[38px] sm:min-h-0 px-2.5 sm:px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer border ${
                isSignedIn
                  ? 'text-emerald-100 bg-emerald-600/30 hover:bg-emerald-600/45 border-emerald-300/40'
                  : 'text-white bg-white/10 hover:bg-white/20 border-white/25'
              }`}
              title={
                isSignedIn
                  ? `Signed in as ${user?.email} — click to view account or sign out`
                  : 'Sign in or create a Designer account to keep your personal Saved History synced in the cloud'
              }
            >
              {isSignedIn ? (
                <>
                  <UserIcon className="w-3.5 h-3.5 text-emerald-300 shrink-0" />
                  <span className="max-w-[68px] sm:max-w-[110px] truncate">
                    {userDisplayName || 'Account'}
                  </span>
                </>
              ) : (
                <>
                  <LogIn className="w-3.5 h-3.5 shrink-0" />
                  <span>Sign In</span>
                </>
              )}
            </button>
            <button
              type="button"
              onClick={() => setHelpOpen(true)}
              className="inline-flex items-center justify-center gap-1.5 min-h-[38px] min-w-[38px] sm:min-h-0 sm:min-w-0 px-2.5 sm:px-3 py-1.5 text-xs font-semibold text-white bg-white/10 hover:bg-white/20 border border-white/25 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              title="Open interactive multilingual Help & Training Center (EN / IT / PL / CS)"
              aria-label="Open Help and Training Center"
            >
              <HelpCircle className="w-4 h-4 sm:w-3.5 sm:h-3.5 shrink-0" />
              <span className="hidden xs:inline sm:inline">Help</span>
            </button>
            <button
              type="button"
              onClick={handlePrintPdf}
              className="inline-flex items-center justify-center gap-1.5 min-h-[38px] sm:min-h-0 px-2.5 sm:px-3.5 py-1.5 text-xs font-semibold text-[#003366] bg-white hover:bg-blue-50 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              aria-label="Print or Export PDF Report"
            >
              <Printer className="w-3.5 h-3.5 shrink-0" />
              <span className="sm:hidden">PDF</span>
              <span className="hidden sm:inline">Export PDF</span>
            </button>
          </div>
        </div>
      </header>

      {/* MAIN CONTENT VIEWPORT */}
      <main className="no-print flex-1 max-w-[1440px] w-full mx-auto px-3 sm:px-6 py-4 sm:py-5 pb-6">
        {activeTab === 'calculator' && (
          <CalculatorWorkspace
            input={input}
            result={result}
            config={config}
            changeNote={changeNote}
            highlightResult={highlightResult}
            onUpdateInput={handleUpdateInput}
            onReset={handleReset}
            onSaveToHistory={() => void handleSaveToHistory()}
            onSaveToDatabase={() => void handleSaveToDatabase()}
            isSavingToDatabase={isSavingToDatabase}
            isSignedIn={isSignedIn}
            signedInEmail={user?.email ?? null}
            isPreparingEmail={isPreparingEmail}
            onOpenSignIn={() => setAuthModalOpen(true)}
            onPrintPdf={handlePrintPdf}
            onSendEmail={(recipientEmail, usedFallback) =>
              void handleSendEmail(recipientEmail, usedFallback)
            }
            onOpenDecisionTree={() => {
              setRefSubTab('flowchart');
              setActiveTab('reference');
            }}
          />
        )}

        {activeTab === 'history' && (
          <SavedHistoryView
            history={activeHistory}
            isSignedIn={isSignedIn}
            userEmail={user?.email}
            isLoadingHistory={isLoadingCloudHistory}
            localImportCount={isSignedIn ? localHistory.length : 0}
            onOpenSignIn={() => setAuthModalOpen(true)}
            onImportLocalToCloud={() => void handleImportLocalToCloud()}
            onRefreshCloudHistory={
              user?.uid ? () => void refreshCloudHistory(user.uid) : undefined
            }
            onLoadCalculation={handleLoadFromHistory}
            onDeleteCalculation={(id) => void handleDeleteHistoryItem(id)}
            onClearHistory={() => void handleClearHistory()}
            onGoToCalculator={() => setActiveTab('calculator')}
          />
        )}

        {activeTab === 'reference' && (
          <ReferenceTablesView
            currentInput={input}
            currentResult={result}
            config={config}
            initialSubTab={refSubTab}
            onApplyAnnexJDn={handleApplyAnnexJFromRef}
            onApplyToCalculator={(patch) => {
              handleUpdateInput(patch);
              setActiveTab('calculator');
              triggerHighlight();
              showToast('Applied scenario parameters from PED Decision Tree to calculator.');
            }}
            onGoToCalculator={() => setActiveTab('calculator')}
          />
        )}

        {activeTab === 'admin' && (
          <AdminSettingsView
            config={config}
            cloudMeta={configCloudMeta}
            onSaveConfigToCloud={handleSaveConfigToCloud}
            onApplyDefaultsToCalculator={handleApplyDefaultsToCalculator}
            onLoadFromDatabase={handleLoadFromDatabase}
            onShowToast={(msg) => showToast(msg)}
          />
        )}
      </main>

      {/* PERSISTENT DISCLAIMER FOOTER BANNER (with bottom clearance for mobile bottom nav bar) */}
      <footer className="no-print border-t border-slate-200 bg-slate-100 mt-auto pb-20 md:pb-0">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 text-xs text-slate-600">
          <div className="flex items-start sm:items-center gap-2 leading-relaxed min-w-0">
            <ShieldAlert className="w-4 h-4 text-[#0b3d70] shrink-0 mt-0.5 sm:mt-0" />
            <span>{FOOTER_DISCLAIMER_SUMMARY}</span>
          </div>
          <button
            type="button"
            onClick={() => setDisclaimerOpen(true)}
            className="inline-flex items-center gap-1.5 self-start sm:self-auto px-2.5 py-1.5 min-h-[36px] sm:min-h-0 rounded-md text-xs font-semibold text-[#0b3d70] hover:text-[#003366] hover:bg-slate-200/70 underline underline-offset-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0b3d70]"
          >
            <ShieldAlert className="w-3.5 h-3.5 shrink-0" />
            Read Full Disclaimer
          </button>
        </div>
      </footer>

      {/* FIXED MOBILE BOTTOM TAB BAR (Thumb-Zone Navigation for Phones < md) */}
      <nav
        className="no-print md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-slate-200 shadow-[0_-4px_16px_rgba(15,23,42,0.06)] pb-safe"
        aria-label="Mobile navigation"
      >
        <div className="grid grid-cols-4 h-16">
          {(
            [
              { id: 'calculator', label: 'Calculator', icon: Calculator },
              {
                id: 'history',
                label: 'History',
                icon: History,
                badge: activeHistory.length > 0 ? activeHistory.length : undefined,
              },
              { id: 'reference', label: 'Reference', icon: BookOpen },
              {
                id: 'admin',
                label: 'Admin',
                icon: isAdmin ? ShieldCheck : Settings,
              },
            ] as {
              id: ActiveTab;
              label: string;
              icon: React.ComponentType<{ className?: string }>;
              badge?: number;
            }[]
          ).map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  setActiveTab(tab.id);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className={`relative flex flex-col items-center justify-center gap-0.5 min-h-[56px] transition-colors cursor-pointer ${
                  active
                    ? 'text-[#003366] font-bold'
                    : 'text-slate-500 active:bg-slate-100 font-medium'
                }`}
                aria-current={active ? 'page' : undefined}
              >
                {active && (
                  <span className="absolute top-0 left-3 right-3 h-[3px] bg-[#003366] rounded-b-full" />
                )}
                <span className="relative inline-flex items-center justify-center">
                  <Icon
                    className={`w-5 h-5 ${
                      tab.id === 'admin' && isAdmin && !active
                        ? 'text-emerald-600'
                        : ''
                    }`}
                  />
                  {tab.badge !== undefined && (
                    <span className="absolute -top-1.5 -right-2.5 min-w-[16px] h-4 px-1 rounded-full bg-[#003366] text-white text-[10px] font-bold font-mono leading-none flex items-center justify-center">
                      {tab.badge > 99 ? '99+' : tab.badge}
                    </span>
                  )}
                </span>
                <span className="text-[11px] leading-tight tracking-tight">
                  {tab.label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* DEDICATED PRINT / PDF REPORT SHEET */}
      <PrintReportSheet input={input} result={result} />

      {/* INTERACTIVE 4-LANGUAGE HELP & TRAINING CENTER MODAL */}
      <HelpCenterModal
        isOpen={helpOpen}
        language={helpLang}
        config={config}
        currentCalculatorInput={input}
        onChangeLanguage={setHelpLang}
        onClose={() => setHelpOpen(false)}
        onLoadExample={handleLoadHelpExample}
        onShowToast={(msg) => showToast(msg)}
      />

      {/* DESIGNER / USER EMAIL & PASSWORD SIGN-IN MODAL */}
      <DesignerAuthModal
        isOpen={authModalOpen}
        onClose={() => setAuthModalOpen(false)}
        onSuccessToast={(msg) => showToast(msg)}
      />

      {/* EMAIL RESULTS WITH SINGLE-PAGE PDF ATTACHMENT MODAL */}
      <EmailReportModal
        isOpen={Boolean(emailModalState)}
        recipientEmail={emailModalState?.recipientEmail ?? ''}
        usedSignedInFallback={Boolean(emailModalState?.usedSignedInFallback)}
        subject={emailModalState?.subject ?? ''}
        body={emailModalState?.body ?? ''}
        pdfReport={emailModalState?.pdfReport ?? null}
        onClose={() => setEmailModalState(null)}
        onNotify={(msg) => showToast(msg)}
      />

      {/* ENGINEERING & COMPLIANCE FULL DISCLAIMER MODAL */}
      <DisclaimerModal
        isOpen={disclaimerOpen}
        onClose={() => setDisclaimerOpen(false)}
      />

      {/* TOAST NOTIFICATION (positioned above mobile bottom tab bar on phones) */}
      {toast && (
        <div
          className="no-print fixed bottom-20 md:bottom-5 left-3 right-3 sm:left-auto sm:right-5 z-50 sm:max-w-md bg-[#002b54] text-white border border-blue-900 rounded-xl shadow-xl px-4 py-3 flex items-start gap-3"
          role="status"
          aria-live="polite"
        >
          <CheckCircle2 className="w-4 h-4 text-emerald-300 shrink-0 mt-0.5" />
          <div className="min-w-0 flex-1 space-y-2">
            <p className="text-xs leading-relaxed">{toast.message}</p>
            {toast.copyText && (
              <button
                type="button"
                onClick={() => handleCopyText(toast.copyText!)}
                className="inline-flex items-center gap-1.5 px-3 py-2 sm:py-1.5 rounded-md bg-white text-[#003366] text-xs font-semibold hover:bg-blue-50 transition-colors cursor-pointer"
              >
                <ClipboardCopy className="w-3.5 h-3.5" />
                Copy Email Text
              </button>
            )}
          </div>
          <button
            type="button"
            onClick={() => setToast(null)}
            className="text-blue-200 hover:text-white p-1.5 -mr-1 cursor-pointer min-w-[36px] min-h-[36px] flex items-center justify-center"
            aria-label="Dismiss notification"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}
    </div>
  );
}
