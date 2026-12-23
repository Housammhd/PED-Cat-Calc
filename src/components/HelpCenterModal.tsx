import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowUpRight,
  BookOpen,
  Film,
  Globe,
  GraduationCap,
  Image as ImageIcon,
  Search,
  X,
} from 'lucide-react';
import {
  GlossaryGroupId,
  HELP_CONTENT,
  HELP_LANGUAGES,
  HelpLang,
  TrainingExample,
} from '../data/helpContent';
import { HelpAnimatedCard } from './HelpAnimatedVisuals';
import { HelpAnnotatedPicture } from './HelpAnnotatedPicture';

interface HelpCenterModalProps {
  isOpen: boolean;
  language: HelpLang;
  onChangeLanguage: (lang: HelpLang) => void;
  onClose: () => void;
  onLoadExample: (example: TrainingExample) => void;
}

type HelpSubTab = 'glossary' | 'pictures' | 'animations' | 'examples';

export const HelpCenterModal: React.FC<HelpCenterModalProps> = ({
  isOpen,
  language,
  onChangeLanguage,
  onClose,
  onLoadExample,
}) => {
  const [subTab, setSubTab] = useState<HelpSubTab>('glossary');
  const [searchQuery, setSearchQuery] = useState('');
  const [groupFilter, setGroupFilter] = useState<GlossaryGroupId | 'ALL'>('ALL');

  const content = HELP_CONTENT[language];

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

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

  if (!isOpen) return null;

  return (
    <div
      className="no-print fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-2 sm:p-5"
      role="dialog"
      aria-modal="true"
      aria-labelledby="help-modal-title"
      onClick={onClose}
    >
      <div
        className="bg-[#f4f6f9] border border-slate-300 rounded-xl shadow-2xl w-full max-w-6xl h-[92vh] flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Modal Header + 4-Language Switcher */}
        <div className="bg-[#003366] text-white px-5 py-4 flex flex-wrap items-center justify-between gap-4 shrink-0">
          <div className="min-w-0">
            <h2 id="help-modal-title" className="text-base sm:text-lg font-bold tracking-tight">
              {content.modalTitle}
            </h2>
            <p className="text-xs text-blue-100 mt-0.5 max-w-2xl">
              {content.modalSubtitle}
            </p>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            {/* 4-Language Selector (EN / IT / PL / CS) */}
            <div
              className="inline-flex items-center gap-1 bg-[#002244] p-1 rounded-lg border border-white/15"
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
                    className={`px-2.5 py-1 rounded-md text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                      active
                        ? 'bg-white text-[#003366]'
                        : 'text-blue-100 hover:text-white hover:bg-white/10'
                    }`}
                    title={lang.englishName}
                  >
                    <span className="font-mono mr-1">{lang.shortCode}</span>
                    <span className="hidden sm:inline">{lang.nativeLabel}</span>
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={onClose}
              className="p-2 rounded-lg text-blue-100 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
              aria-label={content.ui.closeLabel}
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Section Tabs Bar */}
        <div className="bg-white border-b border-slate-200 px-5 shrink-0 overflow-x-auto">
          <div className="flex items-center gap-6" role="tablist">
            {(
              [
                { id: 'glossary', label: content.tabs.glossary, icon: BookOpen },
                { id: 'pictures', label: content.tabs.pictures, icon: ImageIcon },
                { id: 'animations', label: content.tabs.animations, icon: Film },
                { id: 'examples', label: content.tabs.examples, icon: GraduationCap },
              ] as { id: HelpSubTab; label: string; icon: React.ComponentType<{ className?: string }> }[]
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
        <div className="flex-1 overflow-y-auto p-4 sm:p-6">
          {/* TAB 1: SEARCHABLE GLOSSARY */}
          {subTab === 'glossary' && (
            <div className="space-y-4">
              {/* Search & Group Filter Toolbar */}
              <div className="bg-white border border-slate-200 rounded-xl p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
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

                <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-lg border border-slate-200">
                  <button
                    type="button"
                    onClick={() => setGroupFilter('ALL')}
                    className={`px-2.5 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap cursor-pointer ${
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
              </div>

              {/* Glossary Cards Grid */}
              {filteredGlossary.length === 0 ? (
                <div className="bg-white border border-slate-200 rounded-xl p-10 text-center text-sm text-slate-500">
                  {content.ui.noResults}
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {filteredGlossary.map((item) => (
                    <article
                      key={item.id}
                      className="bg-white border border-slate-200 rounded-xl p-4 flex flex-col justify-between gap-3"
                    >
                      <div className="space-y-2">
                        <div className="flex items-baseline justify-between gap-2 border-b border-slate-100 pb-2">
                          <h3 className="text-sm font-bold text-[#003366] leading-snug">
                            {item.term}
                          </h3>
                          <span className="text-xs font-mono font-semibold text-slate-500 shrink-0">
                            {item.code}
                          </span>
                        </div>
                        <p className="text-xs text-slate-700 leading-relaxed">
                          {item.meaning}
                        </p>
                      </div>

                      <div className="space-y-2 pt-2 border-t border-slate-100 text-xs">
                        <div className="bg-slate-50 border border-slate-200/80 rounded-lg p-2.5">
                          <div className="text-[11px] font-bold text-[#003366]">
                            {content.ui.formulaLabel}
                          </div>
                          <p className="text-slate-700 mt-0.5 leading-relaxed">
                            {item.ruleOrFormula}
                          </p>
                        </div>

                        <div className="bg-[#f2f6fb] border border-[#003366]/15 rounded-lg p-2.5">
                          <div className="text-[11px] font-bold text-[#0b3d70]">
                            {content.ui.exampleLabel}
                          </div>
                          <p className="text-slate-700 mt-0.5 leading-relaxed">
                            {item.example}
                          </p>
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* TAB 2: ANNOTATED TECHNICAL PICTURES */}
          {subTab === 'pictures' && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
              {content.pictures.map((pic) => (
                <HelpAnnotatedPicture
                  key={`${language}-${pic.id}`}
                  guide={pic}
                  clickHint={content.ui.clickCalloutHint}
                />
              ))}
            </div>
          )}

          {/* TAB 3: ANIMATED GUIDES (LOOPING GIF-STYLE INTERACTIVE VISUALS) */}
          {subTab === 'animations' && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
              {content.animations.map((anim) => (
                <HelpAnimatedCard
                  key={`${language}-${anim.id}`}
                  anim={anim}
                  playLabel={content.ui.playLabel}
                  pauseLabel={content.ui.pauseLabel}
                  stepLabel={content.ui.stepLabel}
                  animatedLoopTag={content.ui.animatedLoopTag}
                />
              ))}
            </div>
          )}

          {/* TAB 4: WORKED TRAINING EXAMPLES */}
          {subTab === 'examples' && (
            <div className="space-y-4">
              {content.examples.map((ex) => (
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

                  <div className="shrink-0">
                    <button
                      type="button"
                      onClick={() => onLoadExample(ex)}
                      className="w-full lg:w-auto inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-[#003366] hover:bg-[#0b3d70] text-white text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer"
                    >
                      <ArrowUpRight className="w-4 h-4" />
                      {content.ui.tryInCalculator}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
