import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowUpRight,
  BookOpen,
  CheckCircle2,
  Database,
  Download,
  Eye,
  FileCode2,
  FileJson,
  FileSpreadsheet,
  FileText,
  Loader2,
  Pencil,
  RefreshCw,
  Save,
  Search,
  Table2,
  Trash2,
  Users,
  X,
} from 'lucide-react';
import {
  CATEGORY_META,
  formatReferenceLabel,
  normalizeApplicationId,
} from '../data/defaults';
import {
  AnnexTableId,
  AppConfig,
  CalculatorInput,
  DesignerProfile,
  EquipmentType,
  HeaderMaterial,
  JointType,
  PedCategory,
  SharedCalculationStatus,
  SharedDatabaseRecord,
} from '../types/ped';
import {
  DatabaseExportFormat,
  deleteSharedDatabaseRecord,
  exportSharedDatabaseRecords,
  loadRegisteredDesigners,
  loadSharedDatabaseRecords,
  updateSharedDatabaseRecord,
} from '../utils/calculationsDb';
import { calculatePedClassification } from '../utils/pedCalculator';
import { PedClauseFloatingWindow } from './PedClauseFloatingWindow';

interface AdminDatabaseTabProps {
  config: AppConfig;
  onLoadInCalculator?: (record: SharedDatabaseRecord) => void;
  onShowToast: (msg: string) => void;
}

const STATUS_META: Record<
  SharedCalculationStatus,
  { label: string; badgeClass: string }
> = {
  submitted: {
    label: 'Submitted',
    badgeClass: 'bg-blue-50 text-blue-800 border-blue-200',
  },
  reviewed: {
    label: 'Reviewed',
    badgeClass: 'bg-amber-50 text-amber-800 border-amber-200',
  },
  approved: {
    label: 'Approved',
    badgeClass: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  },
  archived: {
    label: 'Archived',
    badgeClass: 'bg-slate-100 text-slate-700 border-slate-300',
  },
};

export const AdminDatabaseTab: React.FC<AdminDatabaseTabProps> = ({
  config,
  onLoadInCalculator,
  onShowToast,
}) => {
  const [records, setRecords] = useState<SharedDatabaseRecord[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<PedCategory | 'ALL'>('ALL');
  const [statusFilter, setStatusFilter] = useState<SharedCalculationStatus | 'ALL'>(
    'ALL'
  );

  // Edit / Examine modal state
  const [editingRecord, setEditingRecord] = useState<SharedDatabaseRecord | null>(
    null
  );
  const [editProjectName, setEditProjectName] = useState('');
  const [editDesignerName, setEditDesignerName] = useState('');
  const [editDesignerEmail, setEditDesignerEmail] = useState('');
  const [editStatus, setEditStatus] = useState<SharedCalculationStatus>('submitted');
  const [editAdminNotes, setEditAdminNotes] = useState('');
  const [editInput, setEditInput] = useState<CalculatorInput | null>(null);
  const [isSavingEdit, setIsSavingEdit] = useState(false);
  const [editError, setEditError] = useState<string | null>(null);

  // Inline delete confirm
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  // Clause viewer modal
  const [clauseTarget, setClauseTarget] = useState<{
    category: PedCategory;
    equipmentType: EquipmentType;
    activeTableId: AnnexTableId;
  } | null>(null);

  const fetchRecords = useCallback(async () => {
    setIsLoading(true);
    setLoadError(null);
    const res = await loadSharedDatabaseRecords(500);
    if (res.ok) {
      setRecords(res.records);
    } else {
      setLoadError(res.error || 'Could not load shared database records.');
    }
    setIsLoading(false);
  }, []);

  useEffect(() => {
    void fetchRecords();
  }, [fetchRecords]);

  // Live recalculated PED result inside the Edit / Examine modal
  const liveEditedResult = useMemo(() => {
    if (!editInput) return null;
    return calculatePedClassification(editInput, config);
  }, [editInput, config]);

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return records.filter((rec) => {
      if (categoryFilter !== 'ALL' && rec.result.finalCategory !== categoryFilter) {
        return false;
      }
      if (statusFilter !== 'ALL' && rec.status !== statusFilter) {
        return false;
      }
      if (!q) return true;
      return (
        rec.projectName.toLowerCase().includes(q) ||
        (rec.input.sapCode ?? '').toLowerCase().includes(q) ||
        (rec.input.customerPartNumber ?? '').toLowerCase().includes(q) ||
        rec.submittedByName.toLowerCase().includes(q) ||
        rec.submittedByEmail.toLowerCase().includes(q) ||
        rec.result.application.label.toLowerCase().includes(q) ||
        rec.result.refrigerant.label.toLowerCase().includes(q) ||
        rec.adminNotes.toLowerCase().includes(q) ||
        CATEGORY_META[rec.result.finalCategory].label.toLowerCase().includes(q)
      );
    });
  }, [records, searchQuery, categoryFilter, statusFilter]);

  const stats = useMemo(() => {
    const uniqueDesigners = new Set(
      records.map((r) => (r.submittedByEmail || 'guest').toLowerCase())
    ).size;
    const highRiskCount = records.filter((r) =>
      ['II', 'III', 'IV'].includes(r.result.finalCategory)
    ).length;
    const pendingCount = records.filter((r) => r.status === 'submitted').length;
    return {
      total: records.length,
      uniqueDesigners,
      highRiskCount,
      pendingCount,
    };
  }, [records]);

  const openExamineModal = (rec: SharedDatabaseRecord) => {
    setEditingRecord(rec);
    setEditProjectName(rec.projectName);
    setEditDesignerName(rec.submittedByName);
    setEditDesignerEmail(rec.submittedByEmail);
    setEditStatus(rec.status);
    setEditAdminNotes(rec.adminNotes || '');
    setEditInput({
      ...structuredClone(rec.input),
      sapCode: rec.input.sapCode ?? '',
      customerPartNumber: rec.input.customerPartNumber ?? '',
      applicationId: normalizeApplicationId(rec.input.applicationId),
    });
    setEditError(null);
  };

  const closeExamineModal = () => {
    setEditingRecord(null);
    setEditInput(null);
    setEditError(null);
  };

  const handleSaveEdit = async () => {
    if (!editingRecord || !editInput || !liveEditedResult) return;
    const sap = (editInput.sapCode ?? '').replace(/\D/g, '').slice(0, 8);
    if (sap.length > 0 && sap.length !== 8) {
      setEditError('SAP Code must be exactly 8 numeric digits (or leave it blank).');
      return;
    }
    setIsSavingEdit(true);
    setEditError(null);

    const cpn = (editInput.customerPartNumber ?? '').trim();
    const resolvedProjectName =
      formatReferenceLabel(sap, cpn, editProjectName) || editingRecord.projectName;

    const nextRecord: SharedDatabaseRecord = {
      ...editingRecord,
      projectName: resolvedProjectName,
      submittedByName: editDesignerName.trim() || 'Guest Designer',
      submittedByEmail: editDesignerEmail.trim() || 'guest@anonymous',
      status: editStatus,
      adminNotes: editAdminNotes,
      input: {
        ...editInput,
        sapCode: sap,
        customerPartNumber: cpn,
        projectName: resolvedProjectName,
      },
      result: liveEditedResult,
    };

    const res = await updateSharedDatabaseRecord(nextRecord);
    setIsSavingEdit(false);
    if (res.ok && res.updated) {
      setRecords((prev) =>
        prev.map((item) => (item.id === res.updated!.id ? res.updated! : item))
      );
      onShowToast(
        `Updated "${res.updated.projectName}" in Firebase Database (${CATEGORY_META[res.updated.result.finalCategory].label}).`
      );
      closeExamineModal();
    } else {
      setEditError(res.error || 'Could not save changes to Firebase.');
    }
  };

  const handleQuickStatusChange = async (
    rec: SharedDatabaseRecord,
    nextStatus: SharedCalculationStatus
  ) => {
    const res = await updateSharedDatabaseRecord({ ...rec, status: nextStatus });
    if (res.ok && res.updated) {
      setRecords((prev) =>
        prev.map((item) => (item.id === res.updated!.id ? res.updated! : item))
      );
      onShowToast(
        `Status for "${rec.projectName}" changed to ${STATUS_META[nextStatus].label}.`
      );
    } else {
      onShowToast(res.error || 'Could not update status.');
    }
  };

  const handleDelete = async (id: string) => {
    setDeletingId(id);
    const res = await deleteSharedDatabaseRecord(id);
    setDeletingId(null);
    setConfirmDeleteId(null);
    if (res.ok) {
      setRecords((prev) => prev.filter((item) => item.id !== id));
      onShowToast('Record deleted from shared Firebase Database.');
    } else {
      onShowToast(res.error || 'Could not delete record.');
    }
  };

  const handleExport = (format: DatabaseExportFormat) => {
    if (filtered.length === 0) return;
    exportSharedDatabaseRecords(filtered, format);
    const formatNames: Record<DatabaseExportFormat, string> = {
      csv: 'CSV (.csv)',
      excel: 'Excel (.xls)',
      json: 'JSON (.json)',
      tsv: 'TSV (.tsv)',
      html: 'HTML Report (.html)',
    };
    onShowToast(
      `Extracted ${filtered.length} database ${filtered.length === 1 ? 'record' : 'records'} as ${formatNames[format]}.`
    );
  };

  return (
    <div className="space-y-4">
      {/* KPI Summary Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-xs">
          <div className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
            Total Submitted
          </div>
          <div className="text-2xl font-bold font-mono tabular-nums text-[#003366] mt-1">
            {stats.total}
          </div>
          <div className="text-[11px] text-slate-500 mt-0.5">
            Collection: <code className="font-mono">sharedCalculations</code>
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-xs">
          <div className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
            Pending Review
          </div>
          <div className="text-2xl font-bold font-mono tabular-nums text-blue-700 mt-1">
            {stats.pendingCount}
          </div>
          <div className="text-[11px] text-slate-500 mt-0.5">
            Status: Submitted
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-xs">
          <div className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
            Category II – IV
          </div>
          <div className="text-2xl font-bold font-mono tabular-nums text-amber-700 mt-1">
            {stats.highRiskCount}
          </div>
          <div className="text-[11px] text-slate-500 mt-0.5">
            Notified Body / Enhanced QA
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-xs">
          <div className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
            Submitting Designers
          </div>
          <div className="text-2xl font-bold font-mono tabular-nums text-emerald-700 mt-1">
            {stats.uniqueDesigners}
          </div>
          <div className="text-[11px] text-slate-500 mt-0.5">
            Distinct emails / guests
          </div>
        </div>
      </div>

      {/* Main Database Explorer & Multi-Format Export Panel */}
      <div className="bg-white border border-slate-200 rounded-xl shadow-xs p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-4 pb-4 border-b border-slate-200">
          <div>
            <h2 className="text-base font-bold text-[#003366] flex items-center gap-2">
              <Database className="w-4 h-4" />
              Shared Engineering Database (Save to Database Submissions)
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Examine, edit parameters with live PED recalculation, approve, or extract submissions into multiple file types.
            </p>
          </div>

          <button
            type="button"
            disabled={isLoading}
            onClick={() => void fetchRecords()}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-[#003366] bg-white border border-slate-300 rounded-lg hover:bg-slate-50 disabled:opacity-50 cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
            Refresh Database
          </button>
        </div>

        {/* Multi-Format Extract / Export Bar */}
        <div className="p-3.5 rounded-lg bg-[#f2f6fb] border border-[#003366]/15 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs font-semibold text-[#003366]">
            <Download className="w-4 h-4 shrink-0" />
            <span>
              Extract {filtered.length}{' '}
              {filtered.length === 1 ? 'Record' : 'Records'} (Filtered):
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={filtered.length === 0}
              onClick={() => handleExport('excel')}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-[#003366] hover:bg-[#0b3d70] disabled:opacity-40 rounded-md transition-colors cursor-pointer"
            >
              <FileSpreadsheet className="w-3.5 h-3.5" />
              Excel (.xls)
            </button>
            <button
              type="button"
              disabled={filtered.length === 0}
              onClick={() => handleExport('csv')}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#003366] bg-white border border-[#003366]/30 hover:bg-blue-50 disabled:opacity-40 rounded-md transition-colors cursor-pointer"
            >
              <Table2 className="w-3.5 h-3.5" />
              CSV (.csv)
            </button>
            <button
              type="button"
              disabled={filtered.length === 0}
              onClick={() => handleExport('json')}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#003366] bg-white border border-[#003366]/30 hover:bg-blue-50 disabled:opacity-40 rounded-md transition-colors cursor-pointer"
            >
              <FileJson className="w-3.5 h-3.5" />
              JSON (.json)
            </button>
            <button
              type="button"
              disabled={filtered.length === 0}
              onClick={() => handleExport('tsv')}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#003366] bg-white border border-[#003366]/30 hover:bg-blue-50 disabled:opacity-40 rounded-md transition-colors cursor-pointer"
            >
              <FileText className="w-3.5 h-3.5" />
              TSV (.tsv)
            </button>
            <button
              type="button"
              disabled={filtered.length === 0}
              onClick={() => handleExport('html')}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#003366] bg-white border border-[#003366]/30 hover:bg-blue-50 disabled:opacity-40 rounded-md transition-colors cursor-pointer"
            >
              <FileCode2 className="w-3.5 h-3.5" />
              HTML Report
            </button>
          </div>
        </div>

        {/* Error Banner */}
        {loadError && (
          <div className="p-3.5 rounded-lg bg-red-50 border border-red-200 text-xs text-red-800 flex items-start gap-2.5">
            <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
            <div className="space-y-1">
              <div className="font-bold">Could not load Shared Database</div>
              <p className="leading-relaxed">{loadError}</p>
            </div>
          </div>
        )}

        {/* Search & Filters */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="relative flex-1 lg:max-w-md">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search SAP code, customer part no., designer email, refrigerant, notes..."
              className="w-full min-h-[44px] sm:min-h-0 pl-9 pr-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-[#003366] focus:ring-1 focus:ring-[#003366]"
            />
          </div>

          <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-2">
            <select
              value={statusFilter}
              onChange={(e) =>
                setStatusFilter(e.target.value as SharedCalculationStatus | 'ALL')
              }
              aria-label="Filter by review status"
              className="min-h-[40px] sm:min-h-0 px-2.5 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-300 rounded-lg"
            >
              <option value="ALL">All Statuses</option>
              <option value="submitted">Submitted</option>
              <option value="reviewed">Reviewed</option>
              <option value="approved">Approved</option>
              <option value="archived">Archived</option>
            </select>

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
        </div>

        {/* Table Content */}
        {isLoading ? (
          <div className="py-12 text-center text-xs text-slate-500 flex flex-col items-center gap-2">
            <Loader2 className="w-6 h-6 animate-spin text-[#003366]" />
            <span>Loading calculations from Firebase Database…</span>
          </div>
        ) : records.length === 0 ? (
          <div className="py-12 px-6 text-center border border-dashed border-slate-300 rounded-xl bg-slate-50/50 space-y-1.5">
            <Database className="w-9 h-9 text-slate-400 mx-auto" />
            <div className="text-sm font-bold text-slate-800">
              No calculations saved to the shared database yet
            </div>
            <p className="text-xs text-slate-500 max-w-md mx-auto">
              When any designer or user clicks <strong>Save to Database</strong> in the Calculator tab, their record appears here for review, editing, and multi-format export.
            </p>
          </div>
        ) : filtered.length === 0 ? (
          <div className="py-10 text-center text-xs text-slate-500 border border-slate-200 rounded-lg">
            No database records match your active search or filters.
          </div>
        ) : (
          <>
            {/* MOBILE CARD LIST (< md) */}
            <div className="md:hidden space-y-3">
              {filtered.map((rec) => {
                const meta = CATEGORY_META[rec.result.finalCategory];
                const statusMeta = STATUS_META[rec.status] ?? STATUS_META.submitted;
                return (
                  <article
                    key={rec.id}
                    className="border border-slate-200 rounded-xl p-3.5 bg-white space-y-3 shadow-2xs"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <div className="text-sm font-bold text-slate-900 break-words">
                          {rec.input.sapCode ? (
                            <span className="font-mono text-[#003366]">
                              SAP {rec.input.sapCode}
                            </span>
                          ) : null}
                          {rec.input.sapCode && rec.input.customerPartNumber ? ' · ' : ''}
                          {rec.input.customerPartNumber ||
                            (!rec.input.sapCode ? rec.projectName : '')}
                        </div>
                        <div className="text-[11px] font-mono tabular-nums text-slate-500 mt-0.5">
                          {new Date(rec.createdAt).toLocaleString()}
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() =>
                          setClauseTarget({
                            category: rec.result.finalCategory,
                            equipmentType: rec.result.equipmentType,
                            activeTableId: rec.result.activeTableId,
                          })
                        }
                        className={`inline-flex items-center gap-1 px-2.5 py-1 rounded border text-[11px] font-semibold whitespace-nowrap shrink-0 cursor-pointer ${meta.pillClass}`}
                      >
                        <span>{meta.label}</span>
                        <BookOpen className="w-3 h-3 opacity-75 shrink-0" />
                      </button>
                    </div>

                    <div className="text-xs text-slate-700 space-y-1">
                      <div className="font-semibold text-slate-800">
                        {rec.result.application.label} · {rec.result.refrigerant.label}
                      </div>
                      <div className="text-[11px] font-mono tabular-nums text-slate-500">
                        PS {rec.input.psBar.toFixed(1)} bar · {rec.input.headerMaterial} DN{' '}
                        {rec.result.effectiveDnMm.toFixed(1)} · V_H{' '}
                        {rec.result.headerVolumeL.toFixed(2)} L · EN14276 Cat.{' '}
                        {rec.result.en14276Category}
                      </div>
                      <div className="text-[11px] text-slate-600 break-all">
                        By <strong>{rec.submittedByName || 'Guest Designer'}</strong> (
                        <span className="font-mono">{rec.submittedByEmail}</span>)
                      </div>
                    </div>

                    {rec.adminNotes && (
                      <div className="text-[11px] text-amber-800 bg-amber-50 border border-amber-200/80 rounded px-2.5 py-1.5">
                        Note: {rec.adminNotes}
                      </div>
                    )}

                    <div className="flex items-center justify-between gap-2 pt-1">
                      <label className="text-[11px] font-semibold text-slate-500">
                        Status
                      </label>
                      <select
                        value={rec.status}
                        onChange={(e) =>
                          void handleQuickStatusChange(
                            rec,
                            e.target.value as SharedCalculationStatus
                          )
                        }
                        aria-label={`Change status for ${rec.projectName}`}
                        className={`min-h-[38px] px-2.5 py-1 text-xs font-semibold rounded-md border cursor-pointer ${statusMeta.badgeClass}`}
                      >
                        <option value="submitted">Submitted</option>
                        <option value="reviewed">Reviewed</option>
                        <option value="approved">Approved</option>
                        <option value="archived">Archived</option>
                      </select>
                    </div>

                    {confirmDeleteId === rec.id ? (
                      <div className="flex items-center justify-between gap-2 p-2 rounded-lg bg-red-50 border border-red-200 text-xs">
                        <span className="font-semibold text-red-800">Delete record?</span>
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            disabled={deletingId === rec.id}
                            onClick={() => void handleDelete(rec.id)}
                            className="min-h-[36px] px-3 py-1 rounded bg-red-600 text-white font-semibold cursor-pointer"
                          >
                            {deletingId === rec.id ? 'Deleting…' : 'Confirm'}
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(null)}
                            className="min-h-[36px] px-3 py-1 rounded bg-white border border-slate-300 text-slate-700 cursor-pointer"
                          >
                            Cancel
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="flex items-center gap-2 pt-1">
                        <button
                          type="button"
                          onClick={() => openExamineModal(rec)}
                          className="flex-1 min-h-[42px] inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-[#e6eef7] text-[#003366] hover:bg-[#003366] hover:text-white text-xs font-semibold transition-colors cursor-pointer"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                          Examine / Edit
                        </button>
                        {onLoadInCalculator && (
                          <button
                            type="button"
                            onClick={() => onLoadInCalculator(rec)}
                            className="min-h-[42px] min-w-[44px] inline-flex items-center justify-center rounded-lg border border-slate-200 text-[#003366] hover:bg-blue-50 transition-colors cursor-pointer"
                            title="Open in Calculator workspace"
                            aria-label={`Open ${rec.projectName} in Calculator`}
                          >
                            <ArrowUpRight className="w-4 h-4" />
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(rec.id)}
                          className="min-h-[42px] min-w-[44px] inline-flex items-center justify-center rounded-lg border border-slate-200 text-slate-500 hover:text-red-600 hover:bg-red-50 transition-colors cursor-pointer"
                          title="Delete database record"
                          aria-label={`Delete ${rec.projectName}`}
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    )}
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
                    <th className="py-2.5 px-3 whitespace-nowrap">Designer</th>
                    <th className="py-2.5 px-3 whitespace-nowrap">Design Summary</th>
                    <th className="py-2.5 px-3 whitespace-nowrap">PED Classification</th>
                    <th className="py-2.5 px-3 whitespace-nowrap">Status</th>
                    <th className="py-2.5 px-3 text-right whitespace-nowrap">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filtered.map((rec) => {
                    const meta = CATEGORY_META[rec.result.finalCategory];
                    const statusMeta = STATUS_META[rec.status] ?? STATUS_META.submitted;
                    return (
                      <tr key={rec.id} className="hover:bg-slate-50/80 transition-colors">
                        <td className="py-2.5 px-3 max-w-[230px]">
                          <div className="font-semibold text-slate-900 truncate" title={rec.projectName}>
                            {rec.input.sapCode ? (
                              <span className="font-mono text-[#003366]">
                                SAP {rec.input.sapCode}
                              </span>
                            ) : null}
                            {rec.input.sapCode && rec.input.customerPartNumber ? ' · ' : ''}
                            {rec.input.customerPartNumber ||
                              (!rec.input.sapCode ? rec.projectName : '')}
                          </div>
                          <div className="text-[11px] font-mono tabular-nums text-slate-500 mt-0.5">
                            {new Date(rec.createdAt).toLocaleString()}
                          </div>
                          {rec.adminNotes && (
                            <div className="text-[11px] text-amber-800 bg-amber-50 border border-amber-200/80 rounded px-1.5 py-0.5 mt-1 truncate" title={rec.adminNotes}>
                              Note: {rec.adminNotes}
                            </div>
                          )}
                        </td>

                        <td className="py-2.5 px-3">
                          <div className="font-medium text-slate-800">
                            {rec.submittedByName || 'Guest Designer'}
                          </div>
                          <div className="text-[11px] font-mono text-slate-500 mt-0.5">
                            {rec.submittedByEmail}
                          </div>
                        </td>

                        <td className="py-2.5 px-3">
                          <div className="font-medium text-slate-800">
                            {rec.result.application.label} · {rec.result.refrigerant.label}
                          </div>
                          <div className="text-[11px] font-mono tabular-nums text-slate-500 mt-0.5">
                            PS {rec.input.psBar.toFixed(1)} bar · {rec.input.headerMaterial} DN{' '}
                            {rec.result.effectiveDnMm.toFixed(1)} · V_H{' '}
                            {rec.result.headerVolumeL.toFixed(2)} L · {rec.input.jointType}
                          </div>
                        </td>

                        <td className="py-2.5 px-3">
                          <button
                            type="button"
                            onClick={() =>
                              setClauseTarget({
                                category: rec.result.finalCategory,
                                equipmentType: rec.result.equipmentType,
                                activeTableId: rec.result.activeTableId,
                              })
                            }
                            className={`inline-flex items-center gap-1 px-2 py-0.5 rounded border text-[11px] font-semibold whitespace-nowrap hover:underline cursor-pointer ${meta.pillClass}`}
                          >
                            <span>{meta.label}</span>
                            <BookOpen className="w-3 h-3 opacity-75 shrink-0" />
                          </button>
                          <div className="text-[11px] font-mono text-slate-500 mt-0.5">
                            {rec.result.equipmentType} · T.{rec.result.activeTableId} · EN14276 Cat.{' '}
                            {rec.result.en14276Category}
                          </div>
                        </td>

                        <td className="py-2.5 px-3">
                          <select
                            value={rec.status}
                            onChange={(e) =>
                              void handleQuickStatusChange(
                                rec,
                                e.target.value as SharedCalculationStatus
                              )
                            }
                            aria-label={`Change status for ${rec.projectName}`}
                            className={`px-2 py-1 text-[11px] font-semibold rounded-md border cursor-pointer ${statusMeta.badgeClass}`}
                          >
                            <option value="submitted">Submitted</option>
                            <option value="reviewed">Reviewed</option>
                            <option value="approved">Approved</option>
                            <option value="archived">Archived</option>
                          </select>
                        </td>

                        <td className="py-2.5 px-3 text-right whitespace-nowrap">
                          {confirmDeleteId === rec.id ? (
                            <div className="inline-flex items-center gap-1.5">
                              <button
                                type="button"
                                disabled={deletingId === rec.id}
                                onClick={() => void handleDelete(rec.id)}
                                className="px-2 py-1 rounded bg-red-600 text-white font-semibold hover:bg-red-700 cursor-pointer"
                              >
                                {deletingId === rec.id ? 'Deleting…' : 'Confirm'}
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteId(null)}
                                className="px-2 py-1 rounded bg-white border border-slate-300 text-slate-700 cursor-pointer"
                              >
                                Cancel
                              </button>
                            </div>
                          ) : (
                            <div className="inline-flex items-center gap-1">
                              <button
                                type="button"
                                onClick={() => openExamineModal(rec)}
                                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-[#e6eef7] text-[#003366] hover:bg-[#003366] hover:text-white font-semibold transition-colors cursor-pointer"
                                title="Examine & edit record"
                              >
                                <Pencil className="w-3 h-3" />
                                Examine / Edit
                              </button>
                              {onLoadInCalculator && (
                                <button
                                  type="button"
                                  onClick={() => onLoadInCalculator(rec)}
                                  className="p-1.5 rounded-md text-slate-500 hover:text-[#003366] hover:bg-blue-50 transition-colors cursor-pointer"
                                  title="Open in Calculator workspace"
                                >
                                  <ArrowUpRight className="w-3.5 h-3.5" />
                                </button>
                              )}
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteId(rec.id)}
                                className="p-1.5 rounded-md text-slate-400 hover:text-red-600 hover:bg-red-50 transition-colors cursor-pointer"
                                title="Delete database record"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          )}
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

      {/* EXAMINE & EDIT RECORD MODAL (with Live PED 2014/68/EU Recalculation) */}
      {editingRecord && editInput && liveEditedResult && (
        <div
          className="no-print fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-900/60 p-0 sm:p-4"
          role="dialog"
          aria-modal="true"
          onClick={closeExamineModal}
        >
          <div
            className="bg-white border border-slate-200 rounded-t-2xl sm:rounded-xl shadow-2xl w-full max-w-3xl max-h-[94dvh] sm:max-h-[90vh] flex flex-col overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="bg-[#003366] text-white px-5 py-3.5 flex items-center justify-between gap-3 shrink-0">
              <div className="flex items-center gap-2.5 min-w-0">
                <Eye className="w-4 h-4 text-blue-200 shrink-0" />
                <div className="min-w-0">
                  <h3 className="text-sm font-bold truncate">
                    Examine &amp; Edit Database Record
                  </h3>
                  <p className="text-[11px] text-blue-100 font-mono truncate">
                    ID: {editingRecord.id} · Created{' '}
                    {new Date(editingRecord.createdAt).toLocaleString()}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={closeExamineModal}
                className="p-2 rounded-md text-blue-200 hover:text-white hover:bg-white/10 cursor-pointer min-w-[40px] min-h-[40px] flex items-center justify-center"
                aria-label="Close modal"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-4 sm:p-5 overflow-y-auto overscroll-contain space-y-5 text-xs">
              {/* Live Recalculated Classification Banner */}
              <div
                className={`p-3.5 rounded-lg border-2 flex flex-wrap items-center justify-between gap-3 ${CATEGORY_META[liveEditedResult.finalCategory].cardBorderClass} ${CATEGORY_META[liveEditedResult.finalCategory].cardBgClass}`}
              >
                <div>
                  <div className="text-[11px] font-semibold text-slate-500">
                    Live PED 2014/68/EU Recalculation
                  </div>
                  <div
                    className={`text-lg font-bold ${CATEGORY_META[liveEditedResult.finalCategory].titleTextClass}`}
                  >
                    {CATEGORY_META[liveEditedResult.finalCategory].label} ·{' '}
                    {liveEditedResult.equipmentType} (Annex II Table{' '}
                    {liveEditedResult.activeTableId})
                  </div>
                </div>
                <div className="text-right font-mono tabular-nums text-[11px] text-slate-700 space-y-0.5">
                  <div>
                    DN {liveEditedResult.effectiveDnMm.toFixed(1)} mm · V_H{' '}
                    {liveEditedResult.headerVolumeL.toFixed(3)} L · V_tot{' '}
                    {liveEditedResult.vesselEvalVolumeL.toFixed(2)} L
                  </div>
                  <div>
                    PS×DN {liveEditedResult.psTimesDn.toFixed(0)} bar·mm · EN 14276-2 Cat.{' '}
                    {liveEditedResult.en14276Category} · PT:{' '}
                    {liveEditedResult.pressureTestTitle}
                  </div>
                </div>
              </div>

              {/* Section 1: Metadata & Review */}
              <div className="space-y-3">
                <div className="font-bold text-[#003366] pb-1 border-b border-slate-200">
                  1. Record Metadata &amp; Admin Review
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">
                      SAP Code (8 digits)
                    </label>
                    <input
                      type="text"
                      inputMode="numeric"
                      maxLength={8}
                      value={editInput.sapCode ?? ''}
                      onChange={(e) => {
                        const digits = e.target.value.replace(/\D/g, '').slice(0, 8);
                        setEditInput({ ...editInput, sapCode: digits });
                        setEditProjectName(
                          formatReferenceLabel(digits, editInput.customerPartNumber)
                        );
                      }}
                      placeholder="12345678"
                      className="w-full px-3 py-2 border border-slate-300 rounded-md font-mono"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">
                      Customer Part Number
                    </label>
                    <input
                      type="text"
                      value={editInput.customerPartNumber ?? ''}
                      onChange={(e) => {
                        const nextCpn = e.target.value;
                        setEditInput({ ...editInput, customerPartNumber: nextCpn });
                        setEditProjectName(
                          formatReferenceLabel(editInput.sapCode, nextCpn)
                        );
                      }}
                      placeholder="Free text"
                      className="w-full px-3 py-2 border border-slate-300 rounded-md"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">
                      Review Status
                    </label>
                    <select
                      value={editStatus}
                      onChange={(e) =>
                        setEditStatus(e.target.value as SharedCalculationStatus)
                      }
                      className="w-full px-3 py-2 border border-slate-300 rounded-md bg-white font-semibold"
                    >
                      <option value="submitted">Submitted</option>
                      <option value="reviewed">Reviewed</option>
                      <option value="approved">Approved</option>
                      <option value="archived">Archived</option>
                    </select>
                  </div>
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">
                      Designer Name
                    </label>
                    <input
                      type="text"
                      value={editDesignerName}
                      onChange={(e) => setEditDesignerName(e.target.value)}
                      className="w-full px-3 py-2 border border-slate-300 rounded-md"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block font-semibold text-slate-700 mb-1">
                      Designer Email
                    </label>
                    <input
                      type="email"
                      value={editDesignerEmail}
                      onChange={(e) => setEditDesignerEmail(e.target.value)}
                      className="w-full px-3 py-2 border border-slate-300 rounded-md font-mono"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block font-semibold text-slate-700 mb-1">
                      Admin Notes / QA Comments
                    </label>
                    <textarea
                      rows={2}
                      value={editAdminNotes}
                      onChange={(e) => setEditAdminNotes(e.target.value)}
                      placeholder="Add verification comments, Notified Body notes, or revision details..."
                      className="w-full px-3 py-2 border border-slate-300 rounded-md"
                    />
                  </div>
                </div>
              </div>

              {/* Section 2: Editable Engineering Parameters */}
              <div className="space-y-3">
                <div className="font-bold text-[#003366] pb-1 border-b border-slate-200">
                  2. Engineering Parameters (Editing Recalculates PED Classification Live)
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">
                      Application
                    </label>
                    <select
                      value={editInput.applicationId}
                      onChange={(e) =>
                        setEditInput({ ...editInput, applicationId: e.target.value })
                      }
                      className="w-full px-2.5 py-2 border border-slate-300 rounded-md bg-white"
                    >
                      {config.applications.map((a) => (
                        <option key={a.id} value={a.id}>
                          {a.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">
                      Refrigerant
                    </label>
                    <select
                      value={editInput.refrigerantId}
                      onChange={(e) =>
                        setEditInput({ ...editInput, refrigerantId: e.target.value })
                      }
                      className="w-full px-2.5 py-2 border border-slate-300 rounded-md bg-white"
                    >
                      {config.refrigerants.map((r) => (
                        <option key={r.id} value={r.id}>
                          {r.label} (Gr.{r.group})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">
                      Secondary Fluid Air?
                    </label>
                    <select
                      value={editInput.secondaryFluidAir ? 'yes' : 'no'}
                      onChange={(e) =>
                        setEditInput({
                          ...editInput,
                          secondaryFluidAir: e.target.value === 'yes',
                        })
                      }
                      className="w-full px-2.5 py-2 border border-slate-300 rounded-md bg-white"
                    >
                      <option value="yes">Yes — Air</option>
                      <option value="no">No — Liquid / Other</option>
                    </select>
                  </div>

                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">
                      PS [bar]
                    </label>
                    <input
                      type="number"
                      step="0.5"
                      value={editInput.psBar}
                      onChange={(e) =>
                        setEditInput({
                          ...editInput,
                          psBar: parseFloat(e.target.value) || 0,
                        })
                      }
                      className="w-full px-2.5 py-2 border border-slate-300 rounded-md font-mono"
                    />
                  </div>

                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">
                      Header Material
                    </label>
                    <select
                      value={editInput.headerMaterial}
                      onChange={(e) =>
                        setEditInput({
                          ...editInput,
                          headerMaterial: e.target.value as HeaderMaterial,
                        })
                      }
                      className="w-full px-2.5 py-2 border border-slate-300 rounded-md bg-white"
                    >
                      <option value="Cu">Cu (Copper)</option>
                      <option value="AL">AL (Aluminium)</option>
                      <option value="Steel">Steel (Stainless Steel)</option>
                    </select>
                  </div>

                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">
                      Joint Type
                    </label>
                    <select
                      value={editInput.jointType}
                      onChange={(e) =>
                        setEditInput({
                          ...editInput,
                          jointType: e.target.value as JointType,
                        })
                      }
                      className="w-full px-2.5 py-2 border border-slate-300 rounded-md bg-white"
                    >
                      <option value="Brazed">Brazed</option>
                      <option value="Welded">Welded</option>
                    </select>
                  </div>

                  {editInput.headerMaterial === 'Cu' ? (
                    <>
                      <div>
                        <label className="block font-semibold text-slate-700 mb-1">
                          Copper OD [mm]
                        </label>
                        <input
                          type="number"
                          step="0.1"
                          value={editInput.headerOdMm}
                          onChange={(e) =>
                            setEditInput({
                              ...editInput,
                              headerOdMm: parseFloat(e.target.value) || 0,
                            })
                          }
                          className="w-full px-2.5 py-2 border border-slate-300 rounded-md font-mono"
                        />
                      </div>
                      <div>
                        <label className="block font-semibold text-slate-700 mb-1">
                          Copper Wall [mm]
                        </label>
                        <input
                          type="number"
                          step="0.1"
                          value={editInput.headerWallMm}
                          onChange={(e) =>
                            setEditInput({
                              ...editInput,
                              headerWallMm: parseFloat(e.target.value) || 0,
                            })
                          }
                          className="w-full px-2.5 py-2 border border-slate-300 rounded-md font-mono"
                        />
                      </div>
                    </>
                  ) : (
                    <div>
                      <label className="block font-semibold text-slate-700 mb-1">
                        Nominal DN [mm]
                      </label>
                      <input
                        type="number"
                        step="1"
                        value={editInput.nominalDnMm}
                        onChange={(e) =>
                          setEditInput({
                            ...editInput,
                            nominalDnMm: parseFloat(e.target.value) || 0,
                          })
                        }
                        className="w-full px-2.5 py-2 border border-slate-300 rounded-md font-mono"
                      />
                    </div>
                  )}

                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">
                      Header Length [mm]
                    </label>
                    <input
                      type="number"
                      step="50"
                      value={editInput.headerLengthMm}
                      onChange={(e) =>
                        setEditInput({
                          ...editInput,
                          headerLengthMm: parseFloat(e.target.value) || 0,
                        })
                      }
                      className="w-full px-2.5 py-2 border border-slate-300 rounded-md font-mono"
                    />
                  </div>
                </div>
              </div>

              {editError && (
                <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                  <span>{editError}</span>
                </div>
              )}
            </div>

            {/* Modal Footer */}
            <div className="px-4 sm:px-5 py-3.5 pb-safe bg-slate-50 border-t border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2 shrink-0">
              {onLoadInCalculator ? (
                <button
                  type="button"
                  onClick={() => {
                    onLoadInCalculator({
                      ...editingRecord,
                      input: editInput,
                      result: liveEditedResult,
                    });
                    closeExamineModal();
                  }}
                  className="w-full sm:w-auto min-h-[42px] sm:min-h-0 inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-semibold text-[#003366] bg-white border border-slate-300 rounded-lg hover:bg-slate-100 cursor-pointer"
                >
                  <ArrowUpRight className="w-3.5 h-3.5" />
                  Open in Calculator
                </button>
              ) : (
                <span />
              )}

              <div className="flex flex-col-reverse sm:flex-row items-stretch sm:items-center gap-2">
                <button
                  type="button"
                  onClick={closeExamineModal}
                  className="min-h-[42px] sm:min-h-0 px-3.5 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-100 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={isSavingEdit}
                  onClick={() => void handleSaveEdit()}
                  className="min-h-[42px] sm:min-h-0 inline-flex items-center justify-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#003366] hover:bg-[#0b3d70] disabled:opacity-60 rounded-lg cursor-pointer"
                >
                  {isSavingEdit ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Save className="w-3.5 h-3.5" />
                  )}
                  Save Changes to Firebase
                </button>
              </div>
            </div>
          </div>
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

// ============================================================================
// REGISTERED DESIGNERS DIRECTORY TAB (Admin-Only)
// ============================================================================
export const AdminDesignersTab: React.FC<{
  onShowToast: (msg: string) => void;
}> = ({ onShowToast }) => {
  const [designers, setDesigners] = useState<DesignerProfile[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [queryText, setQueryText] = useState('');

  const fetchDesigners = useCallback(async () => {
    setIsLoading(true);
    setLoadError(null);
    const res = await loadRegisteredDesigners(500);
    if (res.ok) {
      setDesigners(res.designers);
    } else {
      setLoadError(res.error || 'Could not load registered designers.');
    }
    setIsLoading(false);
  }, []);

  useEffect(() => {
    void fetchDesigners();
  }, [fetchDesigners]);

  const filtered = useMemo(() => {
    const q = queryText.trim().toLowerCase();
    if (!q) return designers;
    return designers.filter(
      (d) =>
        d.displayName.toLowerCase().includes(q) ||
        d.email.toLowerCase().includes(q) ||
        d.role.toLowerCase().includes(q)
    );
  }, [designers, queryText]);

  const exportDesignersCsv = () => {
    if (filtered.length === 0) return;
    const headers = ['Designer Name', 'Email', 'Role', 'Created At', 'Last Sign-In', 'UID'];
    const esc = (v: string) =>
      v.includes(',') || v.includes('"') ? `"${v.replace(/"/g, '""')}"` : v;
    const content = [
      headers.join(','),
      ...filtered.map((d) =>
        [d.displayName, d.email, d.role, d.createdAt, d.lastLoginAt, d.uid]
          .map(esc)
          .join(',')
      ),
    ].join('\r\n');
    const blob = new Blob(['\uFEFF' + content], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ped-designers-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    onShowToast(`Exported ${filtered.length} registered designers to CSV.`);
  };

  return (
    <div className="bg-white border border-slate-200 rounded-xl shadow-xs p-5 space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-4 pb-4 border-b border-slate-200">
        <div>
          <h2 className="text-base font-bold text-[#003366] flex items-center gap-2">
            <Users className="w-4 h-4" />
            Registered Designers &amp; Users ({designers.length})
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Firebase Email &amp; Password accounts (scales natively to 300+ and thousands of designers). Each designer&apos;s Saved History remains strictly private to their account.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={filtered.length === 0}
            onClick={exportDesignersCsv}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-[#003366] bg-white border border-slate-300 rounded-lg hover:bg-slate-50 disabled:opacity-40 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            Export CSV
          </button>
          <button
            type="button"
            disabled={isLoading}
            onClick={() => void fetchDesigners()}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-[#003366] bg-white border border-slate-300 rounded-lg hover:bg-slate-50 disabled:opacity-50 cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
            Refresh
          </button>
        </div>
      </div>

      {loadError && (
        <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700 flex items-start gap-2">
          <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
          <span>{loadError}</span>
        </div>
      )}

      <div className="relative max-w-md">
        <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
        <input
          type="text"
          value={queryText}
          onChange={(e) => setQueryText(e.target.value)}
          placeholder="Search designer by name or email..."
          className="w-full pl-9 pr-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-[#003366] focus:ring-1 focus:ring-[#003366]"
        />
      </div>

      {isLoading ? (
        <div className="py-10 text-center text-xs text-slate-500 flex flex-col items-center gap-2">
          <Loader2 className="w-5 h-5 animate-spin text-[#003366]" />
          <span>Loading designer directory…</span>
        </div>
      ) : filtered.length === 0 ? (
        <div className="py-10 px-4 text-center text-xs text-slate-500 border border-dashed border-slate-300 rounded-xl bg-slate-50/50 space-y-1">
          <CheckCircle2 className="w-7 h-7 text-slate-400 mx-auto" />
          <div className="font-semibold text-slate-700">No designer accounts registered yet</div>
          <p>
            Users can click <strong>Designer Sign-In</strong> in the top bar and select <strong>Create Account</strong> using their email address and password.
          </p>
        </div>
      ) : (
        <>
          {/* MOBILE CARDS (< md) */}
          <div className="md:hidden space-y-2.5">
            {filtered.map((d) => (
              <div
                key={d.uid}
                className="border border-slate-200 rounded-xl p-3.5 bg-white space-y-1.5 text-xs"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-bold text-slate-900 truncate">
                    {d.displayName}
                  </span>
                  <span className="inline-flex px-2 py-0.5 rounded bg-blue-50 text-[#003366] border border-blue-200 font-semibold capitalize shrink-0">
                    {d.role}
                  </span>
                </div>
                <div className="font-mono text-slate-700 break-all">{d.email}</div>
                <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-[11px] font-mono tabular-nums text-slate-500 border-t border-slate-100">
                  <span>
                    Joined: {d.createdAt ? new Date(d.createdAt).toLocaleDateString() : '—'}
                  </span>
                  <span>
                    Last: {d.lastLoginAt ? new Date(d.lastLoginAt).toLocaleDateString() : '—'}
                  </span>
                </div>
              </div>
            ))}
          </div>

          {/* DESKTOP TABLE (md+) */}
          <div className="hidden md:block overflow-x-auto border border-slate-200 rounded-lg">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 font-semibold">
                  <th className="py-2.5 px-3">Designer Name</th>
                  <th className="py-2.5 px-3">Email Address</th>
                  <th className="py-2.5 px-3">Role</th>
                  <th className="py-2.5 px-3">Registered</th>
                  <th className="py-2.5 px-3">Last Sign-In</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((d) => (
                  <tr key={d.uid} className="hover:bg-slate-50/80">
                    <td className="py-2.5 px-3 font-semibold text-slate-900">
                      {d.displayName}
                    </td>
                    <td className="py-2.5 px-3 font-mono text-slate-700">{d.email}</td>
                    <td className="py-2.5 px-3">
                      <span className="inline-flex px-2 py-0.5 rounded bg-blue-50 text-[#003366] border border-blue-200 font-semibold capitalize">
                        {d.role}
                      </span>
                    </td>
                    <td className="py-2.5 px-3 font-mono tabular-nums text-slate-500">
                      {d.createdAt ? new Date(d.createdAt).toLocaleDateString() : '—'}
                    </td>
                    <td className="py-2.5 px-3 font-mono tabular-nums text-slate-500">
                      {d.lastLoginAt ? new Date(d.lastLoginAt).toLocaleString() : '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
};
