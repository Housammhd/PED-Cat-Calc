import React from 'react';
import { CATEGORY_META } from '../data/defaults';
import { EXPORT_DISCLAIMER_TEXT } from '../data/disclaimer';
import { CalculationResult, CalculatorInput } from '../types/ped';
import { AnnexGraph } from './AnnexGraph';

interface PrintReportSheetProps {
  input: CalculatorInput;
  result: CalculationResult;
}

export const PrintReportSheet: React.FC<PrintReportSheetProps> = ({
  input,
  result,
}) => {
  const catMeta = CATEGORY_META[result.finalCategory];
  const sapCode = (input.sapCode ?? '').trim();
  const customerPartNumber = (input.customerPartNumber ?? '').trim();

  const logoSrc = `${import.meta.env.BASE_URL}assets/aistudio/image_86f12632.png`;

  return (
    <div className="print-only print-one-page bg-white text-slate-900">
      <div>
        {/* Report Title & Reference Identifiers */}
        <div className="flex items-start justify-between border-b-2 border-[#003366] pb-2 mb-2.5">
          <div>
            <h1 className="text-lg font-bold text-[#003366] leading-tight">
              Heat Exchanger PED Classification Report
            </h1>
            <div className="flex flex-wrap items-center gap-x-5 gap-y-0.5 text-[11px] text-slate-600 mt-1">
              <span>
                SAP Code:{' '}
                <strong className="font-mono text-slate-900">
                  {sapCode || '—'}
                </strong>
              </span>
              <span>
                Customer Part Number:{' '}
                <strong className="text-slate-900">
                  {customerPartNumber || '—'}
                </strong>
              </span>
            </div>
          </div>
          <div className="text-right text-[10px] text-slate-600 font-mono leading-snug shrink-0">
            <div>Generated: {new Date().toLocaleDateString()}</div>
            <div>{new Date().toLocaleTimeString()}</div>
          </div>
        </div>

      {/* Final Classification Highlight Strip */}
      <div
        className={`rounded-lg border-2 px-3 py-2 mb-2.5 print-break-inside-avoid ${catMeta.cardBorderClass} ${catMeta.cardBgClass}`}
      >
        <div className="flex items-center justify-between gap-4">
          <div>
            <div className="text-[10px] font-medium text-slate-600">
              Final PED 2014/68/EU Classification
            </div>
            <div className="flex items-baseline gap-2 mt-0.5">
              <span className={`text-xl font-bold leading-none ${catMeta.titleTextClass}`}>
                {catMeta.label}
              </span>
              <span className="text-[11px] font-bold text-[#003366]">
                · {result.equipmentType}
              </span>
            </div>
          </div>
          <div className="text-right font-mono leading-snug">
            <div className="text-[10px] text-slate-500">Active Reference</div>
            <div className="text-xs font-bold text-[#003366]">
              Annex II — Table {result.activeTableId}
            </div>
            <div className="text-[11px] text-slate-700">
              EN 14276-2: <strong>Category {result.en14276Category}</strong>
            </div>
          </div>
        </div>
      </div>

      {/* Two-Column Input & Calculated Parameters Grid (Compact Single-Page Layout) */}
      <div className="grid grid-cols-2 gap-3 mb-2.5 print-break-inside-avoid text-[11px] leading-snug">
        <div className="border border-slate-200 rounded-lg p-2.5">
          <h2 className="text-xs font-bold text-[#003366] border-b border-slate-200 pb-1 mb-1.5">
            Design Inputs
          </h2>
          <dl className="space-y-0.5">
            <div className="flex justify-between gap-2">
              <dt className="text-slate-500">Application:</dt>
              <dd className="font-semibold text-right">{result.application.label}</dd>
            </div>
            <div className="flex justify-between gap-2">
              <dt className="text-slate-500">Refrigerant / Fluid:</dt>
              <dd className="font-semibold text-right">
                {result.refrigerant.label} (Gr. {result.fluidGroup} · {result.fluidState})
              </dd>
            </div>
            <div className="flex justify-between gap-2">
              <dt className="text-slate-500">Secondary Fluid Air:</dt>
              <dd className="font-semibold text-right">
                {input.secondaryFluidAir ? 'Yes (Guideline B-04)' : 'No (Vessel)'}
              </dd>
            </div>
            <div className="flex justify-between gap-2">
              <dt className="text-slate-500">Max Allowable Pressure (PS):</dt>
              <dd className="font-mono font-semibold">{input.psBar.toFixed(1)} bar</dd>
            </div>
            <div className="flex justify-between gap-2">
              <dt className="text-slate-500">Header Material:</dt>
              <dd className="font-semibold">{input.headerMaterial}</dd>
            </div>
            {input.headerMaterial === 'Cu' ? (
              <div className="flex justify-between gap-2">
                <dt className="text-slate-500">Cu Header OD × Wall:</dt>
                <dd className="font-mono font-semibold">
                  {input.headerOdMm} × {input.headerWallMm} mm
                </dd>
              </div>
            ) : (
              <div className="flex justify-between gap-2">
                <dt className="text-slate-500">Nominal DN / Di:</dt>
                <dd className="font-mono font-semibold">
                  DN {result.effectiveDnMm.toFixed(1)} / {result.internalDiameterMm.toFixed(1)} mm
                </dd>
              </div>
            )}
            <div className="flex justify-between gap-2">
              <dt className="text-slate-500">Biggest Header Length:</dt>
              <dd className="font-mono font-semibold">{input.headerLengthMm} mm</dd>
            </div>
          </dl>
        </div>

        <div className="border border-slate-200 rounded-lg p-2.5">
          <h2 className="text-xs font-bold text-[#003366] border-b border-slate-200 pb-1 mb-1.5">
            Calculated Parameters &amp; Conformity
          </h2>
          <dl className="space-y-0.5">
            <div className="flex justify-between gap-2">
              <dt className="text-slate-500">Effective DN / Di:</dt>
              <dd className="font-mono font-semibold">{result.effectiveDnMm.toFixed(1)} mm</dd>
            </div>
            <div className="flex justify-between gap-2">
              <dt className="text-slate-500">Header Volume (V_H):</dt>
              <dd className="font-mono font-semibold">{result.headerVolumeL.toFixed(3)} L</dd>
            </div>
            <div className="flex justify-between gap-2">
              <dt className="text-slate-500">Total Exchanger Volume (V):</dt>
              <dd className="font-mono font-semibold">{result.vesselEvalVolumeL.toFixed(2)} L</dd>
            </div>
            <div className="flex justify-between gap-2">
              <dt className="text-slate-500">PS × DN:</dt>
              <dd className="font-mono font-semibold">{result.psTimesDn.toFixed(0)} bar·mm</dd>
            </div>
            <div className="flex justify-between gap-2">
              <dt className="text-slate-500">PS × V_H / PS × V_total:</dt>
              <dd className="font-mono font-semibold">
                {result.psTimesVh.toFixed(1)} / {result.psTimesVTotal.toFixed(1)} bar·L
              </dd>
            </div>
            <div className="flex justify-between gap-2">
              <dt className="text-slate-500">B-04 Comparison:</dt>
              <dd className="font-mono font-semibold">
                CatP {CATEGORY_META[result.catP].shortLabel} vs CatV_H{' '}
                {CATEGORY_META[result.catVHeader].shortLabel}
              </dd>
            </div>
            <div className="flex justify-between gap-2">
              <dt className="text-slate-500">Conformity Modules:</dt>
              <dd className="font-mono font-semibold">{result.conformityModules.join(', ')}</dd>
            </div>
          </dl>
        </div>
      </div>

      {/* Streamlined Compliance Summary (EN 14276-2 Piping Category + CE Marking; Permanent Joints & Pressure Test removed) */}
      <div className="border border-slate-200 rounded-lg px-3 py-2 mb-2.5 text-[11px] leading-snug space-y-1 print-break-inside-avoid">
        <div>
          <strong className="text-[#003366]">CE Marking &amp; Conformity:</strong>{' '}
          {result.ceMarkingText} — {result.conformitySummary}
        </div>
        <div>
          <strong className="text-[#003366]">EN 14276-2 Piping Category:</strong>{' '}
          {result.en14276Rule}
        </div>
      </div>

        {/* Active Annex II Diagram Snapshot */}
        <div className="print-break-inside-avoid">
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
            compact
            isPrint
          />
        </div>
      </div>

      {/* Concise Disclaimer (bottom left) & Company Logo (bottom right corner) */}
      <div className="pt-2 flex items-end justify-between gap-4 shrink-0 print-break-inside-avoid">
        <p className="text-[8px] leading-[1.35] text-slate-500 max-w-[138mm]">
          {EXPORT_DISCLAIMER_TEXT}
        </p>
        <img
          src={logoSrc}
          alt="LU-VE Heat Transfer Systems s.r.o."
          className="h-10 w-auto object-contain shrink-0"
        />
      </div>
    </div>
  );
};
