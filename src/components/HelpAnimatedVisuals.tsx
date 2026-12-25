import React, { useEffect, useState } from 'react';
import { Eye, EyeOff, Film, Loader2, Pause, Pencil, Play, Trash2 } from 'lucide-react';
import { HelpAnimationText } from '../data/helpContent';
import { CustomGifGuide } from '../types/helpAdmin';
import {
  formatFileSize,
  isVideoMimeOrUrl,
  useResolvedMediaUrl,
} from '../utils/mediaStorage';

interface AnimatedCardProps {
  anim: HelpAnimationText;
  playLabel: string;
  pauseLabel: string;
  stepLabel: string;
  animatedLoopTag: string;
  adminMode?: boolean;
  isHidden?: boolean;
  onEdit?: () => void;
  onToggleHidden?: () => void;
}

export const HelpAnimatedCard: React.FC<AnimatedCardProps> = ({
  anim,
  playLabel,
  pauseLabel,
  stepLabel,
  animatedLoopTag,
  adminMode = false,
  isHidden = false,
  onEdit,
  onToggleHidden,
}) => {
  const [playing, setPlaying] = useState(true);
  const [frame, setFrame] = useState(0);

  const totalFrames = anim.id === 'annex-zones' ? 5 : 3;

  useEffect(() => {
    if (!playing) return;
    const id = window.setInterval(() => {
      setFrame((f) => (f + 1) % totalFrames);
    }, 2400);
    return () => window.clearInterval(id);
  }, [playing, totalFrames]);

  return (
    <div
      className={`bg-white border rounded-xl overflow-hidden flex flex-col ${
        isHidden ? 'border-amber-300 opacity-65' : 'border-slate-200'
      }`}
    >
      {/* Header */}
      <div className="px-4 py-3 border-b border-slate-200 bg-slate-50/70 flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex items-center gap-2 text-[11px] text-slate-500">
            <span className="font-semibold text-[#003366]">{anim.badge}</span>
            <span aria-hidden="true">·</span>
            <span>{animatedLoopTag}</span>
            {isHidden && (
              <>
                <span aria-hidden="true">·</span>
                <span className="font-bold text-amber-700">Hidden from users</span>
              </>
            )}
          </div>
          <h3 className="text-sm font-bold text-slate-900 mt-0.5">{anim.title}</h3>
          <p className="text-xs text-slate-500 mt-0.5">{anim.subtitle}</p>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          {adminMode && onEdit && (
            <button
              type="button"
              onClick={onEdit}
              className="inline-flex items-center gap-1 px-2 py-1.5 rounded-md border border-[#003366]/30 bg-[#e6eef7] text-xs font-semibold text-[#003366] hover:bg-[#003366] hover:text-white cursor-pointer"
            >
              <Pencil className="w-3 h-3" />
              Edit
            </button>
          )}
          {adminMode && onToggleHidden && (
            <button
              type="button"
              onClick={onToggleHidden}
              className="p-1.5 rounded-md border border-slate-300 bg-white text-slate-600 hover:text-[#003366] cursor-pointer"
              title={isHidden ? 'Show to trainees' : 'Hide from trainees'}
            >
              {isHidden ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
            </button>
          )}
          <button
            type="button"
            onClick={() => setPlaying((p) => !p)}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md border border-slate-300 bg-white text-xs font-semibold text-[#003366] hover:bg-[#f2f6fb] shrink-0 cursor-pointer"
            aria-label={playing ? pauseLabel : playLabel}
          >
            {playing ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            <span className="hidden sm:inline">{playing ? pauseLabel : playLabel}</span>
          </button>
        </div>
      </div>

      {/* Animated SVG Canvas */}
      <div className="p-4 bg-[#f8fafc] flex-1 flex items-center justify-center">
        {anim.id === 'geometry' && <GeometryLoopSvg frame={frame} labels={anim.labels} />}
        {anim.id === 'b04' && <GuidelineB04LoopSvg frame={frame} labels={anim.labels} />}
        {anim.id === 'annex-zones' && <AnnexZonesLoopSvg frame={frame} labels={anim.labels} />}
        {anim.id === 'pressure-test' && <PressureTestLoopSvg frame={frame} labels={anim.labels} />}
      </div>

      {/* Step Selector & Description Footer */}
      <div className="px-4 py-3 border-t border-slate-200 bg-white space-y-2">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
            {Array.from({ length: totalFrames }).map((_, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => {
                  setFrame(idx);
                  setPlaying(false);
                }}
                className={`h-2 rounded-full transition-all cursor-pointer ${
                  frame === idx
                    ? 'w-7 bg-[#003366]'
                    : 'w-2.5 bg-slate-300 hover:bg-slate-400'
                }`}
                aria-label={`${stepLabel} ${idx + 1}`}
              />
            ))}
          </div>
          <span className="text-[11px] font-mono tabular-nums text-slate-500">
            {stepLabel} {frame + 1} / {totalFrames}
          </span>
        </div>
        <p className="text-xs text-slate-600 leading-relaxed">{anim.description}</p>
      </div>
    </div>
  );
};

/* 1. Geometry Cross-Section Animation */
const GeometryLoopSvg: React.FC<{ frame: number; labels: Record<string, string> }> = ({
  frame,
  labels,
}) => {
  const states = [
    {
      title: labels.s1Title,
      outerR: 62,
      innerR: 50,
      ringColor: '#b45309',
      ringFill: '#fdba74',
      od: '54.0 mm',
      wall: '2.0 mm',
      dn: '50.0 mm',
      vh: '2.356 L',
      badge: 'Cu',
    },
    {
      title: labels.s2Title,
      outerR: 62,
      innerR: 40,
      ringColor: '#9a3412',
      ringFill: '#fb923c',
      od: '54.0 mm',
      wall: '3.5 mm',
      dn: '47.0 mm',
      vh: '2.082 L',
      badge: 'Cu',
    },
    {
      title: labels.s3Title,
      outerR: 66,
      innerR: 54,
      ringColor: '#334155',
      ringFill: '#cbd5e1',
      od: '60.3 mm',
      wall: '2.9 mm',
      dn: 'DN 50 (ID 54.5)',
      vh: '2.799 L',
      badge: 'Steel',
    },
  ];
  const cur = states[frame % 3];

  return (
    <svg viewBox="0 0 520 205" className="w-full h-auto">
      <rect x="0" y="0" width="520" height="205" rx="8" fill="#ffffff" stroke="#e2e8f0" />

      {/* Pipe Cross Section */}
      <g transform="translate(115, 108)">
        <circle
          cx="0"
          cy="0"
          r={cur.outerR}
          fill={cur.ringFill}
          stroke={cur.ringColor}
          strokeWidth="2.5"
          style={{ transition: 'all 500ms cubic-bezier(0.16, 1, 0.3, 1)' }}
        />
        <circle
          cx="0"
          cy="0"
          r={cur.innerR}
          fill="#e6eef7"
          stroke="#003366"
          strokeWidth="1.8"
          strokeDasharray="4 2"
          style={{ transition: 'all 500ms cubic-bezier(0.16, 1, 0.3, 1)' }}
        />

        {/* Internal Diameter Arrow */}
        <line x1={-cur.innerR + 4} y1="0" x2={cur.innerR - 4} y2="0" stroke="#003366" strokeWidth="1.6" />
        <text x="0" y="-6" textAnchor="middle" fontSize="10" fontWeight="700" fill="#003366" fontFamily="IBM Plex Mono, monospace">
          Di / DN
        </text>

        {/* Wall Thickness Marker */}
        <line x1={cur.innerR} y1="36" x2={cur.outerR} y2="36" stroke="#b91c1c" strokeWidth="2.5" />
        <text x={cur.outerR + 8} y="40" fontSize="10" fontWeight="700" fill="#b91c1c" fontFamily="IBM Plex Mono, monospace">
          t
        </text>

        {/* OD Span */}
        <line x1={-cur.outerR} y1={-cur.outerR - 14} x2={cur.outerR} y2={-cur.outerR - 14} stroke="#334155" strokeWidth="1.2" />
        <text x="0" y={-cur.outerR - 19} textAnchor="middle" fontSize="9.5" fontWeight="600" fill="#334155" fontFamily="IBM Plex Mono, monospace">
          OD = {cur.od}
        </text>
      </g>

      {/* Live Parameter Readout Panel */}
      <g transform="translate(230, 22)">
        <rect x="0" y="0" width="268" height="162" rx="8" fill="#f8fafc" stroke="#cbd5e1" />
        <rect x="0" y="0" width="268" height="32" rx="8" fill="#003366" />
        <rect x="0" y="20" width="268" height="12" fill="#003366" />
        <text x="12" y="21" fontSize="11.5" fontWeight="700" fill="#ffffff">
          {cur.title}
        </text>

        <text x="14" y="56" fontSize="10.5" fill="#475569">{labels.od}:</text>
        <text x="254" y="56" textAnchor="end" fontSize="11" fontWeight="700" fontFamily="IBM Plex Mono, monospace" fill="#0f172a">
          {cur.od}
        </text>

        <line x1="14" y1="67" x2="254" y2="67" stroke="#e2e8f0" />
        <text x="14" y="85" fontSize="10.5" fill="#475569">{labels.wall}:</text>
        <text x="254" y="85" textAnchor="end" fontSize="11" fontWeight="700" fontFamily="IBM Plex Mono, monospace" fill="#b91c1c">
          {cur.wall}
        </text>

        <line x1="14" y1="96" x2="254" y2="96" stroke="#e2e8f0" />
        <text x="14" y="114" fontSize="10.5" fill="#475569">{labels.dn}:</text>
        <text x="254" y="114" textAnchor="end" fontSize="11" fontWeight="700" fontFamily="IBM Plex Mono, monospace" fill="#003366">
          {cur.dn}
        </text>

        <line x1="14" y1="125" x2="254" y2="125" stroke="#e2e8f0" />
        <text x="14" y="146" fontSize="10.5" fill="#475569">{labels.vh}:</text>
        <text x="254" y="146" textAnchor="end" fontSize="12" fontWeight="700" fontFamily="IBM Plex Mono, monospace" fill="#15803d">
          {cur.vh}
        </text>
      </g>
    </svg>
  );
};

/* 2. PED Guideline B-04 Flowchart Animation */
const GuidelineB04LoopSvg: React.FC<{ frame: number; labels: Record<string, string> }> = ({
  frame,
  labels,
}) => {
  // frame 0: Air = Yes, CatP >= CatV_H -> PIPING
  // frame 1: Air = Yes, CatV_H > CatP -> VESSEL
  // frame 2: Air = No -> Direct VESSEL
  const caption = frame === 0 ? labels.step1 : frame === 1 ? labels.step2 : labels.step3;

  return (
    <svg viewBox="0 0 520 205" className="w-full h-auto">
      <rect x="0" y="0" width="520" height="205" rx="8" fill="#ffffff" stroke="#e2e8f0" />

      {/* Node 1: Input */}
      <rect x="16" y="54" width="112" height="52" rx="7" fill="#e6eef7" stroke="#003366" strokeWidth="1.5" />
      <text x="72" y="76" textAnchor="middle" fontSize="10" fontWeight="700" fill="#003366">
        {labels.inputNode}
      </text>
      <text x="72" y="92" textAnchor="middle" fontSize="9.5" fontFamily="IBM Plex Mono, monospace" fill="#334155">
        PS · DN · V_H
      </text>

      {/* Arrow 1 -> 2 */}
      <line x1="128" y1="80" x2="156" y2="80" stroke="#003366" strokeWidth="2" />

      {/* Node 2: Air Decision */}
      <rect x="156" y="48" width="136" height="64" rx="7" fill="#003366" />
      <text x="224" y="75" textAnchor="middle" fontSize="10" fontWeight="700" fill="#ffffff">
        {labels.airCheck}
      </text>
      <text x="224" y="94" textAnchor="middle" fontSize="9.5" fontFamily="IBM Plex Mono, monospace" fill="#bfdbfe">
        {frame === 2 ? 'NO' : 'YES'}
      </text>

      {/* Branch Top: YES -> PIPING */}
      <path
        d="M 292 66 L 326 42 L 340 42"
        fill="none"
        stroke={frame === 0 ? '#15803d' : '#cbd5e1'}
        strokeWidth={frame === 0 ? 3 : 1.5}
      />
      <rect
        x="340"
        y="18"
        width="164"
        height="48"
        rx="7"
        fill={frame === 0 ? '#dcfce7' : '#f8fafc'}
        stroke={frame === 0 ? '#15803d' : '#cbd5e1'}
        strokeWidth={frame === 0 ? 2.2 : 1.2}
      />
      <text x="422" y="38" textAnchor="middle" fontSize="9.5" fontWeight="700" fill={frame === 0 ? '#14532d' : '#64748b'}>
        {labels.pipingWin}
      </text>
      <text x="422" y="54" textAnchor="middle" fontSize="9" fontFamily="IBM Plex Mono, monospace" fill={frame === 0 ? '#166534' : '#94a3b8'}>
        Tables 6–9 (DN)
      </text>

      {/* Branch Bottom: VESSEL */}
      <path
        d="M 292 94 L 326 118 L 340 118"
        fill="none"
        stroke={frame >= 1 ? '#b45309' : '#cbd5e1'}
        strokeWidth={frame >= 1 ? 3 : 1.5}
      />
      <rect
        x="340"
        y="94"
        width="164"
        height="48"
        rx="7"
        fill={frame >= 1 ? '#fef9c3' : '#f8fafc'}
        stroke={frame >= 1 ? '#b45309' : '#cbd5e1'}
        strokeWidth={frame >= 1 ? 2.2 : 1.2}
      />
      <text x="422" y="114" textAnchor="middle" fontSize="9.5" fontWeight="700" fill={frame >= 1 ? '#78350f' : '#64748b'}>
        {labels.vesselWin}
      </text>
      <text x="422" y="130" textAnchor="middle" fontSize="9" fontFamily="IBM Plex Mono, monospace" fill={frame >= 1 ? '#92400e' : '#94a3b8'}>
        Tables 1–4 (V_total)
      </text>

      {/* Animated Status Strip */}
      <rect x="16" y="160" width="488" height="32" rx="6" fill="#f1f5f9" stroke="#cbd5e1" />
      <text x="260" y="180" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#003366">
        {caption}
      </text>
    </svg>
  );
};

/* 3. Annex II Operating Point Trajectory Animation */
const AnnexZonesLoopSvg: React.FC<{ frame: number; labels: Record<string, string> }> = ({
  frame,
  labels,
}) => {
  const pts = [
    { x: 82, y: 158, label: labels.notSub, color: '#475569', psdn: 'PS 0.4 bar · DN 20' },
    { x: 112, y: 112, label: labels.sep, color: '#334155', psdn: 'PS 20 bar · DN 25' },
    { x: 196, y: 86, label: labels.cat1, color: '#15803d', psdn: 'PS 45 bar · DN 50' },
    { x: 294, y: 66, label: labels.cat2, color: '#b45309', psdn: 'PS 45 bar · DN 150' },
    { x: 404, y: 48, label: labels.cat3, color: '#c2410c', psdn: 'PS 60 bar · DN 300' },
  ];
  const p = pts[frame % pts.length];

  return (
    <svg viewBox="0 0 520 205" className="w-full h-auto">
      <rect x="0" y="0" width="520" height="205" rx="8" fill="#ffffff" stroke="#e2e8f0" />

      {/* Simplified PED Table 7 Zone Schematic */}
      <g transform="translate(36, 16)">
        <rect x="0" y="130" width="448" height="24" fill="#f1f5f9" stroke="#94a3b8" />
        <polygon points="0,0 112,0 112,130 0,130" fill="#e4ecf5" stroke="#003366" />
        <polygon points="112,0 218,0 218,86 310,130 112,130" fill="#dcfce7" stroke="#003366" />
        <polygon points="218,0 326,0 326,64 448,130 310,130 218,86" fill="#fef9c3" stroke="#003366" />
        <polygon points="326,0 448,0 448,130 326,64" fill="#ffedd5" stroke="#003366" />

        <text x="56" y="72" textAnchor="middle" fontSize="11" fontWeight="700" fill="#475569">Art. 4.3</text>
        <text x="165" y="54" textAnchor="middle" fontSize="13" fontWeight="700" fill="#15803d">I</text>
        <text x="272" y="42" textAnchor="middle" fontSize="13" fontWeight="700" fill="#b45309">II</text>
        <text x="392" y="42" textAnchor="middle" fontSize="13" fontWeight="700" fill="#c2410c">III</text>

        {/* Trajectory Path */}
        <polyline
          points="46,142 76,96 160,70 258,50 368,32"
          fill="none"
          stroke="#003366"
          strokeWidth="1.5"
          strokeDasharray="4 3"
          opacity="0.5"
        />

        {/* Animated Operating Point */}
        <g style={{ transform: `translate(${p.x - 36}px, ${p.y - 16}px)`, transition: 'transform 550ms cubic-bezier(0.16, 1, 0.3, 1)' }}>
          <circle cx="0" cy="0" r="11" fill={p.color} fillOpacity="0.22" />
          <circle cx="0" cy="0" r="5.5" fill={p.color} stroke="#ffffff" strokeWidth="2" />
        </g>
      </g>

      {/* Bottom Live Status Bar */}
      <rect x="36" y="175" width="448" height="24" rx="5" fill="#002b54" />
      <text x="48" y="191" fontSize="10.2" fontWeight="700" fill="#ffffff">
        {p.label}
      </text>
      <text x="472" y="191" textAnchor="end" fontSize="9.8" fontFamily="IBM Plex Mono, monospace" fill="#93c5fd">
        {p.psdn}
      </text>
    </svg>
  );
};

/* 4. Pressure Test Gauge Animation */
const PressureTestLoopSvg: React.FC<{ frame: number; labels: Record<string, string> }> = ({
  frame,
  labels,
}) => {
  const cases = [
    { name: labels.m1, factor: '1.1 × PS', bar: '49.5 bar', pct: 0.62, color: '#15803d', angle: 22 },
    { name: labels.m2, factor: '1.43 × PS', bar: '64.4 bar', pct: 0.84, color: '#0b3d70', angle: 56 },
    { name: labels.m3, factor: '1.5 × PS', bar: '67.5 bar', pct: 0.92, color: '#b45309', angle: 68 },
  ];
  const cur = cases[frame % 3];

  return (
    <svg viewBox="0 0 520 205" className="w-full h-auto">
      <rect x="0" y="0" width="520" height="205" rx="8" fill="#ffffff" stroke="#e2e8f0" />

      {/* Precision Analog Gauge */}
      <g transform="translate(116, 118)">
        <circle cx="0" cy="0" r="66" fill="#f8fafc" stroke="#003366" strokeWidth="3" />
        <path d="M -52 24 A 56 56 0 1 1 52 24" fill="none" stroke="#e2e8f0" strokeWidth="8" strokeLinecap="round" />
        <path
          d="M -52 24 A 56 56 0 1 1 52 24"
          fill="none"
          stroke={cur.color}
          strokeWidth="8"
          strokeLinecap="round"
          strokeDasharray="240"
          strokeDashoffset={(240 * (1 - cur.pct)).toFixed(0)}
          style={{ transition: 'stroke-dashoffset 550ms cubic-bezier(0.16, 1, 0.3, 1), stroke 300ms' }}
        />

        {/* Needle */}
        <g style={{ transform: `rotate(${cur.angle}deg)`, transition: 'transform 550ms cubic-bezier(0.16, 1, 0.3, 1)' }}>
          <line x1="0" y1="8" x2="0" y2="-48" stroke="#003366" strokeWidth="3" strokeLinecap="round" />
          <circle cx="0" cy="0" r="6" fill="#003366" />
        </g>

        <text x="0" y="34" textAnchor="middle" fontSize="13" fontWeight="700" fontFamily="IBM Plex Mono, monospace" fill={cur.color}>
          {cur.bar}
        </text>
        <text x="0" y="48" textAnchor="middle" fontSize="9" fill="#64748b">
          {labels.psBase}
        </text>
      </g>

      {/* Three Factor Rows */}
      <g transform="translate(216, 26)">
        {cases.map((c, idx) => {
          const active = idx === frame % 3;
          return (
            <g key={idx} transform={`translate(0, ${idx * 52})`}>
              <rect
                x="0"
                y="0"
                width="284"
                height="44"
                rx="7"
                fill={active ? '#e6eef7' : '#f8fafc'}
                stroke={active ? '#003366' : '#e2e8f0'}
                strokeWidth={active ? 1.8 : 1}
              />
              <text x="12" y="18" fontSize="10.2" fontWeight="700" fill={active ? '#003366' : '#475569'}>
                {c.name}
              </text>
              <text x="12" y="34" fontSize="10" fontFamily="IBM Plex Mono, monospace" fill="#64748b">
                {c.factor}
              </text>
              <text
                x="272"
                y="27"
                textAnchor="end"
                fontSize="12"
                fontWeight="700"
                fontFamily="IBM Plex Mono, monospace"
                fill={active ? c.color : '#64748b'}
              >
                {c.bar}
              </text>
            </g>
          );
        })}
      </g>
    </svg>
  );
};

/* 5. Admin Custom Uploaded / URL GIF Guide Card */
interface HelpCustomGifCardProps {
  gif: CustomGifGuide;
  adminMode?: boolean;
  onEdit?: () => void;
  onToggleHidden?: () => void;
  onDelete?: () => void;
}

export const HelpCustomGifCard: React.FC<HelpCustomGifCardProps> = ({
  gif,
  adminMode = false,
  onEdit,
  onToggleHidden,
  onDelete,
}) => {
  const [imgErr, setImgErr] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const { resolvedUrl, loading } = useResolvedMediaUrl(gif.mediaUrl);

  useEffect(() => {
    setImgErr(false);
  }, [resolvedUrl]);

  const isVideo =
    gif.mediaType === 'video' || isVideoMimeOrUrl(gif.mediaUrl, gif.mimeType);

  return (
    <div
      className={`bg-white border rounded-xl overflow-hidden flex flex-col ${
        gif.hidden ? 'border-amber-300 opacity-65' : 'border-slate-200'
      }`}
    >
      <div className="px-4 py-3 border-b border-slate-200 bg-slate-50/70 flex items-start justify-between gap-2">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2 text-[11px] text-slate-500">
            <span className="font-semibold text-[#003366]">{gif.badge}</span>
            <span aria-hidden="true">·</span>
            <span>{isVideo ? 'Custom Video' : 'Custom GIF / Media'}</span>
            {gif.sizeBytes ? (
              <>
                <span aria-hidden="true">·</span>
                <span className="font-mono">{formatFileSize(gif.sizeBytes)}</span>
              </>
            ) : null}
            {gif.hidden && (
              <>
                <span aria-hidden="true">·</span>
                <span className="font-bold text-amber-700">Hidden</span>
              </>
            )}
          </div>
          <h3 className="text-sm font-bold text-slate-900 mt-0.5">{gif.title}</h3>
          {gif.subtitle && <p className="text-xs text-slate-500 mt-0.5">{gif.subtitle}</p>}
        </div>

        {adminMode && (
          <div className="flex items-center gap-1 shrink-0">
            {onEdit && (
              <button
                type="button"
                onClick={onEdit}
                className="inline-flex items-center gap-1 px-2 py-1 rounded border border-[#003366]/30 bg-[#e6eef7] text-xs font-semibold text-[#003366] hover:bg-[#003366] hover:text-white cursor-pointer"
              >
                <Pencil className="w-3 h-3" />
                Edit
              </button>
            )}
            {onToggleHidden && (
              <button
                type="button"
                onClick={onToggleHidden}
                className="p-1.5 rounded border border-slate-300 bg-white text-slate-600 hover:text-[#003366] cursor-pointer"
                title={gif.hidden ? 'Show guide' : 'Hide guide'}
              >
                {gif.hidden ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
              </button>
            )}
            {onDelete && !confirmDelete && (
              <button
                type="button"
                onClick={() => setConfirmDelete(true)}
                className="p-1.5 rounded border border-red-200 bg-red-50 text-red-700 hover:bg-red-100 cursor-pointer"
                title="Delete media guide"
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

      <div className="p-3 bg-[#f8fafc] flex-1 flex items-center justify-center min-h-[200px]">
        {loading ? (
          <div className="flex flex-col items-center justify-center text-slate-500 p-6 text-center">
            <Loader2 className="w-6 h-6 animate-spin text-[#003366] mb-2" />
            <span className="text-xs font-medium">Loading cloud media…</span>
          </div>
        ) : !imgErr && resolvedUrl ? (
          isVideo ? (
            <video
              src={resolvedUrl}
              controls
              loop
              muted
              playsInline
              onError={() => setImgErr(true)}
              className="max-h-64 w-full rounded-lg border border-slate-200 bg-slate-950"
            />
          ) : (
            <img
              src={resolvedUrl}
              alt={gif.title}
              referrerPolicy="no-referrer"
              onError={() => setImgErr(true)}
              className="max-h-60 w-full object-contain rounded-lg border border-slate-200 bg-white"
            />
          )
        ) : (
          <div className="flex flex-col items-center justify-center text-slate-400 p-6 text-center">
            <Film className="w-8 h-8 mb-2" />
            <span className="text-xs font-medium text-slate-600">Unable to load media</span>
          </div>
        )}
      </div>

      {gif.description && (
        <div className="px-4 py-3 border-t border-slate-200 bg-white">
          <p className="text-xs text-slate-600 leading-relaxed">{gif.description}</p>
        </div>
      )}
    </div>
  );
};

