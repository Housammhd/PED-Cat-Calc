import React, { useState } from 'react';
import { HelpPictureGuide } from '../data/helpContent';
import { Image as ImageIcon } from 'lucide-react';

interface HelpAnnotatedPictureProps {
  guide: HelpPictureGuide;
  clickHint: string;
}

export const HelpAnnotatedPicture: React.FC<HelpAnnotatedPictureProps> = ({
  guide,
  clickHint,
}) => {
  const [activePinId, setActivePinId] = useState<string>(guide.callouts[0]?.id ?? '');
  const [imgError, setImgError] = useState(false);

  const selectedCallout =
    guide.callouts.find((c) => c.id === activePinId) ?? guide.callouts[0];

  return (
    <div className="bg-white border border-slate-200 rounded-xl overflow-hidden flex flex-col">
      {/* Header */}
      <div className="px-4 py-3 border-b border-slate-200 bg-slate-50/70">
        <h3 className="text-sm font-bold text-[#003366]">{guide.title}</h3>
        <p className="text-xs text-slate-500 mt-0.5">{guide.subtitle}</p>
      </div>

      {/* Annotated Technical Image Stage */}
      <div className="relative w-full aspect-video bg-slate-100 overflow-hidden select-none">
        {!imgError ? (
          <img
            src={guide.imageSrc}
            alt={guide.title}
            referrerPolicy="no-referrer"
            onError={() => setImgError(true)}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center bg-slate-100 text-slate-500 p-4 text-center">
            <ImageIcon className="w-8 h-8 mb-2 text-slate-400" />
            <span className="text-xs font-semibold text-slate-700">{guide.title}</span>
          </div>
        )}

        {/* Localized Top & Bottom Banner Masks (for split-comparison artwork so 100% of visible text matches active language) */}
        {guide.maskTopBottom && (
          <>
            <div className="absolute top-0 inset-x-0 h-[15%] bg-[#003366] grid grid-cols-2 items-center px-3 text-white text-[11px] sm:text-xs font-bold border-b border-white/20">
              <span className="text-center truncate pr-2">{guide.topLeftCaption}</span>
              <span className="text-center truncate pl-2 border-l border-white/25">
                {guide.topRightCaption}
              </span>
            </div>
            <div className="absolute bottom-0 inset-x-0 h-[15%] bg-[#002b54] flex items-center justify-center px-3 text-blue-100 text-[11px] font-semibold border-t border-white/20">
              <span className="truncate">{guide.bottomCaption}</span>
            </div>
          </>
        )}

        {/* Interactive Numbered Callout Pins */}
        {guide.callouts.map((pin, index) => {
          const isSelected = selectedCallout?.id === pin.id;
          return (
            <button
              key={pin.id}
              type="button"
              onClick={() => setActivePinId(pin.id)}
              style={{ left: `${pin.xPct}%`, top: `${pin.yPct}%` }}
              className={`absolute -translate-x-1/2 -translate-y-1/2 w-7 h-7 rounded-full text-xs font-bold flex items-center justify-center shadow-md border-2 transition-transform cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white ${
                isSelected
                  ? 'bg-[#003366] text-white border-white scale-115 z-20'
                  : 'bg-white text-[#003366] border-[#003366] hover:scale-105 z-10'
              }`}
              aria-label={pin.label}
            >
              {index + 1}
            </button>
          );
        })}
      </div>

      {/* Selected Callout Detail + Callout Selector Strip */}
      <div className="p-4 space-y-3 flex-1 flex flex-col justify-between">
        <div className="space-y-2.5">
          <div className="flex flex-wrap gap-1.5">
            {guide.callouts.map((pin) => {
              const isSelected = selectedCallout?.id === pin.id;
              return (
                <button
                  key={pin.id}
                  type="button"
                  onClick={() => setActivePinId(pin.id)}
                  className={`px-2.5 py-1 rounded-md text-xs font-semibold border transition-colors cursor-pointer ${
                    isSelected
                      ? 'bg-[#003366] text-white border-[#003366]'
                      : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  {pin.label}
                </button>
              );
            })}
          </div>

          {selectedCallout && (
            <div className="p-3 rounded-lg bg-[#f2f6fb] border border-[#003366]/15">
              <div className="text-xs font-bold text-[#003366]">{selectedCallout.label}</div>
              <p className="text-xs text-slate-700 mt-1 leading-relaxed">
                {selectedCallout.detail}
              </p>
            </div>
          )}
        </div>

        <div className="pt-2 border-t border-slate-100 space-y-1">
          <p className="text-xs text-slate-600 leading-relaxed">{guide.explanation}</p>
          <p className="text-[11px] text-slate-400">{clickHint}</p>
        </div>
      </div>
    </div>
  );
};
