import React, { useEffect, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Image as ImageIcon,
  Loader2,
  Pencil,
  Trash2,
} from 'lucide-react';
import { HelpPictureGuide } from '../data/helpContent';
import { useResolvedMediaUrl } from '../utils/mediaStorage';

interface HelpAnnotatedPictureProps {
  guide: HelpPictureGuide;
  clickHint: string;
  adminMode?: boolean;
  canMoveUp?: boolean;
  canMoveDown?: boolean;
  onEdit?: () => void;
  onDelete?: () => void;
  onMoveUp?: () => void;
  onMoveDown?: () => void;
}

export const HelpAnnotatedPicture: React.FC<HelpAnnotatedPictureProps> = ({
  guide,
  clickHint,
  adminMode = false,
  canMoveUp = false,
  canMoveDown = false,
  onEdit,
  onDelete,
  onMoveUp,
  onMoveDown,
}) => {
  const [activePinId, setActivePinId] = useState<string>(guide.callouts[0]?.id ?? '');
  const [imgError, setImgError] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const { resolvedUrl, loading: mediaLoading } = useResolvedMediaUrl(guide.imageSrc);

  useEffect(() => {
    setImgError(false);
  }, [resolvedUrl]);

  const selectedCallout =
    guide.callouts.find((c) => c.id === activePinId) ?? guide.callouts[0];

  return (
    <div className="bg-white border border-slate-200 rounded-xl overflow-hidden flex flex-col">
      {/* Header */}
      <div className="px-4 py-3 border-b border-slate-200 bg-slate-50/70 flex items-start justify-between gap-2">
        <div className="min-w-0">
          <h3 className="text-sm font-bold text-[#003366]">{guide.title}</h3>
          <p className="text-xs text-slate-500 mt-0.5">{guide.subtitle}</p>
        </div>

        {adminMode && (
          <div className="flex items-center gap-1 shrink-0">
            {onMoveUp && (
              <button
                type="button"
                disabled={!canMoveUp}
                onClick={onMoveUp}
                className="p-1.5 rounded border border-slate-200 bg-white text-slate-600 hover:text-[#003366] disabled:opacity-30 cursor-pointer"
                title="Move up"
              >
                <ArrowUp className="w-3.5 h-3.5" />
              </button>
            )}
            {onMoveDown && (
              <button
                type="button"
                disabled={!canMoveDown}
                onClick={onMoveDown}
                className="p-1.5 rounded border border-slate-200 bg-white text-slate-600 hover:text-[#003366] disabled:opacity-30 cursor-pointer"
                title="Move down"
              >
                <ArrowDown className="w-3.5 h-3.5" />
              </button>
            )}
            {onEdit && (
              <button
                type="button"
                onClick={onEdit}
                className="inline-flex items-center gap-1 px-2 py-1 rounded border border-[#003366]/30 bg-[#e6eef7] text-[#003366] text-xs font-semibold hover:bg-[#003366] hover:text-white transition-colors cursor-pointer"
              >
                <Pencil className="w-3 h-3" />
                Edit
              </button>
            )}
            {onDelete && !confirmDelete && (
              <button
                type="button"
                onClick={() => setConfirmDelete(true)}
                className="p-1.5 rounded border border-red-200 bg-red-50 text-red-700 hover:bg-red-100 cursor-pointer"
                title="Delete picture guide"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            )}
            {onDelete && confirmDelete && (
              <div className="inline-flex items-center gap-1 bg-red-50 border border-red-300 rounded px-1.5 py-0.5 text-[11px]">
                <button
                  type="button"
                  onClick={() => {
                    onDelete();
                    setConfirmDelete(false);
                  }}
                  className="px-1.5 py-0.5 rounded bg-red-600 text-white font-semibold cursor-pointer"
                >
                  Delete
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmDelete(false)}
                  className="px-1 py-0.5 text-slate-600 cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Annotated Technical Image Stage */}
      <div className="relative w-full aspect-video bg-slate-100 overflow-hidden select-none">
        {mediaLoading ? (
          <div className="w-full h-full flex flex-col items-center justify-center bg-slate-100 text-slate-500 p-4 text-center">
            <Loader2 className="w-6 h-6 animate-spin text-[#003366] mb-2" />
            <span className="text-xs font-medium text-slate-600">Loading cloud media…</span>
          </div>
        ) : !imgError && resolvedUrl ? (
          <img
            src={resolvedUrl}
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

        {/* Localized Top & Bottom Banner Masks */}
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
