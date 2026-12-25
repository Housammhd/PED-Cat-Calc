import React, { useRef, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Cloud,
  CloudOff,
  Download,
  History,
  Lightbulb,
  Loader2,
  RotateCcw,
  Save,
  ShieldCheck,
  Undo2,
  Upload,
} from 'lucide-react';
import { HELP_LANGUAGES, HelpLang } from '../data/helpContent';
import { FIREBASE_PROJECT_ID } from '../firebase';
import {
  AUTHORIZED_HELP_ADMIN_EMAIL,
  EditableHelpStore,
  HelpAdminAuditEntry,
  HelpRecommendation,
} from '../types/helpAdmin';

interface HelpAdminStudioTabProps {
  store: EditableHelpStore;
  activeLang: HelpLang;
  recommendations: HelpRecommendation[];
  auditLog: HelpAdminAuditEntry[];
  undoCount: number;
  cloudStatus: {
    syncing: boolean;
    source: 'cloud' | 'local' | 'default';
    lastSavedAt?: string;
    error?: string | null;
  };
  onSyncAllToCloud: () => void;
  onUndo: () => void;
  onRunRecommendation: (rec: HelpRecommendation) => void;
  onUpdateHeaderMeta: (title: string, subtitle: string) => void;
  onExportJson: () => void;
  onImportJson: (jsonText: string) => void;
  onResetLanguage: (lang: HelpLang) => void;
  onResetAllLanguages: () => void;
  onSelectLanguage: (lang: HelpLang) => void;
}

export const HelpAdminStudioTab: React.FC<HelpAdminStudioTabProps> = ({
  store,
  activeLang,
  recommendations,
  auditLog,
  undoCount,
  cloudStatus,
  onSyncAllToCloud,
  onUndo,
  onRunRecommendation,
  onUpdateHeaderMeta,
  onExportJson,
  onImportJson,
  onResetLanguage,
  onResetAllLanguages,
  onSelectLanguage,
}) => {
  const activeBundle = store[activeLang];
  const [titleDraft, setTitleDraft] = useState(activeBundle.modalTitle);
  const [subtitleDraft, setSubtitleDraft] = useState(activeBundle.modalSubtitle);
  const [confirmResetMode, setConfirmResetMode] = useState<'none' | 'lang' | 'all'>('none');
  const fileRef = useRef<HTMLInputElement>(null);

  React.useEffect(() => {
    setTitleDraft(store[activeLang].modalTitle);
    setSubtitleDraft(store[activeLang].modalSubtitle);
  }, [activeLang, store]);

  const handleImportFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onImportJson(reader.result);
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  return (
    <div className="space-y-5">
      {/* Top Admin Status & Quick Cloud Backup Bar */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-lg bg-[#e6eef7] text-[#003366] flex items-center justify-center shrink-0">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-[#003366]">
                Help Center Admin Studio &amp; Cloud Sync
              </h3>
              <p className="text-xs text-slate-600 mt-0.5">
                Signed in via Google as{' '}
                <strong className="font-mono text-[#003366]">
                  {AUTHORIZED_HELP_ADMIN_EMAIL}
                </strong>{' '}
                · Project{' '}
                <strong className="font-mono text-slate-900">
                  {FIREBASE_PROJECT_ID}
                </strong>{' '}
                · Editing:{' '}
                <strong className="font-mono text-slate-900">
                  {activeLang.toUpperCase()}
                </strong>
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={cloudStatus.syncing}
              onClick={onSyncAllToCloud}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-white bg-emerald-700 hover:bg-emerald-800 disabled:opacity-50 rounded-lg cursor-pointer"
            >
              {cloudStatus.syncing ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Cloud className="w-3.5 h-3.5" />
              )}
              Publish All 4 Languages to Cloud
            </button>

            <button
              type="button"
              disabled={undoCount === 0}
              onClick={onUndo}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-[#003366] bg-white border border-slate-300 rounded-lg hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
            >
              <Undo2 className="w-3.5 h-3.5" />
              Undo ({undoCount})
            </button>

            <button
              type="button"
              onClick={onExportJson}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-[#003366] bg-white border border-slate-300 rounded-lg hover:bg-slate-50 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              Export JSON
            </button>

            <input
              ref={fileRef}
              type="file"
              accept="application/json,.json"
              onChange={handleImportFile}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-white bg-[#003366] hover:bg-[#0b3d70] rounded-lg cursor-pointer"
            >
              <Upload className="w-3.5 h-3.5" />
              Import JSON
            </button>
          </div>
        </div>

        {cloudStatus.error && (
          <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-800 flex items-start gap-2">
            <CloudOff className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
            <span>{cloudStatus.error}</span>
          </div>
        )}
      </div>

      {/* 4-Language Coverage Overview Table */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-3">
        <h4 className="text-sm font-bold text-[#003366]">
          Multilingual Content Matrix (EN / IT / PL / CS)
        </h4>
        <div className="overflow-x-auto border border-slate-200 rounded-lg">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 font-semibold">
                <th className="py-2 px-3">Language</th>
                <th className="py-2 px-3 text-right">Glossary</th>
                <th className="py-2 px-3 text-right">Pictures</th>
                <th className="py-2 px-3 text-right">Anim + Media</th>
                <th className="py-2 px-3 text-right">Examples</th>
                <th className="py-2 px-3 text-right">Files &amp; PDFs</th>
                <th className="py-2 px-3 text-right">Switch</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-mono tabular-nums">
              {HELP_LANGUAGES.map((lang) => {
                const b = store[lang.code];
                const visibleBuiltins =
                  b.animations.length - (b.hiddenAnimationIds?.length ?? 0);
                const customCount = b.customGifs?.length ?? 0;
                const attachmentCount = b.attachments?.length ?? 0;
                const isActive = lang.code === activeLang;
                return (
                  <tr
                    key={lang.code}
                    className={
                      isActive ? 'bg-[#f2f6fb] font-semibold' : 'hover:bg-slate-50'
                    }
                  >
                    <td className="py-2 px-3 font-sans font-semibold text-slate-900">
                      {lang.nativeLabel}{' '}
                      <span className="font-mono text-slate-500">
                        ({lang.shortCode})
                      </span>
                    </td>
                    <td className="py-2 px-3 text-right">{b.glossary.length}</td>
                    <td className="py-2 px-3 text-right">{b.pictures.length}</td>
                    <td className="py-2 px-3 text-right">
                      {visibleBuiltins} + {customCount}
                    </td>
                    <td className="py-2 px-3 text-right">{b.examples.length}</td>
                    <td className="py-2 px-3 text-right">{attachmentCount}</td>
                    <td className="py-2 px-3 text-right font-sans">
                      {isActive ? (
                        <span className="text-[11px] font-bold text-[#003366]">
                          Active
                        </span>
                      ) : (
                        <button
                          type="button"
                          onClick={() => onSelectLanguage(lang.code)}
                          className="px-2 py-0.5 rounded bg-slate-100 text-[#003366] hover:bg-[#003366] hover:text-white font-semibold cursor-pointer"
                        >
                          Edit {lang.shortCode}
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Smart Automated Recommendations & Engineering Audit */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-3.5">
        <div className="flex items-center justify-between gap-2 pb-2 border-b border-slate-100">
          <div className="flex items-center gap-2">
            <Lightbulb className="w-4 h-4 text-amber-600" />
            <h4 className="text-sm font-bold text-[#003366]">
              Smart Help Audit &amp; Actionable Recommendations ({recommendations.length})
            </h4>
          </div>
          <span className="text-[11px] text-slate-500">
            Live diagnostics across all 4 languages &amp; PED calculation rules
          </span>
        </div>

        <div className="space-y-2.5">
          {recommendations.map((rec) => {
            const boxStyle =
              rec.severity === 'high'
                ? 'bg-amber-50/70 border-amber-300'
                : rec.severity === 'medium'
                ? 'bg-[#f2f6fb] border-[#003366]/20'
                : 'bg-slate-50 border-slate-200';
            const icon =
              rec.severity === 'high' ? (
                <AlertTriangle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
              ) : rec.severity === 'medium' ? (
                <Lightbulb className="w-4 h-4 text-[#003366] shrink-0 mt-0.5" />
              ) : (
                <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
              );

            return (
              <div
                key={rec.id}
                className={`p-3.5 rounded-lg border flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${boxStyle}`}
              >
                <div className="flex items-start gap-2.5 min-w-0">
                  {icon}
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-slate-900">{rec.title}</div>
                    <p className="text-xs text-slate-600 mt-0.5 leading-relaxed">
                      {rec.description}
                    </p>
                  </div>
                </div>
                {rec.actionLabel && rec.actionType && (
                  <button
                    type="button"
                    onClick={() => onRunRecommendation(rec)}
                    className="px-3 py-1.5 rounded-md bg-[#003366] text-white text-xs font-semibold hover:bg-[#0b3d70] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    {rec.actionLabel}
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Bottom 2-Column Settings: Branding/Titles + Firebase Security & Reset */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Edit Help Title & Subtitle */}
        <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-3 text-xs">
          <h4 className="text-sm font-bold text-[#003366] pb-2 border-b border-slate-100">
            Help Header Branding ({activeLang.toUpperCase()})
          </h4>
          <div>
            <label className="block font-semibold text-slate-700 mb-1">
              Help Center Title
            </label>
            <input
              type="text"
              value={titleDraft}
              onChange={(e) => setTitleDraft(e.target.value)}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
            />
          </div>
          <div>
            <label className="block font-semibold text-slate-700 mb-1">
              Help Center Subtitle
            </label>
            <textarea
              rows={2}
              value={subtitleDraft}
              onChange={(e) => setSubtitleDraft(e.target.value)}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
            />
          </div>
          <button
            type="button"
            onClick={() => onUpdateHeaderMeta(titleDraft.trim(), subtitleDraft.trim())}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#003366] text-white font-semibold hover:bg-[#0b3d70] cursor-pointer"
          >
            <Save className="w-3.5 h-3.5" />
            Save Header Copy to Cloud
          </button>
        </div>

        {/* Cloud Storage Status & Recovery Controls */}
        <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4 text-xs">
          <div className="flex items-center gap-2 pb-2 border-b border-slate-100">
            <Cloud className="w-4 h-4 text-[#003366]" />
            <h4 className="text-sm font-bold text-[#003366]">
              Firebase Cloud &amp; Factory Reset
            </h4>
          </div>

          <div className="p-3 rounded-lg bg-[#f2f6fb] border border-[#003366]/15 space-y-1 text-slate-700">
            <div className="flex justify-between">
              <span className="text-slate-500">Auth Lock:</span>
              <span className="font-mono font-semibold text-[#003366]">
                Google ({AUTHORIZED_HELP_ADMIN_EMAIL})
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Data Source:</span>
              <span className="font-mono font-semibold uppercase">
                {cloudStatus.source}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Last Cloud Save:</span>
              <span className="font-mono">
                {cloudStatus.lastSavedAt
                  ? new Date(cloudStatus.lastSavedAt).toLocaleString()
                  : 'Not published yet'}
              </span>
            </div>
          </div>

          <div className="pt-2 border-t border-slate-100 space-y-2">
            <div className="font-semibold text-slate-700">Recovery &amp; Reset</div>
            {confirmResetMode === 'none' ? (
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => setConfirmResetMode('lang')}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-amber-300 bg-amber-50 text-amber-800 font-semibold hover:bg-amber-100 cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Reset {activeLang.toUpperCase()} to Default
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmResetMode('all')}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-red-200 bg-red-50 text-red-700 font-semibold hover:bg-red-100 cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Reset All 4 Languages
                </button>
              </div>
            ) : (
              <div className="p-2.5 rounded-lg bg-red-50 border border-red-200 flex flex-wrap items-center justify-between gap-2">
                <span className="font-semibold text-red-800">
                  {confirmResetMode === 'lang'
                    ? `Restore ${activeLang.toUpperCase()} help content to factory defaults?`
                    : 'Restore ALL 4 languages (EN, IT, PL, CS) to factory defaults?'}
                </span>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      if (confirmResetMode === 'lang') onResetLanguage(activeLang);
                      else onResetAllLanguages();
                      setConfirmResetMode('none');
                    }}
                    className="px-2.5 py-1 rounded bg-red-600 text-white font-semibold cursor-pointer"
                  >
                    Confirm Reset
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmResetMode('none')}
                    className="px-2.5 py-1 rounded bg-white border border-slate-300 text-slate-700 cursor-pointer"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Admin Activity Audit Log */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-3">
        <div className="flex items-center gap-2 pb-2 border-b border-slate-100">
          <History className="w-4 h-4 text-[#003366]" />
          <h4 className="text-sm font-bold text-[#003366]">
            Recent Admin Activity Log ({auditLog.length})
          </h4>
        </div>
        {auditLog.length === 0 ? (
          <p className="text-xs text-slate-500">
            No edits recorded yet. Any add, edit, upload, reorder, delete, sync, or import action will appear here with timestamps.
          </p>
        ) : (
          <div className="max-h-48 overflow-y-auto divide-y divide-slate-100 text-xs">
            {auditLog.slice(0, 20).map((entry) => (
              <div
                key={entry.id}
                className="py-2 flex flex-wrap items-baseline justify-between gap-2"
              >
                <div className="min-w-0">
                  <span className="font-mono font-bold text-[#003366] mr-2">
                    [{entry.lang.toUpperCase()}]
                  </span>
                  <span className="font-semibold text-slate-900">{entry.action}:</span>{' '}
                  <span className="text-slate-600">{entry.detail}</span>
                </div>
                <span className="font-mono text-[11px] text-slate-400 shrink-0">
                  {new Date(entry.timestamp).toLocaleTimeString()} · {entry.actor}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
