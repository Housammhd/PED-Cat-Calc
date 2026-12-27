import React from 'react';
import { X, Check } from 'lucide-react';
import { ANNEX_J_TABLE } from '../data/defaults';

interface AnnexJModalProps {
  isOpen: boolean;
  currentDn: number;
  material: 'AL' | 'Steel';
  onSelect: (dn: number, approxId: number) => void;
  onClose: () => void;
}

export const AnnexJModal: React.FC<AnnexJModalProps> = ({
  isOpen,
  currentDn,
  material,
  onSelect,
  onClose,
}) => {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-900/50 p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="annex-j-modal-title"
      onClick={onClose}
    >
      <div
        className="bg-white border border-slate-200 rounded-t-2xl sm:rounded-xl shadow-xl w-full max-w-2xl max-h-[92dvh] sm:max-h-[85vh] flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-3 px-4 sm:px-5 py-3.5 sm:py-4 bg-[#003366] text-white shrink-0">
          <div className="min-w-0">
            <h2 id="annex-j-modal-title" className="text-sm sm:text-base font-bold">
              EN 14276-1 Annex J — Table J.1 Quick-Pick DN
            </h2>
            <p className="text-xs text-blue-100 mt-0.5">
              Select a standard nominal size for {material === 'Steel' ? 'Stainless Steel' : 'Aluminium'} header tubing.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 min-w-[40px] min-h-[40px] inline-flex items-center justify-center rounded-lg text-blue-100 hover:bg-white/10 hover:text-white transition-colors shrink-0 cursor-pointer"
            aria-label="Close Annex J table"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="overflow-y-auto overscroll-contain flex-1 p-3.5 sm:p-4">
          {/* Mobile Touch Card Picker */}
          <div className="md:hidden space-y-2">
            {ANNEX_J_TABLE.map((row) => {
              const isSelected = row.dn === currentDn;
              return (
                <button
                  key={row.dn}
                  type="button"
                  onClick={() => onSelect(row.dn, row.approxIdMm)}
                  className={`w-full text-left border rounded-lg p-3 flex items-center justify-between gap-3 transition-colors cursor-pointer ${
                    isSelected
                      ? 'bg-[#e6eef7] border-[#003366] text-[#003366]'
                      : 'bg-white border-slate-200 hover:bg-slate-50 text-slate-800'
                  }`}
                >
                  <div className="min-w-0 space-y-0.5">
                    <div className="flex items-center gap-2">
                      <span className="font-mono font-bold text-sm">DN {row.dn}</span>
                      <span className="text-xs font-mono text-slate-500">({row.npsInches})</span>
                    </div>
                    <div className="text-[11px] font-mono tabular-nums text-slate-600 flex flex-wrap gap-x-2.5">
                      <span>OD {row.steelOdMm.toFixed(1)}</span>
                      <span>Wall {row.typicalWallMm.toFixed(1)}</span>
                      <span className="font-semibold text-slate-900">
                        ID {row.approxIdMm.toFixed(1)} mm
                      </span>
                    </div>
                    <div className="text-[11px] text-slate-500">
                      Al/Cu Eq: <span className="font-mono">{row.alCuEquivOdMm}</span>
                    </div>
                  </div>
                  <span
                    className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md text-xs font-semibold shrink-0 ${
                      isSelected
                        ? 'bg-[#003366] text-white'
                        : 'bg-slate-100 text-[#003366]'
                    }`}
                  >
                    {isSelected ? (
                      <>
                        <Check className="w-3.5 h-3.5" /> Selected
                      </>
                    ) : (
                      'Pick'
                    )}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Desktop Table */}
          <div className="hidden md:block border border-slate-200 rounded-lg overflow-hidden">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 font-semibold">
                  <th className="py-2.5 px-3">Nominal DN</th>
                  <th className="py-2.5 px-3">NPS</th>
                  <th className="py-2.5 px-3 text-right">Steel OD [mm]</th>
                  <th className="py-2.5 px-3 text-right">Typ. Wall [mm]</th>
                  <th className="py-2.5 px-3 text-right">Approx. ID [mm]</th>
                  <th className="py-2.5 px-3">Al / Cu Equiv. OD [mm]</th>
                  <th className="py-2.5 px-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-mono tabular-nums">
                {ANNEX_J_TABLE.map((row) => {
                  const isSelected = row.dn === currentDn;
                  return (
                    <tr
                      key={row.dn}
                      onClick={() => onSelect(row.dn, row.approxIdMm)}
                      className={`cursor-pointer transition-colors ${
                        isSelected
                          ? 'bg-[#e6eef7] text-[#003366] font-semibold'
                          : 'hover:bg-slate-50 text-slate-800'
                      }`}
                    >
                      <td className="py-2 px-3 font-semibold">DN {row.dn}</td>
                      <td className="py-2 px-3 text-slate-500">{row.npsInches}</td>
                      <td className="py-2 px-3 text-right">{row.steelOdMm.toFixed(1)}</td>
                      <td className="py-2 px-3 text-right">{row.typicalWallMm.toFixed(1)}</td>
                      <td className="py-2 px-3 text-right font-semibold">{row.approxIdMm.toFixed(1)}</td>
                      <td className="py-2 px-3 text-slate-600">{row.alCuEquivOdMm}</td>
                      <td className="py-2 px-3 text-right font-sans">
                        <span
                          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs font-medium ${
                            isSelected
                              ? 'bg-[#003366] text-white'
                              : 'bg-slate-100 text-[#003366] hover:bg-[#e6eef7]'
                          }`}
                        >
                          {isSelected ? (
                            <>
                              <Check className="w-3 h-3" /> Selected
                            </>
                          ) : (
                            'Pick'
                          )}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        <div className="px-4 sm:px-5 py-3 pb-safe bg-slate-50 border-t border-slate-200 flex items-center justify-between gap-3 text-xs text-slate-500 shrink-0">
          <span className="leading-snug">Tap any size to apply DN and standard internal diameter.</span>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 min-h-[40px] rounded-md border border-slate-300 bg-white text-slate-700 font-medium hover:bg-slate-50 shrink-0 cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
