import React, { useEffect, useState } from 'react';
import { BookOpen, Check, Copy, X } from 'lucide-react';
import { CATEGORY_META } from '../data/defaults';
import {
  DIRECTIVE_LANGUAGES,
  DirectiveLang,
  PED_DIRECTIVE_CLAUSES,
} from '../data/pedDirectiveClauses';
import { AnnexTableId, EquipmentType, PedCategory } from '../types/ped';

interface PedClauseFloatingWindowProps {
  open: boolean;
  category: PedCategory;
  equipmentType?: EquipmentType;
  activeTableId?: AnnexTableId;
  onClose: () => void;
}

const LANG_STORAGE_KEY = 'ped_calc_directive_lang_v1';

export const PedClauseFloatingWindow: React.FC<PedClauseFloatingWindowProps> = ({
  open,
  category,
  equipmentType,
  activeTableId,
  onClose,
}) => {
  const [lang, setLang] = useState<DirectiveLang>(() => {
    try {
      const saved = localStorage.getItem(LANG_STORAGE_KEY) as DirectiveLang | null;
      if (saved && ['en', 'cs', 'it', 'pl'].includes(saved)) {
        return saved;
      }
    } catch {
      // ignore storage errors
    }
    return 'en';
  });
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open, onClose]);

  useEffect(() => {
    setCopied(false);
  }, [lang, category, open]);

  if (!open) return null;

  const clause = PED_DIRECTIVE_CLAUSES[category][lang];
  const catMeta = CATEGORY_META[category];

  const handleSelectLang = (nextLang: DirectiveLang) => {
    setLang(nextLang);
    try {
      localStorage.setItem(LANG_STORAGE_KEY, nextLang);
    } catch {
      // ignore storage errors
    }
  };

  const handleCopy = async () => {
    const fullText = `${clause.articleHeading}\n\n${clause.paragraphs.join('\n\n')}\n\n(${clause.legalRefs})`;
    try {
      await navigator.clipboard.writeText(fullText);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // fallback if clipboard API is unavailable
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-slate-900/45 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="ped-clause-window-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-xl bg-white border border-slate-200 rounded-t-2xl sm:rounded-xl shadow-2xl max-h-[92dvh] flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header Bar */}
        <div className="px-4 sm:px-5 py-3.5 sm:py-4 bg-[#f8fafc] border-b border-slate-200 flex items-start justify-between gap-3 shrink-0">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-500">
              <BookOpen className="w-3.5 h-3.5 text-[#003366] shrink-0" />
              <span className="font-semibold text-[#003366]">{catMeta.label}</span>
              {equipmentType && (
                <>
                  <span aria-hidden="true">·</span>
                  <span>{equipmentType}</span>
                </>
              )}
              {activeTableId && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono tabular-nums">Annex II Table {activeTableId}</span>
                </>
              )}
            </div>
            <h2
              id="ped-clause-window-title"
              className="text-base sm:text-lg font-bold text-slate-900 tracking-tight mt-1"
            >
              {clause.articleHeading}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={clause.closeLabel}
            className="p-2 min-w-[40px] min-h-[40px] inline-flex items-center justify-center rounded-md text-slate-500 hover:text-slate-900 hover:bg-slate-200/70 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#003366] cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* 4-Language Switcher Bar */}
        <div className="px-4 sm:px-5 py-2.5 bg-white border-b border-slate-200 flex flex-wrap items-center justify-between gap-2 shrink-0">
          <div
            className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg overflow-x-auto no-scrollbar max-w-full"
            role="tablist"
            aria-label="Directive text language"
          >
            {DIRECTIVE_LANGUAGES.map((item) => {
              const active = item.code === lang;
              return (
                <button
                  key={item.code}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => handleSelectLang(item.code)}
                  className={`px-2.5 py-1.5 min-h-[34px] text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#003366] ${
                    active
                      ? 'bg-[#003366] text-white shadow-xs'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-white/70'
                  }`}
                >
                  {item.shortCode} · {item.nativeLabel}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 min-h-[36px] text-xs font-medium text-slate-600 hover:text-[#003366] hover:bg-slate-100 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#003366]"
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-600" />
                <span className="text-emerald-700 font-semibold">{clause.copiedLabel}</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" />
                <span>{clause.copyLabel}</span>
              </>
            )}
          </button>
        </div>

        {/* Official PED Directive Paragraph Content */}
        <div className="px-4 sm:px-5 py-4 sm:py-5 space-y-4 flex-1 overflow-y-auto overscroll-contain">
          {clause.paragraphs.map((paragraph, index) => (
            <p
              key={index}
              className="text-[15px] leading-[1.65] text-slate-900 font-normal"
            >
              {paragraph}
            </p>
          ))}
        </div>

        {/* Quiet Legal Reference Footer */}
        <div className="px-4 sm:px-5 py-3 pb-safe bg-[#f8fafc] border-t border-slate-200 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 shrink-0">
          <div className="min-w-0">
            <span className="font-medium text-slate-700">{clause.sourceLabel}</span>
            <span className="mx-1.5" aria-hidden="true">·</span>
            <span className="font-mono text-[11px]">{clause.legalRefs}</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 min-h-[40px] text-xs font-semibold text-white bg-[#003366] hover:bg-[#0b3d70] rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#003366]"
          >
            {clause.closeLabel}
          </button>
        </div>
      </div>
    </div>
  );
};
