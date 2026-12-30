import React, { useEffect } from 'react';
import { ShieldAlert, X } from 'lucide-react';

interface DisclaimerModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const DisclaimerModal: React.FC<DisclaimerModalProps> = ({
  isOpen,
  onClose,
}) => {
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="no-print fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-900/55 backdrop-blur-[1px] p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="disclaimer-modal-title"
      onClick={onClose}
    >
      <div
        className="bg-white border border-slate-200 rounded-t-2xl sm:rounded-xl shadow-2xl w-full max-w-2xl max-h-[92dvh] flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="bg-[#0b3d70] text-white px-4 sm:px-6 py-4 flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <ShieldAlert className="w-5 h-5 text-blue-200 shrink-0" />
            <div className="min-w-0">
              <h2
                id="disclaimer-modal-title"
                className="text-base sm:text-lg font-bold tracking-tight"
              >
                Engineering &amp; Compliance Disclaimer
              </h2>
              <p className="text-xs text-blue-100 mt-0.5">
                PED 2014/68/EU · EN 378-2 · EN 14276-1 / EN 14276-2 · PED Guideline B-04
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close disclaimer"
            className="p-2 min-w-[40px] min-h-[40px] inline-flex items-center justify-center rounded-lg text-blue-100 hover:text-white hover:bg-white/10 transition-colors cursor-pointer shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Structured Full Disclaimer Content */}
        <div className="px-4 sm:px-6 py-5 space-y-4 overflow-y-auto overscroll-contain text-sm leading-relaxed text-slate-700">
          <section className="rounded-lg border border-slate-200/90 bg-slate-50/70 p-4">
            <h3 className="text-sm font-bold text-[#0b3d70] mb-1.5">
              Informational &amp; Educational Purpose Only
            </h3>
            <p>
              This <em>PED Category Calculator</em> is provided solely as a preliminary
              engineering aid, reference tool, and interactive training resource based on
              general interpretations of <strong>Directive 2014/68/EU (PED)</strong>,{' '}
              <strong>EN 378-2</strong>, <strong>EN 14276-1 / EN 14276-2</strong>, and{' '}
              <strong>PED Guideline B-04</strong>. It does not constitute formal legal
              advice, regulatory certification, or a Declaration of Conformity.
            </p>
          </section>

          <section className="rounded-lg border border-slate-200/90 bg-slate-50/70 p-4">
            <h3 className="text-sm font-bold text-[#0b3d70] mb-1.5">
              No Warranty &amp; Limitation of Liability
            </h3>
            <p>
              All calculations, graphs, module suggestions, and pressure test
              recommendations are provided <strong>&ldquo;as is&rdquo;</strong> without
              any express or implied warranty regarding accuracy, completeness, adequacy,
              or fitness for a particular purpose. The website owner, author, and
              contributors accept no responsibility or liability for any loss, damage,
              error, non-compliance, or claim resulting from reliance on this tool.
            </p>
          </section>

          <section className="rounded-lg border border-slate-200/90 bg-slate-50/70 p-4">
            <h3 className="text-sm font-bold text-[#0b3d70] mb-1.5">
              User Responsibility &amp; Final Verification
            </h3>
            <p>
              Final classification, material/joint qualification, design pressure
              verification, Essential Safety Requirements (ESR) compliance, and conformity
              assessment procedures must always be independently verified by a qualified
              pressure equipment engineer and, where required by the applicable category,
              approved by a <strong>Notified Body</strong> before placing any product on
              the market.
            </p>
          </section>

          <section className="rounded-lg border border-slate-200/90 bg-slate-50/70 p-4">
            <h3 className="text-sm font-bold text-[#0b3d70] mb-1.5">
              Standards &amp; Updates
            </h3>
            <p>
              European directives, harmonized standards, and official guidelines are
              subject to revision. Users are responsible for confirming that they are
              applying the latest legally valid editions applicable to their specific
              jurisdiction, fluid mixture, operating temperatures (
              <span className="font-mono text-[13px] text-slate-900">
                TS<sub>min</sub> / TS<sub>max</sub>
              </span>
              ), and assembly configuration.
            </p>
          </section>
        </div>

        {/* Footer Dismiss Bar */}
        <div className="px-4 sm:px-6 py-3 pb-safe bg-slate-50 border-t border-slate-200 flex items-center justify-end shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="w-full sm:w-auto min-h-[42px] sm:min-h-0 px-5 py-2 text-xs sm:text-sm font-semibold text-white bg-[#0b3d70] hover:bg-[#003366] rounded-lg transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0b3d70]"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
