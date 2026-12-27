import React, { useEffect, useState } from 'react';
import { ArrowUpRight, BookOpen } from 'lucide-react';
import { ANNEX_J_TABLE } from '../data/defaults';
import { AppConfig, CalculationResult, CalculatorInput } from '../types/ped';
import { PedDecisionFlowchart } from './PedDecisionFlowchart';

export type RefSubTab = 'flowchart' | 'annex-j' | 'en378-b' | 'en14276-2' | 'conformity';

interface ReferenceTablesViewProps {
  currentInput: CalculatorInput;
  currentResult: CalculationResult;
  config: AppConfig;
  initialSubTab?: RefSubTab;
  onApplyAnnexJDn: (dn: number, approxId: number) => void;
  onApplyToCalculator: (patch: Partial<CalculatorInput>) => void;
  onGoToCalculator: () => void;
}

export const ReferenceTablesView: React.FC<ReferenceTablesViewProps> = ({
  currentInput,
  currentResult,
  config,
  initialSubTab = 'flowchart',
  onApplyAnnexJDn,
  onApplyToCalculator,
  onGoToCalculator,
}) => {
  const [subTab, setSubTab] = useState<RefSubTab>(initialSubTab);

  useEffect(() => {
    setSubTab(initialSubTab);
  }, [initialSubTab]);

  return (
    <div className="bg-white border border-slate-200 rounded-xl shadow-xs p-4 sm:p-5 space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-3 sm:gap-4 pb-4 border-b border-slate-200">
        <div>
          <h1 className="text-base sm:text-lg font-bold text-[#003366]">
            PED 2014/68/EU &amp; EN Standards Reference Tables
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Engineering lookup tables for EN 14276-1 Annex J, EN 378-2 Annex B, EN 14276-2 Table 2, and PED conformity modules.
          </p>
        </div>

        <div className="flex items-center gap-1 p-1 bg-slate-100 border border-slate-200 rounded-lg overflow-x-auto no-scrollbar max-w-full w-full sm:w-auto">
          {(
            [
              { id: 'flowchart', label: 'PED Decision Tree' },
              { id: 'annex-j', label: 'EN 14276-1 Annex J' },
              { id: 'en378-b', label: 'EN 378-2 Tables B.1 / B.2' },
              { id: 'en14276-2', label: 'EN 14276-2 Table 2' },
              { id: 'conformity', label: 'Modules & Pressure Test' },
            ] as { id: RefSubTab; label: string }[]
          ).map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setSubTab(t.id)}
              className={`px-3 py-1.5 min-h-[38px] text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                subTab === t.id
                  ? 'bg-[#003366] text-white'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {/* 0. Interactive PED 2014/68/EU Classification Decision Tree Flowchart */}
      {subTab === 'flowchart' && (
        <PedDecisionFlowchart
          currentInput={currentInput}
          currentResult={currentResult}
          config={config}
          onApplyToCalculator={onApplyToCalculator}
          onGoToCalculator={onGoToCalculator}
        />
      )}

      {/* 1. EN 14276-1 Annex J Table J.1 */}
      {subTab === 'annex-j' && (
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-bold text-slate-900">
                EN 14276-1 Annex J — Table J.1: Nominal Size (DN) for Steel &amp; Aluminium Tubing
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Standard DN mapping used when classifying Steel or Aluminium heat exchanger headers under PED Annex II piping tables.
              </p>
            </div>
            <span className="text-xs font-mono text-slate-500">
              Active Calculator DN: <strong className="text-[#003366]">{currentResult.effectiveDnMm.toFixed(1)} mm</strong>
            </span>
          </div>

          {/* Mobile Card List for Annex J */}
          <div className="md:hidden space-y-2">
            {ANNEX_J_TABLE.map((row) => (
              <div
                key={row.dn}
                className="border border-slate-200 rounded-lg p-3 bg-white flex items-center justify-between gap-3"
              >
                <div className="min-w-0 space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-bold text-sm text-[#003366]">
                      DN {row.dn}
                    </span>
                    <span className="text-xs font-mono text-slate-500">
                      ({row.npsInches})
                    </span>
                  </div>
                  <div className="text-[11px] font-mono tabular-nums text-slate-600 flex flex-wrap gap-x-2.5 gap-y-0.5">
                    <span>OD {row.steelOdMm.toFixed(1)}</span>
                    <span>Wall {row.typicalWallMm.toFixed(1)}</span>
                    <span className="font-semibold text-slate-900">
                      ID {row.approxIdMm.toFixed(1)} mm
                    </span>
                  </div>
                  <div className="text-[11px] text-slate-500">
                    Al/Cu Eq: <span className="font-mono text-slate-700">{row.alCuEquivOdMm}</span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => onApplyAnnexJDn(row.dn, row.approxIdMm)}
                  className="inline-flex items-center justify-center gap-1 px-3 py-2 min-h-[40px] rounded-lg bg-[#e6eef7] text-[#003366] hover:bg-[#003366] hover:text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <ArrowUpRight className="w-3.5 h-3.5" />
                  Use DN {row.dn}
                </button>
              </div>
            ))}
          </div>

          {/* Desktop Table for Annex J */}
          <div className="hidden md:block overflow-x-auto border border-slate-200 rounded-lg">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 font-semibold">
                  <th className="py-2.5 px-3">Nominal Size (DN)</th>
                  <th className="py-2.5 px-3">NPS (Imperial)</th>
                  <th className="py-2.5 px-3 text-right">Steel OD [mm]</th>
                  <th className="py-2.5 px-3 text-right">Typical Wall [mm]</th>
                  <th className="py-2.5 px-3 text-right">Approx. Internal Dia. [mm]</th>
                  <th className="py-2.5 px-3">Al / Cu Equiv. OD [mm]</th>
                  <th className="py-2.5 px-3 text-right">Calculator Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-mono tabular-nums">
                {ANNEX_J_TABLE.map((row) => (
                  <tr key={row.dn} className="hover:bg-slate-50">
                    <td className="py-2 px-3 font-bold text-[#003366]">DN {row.dn}</td>
                    <td className="py-2 px-3 text-slate-600">{row.npsInches}</td>
                    <td className="py-2 px-3 text-right text-slate-900">{row.steelOdMm.toFixed(1)}</td>
                    <td className="py-2 px-3 text-right text-slate-700">{row.typicalWallMm.toFixed(1)}</td>
                    <td className="py-2 px-3 text-right font-semibold text-slate-900">
                      {row.approxIdMm.toFixed(1)}
                    </td>
                    <td className="py-2 px-3 text-slate-600">{row.alCuEquivOdMm}</td>
                    <td className="py-2 px-3 text-right font-sans">
                      <button
                        type="button"
                        onClick={() => onApplyAnnexJDn(row.dn, row.approxIdMm)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-[#e6eef7] text-[#003366] hover:bg-[#003366] hover:text-white font-semibold transition-colors cursor-pointer"
                      >
                        <ArrowUpRight className="w-3 h-3" />
                        Use DN {row.dn}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* 2. EN 378-2 Tables B.1 & B.2 */}
      {subTab === 'en378-b' && (
        <div className="space-y-5">
          <div className="space-y-2.5">
            <h2 className="text-sm font-bold text-slate-900">
              EN 378-2 Table B.1 — PED Fluid Group Mapping &amp; Refrigerant Safety Classes
            </h2>
            <p className="md:hidden text-[11px] text-slate-500">
              Swipe table horizontally to view all columns.
            </p>
            <div className="overflow-x-auto border border-slate-200 rounded-lg">
              <table className="w-full min-w-[600px] text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 font-semibold">
                    <th className="py-2.5 px-3">PED Fluid Group</th>
                    <th className="py-2.5 px-3">ASHRAE / ISO 817 Classes</th>
                    <th className="py-2.5 px-3">Hazard Classification (CLP / PED Art. 13)</th>
                    <th className="py-2.5 px-3">Typical Refrigerants</th>
                    <th className="py-2.5 px-3">Annex II Tables</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  <tr>
                    <td className="py-2.5 px-3 font-bold text-amber-800">Fluid Group 1</td>
                    <td className="py-2.5 px-3 font-mono font-semibold">A2L, A2, A3, B1, B2L, B2, B3</td>
                    <td className="py-2.5 px-3 text-slate-700">
                      Flammable, mildly flammable, or toxic substances (Dangerous fluids)
                    </td>
                    <td className="py-2.5 px-3 text-slate-700">
                      R290, R32, R454B, R454C, R455A, R1234yf, R1234ze(E), R1270, R717, R600a
                    </td>
                    <td className="py-2.5 px-3 font-mono text-[#003366]">
                      Vessel: T.1 (Gas) / T.3 (Liq) · Piping: T.6 (Gas) / T.8 (Liq)
                    </td>
                  </tr>
                  <tr>
                    <td className="py-2.5 px-3 font-bold text-[#003366]">Fluid Group 2</td>
                    <td className="py-2.5 px-3 font-mono font-semibold">A1, Non-refrigerant</td>
                    <td className="py-2.5 px-3 text-slate-700">
                      Non-flammable, non-toxic fluids (All fluids not in Group 1)
                    </td>
                    <td className="py-2.5 px-3 text-slate-700">
                      R744 (CO₂), R134a, R410A, R407C, R404A, R513A, Water, Brine, Thermal Oil
                    </td>
                    <td className="py-2.5 px-3 font-mono text-[#003366]">
                      Vessel: T.2 (Gas) / T.4 (Liq) · Piping: T.7 (Gas) / T.9 (Liq)
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          <div className="space-y-2.5">
            <h2 className="text-sm font-bold text-slate-900">
              EN 378-2 Table B.2 &amp; PED Guideline B-04 — Heat Exchanger Piping vs. Vessel Classification
            </h2>
            <p className="md:hidden text-[11px] text-slate-500">
              Swipe table horizontally to view all columns.
            </p>
            <div className="overflow-x-auto border border-slate-200 rounded-lg">
              <table className="w-full min-w-[600px] text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 font-semibold">
                    <th className="py-2.5 px-3">Condition / Heat Exchanger Type</th>
                    <th className="py-2.5 px-3">Guideline B-04 Evaluation Method</th>
                    <th className="py-2.5 px-3">Resulting Equipment Type</th>
                    <th className="py-2.5 px-3">Volume / Dimension Used</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  <tr>
                    <td className="py-2.5 px-3 font-semibold text-slate-900">
                      Air-cooled Coil (Secondary Fluid = Air) &amp; CatP ≥ CatV_header
                    </td>
                    <td className="py-2.5 px-3 text-slate-700">
                      Compare Piping category (Tables 6–9 using header DN) against Vessel category of biggest header alone (Tables 1–4 using V_H).
                    </td>
                    <td className="py-2.5 px-3 font-bold text-emerald-700">PIPING (CatP)</td>
                    <td className="py-2.5 px-3 font-mono">Header DN [mm] &amp; PS [bar]</td>
                  </tr>
                  <tr>
                    <td className="py-2.5 px-3 font-semibold text-slate-900">
                      Air-cooled Coil (Secondary Fluid = Air) &amp; CatV_header &gt; CatP
                    </td>
                    <td className="py-2.5 px-3 text-slate-700">
                      Header vessel hazard predominates over piping hazard → full coil must be classified as a Pressure Vessel.
                    </td>
                    <td className="py-2.5 px-3 font-bold text-amber-700">VESSEL (CatV_total)</td>
                    <td className="py-2.5 px-3 font-mono">Total Internal Volume V [L] &amp; PS [bar]</td>
                  </tr>
                  <tr>
                    <td className="py-2.5 px-3 font-semibold text-slate-900">
                      Secondary Fluid ≠ Air (e.g. Shell &amp; Tube, Plate, Water-cooled)
                    </td>
                    <td className="py-2.5 px-3 text-slate-700">
                      Guideline B-04 air-coil predominance rule does not apply. Classify directly as Vessel.
                    </td>
                    <td className="py-2.5 px-3 font-bold text-amber-700">VESSEL (CatV_total)</td>
                    <td className="py-2.5 px-3 font-mono">Total Internal Volume V [L] &amp; PS [bar]</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* 3. EN 14276-2 Table 2 */}
      {subTab === 'en14276-2' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-bold text-slate-900">
                EN 14276-2 Table 2 — Piping Category X vs. Category Y Thresholds
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Determines design, material, and testing rigor for refrigerating system piping components.
              </p>
            </div>
            <div className="px-3 py-1.5 rounded-md bg-[#f2f6fb] border border-[#003366]/20 text-xs font-mono text-[#003366]">
              Current Operating Point: Group {currentResult.fluidGroup} · PS = {currentInput.psBar} bar · DN ={' '}
              {currentResult.effectiveDnMm.toFixed(1)} mm →{' '}
              <strong>Category {currentResult.en14276Category}</strong>
            </div>
          </div>

          <p className="md:hidden text-[11px] text-slate-500">
            Swipe table horizontally to view all columns.
          </p>
          <div className="overflow-x-auto border border-slate-200 rounded-lg">
            <table className="w-full min-w-[540px] text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 font-semibold">
                  <th className="py-2.5 px-3">Fluid Group</th>
                  <th className="py-2.5 px-3">Category X Conditions (Standard Piping)</th>
                  <th className="py-2.5 px-3">Category Y Conditions (Enhanced Piping)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                <tr className={currentResult.fluidGroup === 1 ? 'bg-amber-50/40' : ''}>
                  <td className="py-3 px-3 font-bold text-slate-900 whitespace-nowrap">
                    Fluid Group 1
                    <div className="text-[11px] font-normal text-slate-500">Flammable / Toxic</div>
                  </td>
                  <td className="py-3 px-3 font-mono text-slate-800 space-y-1">
                    <div>• PS &lt; 0.5 bar</div>
                    <div>• 0.5 ≤ PS ≤ 10 bar AND DN ≤ 100 mm</div>
                    <div>• 10 &lt; PS ≤ 40 bar AND PS × DN ≤ 1000 bar·mm</div>
                    <div>• PS &gt; 40 bar AND DN ≤ 25 mm</div>
                  </td>
                  <td className="py-3 px-3 text-slate-700">
                    All Group 1 piping exceeding Category X limits (requires stricter design documentation, NDT/inspection, and material traceability).
                  </td>
                </tr>
                <tr className={currentResult.fluidGroup === 2 ? 'bg-[#f2f6fb]' : ''}>
                  <td className="py-3 px-3 font-bold text-slate-900 whitespace-nowrap">
                    Fluid Group 2
                    <div className="text-[11px] font-normal text-slate-500">Non-flammable / Non-toxic</div>
                  </td>
                  <td className="py-3 px-3 font-mono text-slate-800 space-y-1">
                    <div>• PS &lt; 0.5 bar</div>
                    <div>• 0.5 ≤ PS ≤ 35 bar AND PS × DN ≤ 3500 bar·mm</div>
                    <div>• PS &gt; 35 bar AND DN ≤ 100 mm</div>
                  </td>
                  <td className="py-3 px-3 text-slate-700">
                    All Group 2 piping exceeding Category X limits (e.g., PS &gt; 35 bar with DN &gt; 100 mm, or PS·DN &gt; 3500 at lower PS).
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* 4. Conformity Modules & Pressure Test Matrix */}
      {subTab === 'conformity' && (
        <div className="space-y-4">
          <div className="flex items-center gap-2">
            <BookOpen className="w-4 h-4 text-[#003366]" />
            <h2 className="text-sm font-bold text-slate-900">
              PED 2014/68/EU Conformity Assessment Modules, Joint Approvals &amp; Pressure Tests
            </h2>
          </div>

          <p className="md:hidden text-[11px] text-slate-500">
            Swipe table horizontally to view all columns.
          </p>
          <div className="overflow-x-auto border border-slate-200 rounded-lg">
            <table className="w-full min-w-[640px] text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 font-semibold">
                  <th className="py-2.5 px-3">PED Category</th>
                  <th className="py-2.5 px-3">Allowed Modules</th>
                  <th className="py-2.5 px-3">CE Marking</th>
                  <th className="py-2.5 px-3">Permanent Joints (Brazed / Welded)</th>
                  <th className="py-2.5 px-3">Typical Pressure Test (PT)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                <tr>
                  <td className="py-2.5 px-3 font-bold text-slate-700">Not Submitted</td>
                  <td className="py-2.5 px-3 font-mono">N/A (PS ≤ 0.5 bar)</td>
                  <td className="py-2.5 px-3">No CE under PED</td>
                  <td className="py-2.5 px-3">Manufacturer standard</td>
                  <td className="py-2.5 px-3 font-mono">≥ 1.0 × PS leak test</td>
                </tr>
                <tr>
                  <td className="py-2.5 px-3 font-bold text-slate-800">Art. 4.3 (SEP)</td>
                  <td className="py-2.5 px-3 font-mono">Sound Eng. Practice</td>
                  <td className="py-2.5 px-3">No CE under PED</td>
                  <td className="py-2.5 px-3">Manufacturer internal qualification</td>
                  <td className="py-2.5 px-3 font-mono">
                    Cu/Al: 1.1×PS (100% visual) or 1.43×PS · Steel: 1.5×PS
                  </td>
                </tr>
                <tr>
                  <td className="py-2.5 px-3 font-bold text-emerald-700">Category I</td>
                  <td className="py-2.5 px-3 font-mono font-semibold">Module A</td>
                  <td className="py-2.5 px-3">CE (Self-declaration)</td>
                  <td className="py-2.5 px-3">Qualified procedures &amp; operators (internal)</td>
                  <td className="py-2.5 px-3 font-mono">Cu/Al: ≥ 1.43×PS · Steel: 1.5×PS</td>
                </tr>
                <tr>
                  <td className="py-2.5 px-3 font-bold text-amber-700">Category II</td>
                  <td className="py-2.5 px-3 font-mono font-semibold">A2, D1, E1</td>
                  <td className="py-2.5 px-3">CE + Notified Body No.</td>
                  <td className="py-2.5 px-3">Notified Body / RTPO approval (Annex I §3.1.2)</td>
                  <td className="py-2.5 px-3 font-mono">max(1.43×PS, 1.25×PS×f₂₀/f)</td>
                </tr>
                <tr>
                  <td className="py-2.5 px-3 font-bold text-orange-700">Category III</td>
                  <td className="py-2.5 px-3 font-mono font-semibold">B+D, B+F, B+E, B+C2, H</td>
                  <td className="py-2.5 px-3">CE + Notified Body No.</td>
                  <td className="py-2.5 px-3">Notified Body / RTPO approval (Annex I §3.1.2)</td>
                  <td className="py-2.5 px-3 font-mono">max(1.43×PS, 1.25×PS×f₂₀/f)</td>
                </tr>
                <tr>
                  <td className="py-2.5 px-3 font-bold text-red-700">Category IV</td>
                  <td className="py-2.5 px-3 font-mono font-semibold">B+D, B+F, G, H1</td>
                  <td className="py-2.5 px-3">CE + Notified Body No.</td>
                  <td className="py-2.5 px-3">Notified Body / RTPO approval + full NDT</td>
                  <td className="py-2.5 px-3 font-mono">max(1.43×PS, 1.25×PS×f₂₀/f)</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
