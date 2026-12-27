import React, { useMemo, useState } from 'react';
import {
  ArrowUpRight,
  BookOpen,
  Cloud,
  Download,
  FileJson,
  FileSpreadsheet,
  FolderOpen,
  Loader2,
  LogIn,
  RefreshCw,
  Search,
  Trash2,
  UploadCloud,
} from 'lucide-react';
import { CATEGORY_META } from '../data/defaults';
import { AnnexTableId, EquipmentType, PedCategory, SavedCalculation } from '../types/ped';
import { PedClauseFloatingWindow } from './PedClauseFloatingWindow';

interface SavedHistoryViewProps {
  history: SavedCalculation[];
  isSignedIn: boolean;
  userEmail?: string | null;
  isLoadingHistory?: boolean;
  localImportCount?: number;
  onOpenSignIn: () => void;
  onImportLocalToCloud?: () => void;
  onRefreshCloudHistory?: () => void;
  onLoadCalculation: (item: SavedCalculation) => void;
  onDeleteCalculation: (id: string) => void;
  onClearHistory: () => void;
  onGoToCalculator: () => void;
}

export const SavedHistoryView: React.FC<SavedHistoryViewProps> = ({
  history,
  isSignedIn,
  userEmail,
  isLoadingHistory = false,
  localImportCount = 0,
  onOpenSignIn,
  onImportLocalToCloud,
  onRefreshCloudHistory,
  onLoadCalculation,
  onDeleteCalculation,
  onClearHistory,
  onGoToCalculator,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<PedCategory | 'ALL'>('ALL');
  const [confirmClear, setConfirmClear] = useState(false);
  const [clauseTarget, setClauseTarget] = useState<{
    category: PedCategory;
    equipmentType: EquipmentType;
    activeTableId: AnnexTableId;
  } | null>(null);

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return history.filter((item) => {
      if (categoryFilter !== 'ALL' && item.result.finalCategory !== categoryFilter) {
        return false;
      }
      if (!q) return true;
      return (
        item.projectName.toLowerCase().includes(q) ||
        (item.input.sapCode ?? '').toLowerCase().includes(q) ||
        (item.input.customerPartNumber ?? '').toLowerCase().includes(q) ||
        item.result.application.label.toLowerCase().includes(q) ||
        item.result.refrigerant.label.toLowerCase().includes(q) ||
        item.input.headerMaterial.toLowerCase().includes(q) ||
        item.result.equipmentType.toLowerCase().includes(q) ||
        CATEGORY_META[item.result.finalCategory].label.toLowerCase().includes(q)
      );
    });
  }, [history, searchQuery, categoryFilter]);

  const exportCsv = () => {
    const headers = [
      'Saved At',
      'SAP Code',
      'Customer Part Number',
      'Reference Summary',
      'Application',
      'Refrigerant',
      'Fluid Group',
      'Fluid State',
      'Secondary Fluid Air',
      'PS (bar)',
      'Header Material',
      'DN (mm)',
      'Length (mm)',
      'Joint Type',
      'V_H (L)',
      'V_total (L)',
      'Equipment Type',
      'Annex II Table',
      'Final PED Category',
      'EN 14276-2 Cat',
      'Conformity Modules',
      'Pressure Test (PT)',
    ];

    const escapeCsv = (val: string | number | boolean) => {
      const str = String(val);
      if (str.includes(',') || str.includes('"') || str.includes('\n')) {
        return `"${str.replace(/"/g, '""')}"`;
      }
      return str;
    };

    const rows = filtered.map((item) => [
      new Date(item.savedAt).toISOString(),
      item.input.sapCode || '',
      item.input.customerPartNumber || '',
      item.projectName,
      item.result.application.label,
      item.result.refrigerant.label,
      `Group ${item.result.fluidGroup}`,
      item.result.fluidState,
      item.input.secondaryFluidAir ? 'Yes' : 'No',
      item.input.psBar,
      item.input.headerMaterial,
      item.result.effectiveDnMm.toFixed(1),
      item.input.headerLengthMm,
      item.input.jointType,
      item.result.headerVolumeL.toFixed(3),
      item.result.vesselEvalVolumeL.toFixed(2),
      item.result.equipmentType,
      `Table ${item.result.activeTableId}`,
      CATEGORY_META[item.result.finalCategory].label,
      item.result.en14276Category,
      item.result.conformityModules.join(' / '),
      item.result.pressureTestTitle,
    ]);

    const csvContent = [
      headers.map(escapeCsv).join(','),
      ...rows.map((r) => r.map(escapeCsv).join(',')),
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ped-calculations-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const exportJson = () => {
    const blob = new Blob([JSON.stringify(filtered, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ped-calculations-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-4">
      <div className="bg-white border border-slate-200 rounded-xl shadow-xs p-4 sm:p-5">
        <div className="flex flex-wrap items-start justify-between gap-4 pb-4 border-b border-slate-200">
          <div>
            <h1 className="text-lg font-bold text-[#003366]">
              {isSignedIn ? 'My Private Saved History' : 'Saved Calculation History'}
            </h1>
            <p className="text-xs text-slate-500 mt-0.5">
              {isSignedIn
                ? `Private Firebase Cloud history for ${userEmail} (${history.length} saved ${history.length === 1 ? 'record' : 'records'}) — separate from shared "Save to Database".`
                : `Stored locally in this browser (${history.length} saved ${history.length === 1 ? 'record' : 'records'}).`}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={filtered.length === 0}
              onClick={exportCsv}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-[#003366] bg-white border border-slate-300 rounded-lg hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
            >
              <FileSpreadsheet className="w-3.5 h-3.5" />
              Export CSV
            </button>
            <button
              type="button"
              disabled={filtered.length === 0}
              onClick={exportJson}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-[#003366] bg-white border border-slate-300 rounded-lg hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
            >
              <FileJson className="w-3.5 h-3.5" />
              Export JSON
            </button>

            {history.length > 0 && !confirmClear && (
              <button
                type="button"
                onClick={() => setConfirmClear(true)}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-red-700 bg-red-50 border border-red-200 rounded-lg hover:bg-red-100 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                Clear All
              </button>
            )}

            {confirmClear && (
              <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-red-50 border border-red-300 rounded-lg text-xs">
                <span className="font-semibold text-red-800">Delete all saved runs?</span>
                <button
                  type="button"
                  onClick={() => {
                    onClearHistory();
                    setConfirmClear(false);
                  }}
                  className="px-2 py-0.5 rounded bg-red-600 text-white font-semibold hover:bg-red-700 cursor-pointer"
                >
                  Confirm
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmClear(false)}
                  className="px-2 py-0.5 rounded bg-white border border-slate-300 text-slate-700 font-medium hover:bg-slate-50 cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Private Cloud Sync vs Guest Local Banner */}
        {isSignedIn ? (
          <div className="mt-4 p-3 rounded-lg bg-emerald-50/70 border border-emerald-200 flex flex-wrap items-center justify-between gap-3 text-xs">
            <div className="flex items-center gap-2 text-emerald-900">
              <Cloud className="w-4 h-4 text-emerald-700 shrink-0" />
              <span>
                Private Cloud Sync active for{' '}
                <strong className="font-mono">{userEmail}</strong>. Only you can view or edit your personal History.
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {localImportCount > 0 && onImportLocalToCloud && (
                <button
                  type="button"
                  onClick={onImportLocalToCloud}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-[#003366] text-white font-semibold hover:bg-[#0b3d70] cursor-pointer"
                >
                  <UploadCloud className="w-3.5 h-3.5" />
                  Import {localImportCount} local {localImportCount === 1 ? 'record' : 'records'} to Cloud
                </button>
              )}
              {onRefreshCloudHistory && (
                <button
                  type="button"
                  disabled={isLoadingHistory}
                  onClick={onRefreshCloudHistory}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md bg-white border border-emerald-300 text-emerald-900 font-semibold hover:bg-emerald-50 disabled:opacity-50 cursor-pointer"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${isLoadingHistory ? 'animate-spin' : ''}`} />
                  Sync Now
                </button>
              )}
            </div>
          </div>
        ) : (
          <div className="mt-4 p-3 rounded-lg bg-[#f2f6fb] border border-[#003366]/15 flex flex-wrap items-center justify-between gap-3 text-xs">
            <div className="text-slate-700">
              <strong className="text-[#003366]">Guest Mode (Browser-Only):</strong> Sign in with your email and password to save your own private History to the cloud across devices.
            </div>
            <button
              type="button"
              onClick={onOpenSignIn}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-[#003366] text-white font-semibold hover:bg-[#0b3d70] whitespace-nowrap cursor-pointer"
            >
              <LogIn className="w-3.5 h-3.5" />
              Designer Sign-In
            </button>
          </div>
        )}

        {/* Search & Category Filter Toolbar */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 py-4">
          <div className="relative flex-1 md:max-w-md">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search SAP code, customer part no., refrigerant, application..."
              className="w-full min-h-[44px] sm:min-h-0 pl-9 pr-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-[#003366] focus:ring-1 focus:ring-[#003366]"
            />
          </div>

          <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg border border-slate-200 overflow-x-auto no-scrollbar max-w-full">
            {(
              [
                { id: 'ALL', label: 'All' },
                { id: 'NOT_SUBMITTED', label: 'Not Sub.' },
                { id: 'SEP', label: 'Art. 4.3' },
                { id: 'I', label: 'Cat. I' },
                { id: 'II', label: 'Cat. II' },
                { id: 'III', label: 'Cat. III' },
                { id: 'IV', label: 'Cat. IV' },
              ] as { id: PedCategory | 'ALL'; label: string }[]
            ).map((btn) => (
              <button
                key={btn.id}
                type="button"
                onClick={() => setCategoryFilter(btn.id)}
                className={`min-h-[36px] sm:min-h-0 px-2.5 py-1.5 sm:py-1 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  categoryFilter === btn.id
                    ? 'bg-[#003366] text-white'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {btn.label}
              </button>
            ))}
          </div>
        </div>

        {/* History Table or Empty State */}
        {isLoadingHistory ? (
          <div className="py-14 px-6 text-center border border-slate-200 rounded-xl bg-slate-50/40 flex flex-col items-center gap-2 text-xs text-slate-600">
            <Loader2 className="w-6 h-6 animate-spin text-[#003366]" />
            <span>Loading your private cloud history…</span>
          </div>
        ) : history.length === 0 ? (
          <div className="py-14 px-6 text-center border border-dashed border-slate-300 rounded-xl bg-slate-50/50">
            <FolderOpen className="w-10 h-10 text-slate-400 mx-auto mb-3" />
            <h2 className="text-sm font-bold text-slate-800">No saved calculations yet</h2>
            <p className="text-xs text-slate-500 mt-1 max-w-md mx-auto">
              Configure a heat exchanger in the Calculator tab and click{' '}
              <strong>Submit (Save to History)</strong> to archive classification snapshots{' '}
              {isSignedIn ? 'privately in your cloud account' : 'locally in this browser'}. Use{' '}
              <strong>Save to Database</strong> when submitting to the shared engineering database.
            </p>
            <button
              type="button"
              onClick={onGoToCalculator}
              className="mt-4 inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#003366] hover:bg-[#0b3d70] rounded-lg cursor-pointer"
            >
              Return to Calculator
            </button>
          </div>
        ) : filtered.length === 0 ? (
          <div className="py-10 text-center text-xs text-slate-500 border border-slate-200 rounded-lg">
            No saved records match your current search or category filter.
          </div>
        ) : (
          <>
            {/* MOBILE CARD LIST (< md) */}
            <div className="md:hidden space-y-3">
              {filtered.map((item) => {
                const meta = CATEGORY_META[item.result.finalCategory];
                return (
                  <article
                    key={item.id}
                    className="border border-slate-200 rounded-xl p-3.5 bg-white space-y-3 shadow-2xs"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <div className="text-sm font-bold text-slate-900 break-words">
                          {item.input.sapCode ? (
                            <span className="font-mono text-[#003366]">
                              SAP {item.input.sapCode}
                            </span>
                          ) : null}
                          {item.input.sapCode && item.input.customerPartNumber ? ' · ' : ''}
                          {item.input.customerPartNumber ||
                            (!item.input.sapCode
                              ? item.projectName || 'Untitled Heat Exchanger'
                              : '')}
                        </div>
                        <div className="text-[11px] font-mono tabular-nums text-slate-500 mt-0.5">
                          {new Date(item.savedAt).toLocaleString()}
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() =>
                          setClauseTarget({
                            category: item.result.finalCategory,
                            equipmentType: item.result.equipmentType,
                            activeTableId: item.result.activeTableId,
                          })
                        }
                        className={`inline-flex items-center gap-1 px-2.5 py-1 rounded border text-[11px] font-semibold whitespace-nowrap shrink-0 cursor-pointer ${meta.pillClass}`}
                      >
                        <span>{meta.label}</span>
                        <BookOpen className="w-3 h-3 opacity-75 shrink-0" />
                      </button>
                    </div>

                    <div className="text-xs text-slate-700 space-y-0.5">
                      <div className="font-semibold text-slate-800">
                        {item.result.application.label} · {item.result.refrigerant.label}
                      </div>
                      <div className="text-[11px] text-slate-500">
                        Gr.{item.result.fluidGroup} ·{' '}
                        {item.input.secondaryFluidAir ? 'Air' : 'Non-Air'} ·{' '}
                        {item.input.headerMaterial} · {item.input.jointType} · L ={' '}
                        {item.input.headerLengthMm} mm
                      </div>
                    </div>

                    <div className="grid grid-cols-3 gap-px bg-slate-200 border border-slate-200 rounded-lg overflow-hidden text-xs font-mono tabular-nums">
                      <div className="bg-slate-50/80 px-2.5 py-1.5">
                        <div className="text-[10px] font-sans text-slate-500">PS</div>
                        <div className="font-bold text-slate-900">
                          {item.input.psBar.toFixed(1)} bar
                        </div>
                      </div>
                      <div className="bg-slate-50/80 px-2.5 py-1.5">
                        <div className="text-[10px] font-sans text-slate-500">DN / V_H</div>
                        <div className="font-bold text-slate-900">
                          {item.result.effectiveDnMm.toFixed(0)} /{' '}
                          {item.result.headerVolumeL.toFixed(2)}L
                        </div>
                      </div>
                      <div className="bg-slate-50/80 px-2.5 py-1.5">
                        <div className="text-[10px] font-sans text-slate-500">EN 14276-2</div>
                        <div className="font-bold text-[#003366]">
                          Cat. {item.result.en14276Category} · T.{item.result.activeTableId}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => onLoadCalculation(item)}
                        className="flex-1 min-h-[42px] inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-[#e6eef7] text-[#003366] hover:bg-[#003366] hover:text-white text-xs font-semibold transition-colors cursor-pointer"
                      >
                        <ArrowUpRight className="w-4 h-4" />
                        Load in Calculator
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteCalculation(item.id)}
                        className="min-h-[42px] min-w-[44px] inline-flex items-center justify-center rounded-lg border border-slate-200 text-slate-500 hover:text-red-600 hover:bg-red-50 transition-colors cursor-pointer"
                        aria-label={`Delete ${item.projectName}`}
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>

            {/* DESKTOP TABLE (md+) */}
            <div className="hidden md:block overflow-x-auto border border-slate-200 rounded-lg">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 font-semibold">
                    <th className="py-2.5 px-3 whitespace-nowrap">SAP / Customer Part</th>
                    <th className="py-2.5 px-3 whitespace-nowrap">Application &amp; Fluid</th>
                    <th className="py-2.5 px-3 text-right whitespace-nowrap">PS [bar]</th>
                    <th className="py-2.5 px-3 whitespace-nowrap">Header &amp; Joints</th>
                    <th className="py-2.5 px-3 text-right whitespace-nowrap">DN / V_H</th>
                    <th className="py-2.5 px-3 whitespace-nowrap">Classification</th>
                    <th className="py-2.5 px-3 whitespace-nowrap">EN 14276-2</th>
                    <th className="py-2.5 px-3 text-right whitespace-nowrap">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filtered.map((item) => {
                    const meta = CATEGORY_META[item.result.finalCategory];
                    return (
                      <tr key={item.id} className="hover:bg-slate-50/80 transition-colors">
                        <td className="py-2.5 px-3">
                          <div className="font-semibold text-slate-900">
                            {item.input.sapCode ? (
                              <span className="font-mono text-[#003366]">
                                SAP {item.input.sapCode}
                              </span>
                            ) : null}
                            {item.input.sapCode && item.input.customerPartNumber ? ' · ' : ''}
                            {item.input.customerPartNumber ||
                              (!item.input.sapCode
                                ? item.projectName || 'Untitled Heat Exchanger'
                                : '')}
                          </div>
                          <div className="text-[11px] font-mono tabular-nums text-slate-500 mt-0.5">
                            {new Date(item.savedAt).toLocaleString()}
                          </div>
                        </td>
                        <td className="py-2.5 px-3">
                          <div className="font-medium text-slate-800">
                            {item.result.application.label}
                          </div>
                          <div className="text-[11px] text-slate-500 mt-0.5">
                            {item.result.refrigerant.label} · Gr.{item.result.fluidGroup} ·{' '}
                            {item.input.secondaryFluidAir ? 'Air' : 'Non-Air'}
                          </div>
                        </td>
                        <td className="py-2.5 px-3 text-right font-mono tabular-nums font-semibold text-slate-900">
                          {item.input.psBar.toFixed(1)}
                        </td>
                        <td className="py-2.5 px-3">
                          <div className="font-medium text-slate-800">
                            {item.input.headerMaterial} · {item.input.jointType}
                          </div>
                          <div className="text-[11px] font-mono tabular-nums text-slate-500 mt-0.5">
                            L = {item.input.headerLengthMm} mm
                          </div>
                        </td>
                        <td className="py-2.5 px-3 text-right font-mono tabular-nums">
                          <div className="text-slate-900 font-semibold">
                            DN {item.result.effectiveDnMm.toFixed(1)}
                          </div>
                          <div className="text-[11px] text-slate-500">
                            {item.result.headerVolumeL.toFixed(3)} L
                          </div>
                        </td>
                        <td className="py-2.5 px-3">
                          <button
                            type="button"
                            onClick={() =>
                              setClauseTarget({
                                category: item.result.finalCategory,
                                equipmentType: item.result.equipmentType,
                                activeTableId: item.result.activeTableId,
                              })
                            }
                            title="Read official PED 2014/68/EU directive text (EN / CS / IT / PL)"
                            className={`inline-flex items-center gap-1 px-2 py-0.5 rounded border text-[11px] font-semibold whitespace-nowrap hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#003366] cursor-pointer ${meta.pillClass}`}
                          >
                            <span>{meta.label}</span>
                            <BookOpen className="w-3 h-3 opacity-75 shrink-0" />
                          </button>
                          <div className="text-[11px] text-slate-500 mt-0.5 font-mono">
                            {item.result.equipmentType} · T.{item.result.activeTableId}
                          </div>
                        </td>
                        <td className="py-2.5 px-3 font-mono font-bold text-[#003366]">
                          Cat. {item.result.en14276Category}
                        </td>
                        <td className="py-2.5 px-3 text-right whitespace-nowrap">
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => onLoadCalculation(item)}
                              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-[#e6eef7] text-[#003366] hover:bg-[#003366] hover:text-white font-semibold transition-colors cursor-pointer"
                            >
                              <ArrowUpRight className="w-3.5 h-3.5" />
                              Load
                            </button>
                            <button
                              type="button"
                              onClick={() => onDeleteCalculation(item.id)}
                              className="p-1.5 rounded-md text-slate-400 hover:text-red-600 hover:bg-red-50 transition-colors cursor-pointer"
                              aria-label={`Delete ${item.projectName}`}
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>

      {/* Footer export note */}
      {history.length > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 px-1">
          <span>
            Showing {filtered.length} of {history.length} saved calculations stored{' '}
            {isSignedIn ? `privately in Firebase Cloud (${userEmail})` : 'in browser localStorage'}.
          </span>
          <span className="inline-flex items-center gap-1">
            <Download className="w-3.5 h-3.5" /> CSV &amp; JSON export reflect active filters.
          </span>
        </div>
      )}
      {clauseTarget && (
        <PedClauseFloatingWindow
          open={true}
          category={clauseTarget.category}
          equipmentType={clauseTarget.equipmentType}
          activeTableId={clauseTarget.activeTableId}
          onClose={() => setClauseTarget(null)}
        />
      )}
    </div>
  );
};
