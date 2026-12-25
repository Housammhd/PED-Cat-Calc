import React, { useMemo, useRef, useState } from 'react';
import {
  Cloud,
  Crosshair,
  FileText,
  Loader2,
  Plus,
  Save,
  Sparkles,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { CATEGORY_META, createDefaultInput } from '../data/defaults';
import {
  GlossaryGroupId,
  GlossaryItem,
  HELP_IMAGES,
  HelpAnimationText,
  HelpPictureGuide,
  PictureCallout,
  TrainingExample,
} from '../data/helpContent';
import { AppConfig, CalculatorInput, HeaderMaterial, JointType } from '../types/ped';
import {
  CustomGifGuide,
  HelpAttachment,
  HelpAttachmentCategory,
} from '../types/helpAdmin';
import {
  formatFileSize,
  isVideoMimeOrUrl,
  uploadHelpMediaFile,
  useResolvedMediaUrl,
} from '../utils/mediaStorage';
import { calculatePedClassification } from '../utils/pedCalculator';

/* ============================================================================
 * 1. GLOSSARY TERM EDITOR MODAL
 * ========================================================================== */
interface GlossaryEditorModalProps {
  initial: GlossaryItem | null;
  onSave: (item: GlossaryItem, cloneToAllLanguages: boolean) => void;
  onClose: () => void;
}

export const GlossaryEditorModal: React.FC<GlossaryEditorModalProps> = ({
  initial,
  onSave,
  onClose,
}) => {
  const isNew = !initial;
  const [term, setTerm] = useState(initial?.term ?? '');
  const [code, setCode] = useState(initial?.code ?? '');
  const [group, setGroup] = useState<GlossaryGroupId>(initial?.group ?? 'inputs');
  const [meaning, setMeaning] = useState(initial?.meaning ?? '');
  const [ruleOrFormula, setRuleOrFormula] = useState(initial?.ruleOrFormula ?? '');
  const [example, setExample] = useState(initial?.example ?? '');
  const [cloneAll, setCloneAll] = useState(isNew);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!term.trim() || !meaning.trim()) return;
    onSave(
      {
        id: initial?.id ?? `term-${Date.now()}`,
        group,
        code: code.trim() || 'TERM',
        term: term.trim(),
        meaning: meaning.trim(),
        ruleOrFormula: ruleOrFormula.trim(),
        example: example.trim(),
      },
      isNew && cloneAll
    );
  };

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-900/65 p-4"
      role="dialog"
      aria-modal="true"
      onClick={onClose}
    >
      <div
        className="bg-white border border-slate-200 rounded-xl shadow-2xl w-full max-w-2xl max-h-[90vh] flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="bg-[#003366] text-white px-5 py-3.5 flex items-center justify-between">
          <h3 className="text-sm font-bold">
            {isNew ? 'Add New Glossary Term' : 'Edit Glossary Term'}
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="p-1 text-blue-200 hover:text-white cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-3.5 overflow-y-auto text-xs">
          <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
            <div className="sm:col-span-6">
              <label className="block font-semibold text-slate-700 mb-1">Term Title *</label>
              <input
                type="text"
                value={term}
                onChange={(e) => setTerm(e.target.value)}
                placeholder="e.g. Subcooling Pressure Margin"
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                required
              />
            </div>
            <div className="sm:col-span-3">
              <label className="block font-semibold text-slate-700 mb-1">Symbol / Code</label>
              <input
                type="text"
                value={code}
                onChange={(e) => setCode(e.target.value)}
                placeholder="e.g. PS [bar]"
                className="w-full px-3 py-2 border border-slate-300 rounded-lg font-mono text-sm"
              />
            </div>
            <div className="sm:col-span-3">
              <label className="block font-semibold text-slate-700 mb-1">Section Group</label>
              <select
                value={group}
                onChange={(e) => setGroup(e.target.value as GlossaryGroupId)}
                className="w-full px-2.5 py-2 border border-slate-300 rounded-lg bg-white text-sm"
              >
                <option value="inputs">Fluid &amp; Inputs</option>
                <option value="geometry">Header Geometry</option>
                <option value="classification">Classification</option>
                <option value="compliance">Conformity &amp; PT</option>
                <option value="workspace">Workspace Tools</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">
              Plain-Language Meaning *
            </label>
            <textarea
              rows={3}
              value={meaning}
              onChange={(e) => setMeaning(e.target.value)}
              placeholder="Explain what this control or term means for engineers..."
              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
              required
            />
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">
              Engineering Rule / Formula
            </label>
            <textarea
              rows={2}
              value={ruleOrFormula}
              onChange={(e) => setRuleOrFormula(e.target.value)}
              placeholder="Exact PED clause, threshold, or mathematical equation..."
              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
            />
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">
              Practical Engineering Example
            </label>
            <textarea
              rows={2}
              value={example}
              onChange={(e) => setExample(e.target.value)}
              placeholder="Concrete heat exchanger scenario showing real numbers..."
              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
            />
          </div>

          {isNew && (
            <label className="flex items-center gap-2 p-2.5 rounded-lg bg-[#f2f6fb] border border-[#003366]/15 text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={cloneAll}
                onChange={(e) => setCloneAll(e.target.checked)}
                className="accent-[#003366]"
              />
              <span>
                Also scaffold this new term into all 4 languages (EN, IT, PL, CS) so you can translate it easily.
              </span>
            </label>
          )}

          <div className="flex justify-end gap-2 pt-2 border-t border-slate-200">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg border border-slate-300 text-slate-700 font-semibold hover:bg-slate-50 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#003366] text-white font-semibold hover:bg-[#0b3d70] cursor-pointer"
            >
              <Save className="w-3.5 h-3.5" />
              Save Glossary Term
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

/* ============================================================================
 * 2. TECHNICAL PICTURE & CALLOUT PIN EDITOR MODAL
 * ========================================================================== */
interface PictureEditorModalProps {
  initial: HelpPictureGuide | null;
  onSave: (pic: HelpPictureGuide, cloneToAllLanguages: boolean) => void;
  onClose: () => void;
}

export const PictureEditorModal: React.FC<PictureEditorModalProps> = ({
  initial,
  onSave,
  onClose,
}) => {
  const isNew = !initial;
  const [title, setTitle] = useState(initial?.title ?? '');
  const [subtitle, setSubtitle] = useState(initial?.subtitle ?? '');
  const [explanation, setExplanation] = useState(initial?.explanation ?? '');
  const [imageSrc, setImageSrc] = useState(
    initial?.imageSrc ?? HELP_IMAGES.headerGeometry
  );
  const [maskTopBottom, setMaskTopBottom] = useState(Boolean(initial?.maskTopBottom));
  const [topLeftCaption, setTopLeftCaption] = useState(initial?.topLeftCaption ?? '');
  const [topRightCaption, setTopRightCaption] = useState(initial?.topRightCaption ?? '');
  const [bottomCaption, setBottomCaption] = useState(initial?.bottomCaption ?? '');
  const [callouts, setCallouts] = useState<PictureCallout[]>(
    initial?.callouts ?? [
      {
        id: `pin-${Date.now()}`,
        xPct: 50,
        yPct: 50,
        label: '1. Key Component',
        detail: 'Describe the engineering significance of this component.',
      },
    ]
  );
  const [selectedPinId, setSelectedPinId] = useState<string>(
    initial?.callouts[0]?.id ?? callouts[0]?.id ?? ''
  );
  const [cloneAll, setCloneAll] = useState(isNew);
  const [uploadError, setUploadError] = useState('');
  const [uploadNotice, setUploadNotice] = useState('');
  const [uploadPct, setUploadPct] = useState<number | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const { resolvedUrl: previewUrl } = useResolvedMediaUrl(imageSrc);

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadError('');
    setUploadNotice('');
    setUploadPct(2);
    try {
      const uploaded = await uploadHelpMediaFile(file, 'pictures', (pct) =>
        setUploadPct(pct)
      );
      setImageSrc(uploaded.url);
      setUploadNotice(
        uploaded.fallbackNotice ||
          `Uploaded "${uploaded.fileName}" (${formatFileSize(uploaded.sizeBytes)}) to Firebase Cloud.`
      );
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : 'Upload failed.');
    } finally {
      setUploadPct(null);
      e.target.value = '';
    }
  };

  const handlePreviewClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!selectedPinId) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const xPct = Math.round(Math.max(5, Math.min(95, ((e.clientX - rect.left) / rect.width) * 100)));
    const yPct = Math.round(Math.max(8, Math.min(92, ((e.clientY - rect.top) / rect.height) * 100)));
    setCallouts((prev) =>
      prev.map((c) => (c.id === selectedPinId ? { ...c, xPct, yPct } : c))
    );
  };

  const handleAddPin = () => {
    const nextNum = callouts.length + 1;
    const id = `pin-${Date.now()}`;
    setCallouts((prev) => [
      ...prev,
      {
        id,
        xPct: 50,
        yPct: 50,
        label: `${nextNum}. New Callout`,
        detail: 'Click anywhere on the image preview to position this pin.',
      },
    ]);
    setSelectedPinId(id);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !imageSrc.trim()) return;
    onSave(
      {
        id: initial?.id ?? `pic-${Date.now()}`,
        imageSrc: imageSrc.trim(),
        maskTopBottom,
        topLeftCaption: maskTopBottom ? topLeftCaption.trim() : undefined,
        topRightCaption: maskTopBottom ? topRightCaption.trim() : undefined,
        bottomCaption: maskTopBottom ? bottomCaption.trim() : undefined,
        title: title.trim(),
        subtitle: subtitle.trim(),
        explanation: explanation.trim(),
        callouts,
      },
      isNew && cloneAll
    );
  };

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-900/65 p-3 sm:p-4"
      role="dialog"
      aria-modal="true"
      onClick={onClose}
    >
      <div
        className="bg-white border border-slate-200 rounded-xl shadow-2xl w-full max-w-4xl max-h-[92vh] flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="bg-[#003366] text-white px-5 py-3.5 flex items-center justify-between">
          <h3 className="text-sm font-bold">
            {isNew ? 'Add New Technical Picture Guide' : 'Edit Technical Picture & Callout Pins'}
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="p-1 text-blue-200 hover:text-white cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 overflow-y-auto space-y-4 text-xs">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
            {/* Left: Interactive Pin Placement Preview */}
            <div className="lg:col-span-6 space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="font-bold text-[#003366] inline-flex items-center gap-1.5">
                  <Crosshair className="w-3.5 h-3.5" />
                  Click Image to Position Active Pin
                </span>
                <input
                  ref={fileRef}
                  type="file"
                  accept="image/*,.gif"
                  onChange={handleImageUpload}
                  className="hidden"
                />
                <button
                  type="button"
                  disabled={uploadPct !== null}
                  onClick={() => fileRef.current?.click()}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-[#e6eef7] text-[#003366] font-semibold hover:bg-[#003366] hover:text-white disabled:opacity-50 transition-colors cursor-pointer"
                >
                  {uploadPct !== null ? (
                    <Loader2 className="w-3 h-3 animate-spin" />
                  ) : (
                    <Upload className="w-3 h-3" />
                  )}
                  {uploadPct !== null
                    ? `Uploading ${uploadPct}%…`
                    : 'Upload Big Image / GIF'}
                </button>
              </div>

              {uploadPct !== null && (
                <div className="w-full h-2 bg-slate-200 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-[#003366] transition-all duration-200"
                    style={{ width: `${uploadPct}%` }}
                  />
                </div>
              )}

              <div
                onClick={handlePreviewClick}
                className="relative w-full aspect-video bg-slate-100 border-2 border-dashed border-[#003366]/40 rounded-lg overflow-hidden cursor-crosshair select-none"
              >
                <img
                  src={previewUrl || imageSrc}
                  alt="Preview"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
                {callouts.map((pin, idx) => (
                  <button
                    key={pin.id}
                    type="button"
                    onClick={(ev) => {
                      ev.stopPropagation();
                      setSelectedPinId(pin.id);
                    }}
                    style={{ left: `${pin.xPct}%`, top: `${pin.yPct}%` }}
                    className={`absolute -translate-x-1/2 -translate-y-1/2 w-7 h-7 rounded-full text-xs font-bold flex items-center justify-center border-2 shadow cursor-pointer ${
                      selectedPinId === pin.id
                        ? 'bg-[#003366] text-white border-white scale-110 z-20'
                        : 'bg-white text-[#003366] border-[#003366] z-10'
                    }`}
                  >
                    {idx + 1}
                  </button>
                ))}
              </div>

              {uploadNotice && (
                <p className="text-emerald-700 font-medium flex items-center gap-1.5">
                  <Cloud className="w-3.5 h-3.5 shrink-0" />
                  {uploadNotice}
                </p>
              )}
              {uploadError && <p className="text-red-600 font-medium">{uploadError}</p>}

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Image / GIF URL or Built-In Preset
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={imageSrc}
                    onChange={(e) => setImageSrc(e.target.value)}
                    placeholder="https://... or upload file above"
                    className="flex-1 px-2.5 py-1.5 border border-slate-300 rounded-md font-mono text-[11px]"
                    required
                  />
                  <select
                    value=""
                    onChange={(e) => {
                      if (e.target.value) setImageSrc(e.target.value);
                    }}
                    className="px-2 py-1.5 border border-slate-300 rounded-md bg-white text-[11px]"
                  >
                    <option value="">Built-in art...</option>
                    <option value={HELP_IMAGES.headerGeometry}>Header Geometry</option>
                    <option value={HELP_IMAGES.airflowB04}>Airflow Coil B-04</option>
                    <option value={HELP_IMAGES.joints}>Brazed vs Welded</option>
                    <option value={HELP_IMAGES.pressureTest}>Pressure Test Bench</option>
                  </select>
                </div>
              </div>

              {/* Optional Localized Mask Captions */}
              <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-200 space-y-2">
                <label className="inline-flex items-center gap-2 font-semibold text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={maskTopBottom}
                    onChange={(e) => setMaskTopBottom(e.target.checked)}
                    className="accent-[#003366]"
                  />
                  Show localized top/bottom banner overlay captions
                </label>
                {maskTopBottom && (
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="text"
                      value={topLeftCaption}
                      onChange={(e) => setTopLeftCaption(e.target.value)}
                      placeholder="Top-left banner caption"
                      className="px-2 py-1.5 border border-slate-300 rounded bg-white"
                    />
                    <input
                      type="text"
                      value={topRightCaption}
                      onChange={(e) => setTopRightCaption(e.target.value)}
                      placeholder="Top-right banner caption"
                      className="px-2 py-1.5 border border-slate-300 rounded bg-white"
                    />
                    <input
                      type="text"
                      value={bottomCaption}
                      onChange={(e) => setBottomCaption(e.target.value)}
                      placeholder="Bottom full-width banner caption"
                      className="col-span-2 px-2 py-1.5 border border-slate-300 rounded bg-white"
                    />
                  </div>
                )}
              </div>
            </div>

            {/* Right: Metadata & Callout List */}
            <div className="lg:col-span-6 space-y-3">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Figure Title *</label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Figure 5 — Custom Nameplate & CE Marking"
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                  required
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Subtitle</label>
                <input
                  type="text"
                  value={subtitle}
                  onChange={(e) => setSubtitle(e.target.value)}
                  className="w-full px-3 py-1.5 border border-slate-300 rounded-lg"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Summary Explanation
                </label>
                <textarea
                  rows={2}
                  value={explanation}
                  onChange={(e) => setExplanation(e.target.value)}
                  className="w-full px-3 py-1.5 border border-slate-300 rounded-lg"
                />
              </div>

              {/* Callout Pins Manager */}
              <div className="border border-slate-200 rounded-lg p-3 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-[#003366]">
                    Callout Pins ({callouts.length})
                  </span>
                  <button
                    type="button"
                    onClick={handleAddPin}
                    className="inline-flex items-center gap-1 px-2 py-1 rounded bg-[#003366] text-white font-semibold hover:bg-[#0b3d70] cursor-pointer"
                  >
                    <Plus className="w-3 h-3" /> Add Pin
                  </button>
                </div>

                <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                  {callouts.map((pin, idx) => {
                    const isSel = pin.id === selectedPinId;
                    return (
                      <div
                        key={pin.id}
                        onClick={() => setSelectedPinId(pin.id)}
                        className={`p-2 rounded-md border space-y-1.5 cursor-pointer ${
                          isSel
                            ? 'bg-[#f2f6fb] border-[#003366]'
                            : 'bg-slate-50 border-slate-200'
                        }`}
                      >
                        <div className="flex items-center gap-2">
                          <span className="w-5 h-5 rounded-full bg-[#003366] text-white text-[10px] font-bold flex items-center justify-center shrink-0">
                            {idx + 1}
                          </span>
                          <input
                            type="text"
                            value={pin.label}
                            onChange={(e) =>
                              setCallouts((prev) =>
                                prev.map((c) =>
                                  c.id === pin.id ? { ...c, label: e.target.value } : c
                                )
                              )
                            }
                            className="flex-1 px-2 py-1 border border-slate-300 rounded bg-white font-semibold"
                          />
                          <span className="font-mono text-[10px] text-slate-500 whitespace-nowrap">
                            {pin.xPct}%, {pin.yPct}%
                          </span>
                          <button
                            type="button"
                            onClick={(ev) => {
                              ev.stopPropagation();
                              setCallouts((prev) => prev.filter((c) => c.id !== pin.id));
                            }}
                            className="p-1 text-slate-400 hover:text-red-600 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                        <textarea
                          rows={2}
                          value={pin.detail}
                          onChange={(e) =>
                            setCallouts((prev) =>
                              prev.map((c) =>
                                c.id === pin.id ? { ...c, detail: e.target.value } : c
                              )
                            )
                          }
                          className="w-full px-2 py-1 border border-slate-300 rounded bg-white text-[11px]"
                        />
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>

          {isNew && (
            <label className="flex items-center gap-2 p-2.5 rounded-lg bg-[#f2f6fb] border border-[#003366]/15 text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={cloneAll}
                onChange={(e) => setCloneAll(e.target.checked)}
                className="accent-[#003366]"
              />
              <span>Also copy this picture guide into all 4 languages (EN, IT, PL, CS).</span>
            </label>
          )}

          <div className="flex justify-end gap-2 pt-2 border-t border-slate-200">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg border border-slate-300 text-slate-700 font-semibold hover:bg-slate-50 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#003366] text-white font-semibold hover:bg-[#0b3d70] cursor-pointer"
            >
              <Save className="w-3.5 h-3.5" />
              Save Picture Guide
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

/* ============================================================================
 * 3. ANIMATED GUIDE / CUSTOM GIF EDITOR MODAL
 * ========================================================================== */
interface BuiltinAnimEditorModalProps {
  initial: HelpAnimationText;
  onSave: (updated: HelpAnimationText) => void;
  onClose: () => void;
}

export const BuiltinAnimEditorModal: React.FC<BuiltinAnimEditorModalProps> = ({
  initial,
  onSave,
  onClose,
}) => {
  const [title, setTitle] = useState(initial.title);
  const [subtitle, setSubtitle] = useState(initial.subtitle);
  const [badge, setBadge] = useState(initial.badge);
  const [description, setDescription] = useState(initial.description);
  const [labels, setLabels] = useState<Record<string, string>>({ ...initial.labels });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({
      ...initial,
      title: title.trim() || initial.title,
      subtitle: subtitle.trim(),
      badge: badge.trim() || initial.badge,
      description: description.trim(),
      labels,
    });
  };

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-900/65 p-4"
      role="dialog"
      aria-modal="true"
      onClick={onClose}
    >
      <div
        className="bg-white border border-slate-200 rounded-xl shadow-2xl w-full max-w-xl max-h-[90vh] flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="bg-[#003366] text-white px-5 py-3.5 flex items-center justify-between">
          <h3 className="text-sm font-bold">Edit Interactive Animation Labels &amp; Copy</h3>
          <button
            type="button"
            onClick={onClose}
            className="p-1 text-blue-200 hover:text-white cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 overflow-y-auto space-y-3 text-xs">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="sm:col-span-2">
              <label className="block font-semibold text-slate-700 mb-1">Title</label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                required
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Topic Tag</label>
              <input
                type="text"
                value={badge}
                onChange={(e) => setBadge(e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">Subtitle</label>
            <input
              type="text"
              value={subtitle}
              onChange={(e) => setSubtitle(e.target.value)}
              className="w-full px-3 py-1.5 border border-slate-300 rounded-lg"
            />
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">Description</label>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full px-3 py-1.5 border border-slate-300 rounded-lg"
            />
          </div>

          <div className="border-t border-slate-200 pt-3 space-y-2">
            <div className="font-bold text-[#003366]">On-Diagram Animated Labels</div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {Object.entries(labels).map(([key, val]) => (
                <div key={key}>
                  <label className="block text-[10px] font-mono text-slate-500 mb-0.5">
                    {key}
                  </label>
                  <input
                    type="text"
                    value={val}
                    onChange={(e) =>
                      setLabels((prev) => ({ ...prev, [key]: e.target.value }))
                    }
                    className="w-full px-2.5 py-1.5 border border-slate-300 rounded-md"
                  />
                </div>
              ))}
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2 border-t border-slate-200">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg border border-slate-300 text-slate-700 font-semibold cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#003366] text-white font-semibold hover:bg-[#0b3d70] cursor-pointer"
            >
              <Save className="w-3.5 h-3.5" />
              Save Animation
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

interface CustomGifEditorModalProps {
  initial: CustomGifGuide | null;
  onSave: (gif: CustomGifGuide, cloneToAllLanguages: boolean) => void;
  onClose: () => void;
}

export const CustomGifEditorModal: React.FC<CustomGifEditorModalProps> = ({
  initial,
  onSave,
  onClose,
}) => {
  const isNew = !initial;
  const [title, setTitle] = useState(initial?.title ?? '');
  const [subtitle, setSubtitle] = useState(initial?.subtitle ?? '');
  const [badge, setBadge] = useState(initial?.badge ?? 'Custom Media');
  const [description, setDescription] = useState(initial?.description ?? '');
  const [mediaUrl, setMediaUrl] = useState(initial?.mediaUrl ?? '');
  const [mediaType, setMediaType] = useState<'image' | 'video'>(
    initial?.mediaType ??
      (isVideoMimeOrUrl(initial?.mediaUrl ?? '', initial?.mimeType) ? 'video' : 'image')
  );
  const [mimeType, setMimeType] = useState(initial?.mimeType ?? '');
  const [fileName, setFileName] = useState(initial?.fileName ?? '');
  const [sizeBytes, setSizeBytes] = useState<number | undefined>(initial?.sizeBytes);
  const [storageMode, setStorageMode] = useState<
    'firebase-storage' | 'firestore-chunked' | 'external'
  >(initial?.storageMode ?? 'external');
  const [cloneAll, setCloneAll] = useState(isNew);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [uploadPct, setUploadPct] = useState<number | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const { resolvedUrl: previewUrl } = useResolvedMediaUrl(mediaUrl);

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError('');
    setNotice('');
    setUploadPct(2);
    try {
      const uploaded = await uploadHelpMediaFile(file, 'gifs', (pct) =>
        setUploadPct(pct)
      );
      setMediaUrl(uploaded.url);
      setMimeType(uploaded.mimeType);
      setFileName(uploaded.fileName);
      setSizeBytes(uploaded.sizeBytes);
      setStorageMode(uploaded.storageMode);
      const video = isVideoMimeOrUrl(uploaded.url, uploaded.mimeType);
      setMediaType(video ? 'video' : 'image');
      if (!title.trim()) {
        setTitle(file.name.replace(/\.[^.]+$/, ''));
      }
      setNotice(
        uploaded.fallbackNotice ||
          `Uploaded "${uploaded.fileName}" (${formatFileSize(uploaded.sizeBytes)}) to Firebase Cloud.`
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Upload failed.');
    } finally {
      setUploadPct(null);
      e.target.value = '';
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !mediaUrl.trim()) {
      setError('Title and GIF / video file or URL are required.');
      return;
    }
    const inferredVideo =
      mediaType === 'video' || isVideoMimeOrUrl(mediaUrl.trim(), mimeType);
    onSave(
      {
        id: initial?.id ?? `gif-${Date.now()}`,
        kind: 'custom-gif',
        title: title.trim(),
        subtitle: subtitle.trim(),
        badge: badge.trim() || (inferredVideo ? 'Video' : 'GIF'),
        description: description.trim(),
        mediaUrl: mediaUrl.trim(),
        mediaType: inferredVideo ? 'video' : 'image',
        mimeType: mimeType || undefined,
        fileName: fileName || undefined,
        sizeBytes,
        storageMode,
        hidden: initial?.hidden ?? false,
      },
      isNew && cloneAll
    );
  };

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-900/65 p-4"
      role="dialog"
      aria-modal="true"
      onClick={onClose}
    >
      <div
        className="bg-white border border-slate-200 rounded-xl shadow-2xl w-full max-w-xl max-h-[90vh] flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="bg-[#003366] text-white px-5 py-3.5 flex items-center justify-between">
          <h3 className="text-sm font-bold">
            {isNew
              ? 'Upload Large GIF, Video, or Animation Guide'
              : 'Edit Custom Media / GIF Guide'}
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="p-1 text-blue-200 hover:text-white cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 overflow-y-auto space-y-3 text-xs">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="sm:col-span-2">
              <label className="block font-semibold text-slate-700 mb-1">Guide Title *</label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Brazing Fillet Inspection Sequence"
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                required
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Badge</label>
              <input
                type="text"
                value={badge}
                onChange={(e) => setBadge(e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">Subtitle</label>
            <input
              type="text"
              value={subtitle}
              onChange={(e) => setSubtitle(e.target.value)}
              className="w-full px-3 py-1.5 border border-slate-300 rounded-lg"
            />
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label className="font-semibold text-slate-700">
                Upload GIF / WebP / MP4 / WebM (up to 100 MB) or Paste URL *
              </label>
              <input
                ref={fileRef}
                type="file"
                accept="image/gif,image/webp,image/png,image/jpeg,video/mp4,video/webm"
                onChange={handleUpload}
                className="hidden"
              />
              <button
                type="button"
                disabled={uploadPct !== null}
                onClick={() => fileRef.current?.click()}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-[#e6eef7] text-[#003366] font-semibold hover:bg-[#003366] hover:text-white disabled:opacity-50 cursor-pointer"
              >
                {uploadPct !== null ? (
                  <Loader2 className="w-3 h-3 animate-spin" />
                ) : (
                  <Upload className="w-3 h-3" />
                )}
                {uploadPct !== null ? `Uploading ${uploadPct}%…` : 'Upload Media File'}
              </button>
            </div>

            {uploadPct !== null && (
              <div className="w-full h-2 bg-slate-200 rounded-full overflow-hidden">
                <div
                  className="h-full bg-[#003366] transition-all duration-200"
                  style={{ width: `${uploadPct}%` }}
                />
              </div>
            )}

            <input
              type="text"
              value={mediaUrl}
              onChange={(e) => {
                setMediaUrl(e.target.value);
                setStorageMode('external');
                setMediaType(isVideoMimeOrUrl(e.target.value) ? 'video' : 'image');
              }}
              placeholder="Paste media URL or upload large file above..."
              className="w-full px-3 py-2 border border-slate-300 rounded-lg font-mono text-[11px]"
              required
            />
          </div>

          {notice && (
            <p className="text-emerald-700 font-medium flex items-center gap-1.5">
              <Cloud className="w-3.5 h-3.5 shrink-0" />
              {notice}
            </p>
          )}

          {(previewUrl || mediaUrl) && (
            <div className="rounded-lg border border-slate-200 overflow-hidden bg-slate-50 max-h-52 flex items-center justify-center">
              {mediaType === 'video' ? (
                <video
                  src={previewUrl || mediaUrl}
                  controls
                  muted
                  playsInline
                  className="max-h-52 w-full bg-slate-950"
                />
              ) : (
                <img
                  src={previewUrl || mediaUrl}
                  alt="Media preview"
                  referrerPolicy="no-referrer"
                  className="max-h-52 object-contain"
                />
              )}
            </div>
          )}

          <div>
            <label className="block font-semibold text-slate-700 mb-1">Description</label>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full px-3 py-1.5 border border-slate-300 rounded-lg"
            />
          </div>

          {error && <p className="text-red-600 font-medium">{error}</p>}

          {isNew && (
            <label className="flex items-center gap-2 p-2.5 rounded-lg bg-[#f2f6fb] border border-[#003366]/15 text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={cloneAll}
                onChange={(e) => setCloneAll(e.target.checked)}
                className="accent-[#003366]"
              />
              <span>Also add this media guide into all 4 languages (EN, IT, PL, CS).</span>
            </label>
          )}

          <div className="flex justify-end gap-2 pt-2 border-t border-slate-200">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg border border-slate-300 text-slate-700 font-semibold cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={uploadPct !== null}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#003366] text-white font-semibold hover:bg-[#0b3d70] disabled:opacity-50 cursor-pointer"
            >
              <Save className="w-3.5 h-3.5" />
              Save Media Guide
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

/* ============================================================================
 * 4. WORKED TRAINING EXAMPLE EDITOR MODAL (with Live PED Auto-Calculation)
 * ========================================================================== */
interface ExampleEditorModalProps {
  initial: TrainingExample | null;
  config: AppConfig;
  currentCalculatorInput: CalculatorInput;
  onSave: (ex: TrainingExample, cloneToAllLanguages: boolean) => void;
  onClose: () => void;
}

export const ExampleEditorModal: React.FC<ExampleEditorModalProps> = ({
  initial,
  config,
  currentCalculatorInput,
  onSave,
  onClose,
}) => {
  const isNew = !initial;
  const baseDefaults = useMemo(() => createDefaultInput(config), [config]);

  const [title, setTitle] = useState(initial?.title ?? '');
  const [scenario, setScenario] = useState(initial?.scenario ?? '');
  const [keyTakeaway, setKeyTakeaway] = useState(initial?.keyTakeaway ?? '');
  const [expectedOutcome, setExpectedOutcome] = useState(initial?.expectedOutcome ?? '');
  const [patch, setPatch] = useState<CalculatorInput>({
    ...baseDefaults,
    ...(initial?.patch ?? {}),
  });
  const [cloneAll, setCloneAll] = useState(isNew);

  const liveResult = useMemo(
    () => calculatePedClassification(patch, config),
    [patch, config]
  );

  const autoOutcomeString = `${CATEGORY_META[liveResult.finalCategory].label} · ${liveResult.equipmentType} · Table ${liveResult.activeTableId} · EN 14276-2 Cat. ${liveResult.en14276Category}`;

  const captureFromCalculator = () => {
    setPatch({ ...currentCalculatorInput });
    const calcRes = calculatePedClassification(currentCalculatorInput, config);
    const computedOutcome = `${CATEGORY_META[calcRes.finalCategory].label} · ${calcRes.equipmentType} · Table ${calcRes.activeTableId} · EN 14276-2 Cat. ${calcRes.en14276Category}`;
    setExpectedOutcome(computedOutcome);
    if (!title.trim()) {
      setTitle(
        currentCalculatorInput.projectName.trim() ||
          `${calcRes.application.label} — ${calcRes.refrigerant.label} (${CATEGORY_META[calcRes.finalCategory].shortLabel})`
      );
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    onSave(
      {
        id: initial?.id ?? `ex-${Date.now()}`,
        title: title.trim(),
        expectedOutcome: expectedOutcome.trim() || autoOutcomeString,
        scenario: scenario.trim(),
        keyTakeaway: keyTakeaway.trim(),
        patch: {
          ...patch,
          projectName: patch.projectName || title.trim(),
        },
      },
      isNew && cloneAll
    );
  };

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-900/65 p-3 sm:p-4"
      role="dialog"
      aria-modal="true"
      onClick={onClose}
    >
      <div
        className="bg-white border border-slate-200 rounded-xl shadow-2xl w-full max-w-3xl max-h-[92vh] flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="bg-[#003366] text-white px-5 py-3.5 flex items-center justify-between gap-2">
          <h3 className="text-sm font-bold">
            {isNew ? 'Add Worked Training Example' : 'Edit Worked Training Example'}
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="p-1 text-blue-200 hover:text-white cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 overflow-y-auto space-y-4 text-xs">
          {/* Capture Current Calculator Shortcut */}
          <div className="flex flex-wrap items-center justify-between gap-2 p-3 rounded-lg bg-[#f2f6fb] border border-[#003366]/20">
            <div>
              <div className="font-bold text-[#003366]">
                Live PED Verification: {autoOutcomeString}
              </div>
              <div className="text-[11px] text-slate-600 mt-0.5">
                DN = {liveResult.effectiveDnMm.toFixed(1)} mm · V_H ={' '}
                {liveResult.headerVolumeL.toFixed(3)} L · PT = {liveResult.pressureTestTitle}
              </div>
            </div>
            <button
              type="button"
              onClick={captureFromCalculator}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-[#003366] text-white font-semibold hover:bg-[#0b3d70] cursor-pointer whitespace-nowrap"
            >
              <Sparkles className="w-3.5 h-3.5" />
              Capture Current Calculator Inputs
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Example Title *</label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Example 6 — Ammonia Evaporator (Cat. III)"
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                required
              />
            </div>
            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="font-semibold text-slate-700">Expected Classification Label</label>
                <button
                  type="button"
                  onClick={() => setExpectedOutcome(autoOutcomeString)}
                  className="text-[11px] font-semibold text-[#003366] underline cursor-pointer"
                >
                  Auto-fill from math
                </button>
              </div>
              <input
                type="text"
                value={expectedOutcome}
                onChange={(e) => setExpectedOutcome(e.target.value)}
                placeholder={autoOutcomeString}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg font-mono text-xs"
              />
            </div>
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">Scenario Description</label>
            <textarea
              rows={2}
              value={scenario}
              onChange={(e) => setScenario(e.target.value)}
              placeholder="Describe the heat exchanger operating conditions for trainees..."
              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
            />
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">
              Engineering Takeaway / Explanation
            </label>
            <textarea
              rows={2}
              value={keyTakeaway}
              onChange={(e) => setKeyTakeaway(e.target.value)}
              placeholder="Explain why PED 2014/68/EU places this unit into the resulting category..."
              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
            />
          </div>

          {/* Calculator Parameters Grid */}
          <div className="border border-slate-200 rounded-lg p-3.5 bg-slate-50/70 space-y-3">
            <div className="font-bold text-[#003366]">
              Calculator Parameters Loaded by This Example
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
              <div>
                <label className="block font-semibold text-slate-600 mb-1">Application</label>
                <select
                  value={patch.applicationId}
                  onChange={(e) => setPatch({ ...patch, applicationId: e.target.value })}
                  className="w-full px-2 py-1.5 border border-slate-300 rounded bg-white"
                >
                  {config.applications.map((a) => (
                    <option key={a.id} value={a.id}>
                      {a.label}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block font-semibold text-slate-600 mb-1">Refrigerant</label>
                <select
                  value={patch.refrigerantId}
                  onChange={(e) => setPatch({ ...patch, refrigerantId: e.target.value })}
                  className="w-full px-2 py-1.5 border border-slate-300 rounded bg-white"
                >
                  {config.refrigerants.map((r) => (
                    <option key={r.id} value={r.id}>
                      {r.label} (Gr.{r.group})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block font-semibold text-slate-600 mb-1">Secondary Air?</label>
                <select
                  value={patch.secondaryFluidAir ? 'yes' : 'no'}
                  onChange={(e) =>
                    setPatch({ ...patch, secondaryFluidAir: e.target.value === 'yes' })
                  }
                  className="w-full px-2 py-1.5 border border-slate-300 rounded bg-white"
                >
                  <option value="yes">Yes — Air</option>
                  <option value="no">No — Liquid/Other</option>
                </select>
              </div>
              <div>
                <label className="block font-semibold text-slate-600 mb-1">PS [bar]</label>
                <input
                  type="number"
                  step="0.5"
                  value={patch.psBar}
                  onChange={(e) =>
                    setPatch({ ...patch, psBar: parseFloat(e.target.value) || 0 })
                  }
                  className="w-full px-2 py-1.5 border border-slate-300 rounded bg-white font-mono"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-600 mb-1">Material</label>
                <select
                  value={patch.headerMaterial}
                  onChange={(e) =>
                    setPatch({
                      ...patch,
                      headerMaterial: e.target.value as HeaderMaterial,
                    })
                  }
                  className="w-full px-2 py-1.5 border border-slate-300 rounded bg-white"
                >
                  <option value="Cu">Cu (Copper)</option>
                  <option value="AL">AL (Aluminium)</option>
                  <option value="Steel">Steel</option>
                </select>
              </div>
              <div>
                <label className="block font-semibold text-slate-600 mb-1">Joints</label>
                <select
                  value={patch.jointType}
                  onChange={(e) =>
                    setPatch({ ...patch, jointType: e.target.value as JointType })
                  }
                  className="w-full px-2 py-1.5 border border-slate-300 rounded bg-white"
                >
                  <option value="Brazed">Brazed</option>
                  <option value="Welded">Welded</option>
                </select>
              </div>

              {patch.headerMaterial === 'Cu' ? (
                <>
                  <div>
                    <label className="block font-semibold text-slate-600 mb-1">Cu OD [mm]</label>
                    <input
                      type="number"
                      step="0.1"
                      value={patch.headerOdMm}
                      onChange={(e) =>
                        setPatch({
                          ...patch,
                          headerOdMm: parseFloat(e.target.value) || 0,
                        })
                      }
                      className="w-full px-2 py-1.5 border border-slate-300 rounded bg-white font-mono"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-slate-600 mb-1">Cu Wall [mm]</label>
                    <input
                      type="number"
                      step="0.1"
                      value={patch.headerWallMm}
                      onChange={(e) =>
                        setPatch({
                          ...patch,
                          headerWallMm: parseFloat(e.target.value) || 0,
                        })
                      }
                      className="w-full px-2 py-1.5 border border-slate-300 rounded bg-white font-mono"
                    />
                  </div>
                </>
              ) : (
                <div>
                  <label className="block font-semibold text-slate-600 mb-1">Nominal DN [mm]</label>
                  <input
                    type="number"
                    step="1"
                    value={patch.nominalDnMm}
                    onChange={(e) =>
                      setPatch({
                        ...patch,
                        nominalDnMm: parseFloat(e.target.value) || 0,
                      })
                    }
                    className="w-full px-2 py-1.5 border border-slate-300 rounded bg-white font-mono"
                  />
                </div>
              )}

              <div>
                <label className="block font-semibold text-slate-600 mb-1">Length [mm]</label>
                <input
                  type="number"
                  step="50"
                  value={patch.headerLengthMm}
                  onChange={(e) =>
                    setPatch({
                      ...patch,
                      headerLengthMm: parseFloat(e.target.value) || 0,
                    })
                  }
                  className="w-full px-2 py-1.5 border border-slate-300 rounded bg-white font-mono"
                />
              </div>

              <div className="col-span-2 sm:col-span-3 flex flex-wrap items-center gap-3 pt-1">
                <label className="inline-flex items-center gap-2 font-semibold text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={patch.useManualTotalVolume}
                    onChange={(e) =>
                      setPatch({ ...patch, useManualTotalVolume: e.target.checked })
                    }
                    className="accent-[#003366]"
                  />
                  Manual Total Exchanger Volume [L]
                </label>
                {patch.useManualTotalVolume && (
                  <input
                    type="number"
                    step="0.5"
                    value={patch.manualTotalVolumeL}
                    onChange={(e) =>
                      setPatch({
                        ...patch,
                        manualTotalVolumeL: parseFloat(e.target.value) || 0,
                      })
                    }
                    className="w-28 px-2 py-1 border border-slate-300 rounded bg-white font-mono"
                  />
                )}
              </div>
            </div>
          </div>

          {isNew && (
            <label className="flex items-center gap-2 p-2.5 rounded-lg bg-[#f2f6fb] border border-[#003366]/15 text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={cloneAll}
                onChange={(e) => setCloneAll(e.target.checked)}
                className="accent-[#003366]"
              />
              <span>Also add this training example into all 4 languages (EN, IT, PL, CS).</span>
            </label>
          )}

          <div className="flex justify-end gap-2 pt-2 border-t border-slate-200">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg border border-slate-300 text-slate-700 font-semibold cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#003366] text-white font-semibold hover:bg-[#0b3d70] cursor-pointer"
            >
              <Save className="w-3.5 h-3.5" />
              Save Training Example
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

/* ============================================================================
 * 5. LARGE FILE / DOCUMENT ATTACHMENT EDITOR MODAL (PDF, Video, CAD, Images)
 * ========================================================================== */
interface AttachmentEditorModalProps {
  initial: HelpAttachment | null;
  onSave: (attachment: HelpAttachment, cloneToAllLanguages: boolean) => void;
  onClose: () => void;
}

export const AttachmentEditorModal: React.FC<AttachmentEditorModalProps> = ({
  initial,
  onSave,
  onClose,
}) => {
  const isNew = !initial;
  const [title, setTitle] = useState(initial?.title ?? '');
  const [description, setDescription] = useState(initial?.description ?? '');
  const [category, setCategory] = useState<HelpAttachmentCategory>(
    initial?.category ?? 'standard'
  );
  const [mediaUrl, setMediaUrl] = useState(initial?.mediaUrl ?? '');
  const [fileName, setFileName] = useState(initial?.fileName ?? '');
  const [mimeType, setMimeType] = useState(initial?.mimeType ?? 'application/pdf');
  const [sizeBytes, setSizeBytes] = useState<number>(initial?.sizeBytes ?? 0);
  const [storageMode, setStorageMode] = useState<
    'firebase-storage' | 'firestore-chunked' | 'external'
  >(initial?.storageMode ?? 'external');
  const [cloneAll, setCloneAll] = useState(isNew);
  const [uploadPct, setUploadPct] = useState<number | null>(null);
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');
  const fileRef = useRef<HTMLInputElement>(null);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError('');
    setNotice('');
    setUploadPct(2);
    try {
      const uploaded = await uploadHelpMediaFile(file, 'attachments', (pct) =>
        setUploadPct(pct)
      );
      setMediaUrl(uploaded.url);
      setFileName(uploaded.fileName);
      setMimeType(uploaded.mimeType);
      setSizeBytes(uploaded.sizeBytes);
      setStorageMode(uploaded.storageMode);
      if (!title.trim()) {
        setTitle(file.name.replace(/\.[^.]+$/, ''));
      }
      if (uploaded.mimeType.startsWith('video/')) {
        setCategory('video');
      } else if (uploaded.mimeType.startsWith('image/')) {
        setCategory('drawing');
      }
      setNotice(
        uploaded.fallbackNotice ||
          `Uploaded "${uploaded.fileName}" (${formatFileSize(uploaded.sizeBytes)}) to Firebase Cloud.`
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'File upload failed.');
    } finally {
      setUploadPct(null);
      e.target.value = '';
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !mediaUrl.trim()) {
      setError('Title and uploaded file or external URL are required.');
      return;
    }
    onSave(
      {
        id: initial?.id ?? `att-${Date.now()}`,
        title: title.trim(),
        description: description.trim(),
        category,
        fileName: fileName.trim() || title.trim(),
        mimeType: mimeType || 'application/octet-stream',
        sizeBytes,
        mediaUrl: mediaUrl.trim(),
        storageMode,
        uploadedAt: initial?.uploadedAt ?? new Date().toISOString(),
      },
      isNew && cloneAll
    );
  };

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-900/65 p-4"
      role="dialog"
      aria-modal="true"
      onClick={onClose}
    >
      <div
        className="bg-white border border-slate-200 rounded-xl shadow-2xl w-full max-w-xl max-h-[90vh] flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="bg-[#003366] text-white px-5 py-3.5 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <FileText className="w-4 h-4 text-blue-200" />
            <h3 className="text-sm font-bold">
              {isNew
                ? 'Upload Large Document / Media File (up to 100 MB)'
                : 'Edit Document / Media Attachment'}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1 text-blue-200 hover:text-white cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 overflow-y-auto space-y-3.5 text-xs">
          <div className="p-3.5 rounded-lg border-2 border-dashed border-[#003366]/30 bg-[#f2f6fb] space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <div className="font-bold text-[#003366]">
                  Upload PDF, Standard Extract, Training Video, Drawing, or Office File
                </div>
                <div className="text-[11px] text-slate-600 mt-0.5">
                  Up to 100 MB via Firebase Cloud Storage (automatic 15 MB chunked Firestore fallback).
                </div>
              </div>
              <input
                ref={fileRef}
                type="file"
                accept=".pdf,image/*,video/mp4,video/webm,.txt,.docx,.xlsx,.pptx"
                onChange={handleFileUpload}
                className="hidden"
              />
              <button
                type="button"
                disabled={uploadPct !== null}
                onClick={() => fileRef.current?.click()}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#003366] text-white font-semibold hover:bg-[#0b3d70] disabled:opacity-50 cursor-pointer whitespace-nowrap"
              >
                {uploadPct !== null ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Upload className="w-3.5 h-3.5" />
                )}
                {uploadPct !== null ? `Uploading ${uploadPct}%…` : 'Choose Large File'}
              </button>
            </div>

            {uploadPct !== null && (
              <div className="w-full h-2 bg-white rounded-full overflow-hidden border border-[#003366]/20">
                <div
                  className="h-full bg-[#003366] transition-all duration-200"
                  style={{ width: `${uploadPct}%` }}
                />
              </div>
            )}

            {fileName && (
              <div className="text-[11px] font-mono text-slate-700 bg-white px-2.5 py-1.5 rounded border border-slate-200 flex items-center justify-between gap-2">
                <span className="truncate">{fileName}</span>
                {sizeBytes > 0 && (
                  <span className="font-semibold text-[#003366] shrink-0">
                    {formatFileSize(sizeBytes)}
                  </span>
                )}
              </div>
            )}
          </div>

          {notice && (
            <p className="text-emerald-700 font-medium flex items-center gap-1.5">
              <Cloud className="w-3.5 h-3.5 shrink-0" />
              {notice}
            </p>
          )}
          {error && <p className="text-red-600 font-medium">{error}</p>}

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="sm:col-span-2">
              <label className="block font-semibold text-slate-700 mb-1">
                Document Title *
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. EN 14276-1 Annex J Pipe Dimensions PDF"
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                required
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Category</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as HelpAttachmentCategory)}
                className="w-full px-2.5 py-2 border border-slate-300 rounded-lg bg-white text-sm"
              >
                <option value="standard">PED / EN Standard</option>
                <option value="manual">Engineering Manual</option>
                <option value="drawing">Drawing / Photo</option>
                <option value="video">Training Video</option>
                <option value="other">Other Document</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">
              File URL (auto-filled after upload, or paste hosted link) *
            </label>
            <input
              type="text"
              value={mediaUrl}
              onChange={(e) => {
                setMediaUrl(e.target.value);
                setStorageMode('external');
              }}
              placeholder="https://... or upload file above"
              className="w-full px-3 py-2 border border-slate-300 rounded-lg font-mono text-[11px]"
              required
            />
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">Description</label>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Explain what engineers will find inside this document or video..."
              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
            />
          </div>

          {isNew && (
            <label className="flex items-center gap-2 p-2.5 rounded-lg bg-[#f2f6fb] border border-[#003366]/15 text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={cloneAll}
                onChange={(e) => setCloneAll(e.target.checked)}
                className="accent-[#003366]"
              />
              <span>
                Also make this file available across all 4 languages (EN, IT, PL, CS).
              </span>
            </label>
          )}

          <div className="flex justify-end gap-2 pt-2 border-t border-slate-200">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg border border-slate-300 text-slate-700 font-semibold cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={uploadPct !== null}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#003366] text-white font-semibold hover:bg-[#0b3d70] disabled:opacity-50 cursor-pointer"
            >
              <Save className="w-3.5 h-3.5" />
              Save Attachment
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

