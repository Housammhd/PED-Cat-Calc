import React, { useEffect, useState } from 'react';
import {
  Check,
  ClipboardCopy,
  Download,
  FileText,
  Mail,
  Send,
  Share2,
  X,
} from 'lucide-react';
import {
  buildEmlDraftWithPdf,
  GeneratedPdfReport,
  triggerBlobDownload,
} from '../utils/pdfReportGenerator';

interface EmailReportModalProps {
  isOpen: boolean;
  recipientEmail: string;
  usedSignedInFallback: boolean;
  subject: string;
  body: string;
  pdfReport: GeneratedPdfReport | null;
  onClose: () => void;
  onNotify: (message: string) => void;
}

export const EmailReportModal: React.FC<EmailReportModalProps> = ({
  isOpen,
  recipientEmail,
  usedSignedInFallback,
  subject,
  body,
  pdfReport,
  onClose,
  onNotify,
}) => {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    setCopied(false);
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  if (!isOpen || !pdfReport) return null;

  const canSharePdfFile =
    typeof navigator !== 'undefined' &&
    typeof navigator.share === 'function' &&
    typeof navigator.canShare === 'function' &&
    (() => {
      try {
        return navigator.canShare({ files: [pdfReport.file] });
      } catch {
        return false;
      }
    })();

  const handleNativeShareWithPdf = async () => {
    try {
      await navigator.share({
        title: subject,
        text: `To: ${recipientEmail}\n\n${body}`,
        files: [pdfReport.file],
      });
      onNotify(`Shared "${pdfReport.filename}" with results for ${recipientEmail}.`);
      onClose();
    } catch (err) {
      if ((err as Error)?.name !== 'AbortError') {
        onNotify('Could not open native share sheet — try downloading the PDF or email draft below.');
      }
    }
  };

  const handleDownloadEmlDraft = () => {
    const { blob, filename } = buildEmlDraftWithPdf({
      to: recipientEmail,
      subject,
      body,
      pdfFilename: pdfReport.filename,
      pdfBase64: pdfReport.base64,
    });
    triggerBlobDownload(blob, filename);
    onNotify(
      `Downloaded "${filename}" addressed to ${recipientEmail} with "${pdfReport.filename}" attached. Open it in Outlook, Apple Mail, or Thunderbird and press Send.`
    );
    onClose();
  };

  const handleDownloadPdfAndMailto = () => {
    triggerBlobDownload(pdfReport.blob, pdfReport.filename);

    const bodyWithAttachmentHint = `${body}\n\n[Please attach downloaded file: ${pdfReport.filename}]`;
    const mailtoUrl = `mailto:${encodeURIComponent(
      recipientEmail
    )}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(
      bodyWithAttachmentHint
    )}`;
    const link = document.createElement('a');
    link.href = mailtoUrl;
    link.style.display = 'none';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    onNotify(
      `Downloaded "${pdfReport.filename}" and opened your mail app addressed to ${recipientEmail}. Attach the downloaded PDF and send.`
    );
    onClose();
  };

  const handleDownloadPdfOnly = () => {
    triggerBlobDownload(pdfReport.blob, pdfReport.filename);
    onNotify(`Downloaded single-page PDF report "${pdfReport.filename}".`);
  };

  const handleCopyText = async () => {
    try {
      await navigator.clipboard.writeText(
        `To: ${recipientEmail}\nSubject: ${subject}\nAttachment: ${pdfReport.filename}\n\n${body}`
      );
      setCopied(true);
      onNotify('Copied email recipient, subject, and results to clipboard.');
    } catch {
      onNotify('Clipboard access is unavailable in this browser context.');
    }
  };

  return (
    <div
      className="no-print fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-900/55 p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="email-report-modal-title"
      onClick={onClose}
    >
      <div
        className="bg-white border border-slate-200 rounded-t-2xl sm:rounded-xl shadow-2xl w-full max-w-lg max-h-[92dvh] flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="bg-[#003366] text-white px-4 sm:px-5 py-3.5 sm:py-4 flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <Mail className="w-5 h-5 text-blue-200 shrink-0" />
            <div className="min-w-0">
              <h2 id="email-report-modal-title" className="text-sm sm:text-base font-bold">
                Send Results Email with PDF
              </h2>
              <p className="text-[11px] text-blue-100 mt-0.5">
                Single-page A4 PED report PDF generated and ready to send
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close email report dialog"
            className="p-2 min-w-[40px] min-h-[40px] inline-flex items-center justify-center rounded-lg text-blue-200 hover:text-white hover:bg-white/10 shrink-0 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-4 sm:p-5 pb-safe space-y-4 overflow-y-auto overscroll-contain">
          {/* Email Summary Box */}
          <div className="rounded-xl bg-[#f8fafc] border border-slate-200 p-3.5 space-y-2.5 text-xs">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-semibold text-slate-500">To:</span>
              <div className="flex flex-wrap items-center justify-end gap-1.5 min-w-0">
                <span className="font-mono font-bold text-[#003366] break-all">
                  {recipientEmail}
                </span>
                {usedSignedInFallback && (
                  <span className="px-2 py-0.5 rounded bg-[#e6eef7] text-[#003366] text-[10px] font-semibold whitespace-nowrap">
                    Signed-in email
                  </span>
                )}
              </div>
            </div>

            <div className="pt-2 border-t border-slate-200/80">
              <div className="text-slate-500 font-semibold mb-0.5">Subject:</div>
              <div className="text-slate-900 font-medium leading-snug">{subject}</div>
            </div>

            {/* Generated PDF Attachment Row */}
            <div className="pt-2 border-t border-slate-200/80 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-8 h-8 rounded-lg bg-red-50 border border-red-200 text-red-700 flex items-center justify-center shrink-0">
                  <FileText className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <div className="font-mono font-semibold text-slate-900 truncate">
                    {pdfReport.filename}
                  </div>
                  <div className="text-[11px] text-slate-500">
                    1-page A4 PDF with Annex II Graph · {pdfReport.sizeKb} KB
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={handleDownloadPdfOnly}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 min-h-[36px] text-xs font-semibold text-[#003366] bg-white border border-slate-300 hover:bg-slate-50 rounded-md whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                Save PDF
              </button>
            </div>
          </div>

          {/* Delivery Actions */}
          <div className="space-y-2.5">
            {canSharePdfFile && (
              <button
                type="button"
                onClick={() => void handleNativeShareWithPdf()}
                className="w-full min-h-[46px] inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-[#003366] hover:bg-[#0b3d70] rounded-lg transition-colors cursor-pointer"
              >
                <Share2 className="w-4 h-4" />
                Share Email with PDF Attached
              </button>
            )}

            <button
              type="button"
              onClick={handleDownloadEmlDraft}
              className={`w-full min-h-[46px] inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold rounded-lg transition-colors cursor-pointer ${
                canSharePdfFile
                  ? 'text-[#003366] bg-[#e6eef7] border border-[#003366] hover:bg-[#003366] hover:text-white'
                  : 'text-white bg-[#003366] hover:bg-[#0b3d70]'
              }`}
            >
              <Send className="w-4 h-4" />
              Download Email Draft (.eml) with PDF Attached
            </button>

            <button
              type="button"
              onClick={handleDownloadPdfAndMailto}
              className="w-full min-h-[44px] inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-slate-800 bg-slate-100 hover:bg-slate-200 border border-slate-300 rounded-lg transition-colors cursor-pointer"
            >
              <Mail className="w-4 h-4 text-[#003366]" />
              Download PDF &amp; Open Default Mail App
            </button>

            <button
              type="button"
              onClick={() => void handleCopyText()}
              className="w-full min-h-[42px] inline-flex items-center justify-center gap-2 px-4 py-2 text-xs font-semibold text-slate-600 bg-white hover:bg-slate-50 border border-slate-200 rounded-lg transition-colors cursor-pointer"
            >
              {copied ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-600" />
                  <span className="text-emerald-700">Copied Email Details</span>
                </>
              ) : (
                <>
                  <ClipboardCopy className="w-3.5 h-3.5" />
                  Copy Email &amp; Results Text (for Webmail)
                </>
              )}
            </button>
          </div>

          <p className="text-[11px] text-slate-500 leading-relaxed">
            <strong>Tip:</strong> Opening the downloaded <code>.eml</code> file launches Outlook, Apple Mail, or Thunderbird with <strong>To</strong>, <strong>Subject</strong>, results, and the <strong>1-page PDF already attached</strong>. On mobile phones, use <strong>Share Email with PDF Attached</strong> to attach the PDF directly in your mail app.
          </p>
        </div>
      </div>
    </div>
  );
};
