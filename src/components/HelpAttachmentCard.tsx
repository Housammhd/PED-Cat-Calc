import React, { useState } from 'react';
import {
  Download,
  Eye,
  FileText,
  Film,
  Image as ImageIcon,
  Loader2,
  Paperclip,
  Pencil,
  Trash2,
  X,
} from 'lucide-react';
import { HelpAttachment } from '../types/helpAdmin';
import {
  formatFileSize,
  isPdfMimeOrUrl,
  isVideoMimeOrUrl,
  useResolvedMediaUrl,
} from '../utils/mediaStorage';

interface HelpAttachmentCardProps {
  attachment: HelpAttachment;
  adminMode: boolean;
  onEdit: () => void;
  onDelete: () => void;
}

const CATEGORY_LABELS: Record<HelpAttachment['category'], string> = {
  standard: 'PED / EN Standard',
  manual: 'Engineering Manual',
  drawing: 'Drawing / Photo',
  video: 'Training Video',
  other: 'Document',
};

export const HelpAttachmentCard: React.FC<HelpAttachmentCardProps> = ({
  attachment,
  adminMode,
  onEdit,
  onDelete,
}) => {
  const { resolvedUrl, loading } = useResolvedMediaUrl(attachment.mediaUrl);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const isVideo = isVideoMimeOrUrl(attachment.mediaUrl, attachment.mimeType);
  const isPdf = isPdfMimeOrUrl(attachment.mediaUrl, attachment.mimeType);
  const isImage = attachment.mimeType.toLowerCase().startsWith('image/');
  const canPreviewInline = isVideo || isPdf || isImage;

  const Icon = isVideo
    ? Film
    : isImage
    ? ImageIcon
    : isPdf
    ? FileText
    : Paperclip;

  return (
    <div className="bg-white border border-slate-200 rounded-xl p-4 flex flex-col justify-between gap-3">
      <div className="space-y-2">
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-start gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-lg bg-[#e6eef7] text-[#003366] flex items-center justify-center shrink-0 mt-0.5">
              <Icon className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-slate-500">
                <span className="font-semibold text-[#003366]">
                  {CATEGORY_LABELS[attachment.category] || 'Document'}
                </span>
                {attachment.sizeBytes > 0 && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono">
                      {formatFileSize(attachment.sizeBytes)}
                    </span>
                  </>
                )}
              </div>
              <h4 className="text-sm font-bold text-slate-900 leading-snug mt-0.5">
                {attachment.title}
              </h4>
              <p className="text-[11px] font-mono text-slate-500 truncate">
                {attachment.fileName}
              </p>
            </div>
          </div>

          {adminMode && (
            <div className="flex items-center gap-1 shrink-0">
              <button
                type="button"
                onClick={onEdit}
                className="inline-flex items-center gap-1 px-2 py-1 rounded bg-[#e6eef7] text-[#003366] text-[11px] font-semibold hover:bg-[#003366] hover:text-white cursor-pointer"
              >
                <Pencil className="w-3 h-3" />
                Edit
              </button>
              {confirmDelete ? (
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
                    className="text-slate-600 cursor-pointer"
                  >
                    Cancel
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirmDelete(true)}
                  className="p-1.5 rounded border border-red-200 bg-red-50 text-red-700 hover:bg-red-100 cursor-pointer"
                  title="Delete attachment"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          )}
        </div>

        {attachment.description && (
          <p className="text-xs text-slate-600 leading-relaxed">
            {attachment.description}
          </p>
        )}
      </div>

      {/* Inline Preview Area (expanded on demand) */}
      {previewOpen && (
        <div className="border border-slate-200 rounded-lg overflow-hidden bg-slate-50">
          <div className="px-3 py-1.5 bg-slate-100 border-b border-slate-200 flex items-center justify-between text-[11px] font-semibold text-slate-700">
            <span className="truncate">Preview: {attachment.fileName}</span>
            <button
              type="button"
              onClick={() => setPreviewOpen(false)}
              className="p-0.5 text-slate-500 hover:text-slate-800 cursor-pointer"
              aria-label="Close preview"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
          {loading ? (
            <div className="p-8 flex items-center justify-center gap-2 text-xs text-slate-500">
              <Loader2 className="w-4 h-4 animate-spin text-[#003366]" />
              Loading file from cloud…
            </div>
          ) : !resolvedUrl ? (
            <div className="p-6 text-center text-xs text-slate-500">
              Preview unavailable for this file. Use Download instead.
            </div>
          ) : isVideo ? (
            <video
              src={resolvedUrl}
              controls
              playsInline
              className="w-full max-h-80 bg-slate-950"
            />
          ) : isImage ? (
            <img
              src={resolvedUrl}
              alt={attachment.title}
              referrerPolicy="no-referrer"
              className="w-full max-h-80 object-contain bg-white"
            />
          ) : isPdf ? (
            <iframe
              src={resolvedUrl}
              title={attachment.title}
              className="w-full h-96 bg-white"
            />
          ) : null}
        </div>
      )}

      {/* Action Footer */}
      <div className="pt-2 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2">
        <span className="text-[11px] text-slate-400 font-mono">
          {new Date(attachment.uploadedAt).toLocaleDateString()}
        </span>

        <div className="flex items-center gap-2">
          {canPreviewInline && (
            <button
              type="button"
              onClick={() => setPreviewOpen((v) => !v)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-xs font-semibold text-[#003366] hover:bg-slate-50 cursor-pointer"
            >
              <Eye className="w-3.5 h-3.5" />
              {previewOpen ? 'Hide Preview' : 'Preview'}
            </button>
          )}
          {loading ? (
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-100 text-xs font-semibold text-slate-500">
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
              Loading…
            </span>
          ) : (
            <a
              href={resolvedUrl || attachment.mediaUrl}
              download={attachment.fileName}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#003366] hover:bg-[#0b3d70] text-white text-xs font-semibold transition-colors"
            >
              <Download className="w-3.5 h-3.5" />
              Download
            </a>
          )}
        </div>
      </div>
    </div>
  );
};
