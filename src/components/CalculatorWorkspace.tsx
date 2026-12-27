import React, { useState } from 'react';
import {
  AlertTriangle,
  BookOpen,
  BookmarkCheck,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Database,
  GitBranch,
  Info,
  Loader2,
  Mail,
  Printer,
  RotateCcw,
  SlidersHorizontal,
} from 'lucide-react';
import {
  CATEGORY_META,
  formatReferenceLabel,
  normalizeApplicationId,
  SAMPLE_PRESETS,
} from '../data/defaults';
import {
  AppConfig,
  CalculationResult,
  CalculatorInput,
  GraphViewMode,
  HeaderMaterial,
  JointType,
} from '../types/ped';
import { AnnexGraph } from './AnnexGraph';
import { AnnexJModal } from './AnnexJModal';
import { PedClauseFloatingWindow } from './PedClauseFloatingWindow';

interface CalculatorWorkspaceProps {
  input: CalculatorInput;
  result: CalculationResult;
  config: AppConfig;
  changeNote: string;
  highlightResult: boolean;
  onUpdateInput: (patch: Partial<CalculatorInput>) => void;
  onReset: () => void;
  onSaveToHistory: () => void;
  onSaveToDatabase: () => void;
  isSavingToDatabase?: boolean;
  isSignedIn?: boolean;
  signedInEmail?: string | null;
  isPreparingEmail?: boolean;
  onOpenSignIn?: () => void;
  onPrintPdf: () => void;
  onSendEmail: (recipientEmail: string, usedSignedInFallback: boolean) => void;
  onOpenDecisionTree?: () => void;
}

interface ExclusiveCheckboxProps {
  checked: boolean;
  label: string;
  sublabel?: string;
  onSelect: () => void;
}

const ExclusiveCheckbox: React.FC<ExclusiveCheckboxProps> = ({
  checked,
  label,
  sublabel,
  onSelect,
}) => {
  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={checked}
      onClick={onSelect}
      className={`min-h-[44px] w-full flex items-center gap-2 sm:gap-2.5 px-2.5 sm:px-3 py-2 rounded-md border text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#003366] cursor-pointer ${
        checked
          ? 'bg-[#e6eef7] border-[#003366] text-[#003366]'
          : 'bg-white border-slate-300 text-slate-700 hover:border-slate-400 hover:bg-slate-50'
      }`}
    >
      <span
        className={`w-4 h-4 rounded-[3px] border flex items-center justify-center shrink-0 transition-colors ${
          checked
            ? 'bg-[#003366] border-[#003366] text-white'
            : 'bg-white border-slate-400 text-transparent'
        }`}
      >
        <Check className="w-3 h-3 stroke-[3]" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-sm font-semibold leading-tight truncate">
          {label}
        </span>
        {sublabel && (
          <span className="block text-[11px] text-slate-500 leading-tight mt-0.5 truncate">
            {sublabel}
          </span>
        )}
      </span>
    </button>
  );
};

export const CalculatorWorkspace: React.FC<CalculatorWorkspaceProps> = ({
  input,
  result,
  config,
  changeNote,
  highlightResult,
  onUpdateInput,
  onReset,
  onSaveToHistory,
  onSaveToDatabase,
  isSavingToDatabase = false,
  isSignedIn = false,
  signedInEmail = null,
  isPreparingEmail = false,
  onOpenSignIn,
  onPrintPdf,
  onSendEmail,
  onOpenDecisionTree,
}) => {
  const [graphMode, setGraphMode] = useState<GraphViewMode>('active');
  const [annexJOpen, setAnnexJOpen] = useState(false);
  const [clauseModalOpen, setClauseModalOpen] = useState(false);
  const [presetMenuOpen, setPresetMenuOpen] = useState(false);
  const [expandedSteps, setExpandedSteps] = useState<Record<number, boolean>>({
    1: true,
    2: true,
    3: false,
    4: true,
    5: true,
  });
  const [emailAddress, setEmailAddress] = useState('');
  const [emailError, setEmailError] = useState('');

  const catMeta = CATEGORY_META[result.finalCategory];
  const group1Refs = config.refrigerants.filter((r) => r.group === 1);
  const group2Refs = config.refrigerants.filter((r) => r.group === 2);

  const toggleStep = (stepNumber: number) => {
    setExpandedSteps((prev) => ({ ...prev, [stepNumber]: !prev[stepNumber] }));
  };

  const handleEmailSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = emailAddress.trim();
    const fallbackEmail = (signedInEmail ?? '').trim();
    const targetEmail = trimmed || fallbackEmail;
    const usedSignedInFallback = !trimmed && Boolean(fallbackEmail);
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!targetEmail) {
      setEmailError('Enter a recipient email address, or sign in to send to your account email.');
      return;
    }
    if (!emailRegex.test(targetEmail)) {
      setEmailError('Please enter a valid email address (e.g. engineer@company.com).');
      return;
    }
    setEmailError('');
    onSendEmail(targetEmail, usedSignedInFallback);
  };

  const vesselXForChart =
    result.equipmentType === 'VESSEL'
      ? result.vesselEvalVolumeL
      : result.headerVolumeL;
  const vesselXLabelShort = result.equipmentType === 'VESSEL' ? 'V_total' : 'V_H';

  return (
    <div className="space-y-5">
      {/* Main Split-Screen Engineering Workspace */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
        {/* LEFT PANEL: Design Parameters & Final Classification Card */}
        <div className="xl:col-span-5 space-y-4">
          <div className="bg-white border border-slate-200 rounded-xl shadow-xs p-4 sm:p-5">
            {/* Panel Header + Sample Preset / Reset Controls */}
            <div className="flex flex-wrap items-start justify-between gap-3 pb-4 border-b border-slate-200">
              <div className="min-w-0">
                <h1 className="text-lg font-bold text-[#003366] tracking-tight">
                  Design Parameters
                </h1>
                <p className="text-xs text-slate-500 mt-0.5">
                  Configure fluid, pressure, header geometry, and joints to classify live under PED 2014/68/EU.
                </p>
              </div>

              <div className="flex items-center gap-2 relative w-full sm:w-auto">
                <div className="relative flex-1 sm:flex-initial">
                  <button
                    type="button"
                    onClick={() => setPresetMenuOpen((o) => !o)}
                    className="w-full sm:w-auto min-h-[40px] sm:min-h-0 inline-flex items-center justify-center gap-1.5 px-3 py-2 sm:py-1.5 text-xs font-semibold text-[#003366] bg-white border border-[#003366] rounded-md hover:bg-[#f2f6fb] transition-colors whitespace-nowrap cursor-pointer"
                  >
                    <SlidersHorizontal className="w-3.5 h-3.5" />
                    Load Preset
                    <ChevronDown className="w-3.5 h-3.5" />
                  </button>
                  {presetMenuOpen && (
                    <div className="absolute left-0 sm:left-auto sm:right-0 mt-1.5 w-[min(19rem,calc(100vw-2rem))] bg-white border border-slate-200 rounded-lg shadow-xl z-30 py-1.5">
                      <div className="px-3 py-1.5 text-[11px] font-semibold text-slate-500 border-b border-slate-100">
                        Training &amp; Engineering Examples
                      </div>
                      {SAMPLE_PRESETS.map((preset) => (
                        <button
                          key={preset.id}
                          type="button"
                          onClick={() => {
                            onUpdateInput(preset.patch);
                            setPresetMenuOpen(false);
                          }}
                          className="w-full text-left px-3 py-2.5 sm:py-2 hover:bg-[#f2f6fb] active:bg-[#e6eef7] transition-colors cursor-pointer"
                        >
                          <div className="text-xs font-semibold text-[#003366]">
                            {preset.label}
                          </div>
                          <div className="text-[11px] text-slate-500 mt-0.5">
                            {preset.description}
                          </div>
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                <button
                  type="button"
                  onClick={onReset}
                  className="min-h-[40px] sm:min-h-0 inline-flex items-center justify-center gap-1.5 px-3 py-2 sm:py-1.5 text-xs font-medium text-slate-600 bg-white border border-slate-300 rounded-md hover:bg-slate-50 hover:text-slate-900 transition-colors whitespace-nowrap cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Reset
                </button>
              </div>
            </div>

            {/* Form Fields */}
            <div className="space-y-4 pt-4">
              {/* 1. SAP Code (8 digits) & 2. Customer Part Number (free text) */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <label
                      htmlFor="sap-code-input"
                      className="text-xs font-semibold text-slate-800"
                    >
                      SAP Code
                    </label>
                    <span
                      className={`text-[11px] font-mono tabular-nums ${
                        (input.sapCode ?? '').length === 8
                          ? 'text-emerald-700 font-semibold'
                          : (input.sapCode ?? '').length > 0
                          ? 'text-amber-700 font-semibold'
                          : 'text-slate-400'
                      }`}
                    >
                      {(input.sapCode ?? '').length}/8 digits
                    </span>
                  </div>
                  <input
                    id="sap-code-input"
                    type="text"
                    inputMode="numeric"
                    pattern="[0-9]{8}"
                    maxLength={8}
                    value={input.sapCode ?? ''}
                    onChange={(e) => {
                      const digitsOnly = e.target.value.replace(/\D/g, '').slice(0, 8);
                      onUpdateInput({
                        sapCode: digitsOnly,
                        projectName: formatReferenceLabel(
                          digitsOnly,
                          input.customerPartNumber
                        ),
                      });
                    }}
                    placeholder="8-digit SAP number (e.g. 10291111)"
                    className={`w-full px-3 py-2 text-sm font-mono tabular-nums bg-white border rounded-md text-slate-900 placeholder:font-sans placeholder:text-slate-400 focus:outline-none focus:ring-1 ${
                      (input.sapCode ?? '').length > 0 &&
                      (input.sapCode ?? '').length < 8
                        ? 'border-amber-400 focus:border-amber-500 focus:ring-amber-500'
                        : 'border-slate-300 focus:border-[#003366] focus:ring-[#003366]'
                    }`}
                  />
                  {(input.sapCode ?? '').length > 0 &&
                    (input.sapCode ?? '').length < 8 && (
                      <p className="mt-1 text-[11px] text-amber-700">
                        SAP Code must be exactly 8 numeric digits.
                      </p>
                    )}
                </div>

                <div>
                  <label
                    htmlFor="customer-part-number-input"
                    className="block text-xs font-semibold text-slate-800 mb-1"
                  >
                    Customer Part Number
                  </label>
                  <input
                    id="customer-part-number-input"
                    type="text"
                    value={input.customerPartNumber ?? ''}
                    onChange={(e) => {
                      const nextCpn = e.target.value;
                      onUpdateInput({
                        customerPartNumber: nextCpn,
                        projectName: formatReferenceLabel(input.sapCode, nextCpn),
                      });
                    }}
                    placeholder="Free text (e.g. HX-204A / Rev.B)"
                    className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-md text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#003366] focus:ring-1 focus:ring-[#003366]"
                  />
                </div>
              </div>

              {/* Application & Refrigerant Dropdowns */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label
                    htmlFor="application-select"
                    className="block text-xs font-semibold text-slate-800 mb-1"
                  >
                    Heat Exchanger Application
                  </label>
                  <div className="relative">
                    <select
                      id="application-select"
                      value={normalizeApplicationId(input.applicationId)}
                      onChange={(e) => onUpdateInput({ applicationId: e.target.value })}
                      className="w-full appearance-none pl-3 pr-9 py-2 text-sm font-medium bg-white border border-[#003366]/70 rounded-md text-slate-900 focus:outline-none focus:border-[#003366] focus:ring-1 focus:ring-[#003366] cursor-pointer"
                    >
                      {config.applications.map((app) => (
                        <option key={app.id} value={app.id}>
                          {app.label}
                        </option>
                      ))}
                    </select>
                    <div className="pointer-events-none absolute inset-y-0 right-0 w-8 bg-[#003366] rounded-r-[5px] flex items-center justify-center text-white">
                      <ChevronDown className="w-4 h-4" />
                    </div>
                  </div>
                  <p className="mt-1 text-[11px] text-slate-500">
                    State: <strong className="text-slate-700">{result.fluidState}</strong> ·{' '}
                    {result.application.pipingEligible
                      ? 'Piping-eligible (Guideline B-04)'
                      : 'Direct Vessel evaluation'}
                  </p>
                </div>

                <div>
                  <label
                    htmlFor="refrigerant-select"
                    className="block text-xs font-semibold text-slate-800 mb-1"
                  >
                    Refrigerant / Primary Fluid
                  </label>
                  <div className="relative">
                    <select
                      id="refrigerant-select"
                      value={input.refrigerantId}
                      onChange={(e) => onUpdateInput({ refrigerantId: e.target.value })}
                      className="w-full appearance-none pl-3 pr-9 py-2 text-sm font-medium bg-white border border-[#003366]/70 rounded-md text-slate-900 focus:outline-none focus:border-[#003366] focus:ring-1 focus:ring-[#003366] cursor-pointer"
                    >
                      <optgroup label="PED Fluid Group 1 (Flammable / Toxic)">
                        {group1Refs.map((ref) => (
                          <option key={ref.id} value={ref.id}>
                            {ref.label}
                          </option>
                        ))}
                      </optgroup>
                      <optgroup label="PED Fluid Group 2 (Non-flammable / Non-toxic)">
                        {group2Refs.map((ref) => (
                          <option key={ref.id} value={ref.id}>
                            {ref.label}
                          </option>
                        ))}
                      </optgroup>
                    </select>
                    <div className="pointer-events-none absolute inset-y-0 right-0 w-8 bg-[#003366] rounded-r-[5px] flex items-center justify-center text-white">
                      <ChevronDown className="w-4 h-4" />
                    </div>
                  </div>
                  <p className="mt-1 text-[11px] text-slate-500">
                    PED Fluid:{' '}
                    <strong
                      className={
                        result.fluidGroup === 1 ? 'text-amber-700' : 'text-slate-700'
                      }
                    >
                      Group {result.fluidGroup}
                    </strong>{' '}
                    ({result.refrigerant.safetyClass} ·{' '}
                    {result.fluidGroup === 1 ? 'Dangerous' : 'Non-flammable'})
                  </p>
                </div>
              </div>

              {/* 3. Is Secondary Fluid Air? (Mutually Exclusive Checkboxes) */}
              <div className="pt-1">
                <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-0.5 mb-1.5">
                  <span className="text-xs font-semibold text-slate-800">
                    Is Secondary Fluid Air?
                  </span>
                  <span className="text-[11px] text-slate-500">
                    Required for PED Guideline B-04 check
                  </span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <ExclusiveCheckbox
                    checked={input.secondaryFluidAir === true}
                    label="Yes — Air"
                    sublabel="Eligible for Piping vs Vessel B-04"
                    onSelect={() => onUpdateInput({ secondaryFluidAir: true })}
                  />
                  <ExclusiveCheckbox
                    checked={input.secondaryFluidAir === false}
                    label="No — Liquid / Other"
                    sublabel="Forces Vessel evaluation (Tables 1–4)"
                    onSelect={() => onUpdateInput({ secondaryFluidAir: false })}
                  />
                </div>
              </div>

              {/* 4. Max Allowable Pressure (PS) & 6. Header Length */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label
                    htmlFor="ps-input"
                    className="block text-xs font-semibold text-slate-800 mb-1"
                  >
                    Max allowable pressure (PS)
                  </label>
                  <div className="flex min-h-[44px] sm:min-h-0 rounded-md border border-[#003366]/70 focus-within:border-[#003366] focus-within:ring-1 focus-within:ring-[#003366] overflow-hidden bg-white">
                    <input
                      id="ps-input"
                      type="number"
                      inputMode="decimal"
                      min={0}
                      step="0.5"
                      value={input.psBar}
                      onChange={(e) =>
                        onUpdateInput({ psBar: parseFloat(e.target.value) || 0 })
                      }
                      className="w-full px-3 py-2 text-sm font-mono tabular-nums font-medium text-slate-900 focus:outline-none"
                    />
                    <span className="inline-flex items-center px-3 bg-[#f2f6fb] border-l border-slate-200 text-xs font-mono font-semibold text-[#003366]">
                      bar
                    </span>
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="length-input"
                    className="block text-xs font-semibold text-slate-800 mb-1"
                  >
                    Biggest header length [mm]
                  </label>
                  <div className="flex min-h-[44px] sm:min-h-0 rounded-md border border-[#003366]/70 focus-within:border-[#003366] focus-within:ring-1 focus-within:ring-[#003366] overflow-hidden bg-white">
                    <input
                      id="length-input"
                      type="number"
                      inputMode="decimal"
                      min={1}
                      step="50"
                      value={input.headerLengthMm}
                      onChange={(e) =>
                        onUpdateInput({
                          headerLengthMm: parseFloat(e.target.value) || 0,
                        })
                      }
                      className="w-full px-3 py-2 text-sm font-mono tabular-nums font-medium text-slate-900 focus:outline-none"
                    />
                    <span className="inline-flex items-center px-3 bg-[#f2f6fb] border-l border-slate-200 text-xs font-mono font-semibold text-[#003366]">
                      mm
                    </span>
                  </div>
                </div>
              </div>

              {/* 5. Header Material (Mutually Exclusive Checkboxes) */}
              <div>
                <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-0.5 mb-1.5">
                  <span className="text-xs font-semibold text-slate-800">
                    Header Material
                  </span>
                  <span className="text-[11px] text-slate-500">
                    Sets DN derivation &amp; Pressure Test factor
                  </span>
                </div>
                <div className="grid grid-cols-3 gap-2">
                  {(
                    [
                      { id: 'AL', label: 'AL', sub: 'Aluminium' },
                      { id: 'Cu', label: 'Cu', sub: 'Copper' },
                      { id: 'Steel', label: 'Steel', sub: 'Stainless Steel' },
                    ] as { id: HeaderMaterial; label: string; sub: string }[]
                  ).map((mat) => (
                    <ExclusiveCheckbox
                      key={mat.id}
                      checked={input.headerMaterial === mat.id}
                      label={mat.label}
                      sublabel={mat.sub}
                      onSelect={() => onUpdateInput({ headerMaterial: mat.id })}
                    />
                  ))}
                </div>
              </div>

              {/* Conditional Geometry Fields */}
              {input.headerMaterial === 'Cu' ? (
                <div className="bg-slate-50 border border-slate-200 rounded-lg p-3.5 space-y-2.5">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label
                        htmlFor="cu-od-input"
                        className="block text-xs font-semibold text-slate-800 mb-1"
                      >
                        Biggest header external diameter
                      </label>
                      <div className="flex min-h-[44px] sm:min-h-0 rounded-md border border-[#003366]/60 focus-within:border-[#003366] focus-within:ring-1 focus-within:ring-[#003366] overflow-hidden bg-white">
                        <input
                          id="cu-od-input"
                          type="number"
                          inputMode="decimal"
                          min={1}
                          step="0.1"
                          value={input.headerOdMm}
                          onChange={(e) =>
                            onUpdateInput({
                              headerOdMm: parseFloat(e.target.value) || 0,
                            })
                          }
                          className="w-full px-3 py-2 sm:py-1.5 text-sm font-mono tabular-nums font-medium text-slate-900 focus:outline-none"
                        />
                        <span className="inline-flex items-center px-2.5 bg-[#f2f6fb] border-l border-slate-200 text-xs font-mono font-semibold text-[#003366]">
                          mm
                        </span>
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor="cu-wall-input"
                        className="block text-xs font-semibold text-slate-800 mb-1"
                      >
                        Biggest header wall thickness
                      </label>
                      <div className="flex min-h-[44px] sm:min-h-0 rounded-md border border-[#003366]/60 focus-within:border-[#003366] focus-within:ring-1 focus-within:ring-[#003366] overflow-hidden bg-white">
                        <input
                          id="cu-wall-input"
                          type="number"
                          inputMode="decimal"
                          min={0.1}
                          step="0.1"
                          value={input.headerWallMm}
                          onChange={(e) =>
                            onUpdateInput({
                              headerWallMm: parseFloat(e.target.value) || 0,
                            })
                          }
                          className="w-full px-3 py-2 sm:py-1.5 text-sm font-mono tabular-nums font-medium text-slate-900 focus:outline-none"
                        />
                        <span className="inline-flex items-center px-2.5 bg-[#f2f6fb] border-l border-slate-200 text-xs font-mono font-semibold text-[#003366]">
                          mm
                        </span>
                      </div>
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1 text-xs text-slate-600 pt-0.5">
                    <span>Copper internal diameter formula:</span>
                    <span className="font-mono tabular-nums font-semibold text-[#003366]">
                      DN = {input.headerOdMm} − 2×{input.headerWallMm} ={' '}
                      {result.effectiveDnMm.toFixed(2)} mm
                    </span>
                  </div>
                </div>
              ) : (
                <div className="bg-slate-50 border border-slate-200 rounded-lg p-3.5 space-y-3">
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1 mb-1">
                      <label
                        htmlFor="nominal-dn-input"
                        className="text-xs font-semibold text-slate-800"
                      >
                        Nominal size DN — {input.headerMaterial === 'Steel' ? 'Steel' : 'Aluminium'} tube
                      </label>
                      <button
                        type="button"
                        onClick={() => setAnnexJOpen(true)}
                        className="inline-flex items-center gap-1 py-1 text-xs font-semibold text-[#003366] hover:text-[#15508c] underline underline-offset-2 cursor-pointer"
                        title="Open EN 14276-1 Annex J Table J.1 quick-pick values"
                      >
                        <Info className="w-3.5 h-3.5" />
                        Annex J Table J.1
                      </button>
                    </div>
                    <div className="flex items-stretch gap-2">
                      <div className="flex flex-1 min-h-[44px] sm:min-h-0 rounded-md border border-[#003366]/60 focus-within:border-[#003366] focus-within:ring-1 focus-within:ring-[#003366] overflow-hidden bg-white">
                        <span className="inline-flex items-center px-2.5 bg-[#f2f6fb] border-r border-slate-200 text-xs font-mono font-semibold text-[#003366]">
                          DN
                        </span>
                        <input
                          id="nominal-dn-input"
                          type="number"
                          inputMode="decimal"
                          min={1}
                          step="1"
                          value={input.nominalDnMm}
                          onChange={(e) =>
                            onUpdateInput({
                              nominalDnMm: parseFloat(e.target.value) || 0,
                            })
                          }
                          className="w-full px-3 py-2 sm:py-1.5 text-sm font-mono tabular-nums font-medium text-slate-900 focus:outline-none"
                        />
                        <span className="inline-flex items-center px-2.5 bg-[#f2f6fb] border-l border-slate-200 text-xs font-mono font-semibold text-[#003366]">
                          mm
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => setAnnexJOpen(true)}
                        className="min-h-[44px] sm:min-h-0 px-3.5 py-2 sm:py-1.5 rounded-md bg-[#003366] text-white text-xs font-semibold hover:bg-[#0b3d70] transition-colors whitespace-nowrap cursor-pointer"
                      >
                        Pick DN
                      </button>
                    </div>
                  </div>

                  {/* Optional Internal Diameter Override for Volume Calculation */}
                  <div className="pt-2 border-t border-slate-200/80">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <label className="inline-flex items-center gap-2 py-1 text-xs font-medium text-slate-700 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={input.useCustomIdOverride}
                          onChange={(e) =>
                            onUpdateInput({
                              useCustomIdOverride: e.target.checked,
                              customIdMm: input.useCustomIdOverride
                                ? input.customIdMm
                                : result.internalDiameterMm,
                            })
                          }
                          className="w-4 h-4 sm:w-3.5 sm:h-3.5 rounded accent-[#003366]"
                        />
                        Override internal diameter (Di) for volume V_H
                      </label>
                      <span className="text-[11px] font-mono tabular-nums text-slate-500">
                        Active Di: <strong className="text-slate-800">{result.internalDiameterMm.toFixed(1)} mm</strong>
                      </span>
                    </div>
                    {input.useCustomIdOverride && (
                      <div className="mt-2 flex min-h-[44px] sm:min-h-0 rounded-md border border-slate-300 focus-within:border-[#003366] overflow-hidden bg-white w-full sm:max-w-xs">
                        <input
                          type="number"
                          inputMode="decimal"
                          min={1}
                          step="0.5"
                          value={input.customIdMm}
                          onChange={(e) =>
                            onUpdateInput({
                              customIdMm: parseFloat(e.target.value) || 0,
                            })
                          }
                          className="w-full px-3 py-2 sm:py-1.5 text-sm font-mono tabular-nums text-slate-900 focus:outline-none"
                        />
                        <span className="inline-flex items-center px-2.5 bg-slate-100 border-l border-slate-200 text-xs font-mono font-semibold text-slate-600">
                          mm
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* 7. Type of Joints (Mutually Exclusive Checkboxes) */}
              <div>
                <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-0.5 mb-1.5">
                  <span className="text-xs font-semibold text-slate-800">
                    Type of Joints
                  </span>
                  <span className="text-[11px] text-slate-500">
                    Permanent joining qualification (PED Annex I §3.1.2)
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-2.5">
                  {(
                    [
                      { id: 'Brazed', label: 'Brazed', sub: 'EN ISO 13585 / EN 13134' },
                      { id: 'Welded', label: 'Welded', sub: 'EN ISO 9606 / EN ISO 15614' },
                    ] as { id: JointType; label: string; sub: string }[]
                  ).map((jt) => (
                    <ExclusiveCheckbox
                      key={jt.id}
                      checked={input.jointType === jt.id}
                      label={jt.label}
                      sublabel={jt.sub}
                      onSelect={() => onUpdateInput({ jointType: jt.id })}
                    />
                  ))}
                </div>
              </div>

              {/* 8. Optional Total Heat Exchanger Volume [L] */}
              <div
                className={`rounded-lg border p-3.5 transition-colors ${
                  result.equipmentType === 'VESSEL'
                    ? 'bg-amber-50/60 border-amber-300'
                    : 'bg-slate-50/70 border-slate-200'
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <label className="inline-flex items-center gap-2 py-1 text-xs font-semibold text-slate-800 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={input.useManualTotalVolume}
                      onChange={(e) =>
                        onUpdateInput({
                          useManualTotalVolume: e.target.checked,
                          manualTotalVolumeL: input.useManualTotalVolume
                            ? input.manualTotalVolumeL
                            : Number(result.autoEstimatedTotalVolumeL.toFixed(2)),
                        })
                      }
                      className="w-4 h-4 sm:w-3.5 sm:h-3.5 rounded accent-[#003366]"
                    />
                    Total internal volume of heat exchanger [L]
                  </label>
                  <span
                    className={`text-[11px] font-medium ${
                      result.equipmentType === 'VESSEL'
                        ? 'text-amber-800 font-semibold'
                        : 'text-slate-500'
                    }`}
                  >
                    {result.equipmentType === 'VESSEL'
                      ? 'Active for Vessel Table evaluation'
                      : 'Used only if classified as Vessel'}
                  </span>
                </div>

                {input.useManualTotalVolume ? (
                  <div className="mt-2.5 flex flex-wrap items-center gap-3">
                    <div className="flex min-h-[44px] sm:min-h-0 rounded-md border border-[#003366]/70 focus-within:border-[#003366] overflow-hidden bg-white w-full sm:w-44">
                      <input
                        type="number"
                        inputMode="decimal"
                        min={0.01}
                        step="0.5"
                        value={input.manualTotalVolumeL}
                        onChange={(e) =>
                          onUpdateInput({
                            manualTotalVolumeL: parseFloat(e.target.value) || 0,
                          })
                        }
                        className="w-full px-3 py-2 sm:py-1.5 text-sm font-mono tabular-nums font-medium text-slate-900 focus:outline-none"
                      />
                      <span className="inline-flex items-center px-2.5 bg-[#f2f6fb] border-l border-slate-200 text-xs font-mono font-semibold text-[#003366]">
                        L
                      </span>
                    </div>
                    <span className="text-xs font-mono tabular-nums text-slate-500">
                      Header alone V_H: {result.headerVolumeL.toFixed(3)} L
                    </span>
                  </div>
                ) : (
                  <div className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs font-mono tabular-nums text-slate-600">
                    <span>
                      Auto-estimate ({config.defaults.autoVolumeMultiplier} × V_header):{' '}
                      <strong className="text-[#003366]">
                        {result.autoEstimatedTotalVolumeL.toFixed(2)} L
                      </strong>
                    </span>
                    <span className="text-slate-500">
                      Header alone: {result.headerVolumeL.toFixed(3)} L
                    </span>
                  </div>
                )}
              </div>

              {/* Validation Warnings if any */}
              {result.validationWarnings.length > 0 && (
                <div className="rounded-lg bg-red-50 border border-red-200 p-3 space-y-1">
                  {result.validationWarnings.map((w, i) => (
                    <div key={i} className="flex items-center gap-2 text-xs text-red-700 font-medium">
                      <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                      <span>{w}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* FINAL PED 2014/68/EU CLASSIFICATION SUMMARY CARD */}
          <div
            className={`rounded-xl border-2 p-4 sm:p-5 transition-all ${catMeta.cardBorderClass} ${
              catMeta.cardBgClass
            } ${highlightResult ? 'animate-result-highlight' : ''}`}
          >
            <div className="flex flex-wrap items-start justify-between gap-2 pb-3.5 border-b border-slate-200/80">
              <div>
                <div className="text-xs font-medium text-slate-600">
                  Final PED 2014/68/EU Classification
                </div>
                <div className="flex items-center gap-2.5 mt-1 flex-wrap">
                  <button
                    type="button"
                    onClick={() => setClauseModalOpen(true)}
                    title="Click to read official PED 2014/68/EU directive text (EN / CS / IT / PL)"
                    className={`group inline-flex items-center gap-2 text-2xl font-bold tracking-tight underline decoration-dotted underline-offset-4 hover:decoration-solid rounded-md px-1.5 -mx-1.5 py-0.5 hover:bg-white/80 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#003366] cursor-pointer ${catMeta.titleTextClass}`}
                  >
                    <span>{catMeta.label}</span>
                    <BookOpen className="w-4 h-4 opacity-75 group-hover:opacity-100 transition-opacity shrink-0" />
                  </button>
                  <span className="text-xs font-bold tracking-wider text-[#003366]">
                    · {result.equipmentType}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setClauseModalOpen(true)}
                  className="mt-1 inline-flex items-center gap-1 py-1 text-[11px] font-medium text-[#003366] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#003366] rounded cursor-pointer"
                >
                  Read PED directive text (EN · CS · IT · PL)
                </button>
              </div>
              <div className="text-left sm:text-right">
                <div className="text-[11px] text-slate-500">Active Reference</div>
                <div className="text-sm font-mono font-bold text-[#003366] mt-0.5">
                  Annex II — Table {result.activeTableId}
                </div>
              </div>
            </div>

            {/* 4-Column Tabular Engineering Metric Strip */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-px bg-slate-200/80 border border-slate-200/80 rounded-lg overflow-hidden my-3.5">
              <div className="bg-white/95 px-2.5 py-2">
                <div className="text-[11px] text-slate-500">Header Di / DN</div>
                <div className="text-sm font-mono font-bold tabular-nums text-slate-900 mt-0.5">
                  {result.effectiveDnMm.toFixed(1)} mm
                </div>
              </div>
              <div className="bg-white/95 px-2.5 py-2">
                <div className="text-[11px] text-slate-500">Header Vol. V_H</div>
                <div className="text-sm font-mono font-bold tabular-nums text-slate-900 mt-0.5">
                  {result.headerVolumeL.toFixed(3)} L
                </div>
              </div>
              <div className="bg-white/95 px-2.5 py-2">
                <div className="text-[11px] text-slate-500">PS × DN</div>
                <div className="text-sm font-mono font-bold tabular-nums text-slate-900 mt-0.5">
                  {result.psTimesDn.toFixed(0)} bar·mm
                </div>
              </div>
              <div className="bg-white/95 px-2.5 py-2">
                <div className="text-[11px] text-slate-500">
                  {result.equipmentType === 'VESSEL' ? 'PS × V_total' : 'PS × V_H'}
                </div>
                <div className="text-sm font-mono font-bold tabular-nums text-slate-900 mt-0.5">
                  {(result.equipmentType === 'VESSEL'
                    ? result.psTimesVTotal
                    : result.psTimesVh
                  ).toFixed(1)}{' '}
                  bar·L
                </div>
              </div>
            </div>

            {/* Compliance, EN 14276-2, Conformity Modules & Pressure Test */}
            <div className="space-y-2 text-xs">
              <div className="flex flex-wrap items-baseline justify-between gap-x-2 gap-y-0.5">
                <span className="font-semibold text-[#003366]">EN 14276-2 Table 2:</span>
                <span className="font-mono font-bold text-slate-900">
                  Category {result.en14276Category}
                  <span className="font-sans font-normal text-slate-600 ml-1.5">
                    (Piping {result.en14276Category === 'X' ? 'Standard' : 'Enhanced'} requirement)
                  </span>
                </span>
              </div>

              <div className="flex flex-wrap items-baseline justify-between gap-x-2 gap-y-0.5">
                <span className="font-semibold text-[#003366]">CE Marking:</span>
                <span className={`font-semibold text-left sm:text-right ${catMeta.titleTextClass}`}>
                  {result.ceMarkingText}
                </span>
              </div>

              <div className="flex flex-wrap items-baseline justify-between gap-x-2 gap-y-0.5">
                <span className="font-semibold text-[#003366]">Conformity Modules:</span>
                <span className="font-mono font-semibold text-slate-900 text-left sm:text-right">
                  {result.conformityModules.join(' / ')}
                </span>
              </div>

              <div className="pt-2 mt-2 border-t border-slate-200/80 space-y-1">
                <div className="flex flex-wrap items-baseline justify-between gap-x-2 gap-y-0.5">
                  <span className="font-semibold text-[#003366]">Recommended Pressure Test (PT):</span>
                  <span className="font-mono font-bold text-slate-900 text-left sm:text-right">
                    {result.pressureTestTitle}
                  </span>
                </div>
                <p className="text-[11px] text-slate-600 leading-relaxed">
                  {result.jointQualificationNote}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* RIGHT PANEL: Live What Just Changed + Interactive Annex II Diagrams + Decision Trace */}
        <div className="xl:col-span-7 space-y-4">
          {/* Live "What Just Changed" Training Banner */}
          <div className="bg-white border border-slate-200 rounded-xl shadow-xs px-3.5 sm:px-4 py-3 flex items-start gap-3">
            <div className="w-7 h-7 rounded-md bg-[#e6eef7] text-[#003366] flex items-center justify-center shrink-0 mt-0.5">
              <Info className="w-4 h-4" />
            </div>
            <div className="min-w-0 flex-1">
              <div className="text-xs font-bold text-[#003366]">
                What Just Changed — Live Engineering Impact
              </div>
              <p className="text-xs text-slate-700 mt-0.5 leading-relaxed">
                {changeNote}
              </p>
            </div>
          </div>

          {/* Interactive PED Annex II Diagram Panel */}
          <div className="bg-white border border-slate-200 rounded-xl shadow-xs p-4 sm:p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-base sm:text-lg font-bold text-[#003366] tracking-tight">
                  PED Annex II Diagram &amp; Training
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Live operating point plotted on PED 2014/68/EU log-log boundary curves.
                </p>
              </div>

              {/* Segmented Graph View Switcher (2x2 touch grid on mobile, inline on sm+) */}
              <div
                className="grid grid-cols-2 sm:inline-flex items-center gap-1 sm:gap-0 p-1 bg-slate-100 border border-slate-200 rounded-lg w-full sm:w-auto"
                role="tablist"
                aria-label="Diagram view mode"
              >
                {(
                  [
                    { id: 'active', label: 'Active' },
                    { id: 'piping', label: 'Piping (CatP)' },
                    { id: 'vessel', label: 'Vessel (CatV)' },
                    { id: 'side-by-side', label: 'Side-by-Side' },
                  ] as { id: GraphViewMode; label: string }[]
                ).map((mode) => (
                  <button
                    key={mode.id}
                    type="button"
                    role="tab"
                    aria-selected={graphMode === mode.id}
                    onClick={() => setGraphMode(mode.id)}
                    className={`min-h-[38px] sm:min-h-0 px-2.5 sm:px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      graphMode === mode.id
                        ? 'bg-[#003366] text-white shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {mode.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Graph Display */}
            {graphMode === 'active' && (
              <AnnexGraph
                tableId={result.activeTableId}
                psBar={input.psBar}
                xValue={
                  result.equipmentType === 'PIPING'
                    ? result.effectiveDnMm
                    : result.vesselEvalVolumeL
                }
                xLabelShort={result.equipmentType === 'PIPING' ? 'DN' : 'V_total'}
                activeBadgeText={`Active: ${result.equipmentType === 'PIPING' ? 'Piping' : 'Vessel'}`}
              />
            )}

            {graphMode === 'piping' && (
              <AnnexGraph
                tableId={result.pipingTableId}
                psBar={input.psBar}
                xValue={result.effectiveDnMm}
                xLabelShort="DN"
                activeBadgeText={
                  result.equipmentType === 'PIPING'
                    ? 'Active: Piping (CatP)'
                    : 'Reference: Piping (CatP)'
                }
              />
            )}

            {graphMode === 'vessel' && (
              <AnnexGraph
                tableId={result.vesselTableId}
                psBar={input.psBar}
                xValue={vesselXForChart}
                xLabelShort={vesselXLabelShort}
                activeBadgeText={
                  result.equipmentType === 'VESSEL'
                    ? 'Active: Vessel (Total V)'
                    : 'B-04 Header Check (V_H)'
                }
              />
            )}

            {graphMode === 'side-by-side' && (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-3.5">
                <AnnexGraph
                  tableId={result.pipingTableId}
                  psBar={input.psBar}
                  xValue={result.effectiveDnMm}
                  xLabelShort="DN"
                  activeBadgeText="Piping (CatP)"
                  compact
                />
                <AnnexGraph
                  tableId={result.vesselTableId}
                  psBar={input.psBar}
                  xValue={vesselXForChart}
                  xLabelShort={vesselXLabelShort}
                  activeBadgeText={
                    result.equipmentType === 'VESSEL'
                      ? 'Vessel (Total V)'
                      : 'Vessel Header (V_H)'
                  }
                  compact
                />
              </div>
            )}
          </div>

          {/* Step-by-Step Decision Trace Accordion */}
          <div className="bg-white border border-slate-200 rounded-xl shadow-xs p-4 sm:p-5">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3.5 border-b border-slate-200">
              <div>
                <h2 className="text-base font-bold text-[#003366]">
                  Step-by-Step PED 2014/68/EU Decision Trace
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Tap any step to inspect exact threshold logic and directive clauses.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
                <div className="text-xs font-mono tabular-nums text-slate-600">
                  CatP: <strong className="text-slate-900">{CATEGORY_META[result.catP].shortLabel}</strong>
                  <span className="mx-1.5 text-slate-300">|</span>
                  CatV_H: <strong className="text-slate-900">{CATEGORY_META[result.catVHeader].shortLabel}</strong>
                  <span className="mx-1.5 text-slate-300">|</span>
                  CatV_tot: <strong className="text-slate-900">{CATEGORY_META[result.catVTotal].shortLabel}</strong>
                </div>
                {onOpenDecisionTree && (
                  <button
                    type="button"
                    onClick={onOpenDecisionTree}
                    className="min-h-[38px] sm:min-h-0 inline-flex items-center gap-1.5 px-3 py-1.5 sm:py-1 text-xs font-semibold text-[#003366] bg-[#e6eef7] hover:bg-[#003366] hover:text-white rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <GitBranch className="w-3.5 h-3.5" />
                    View Decision Tree
                  </button>
                )}
              </div>
            </div>

            <div className="divide-y divide-slate-100 mt-1">
              {result.steps.map((step) => {
                const isOpen = !!expandedSteps[step.stepNumber];
                const statusIcon =
                  step.status === 'critical' ? (
                    <AlertTriangle className="w-4 h-4 text-red-600 shrink-0" />
                  ) : step.status === 'warning' ? (
                    <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
                  ) : (
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  );

                return (
                  <div key={step.stepNumber} className="py-2.5">
                    <button
                      type="button"
                      onClick={() => toggleStep(step.stepNumber)}
                      className="w-full min-h-[44px] flex items-start gap-2.5 sm:gap-3 text-left group cursor-pointer"
                    >
                      <span className="w-6 h-6 rounded-full bg-[#003366] text-white text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                        {step.stepNumber}
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1">
                          <span className="text-sm font-semibold text-slate-900 group-hover:text-[#003366] transition-colors">
                            {step.title}
                          </span>
                          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
                            <span className="text-[11px] font-mono text-slate-500">
                              {step.standardRef}
                            </span>
                            {statusIcon}
                            {isOpen ? (
                              <ChevronDown className="w-4 h-4 text-slate-400" />
                            ) : (
                              <ChevronRight className="w-4 h-4 text-slate-400" />
                            )}
                          </div>
                        </div>
                        <p className="text-xs font-mono tabular-nums text-slate-600 mt-0.5 break-words">
                          {step.summary}
                        </p>
                      </div>
                    </button>

                    {isOpen && (
                      <div className="ml-0 sm:ml-9 mt-2 p-3 rounded-lg bg-slate-50 border border-slate-200/80 text-xs text-slate-700 leading-relaxed">
                        {step.detail}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* FULL-WIDTH ACTION BUTTONS BAR (Below Inputs & Results) */}
      <div className="bg-white border border-slate-200 rounded-xl shadow-xs p-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          {/* Primary Submission & Export Actions (full-width stacked on phones) */}
          <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-2.5">
            <button
              type="button"
              onClick={onSaveToHistory}
              title={
                isSignedIn
                  ? 'Save privately to your signed-in Designer History in Firebase Cloud'
                  : 'Save privately to your local browser History (sign in to sync across devices)'
              }
              className="w-full sm:w-auto min-h-[44px] inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-[#003366] hover:bg-[#0b3d70] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <BookmarkCheck className="w-4 h-4" />
              Submit (Save to History)
            </button>

            <button
              type="button"
              disabled={isSavingToDatabase}
              onClick={onSaveToDatabase}
              title="Submit this calculation to the shared Firebase Database for Admin review, editing, and export"
              className="w-full sm:w-auto min-h-[44px] inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-[#003366] bg-[#e6eef7] border border-[#003366] hover:bg-[#003366] hover:text-white disabled:opacity-60 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {isSavingToDatabase ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Database className="w-4 h-4" />
              )}
              {isSavingToDatabase ? 'Saving to Database…' : 'Save to Database'}
            </button>

            <button
              type="button"
              onClick={onPrintPdf}
              className="w-full sm:w-auto min-h-[44px] inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-slate-800 bg-slate-100 hover:bg-slate-200 border border-slate-300 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Printer className="w-4 h-4 text-[#003366]" />
              Print / Export Results as PDF
            </button>
          </div>

          {/* Inline Send Email Form */}
          <form
            onSubmit={handleEmailSubmit}
            className="flex flex-col sm:flex-row items-stretch sm:items-start gap-2 w-full lg:w-auto lg:min-w-[400px]"
            noValidate
          >
            <div className="flex-1 min-w-0">
              <label htmlFor="recipient-email-input" className="sr-only">
                Recipient Email Address
              </label>
              <input
                id="recipient-email-input"
                type="email"
                value={emailAddress}
                onChange={(e) => {
                  setEmailAddress(e.target.value);
                  if (emailError) setEmailError('');
                }}
                placeholder={
                  signedInEmail
                    ? `Blank → ${signedInEmail}`
                    : 'Enter recipient email address...'
                }
                title={
                  signedInEmail
                    ? `Leave blank to send the PDF results to your signed-in email (${signedInEmail})`
                    : 'Enter a recipient email address or sign in'
                }
                className={`w-full min-h-[44px] px-3.5 py-2.5 text-sm bg-white border rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-1 ${
                  emailError
                    ? 'border-red-400 focus:border-red-500 focus:ring-red-500'
                    : 'border-slate-300 focus:border-[#003366] focus:ring-[#003366]'
                }`}
              />
              {emailError ? (
                <p className="text-[11px] text-red-600 mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5">
                  <span>{emailError}</span>
                  {!signedInEmail && onOpenSignIn && (
                    <button
                      type="button"
                      onClick={onOpenSignIn}
                      className="font-semibold text-[#003366] underline cursor-pointer"
                    >
                      Sign In
                    </button>
                  )}
                </p>
              ) : signedInEmail && !emailAddress.trim() ? (
                <p className="text-[11px] text-slate-500 mt-1 truncate">
                  Defaults to signed-in email:{' '}
                  <span className="font-mono text-[#003366]">{signedInEmail}</span>
                </p>
              ) : null}
            </div>

            <button
              type="submit"
              disabled={isPreparingEmail}
              title={
                signedInEmail && !emailAddress.trim()
                  ? `Generate 1-page PDF report and email to ${signedInEmail}`
                  : 'Generate 1-page PDF report and prepare email with PDF attached'
              }
              className="min-h-[44px] inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-[#0b3d70] hover:bg-[#003366] disabled:opacity-60 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {isPreparingEmail ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Mail className="w-4 h-4" />
              )}
              {isPreparingEmail ? 'Preparing PDF…' : 'Send Email'}
            </button>
          </form>
        </div>
      </div>

      {/* EN 14276-1 Annex J Quick-Pick Modal */}
      <AnnexJModal
        isOpen={annexJOpen}
        currentDn={input.nominalDnMm}
        material={input.headerMaterial === 'Steel' ? 'Steel' : 'AL'}
        onSelect={(dn, approxId) => {
          onUpdateInput({
            nominalDnMm: dn,
            customIdMm: approxId,
          });
          setAnnexJOpen(false);
        }}
        onClose={() => setAnnexJOpen(false)}
      />

      {/* Official PED 2014/68/EU Directive Text Floating Window (EN / CS / IT / PL) */}
      <PedClauseFloatingWindow
        open={clauseModalOpen}
        category={result.finalCategory}
        equipmentType={result.equipmentType}
        activeTableId={result.activeTableId}
        onClose={() => setClauseModalOpen(false)}
      />
    </div>
  );
};
