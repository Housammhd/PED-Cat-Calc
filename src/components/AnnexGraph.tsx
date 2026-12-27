import React, { useMemo, useState } from 'react';
import { CATEGORY_META } from '../data/defaults';
import { AnnexTableId, PedCategory } from '../types/ped';
import { evaluateTablePoint, getTableMeta } from '../utils/pedCalculator';

interface AnnexGraphProps {
  tableId: AnnexTableId;
  psBar: number;
  xValue: number; // DN [mm] for piping (6-9), V [L] for vessels (1-4)
  xLabelShort: string; // "DN" or "V_H" or "V"
  activeBadgeText?: string;
  compact?: boolean;
  isPrint?: boolean;
}

interface ZonePolygon {
  category: PedCategory;
  points: [number, number][];
}

interface ZoneLabel {
  text: string;
  category: PedCategory;
  x: number;
  y: number;
}

interface DiagonalLabel {
  text: string;
  p1: [number, number];
  p2: [number, number];
  t: number; // 0..1 interpolation position along line
  dy?: number;
}

interface TableGeometry {
  xMin: number;
  xMax: number;
  xTicks: { value: number; label: string }[];
  zones: ZonePolygon[];
  zoneLabels: ZoneLabel[];
  diagonals: DiagonalLabel[];
  extraLines: [[number, number], [number, number]][];
}

const Y_MIN = 0.1;
const Y_MAX = 10000;
const Y_TICKS = [
  { value: 0.1, label: '0.1' },
  { value: 0.5, label: '0.5' },
  { value: 1, label: '1' },
  { value: 10, label: '10' },
  { value: 100, label: '100' },
  { value: 1000, label: '1k' },
  { value: 10000, label: '10k' },
];

function getTableGeometry(tableId: AnnexTableId): TableGeometry {
  switch (tableId) {
    case 1:
      return {
        xMin: 0.1,
        xMax: 10000,
        xTicks: [
          { value: 0.1, label: '0.1' },
          { value: 1, label: '1' },
          { value: 10, label: '10' },
          { value: 100, label: '100' },
          { value: 1000, label: '1k' },
          { value: 10000, label: '10k' },
        ],
        zones: [
          {
            category: 'SEP',
            points: [
              [0.1, 0.5],
              [50, 0.5],
              [1, 25],
              [1, 200],
              [0.1, 200],
            ],
          },
          {
            category: 'I',
            points: [
              [50, 0.5],
              [100, 0.5],
              [1, 50],
              [1, 25],
            ],
          },
          {
            category: 'II',
            points: [
              [100, 0.5],
              [400, 0.5],
              [1, 200],
              [1, 50],
            ],
          },
          {
            category: 'III',
            points: [
              [400, 0.5],
              [2000, 0.5],
              [1, 1000],
              [0.1, 1000],
              [0.1, 200],
              [1, 200],
            ],
          },
          {
            category: 'IV',
            points: [
              [2000, 0.5],
              [10000, 0.5],
              [10000, 10000],
              [0.1, 10000],
              [0.1, 1000],
              [1, 1000],
            ],
          },
        ],
        zoneLabels: [
          { text: 'Art. 4.3', category: 'SEP', x: 0.35, y: 12 },
          { text: 'I', category: 'I', x: 6, y: 6 },
          { text: 'II', category: 'II', x: 18, y: 6 },
          { text: 'III', category: 'III', x: 0.35, y: 450 },
          { text: 'III', category: 'III', x: 70, y: 7 },
          { text: 'IV', category: 'IV', x: 250, y: 400 },
        ],
        diagonals: [
          { text: 'PS·V=25', p1: [1, 25], p2: [50, 0.5], t: 0.55, dy: 11 },
          { text: 'PS·V=50', p1: [1, 50], p2: [100, 0.5], t: 0.48, dy: -4 },
          { text: 'PS·V=200', p1: [1, 200], p2: [400, 0.5], t: 0.45, dy: -4 },
          { text: 'PS·V=1000', p1: [1, 1000], p2: [2000, 0.5], t: 0.42, dy: -5 },
        ],
        extraLines: [],
      };
    case 2:
      return {
        xMin: 0.1,
        xMax: 10000,
        xTicks: [
          { value: 0.1, label: '0.1' },
          { value: 1, label: '1' },
          { value: 10, label: '10' },
          { value: 100, label: '100' },
          { value: 750, label: '750' },
          { value: 10000, label: '10k' },
        ],
        zones: [
          {
            category: 'SEP',
            points: [
              [0.1, 0.5],
              [100, 0.5],
              [1, 50],
              [1, 1000],
              [0.1, 1000],
            ],
          },
          {
            category: 'I',
            points: [
              [100, 0.5],
              [400, 0.5],
              [1, 200],
              [1, 50],
            ],
          },
          {
            category: 'II',
            points: [
              [400, 0.5],
              [2000, 0.5],
              [1, 1000],
              [1, 200],
            ],
          },
          {
            category: 'III',
            points: [
              [2000, 0.5],
              [10000, 0.5],
              [10000, 4],
              [750, 4],
              [1, 3000],
              [0.1, 3000],
              [0.1, 1000],
              [1, 1000],
            ],
          },
          {
            category: 'IV',
            points: [
              [750, 4],
              [10000, 4],
              [10000, 10000],
              [0.1, 10000],
              [0.1, 3000],
              [1, 3000],
            ],
          },
        ],
        zoneLabels: [
          { text: 'Art. 4.3', category: 'SEP', x: 0.35, y: 20 },
          { text: 'I', category: 'I', x: 14, y: 7 },
          { text: 'II', category: 'II', x: 55, y: 9 },
          { text: 'III', category: 'III', x: 0.35, y: 1750 },
          { text: 'III', category: 'III', x: 240, y: 7 },
          { text: 'IV', category: 'IV', x: 320, y: 500 },
        ],
        diagonals: [
          { text: 'PS·V=50', p1: [1, 50], p2: [100, 0.5], t: 0.55, dy: 11 },
          { text: 'PS·V=200', p1: [1, 200], p2: [400, 0.5], t: 0.48, dy: -4 },
          { text: 'PS·V=1000', p1: [1, 1000], p2: [2000, 0.5], t: 0.45, dy: -4 },
          { text: 'PS·V=3000', p1: [1, 3000], p2: [750, 4], t: 0.48, dy: -5 },
        ],
        extraLines: [[[750, 4], [10000, 4]]],
      };
    case 3:
      return {
        xMin: 0.1,
        xMax: 10000,
        xTicks: [
          { value: 0.1, label: '0.1' },
          { value: 1, label: '1' },
          { value: 20, label: '20' },
          { value: 400, label: '400' },
          { value: 10000, label: '10k' },
        ],
        zones: [
          {
            category: 'SEP',
            points: [
              [0.1, 0.5],
              [400, 0.5],
              [1, 200],
              [1, 500],
              [0.1, 500],
            ],
          },
          {
            category: 'I',
            points: [
              [400, 0.5],
              [10000, 0.5],
              [10000, 10],
              [20, 10],
            ],
          },
          {
            category: 'II',
            points: [
              [20, 10],
              [10000, 10],
              [10000, 500],
              [1, 500],
              [1, 200],
            ],
          },
          {
            category: 'II',
            points: [
              [0.1, 500],
              [1, 500],
              [1, 10000],
              [0.1, 10000],
            ],
          },
          {
            category: 'III',
            points: [
              [1, 500],
              [10000, 500],
              [10000, 10000],
              [1, 10000],
            ],
          },
        ],
        zoneLabels: [
          { text: 'Art. 4.3', category: 'SEP', x: 0.35, y: 15 },
          { text: 'I', category: 'I', x: 1200, y: 2.5 },
          { text: 'II', category: 'II', x: 300, y: 80 },
          { text: 'II', category: 'II', x: 0.35, y: 2200 },
          { text: 'III', category: 'III', x: 200, y: 2200 },
        ],
        diagonals: [{ text: 'PS·V=200', p1: [1, 200], p2: [400, 0.5], t: 0.45, dy: -5 }],
        extraLines: [],
      };
    case 4:
      return {
        xMin: 0.1,
        xMax: 10000,
        xTicks: [
          { value: 0.1, label: '0.1' },
          { value: 1, label: '1' },
          { value: 10, label: '10' },
          { value: 100, label: '100' },
          { value: 1000, label: '1k' },
          { value: 10000, label: '10k' },
        ],
        zones: [
          {
            category: 'SEP',
            points: [
              [0.1, 0.5],
              [10000, 0.5],
              [10000, 10],
              [1000, 10],
              [10, 1000],
              [0.1, 1000],
            ],
          },
          {
            category: 'I',
            points: [
              [1000, 10],
              [10000, 10],
              [10000, 500],
              [20, 500],
            ],
          },
          {
            category: 'I',
            points: [
              [0.1, 1000],
              [10, 1000],
              [10, 10000],
              [0.1, 10000],
            ],
          },
          {
            category: 'II',
            points: [
              [20, 500],
              [10000, 500],
              [10000, 10000],
              [10, 10000],
              [10, 1000],
            ],
          },
        ],
        zoneLabels: [
          { text: 'Art. 4.3', category: 'SEP', x: 5, y: 12 },
          { text: 'I', category: 'I', x: 1000, y: 90 },
          { text: 'I', category: 'I', x: 1, y: 3200 },
          { text: 'II', category: 'II', x: 400, y: 2200 },
        ],
        diagonals: [{ text: 'PS·V=10000', p1: [10, 1000], p2: [1000, 10], t: 0.5, dy: -5 }],
        extraLines: [],
      };
    case 6:
      return {
        xMin: 10,
        xMax: 10000,
        xTicks: [
          { value: 10, label: '10' },
          { value: 25, label: '25' },
          { value: 100, label: '100' },
          { value: 350, label: '350' },
          { value: 1000, label: '1k' },
          { value: 10000, label: '10k' },
        ],
        zones: [
          {
            category: 'SEP',
            points: [
              [10, 0.5],
              [25, 0.5],
              [25, 10000],
              [10, 10000],
            ],
          },
          {
            category: 'I',
            points: [
              [25, 0.5],
              [100, 0.5],
              [100, 10],
              [25, 40],
            ],
          },
          {
            category: 'II',
            points: [
              [25, 40],
              [100, 10],
              [100, 0.5],
              [350, 0.5],
              [350, 10],
              [100, 35],
              [100, 10000],
              [25, 10000],
            ],
          },
          {
            category: 'III',
            points: [
              [100, 35],
              [350, 10],
              [350, 0.5],
              [10000, 0.5],
              [10000, 10000],
              [100, 10000],
            ],
          },
        ],
        zoneLabels: [
          { text: 'Art. 4.3', category: 'SEP', x: 16, y: 12 },
          { text: 'I', category: 'I', x: 52, y: 3.5 },
          { text: 'II', category: 'II', x: 52, y: 300 },
          { text: 'II', category: 'II', x: 190, y: 3.5 },
          { text: 'III', category: 'III', x: 1300, y: 300 },
        ],
        diagonals: [
          { text: 'PS·DN=1000', p1: [25, 40], p2: [100, 10], t: 0.5, dy: -5 },
          { text: 'PS·DN=3500', p1: [100, 35], p2: [350, 10], t: 0.5, dy: -5 },
        ],
        extraLines: [],
      };
    case 7:
      return {
        xMin: 10,
        xMax: 10000,
        xTicks: [
          { value: 10, label: '10' },
          { value: 32, label: '32' },
          { value: 100, label: '100' },
          { value: 250, label: '250' },
          { value: 1000, label: '1k' },
          { value: 10000, label: '10k' },
        ],
        zones: [
          {
            category: 'SEP',
            points: [
              [10, 0.5],
              [2000, 0.5],
              [32, 31.25],
              [32, 10000],
              [10, 10000],
            ],
          },
          {
            category: 'I',
            points: [
              [32, 31.25],
              [2000, 0.5],
              [7000, 0.5],
              [100, 35],
              [100, 10000],
              [32, 10000],
            ],
          },
          {
            category: 'II',
            points: [
              [100, 35],
              [7000, 0.5],
              [10000, 0.5],
              [250, 20],
              [250, 10000],
              [100, 10000],
            ],
          },
          {
            category: 'III',
            points: [
              [250, 20],
              [10000, 0.5],
              [10000, 10000],
              [250, 10000],
            ],
          },
        ],
        zoneLabels: [
          { text: 'Art. 4.3', category: 'SEP', x: 18, y: 12 },
          { text: 'I', category: 'I', x: 56, y: 400 },
          { text: 'I', category: 'I', x: 650, y: 2.8 },
          { text: 'II', category: 'II', x: 160, y: 400 },
          { text: 'III', category: 'III', x: 1500, y: 400 },
        ],
        diagonals: [
          { text: 'PS·DN=1000', p1: [32, 31.25], p2: [2000, 0.5], t: 0.45, dy: 11 },
          { text: 'PS·DN=3500', p1: [100, 35], p2: [7000, 0.5], t: 0.46, dy: -4 },
          { text: 'PS·DN=5000', p1: [250, 20], p2: [10000, 0.5], t: 0.42, dy: -5 },
        ],
        extraLines: [],
      };
    case 8:
      return {
        xMin: 10,
        xMax: 10000,
        xTicks: [
          { value: 10, label: '10' },
          { value: 25, label: '25' },
          { value: 200, label: '200' },
          { value: 1000, label: '1k' },
          { value: 10000, label: '10k' },
        ],
        zones: [
          {
            category: 'SEP',
            points: [
              [10, 0.5],
              [4000, 0.5],
              [25, 80],
              [25, 10000],
              [10, 10000],
            ],
          },
          {
            category: 'I',
            points: [
              [4000, 0.5],
              [10000, 0.5],
              [10000, 10],
              [200, 10],
            ],
          },
          {
            category: 'II',
            points: [
              [200, 10],
              [10000, 10],
              [10000, 500],
              [25, 500],
              [25, 80],
            ],
          },
          {
            category: 'III',
            points: [
              [25, 500],
              [10000, 500],
              [10000, 10000],
              [25, 10000],
            ],
          },
        ],
        zoneLabels: [
          { text: 'Art. 4.3', category: 'SEP', x: 16, y: 12 },
          { text: 'I', category: 'I', x: 2500, y: 2.5 },
          { text: 'II', category: 'II', x: 550, y: 90 },
          { text: 'III', category: 'III', x: 550, y: 2200 },
        ],
        diagonals: [{ text: 'PS·DN=2000', p1: [25, 80], p2: [4000, 0.5], t: 0.48, dy: 11 }],
        extraLines: [],
      };
    case 9:
      return {
        xMin: 10,
        xMax: 10000,
        xTicks: [
          { value: 10, label: '10' },
          { value: 100, label: '100' },
          { value: 200, label: '200' },
          { value: 500, label: '500' },
          { value: 1000, label: '1k' },
          { value: 10000, label: '10k' },
        ],
        zones: [
          {
            category: 'SEP',
            points: [
              [10, 0.5],
              [10000, 0.5],
              [10000, 10],
              [500, 10],
              [200, 25],
              [200, 10000],
              [10, 10000],
            ],
          },
          {
            category: 'I',
            points: [
              [500, 10],
              [10000, 10],
              [10000, 500],
              [200, 500],
              [200, 25],
            ],
          },
          {
            category: 'II',
            points: [
              [200, 500],
              [10000, 500],
              [10000, 10000],
              [200, 10000],
            ],
          },
        ],
        zoneLabels: [
          { text: 'Art. 4.3', category: 'SEP', x: 45, y: 60 },
          { text: 'I', category: 'I', x: 1400, y: 90 },
          { text: 'II', category: 'II', x: 1400, y: 2200 },
        ],
        diagonals: [{ text: 'PS·DN=5000', p1: [200, 25], p2: [500, 10], t: 0.5, dy: 12 }],
        extraLines: [],
      };
  }
}

export const AnnexGraph: React.FC<AnnexGraphProps> = ({
  tableId,
  psBar,
  xValue,
  xLabelShort,
  activeBadgeText,
  compact = false,
  isPrint = false,
}) => {
  const [hoverPoint, setHoverPoint] = useState<{
    xVal: number;
    yVal: number;
    svgX: number;
    svgY: number;
    cat: PedCategory;
  } | null>(null);

  const meta = useMemo(() => getTableMeta(tableId), [tableId]);
  const geom = useMemo(() => getTableGeometry(tableId), [tableId]);

  const width = 620;
  const height = isPrint ? 290 : compact ? 330 : 370;
  const padLeft = 58;
  const padRight = 22;
  const padTop = isPrint ? 14 : 18;
  const padBottom = isPrint ? 40 : 46;
  const plotW = width - padLeft - padRight;
  const plotH = height - padTop - padBottom;

  const logXMin = Math.log10(geom.xMin);
  const logXMax = Math.log10(geom.xMax);
  const logYMin = Math.log10(Y_MIN);
  const logYMax = Math.log10(Y_MAX);

  const toSvgX = (x: number) => {
    const clamped = Math.max(geom.xMin, Math.min(geom.xMax, x));
    return padLeft + ((Math.log10(clamped) - logXMin) / (logXMax - logXMin)) * plotW;
  };

  const toSvgY = (y: number) => {
    const clamped = Math.max(Y_MIN, Math.min(Y_MAX, y));
    return padTop + (1 - (Math.log10(clamped) - logYMin) / (logYMax - logYMin)) * plotH;
  };

  const safeX = Math.max(0.001, xValue);
  const safePs = Math.max(0.001, psBar);
  const pointCategory = evaluateTablePoint(tableId, safePs, safeX);
  const catMeta = CATEGORY_META[pointCategory];

  const isClampedX = safeX < geom.xMin || safeX > geom.xMax;
  const isClampedY = safePs < Y_MIN || safePs > Y_MAX;

  const dotX = toSvgX(safeX);
  const dotY = toSvgY(safePs);

  const productVal = safePs * safeX;
  const productLabel =
    meta.equipment === 'PIPING'
      ? `PS·DN = ${productVal.toFixed(0)} bar·mm`
      : `PS·${xLabelShort} = ${productVal.toFixed(1)} bar·L`;

  // Smart tooltip box positioning so it never clips
  const tooltipW = 182;
  const tooltipH = isClampedX || isClampedY ? 74 : 62;
  const tooltipX =
    dotX + 16 + tooltipW > padLeft + plotW
      ? Math.max(padLeft + 6, dotX - tooltipW - 14)
      : dotX + 14;
  const tooltipY =
    dotY - tooltipH - 10 < padTop
      ? Math.min(padTop + plotH - tooltipH - 6, dotY + 14)
      : dotY - tooltipH - 10;

  const updateProbeAtClientCoords = (
    clientX: number,
    clientY: number,
    svgEl: SVGSVGElement
  ) => {
    if (isPrint) return;
    const rect = svgEl.getBoundingClientRect();
    const scaleX = width / rect.width;
    const scaleY = height / rect.height;
    const mx = (clientX - rect.left) * scaleX;
    const my = (clientY - rect.top) * scaleY;

    if (mx < padLeft || mx > padLeft + plotW || my < padTop || my > padTop + plotH) {
      setHoverPoint(null);
      return;
    }

    const logX = logXMin + ((mx - padLeft) / plotW) * (logXMax - logXMin);
    const logY = logYMin + (1 - (my - padTop) / plotH) * (logYMax - logYMin);
    const xVal = Math.pow(10, logX);
    const yVal = Math.pow(10, logY);
    const cat = evaluateTablePoint(tableId, yVal, xVal);
    setHoverPoint({ xVal, yVal, svgX: mx, svgY: my, cat });
  };

  const handleMouseMove = (e: React.MouseEvent<SVGSVGElement>) => {
    updateProbeAtClientCoords(e.clientX, e.clientY, e.currentTarget);
  };

  const handleTouchProbe = (e: React.TouchEvent<SVGSVGElement>) => {
    if (isPrint || e.touches.length === 0) return;
    const touch = e.touches[0];
    updateProbeAtClientCoords(touch.clientX, touch.clientY, e.currentTarget);
  };

  return (
    <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
      {/* Diagram Card Header */}
      <div
        className={`flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-slate-50/70 ${
          isPrint ? 'px-3 py-1.5' : 'px-3 sm:px-4 py-2.5'
        }`}
      >
        <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 min-w-0">
          <span className="text-sm font-bold text-[#003366] whitespace-nowrap">
            {meta.title}
          </span>
          <span className="text-xs text-slate-500 truncate">{meta.shortTitle}</span>
        </div>
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {activeBadgeText && (
            <span className="text-xs font-medium text-[#003366] whitespace-nowrap">
              {activeBadgeText}
            </span>
          )}
          <span
            className={`inline-flex items-center px-2.5 py-0.5 text-xs font-semibold rounded border whitespace-nowrap ${catMeta.pillClass}`}
          >
            {catMeta.label}
          </span>
        </div>
      </div>

      {/* SVG Log-Log Plot */}
      <div className={isPrint ? 'p-1.5' : 'p-2 sm:p-3'}>
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className={`w-full h-auto select-none ${isPrint ? '' : 'cursor-crosshair'}`}
          role="img"
          aria-label={`${meta.title} log-log diagram showing operating point at PS ${safePs} bar and ${xLabelShort} ${safeX} ${meta.xAxisUnit}`}
          onMouseMove={handleMouseMove}
          onMouseLeave={() => setHoverPoint(null)}
          onTouchStart={handleTouchProbe}
        >
          {/* Plot background */}
          <rect
            x={padLeft}
            y={padTop}
            width={plotW}
            height={plotH}
            fill="#ffffff"
          />

          {/* Not submitted band (PS <= 0.5 bar) */}
          <rect
            x={padLeft}
            y={toSvgY(0.5)}
            width={plotW}
            height={toSvgY(Y_MIN) - toSvgY(0.5)}
            fill="#f1f5f9"
          />

          {/* Shaded Category Polygons */}
          {geom.zones.map((zone, idx) => {
            const polyStr = zone.points
              .map(([px, py]) => `${toSvgX(px).toFixed(1)},${toSvgY(py).toFixed(1)}`)
              .join(' ');
            return (
              <polygon
                key={`${zone.category}-${idx}`}
                points={polyStr}
                fill={CATEGORY_META[zone.category].graphFill}
                stroke="#0f3557"
                strokeWidth={1.1}
                strokeLinejoin="round"
              />
            );
          })}

          {/* Subtle Grid Lines */}
          {geom.xTicks.map((t) => {
            const sx = toSvgX(t.value);
            return (
              <line
                key={`gx-${t.value}`}
                x1={sx}
                y1={padTop}
                x2={sx}
                y2={padTop + plotH}
                stroke="#003366"
                strokeOpacity={0.1}
                strokeWidth={0.8}
              />
            );
          })}
          {Y_TICKS.map((t) => {
            const sy = toSvgY(t.value);
            return (
              <line
                key={`gy-${t.value}`}
                x1={padLeft}
                y1={sy}
                x2={padLeft + plotW}
                y2={sy}
                stroke="#003366"
                strokeOpacity={t.value === 0.5 ? 0.55 : 0.1}
                strokeWidth={t.value === 0.5 ? 1.2 : 0.8}
              />
            );
          })}

          {/* Extra reference lines */}
          {geom.extraLines.map(([p1, p2], idx) => (
            <line
              key={`ex-${idx}`}
              x1={toSvgX(p1[0])}
              y1={toSvgY(p1[1])}
              x2={toSvgX(p2[0])}
              y2={toSvgY(p2[1])}
              stroke="#0f3557"
              strokeWidth={1.1}
            />
          ))}

          {/* PS <= 0.5 bar Band Label */}
          <text
            x={padLeft + plotW / 2}
            y={(toSvgY(0.5) + toSvgY(Y_MIN)) / 2 + 3.5}
            textAnchor="middle"
            fontSize="10"
            fill="#475569"
            fontWeight="500"
          >
            PS ≤ 0.5 bar — Not submitted to PED
          </text>

          {/* Zone Roman Numeral Labels */}
          {geom.zoneLabels.map((lbl, idx) => (
            <text
              key={`zl-${idx}`}
              x={toSvgX(lbl.x)}
              y={toSvgY(lbl.y)}
              textAnchor="middle"
              dominantBaseline="middle"
              fontSize={lbl.text === 'Art. 4.3' ? '11' : '14'}
              fontWeight="700"
              fill={CATEGORY_META[lbl.category].graphStroke}
            >
              {lbl.text}
            </text>
          ))}

          {/* Diagonal Boundary Labels */}
          {geom.diagonals.map((d, idx) => {
            const x1 = toSvgX(d.p1[0]);
            const y1 = toSvgY(d.p1[1]);
            const x2 = toSvgX(d.p2[0]);
            const y2 = toSvgY(d.p2[1]);
            const lx = x1 + (x2 - x1) * d.t;
            const ly = y1 + (y2 - y1) * d.t;
            const angle = (Math.atan2(y2 - y1, x2 - x1) * 180) / Math.PI;
            return (
              <text
                key={`diag-${idx}`}
                x={lx}
                y={ly + (d.dy ?? -4)}
                textAnchor="middle"
                fontSize="8.8"
                fontWeight="600"
                fontFamily="IBM Plex Mono, monospace"
                fill="#0b3d70"
                transform={`rotate(${angle.toFixed(1)}, ${lx.toFixed(1)}, ${ly.toFixed(1)})`}
              >
                {d.text}
              </text>
            );
          })}

          {/* Outer Plot Frame */}
          <rect
            x={padLeft}
            y={padTop}
            width={plotW}
            height={plotH}
            fill="none"
            stroke="#003366"
            strokeWidth={1.4}
          />

          {/* X-Axis Ticks & Labels */}
          {geom.xTicks.map((t) => {
            const sx = toSvgX(t.value);
            return (
              <g key={`xt-${t.value}`}>
                <line
                  x1={sx}
                  y1={padTop + plotH}
                  x2={sx}
                  y2={padTop + plotH + 4}
                  stroke="#003366"
                  strokeWidth={1}
                />
                <text
                  x={sx}
                  y={padTop + plotH + 16}
                  textAnchor="middle"
                  fontSize="9.5"
                  fontFamily="IBM Plex Mono, monospace"
                  fill="#334155"
                >
                  {t.label}
                </text>
              </g>
            );
          })}

          {/* Y-Axis Ticks & Labels */}
          {Y_TICKS.map((t) => {
            const sy = toSvgY(t.value);
            return (
              <g key={`yt-${t.value}`}>
                <line
                  x1={padLeft - 4}
                  y1={sy}
                  x2={padLeft}
                  y2={sy}
                  stroke="#003366"
                  strokeWidth={1}
                />
                <text
                  x={padLeft - 8}
                  y={sy + 3.2}
                  textAnchor="end"
                  fontSize="9.5"
                  fontFamily="IBM Plex Mono, monospace"
                  fill="#334155"
                >
                  {t.label}
                </text>
              </g>
            );
          })}

          {/* Axis Titles */}
          <text
            x={padLeft + plotW / 2}
            y={height - 7}
            textAnchor="middle"
            fontSize="11"
            fontWeight="700"
            fill="#003366"
          >
            {meta.xAxisLabel}
          </text>
          <text
            x={15}
            y={padTop + plotH / 2}
            textAnchor="middle"
            fontSize="11"
            fontWeight="700"
            fill="#003366"
            transform={`rotate(-90, 15, ${padTop + plotH / 2})`}
          >
            Max Allowable Pressure PS [bar]
          </text>

          {/* Interactive Mouse Hover Crosshair */}
          {hoverPoint && (
            <g pointerEvents="none">
              <line
                x1={padLeft}
                y1={hoverPoint.svgY}
                x2={padLeft + plotW}
                y2={hoverPoint.svgY}
                stroke="#64748b"
                strokeWidth={0.8}
                strokeDasharray="2 3"
              />
              <line
                x1={hoverPoint.svgX}
                y1={padTop}
                x2={hoverPoint.svgX}
                y2={padTop + plotH}
                stroke="#64748b"
                strokeWidth={0.8}
                strokeDasharray="2 3"
              />
              <circle
                cx={hoverPoint.svgX}
                cy={hoverPoint.svgY}
                r={3.5}
                fill="#003366"
                fillOpacity={0.75}
              />
            </g>
          )}

          {/* Live Operating Point Crosshairs */}
          <line
            x1={padLeft}
            y1={dotY}
            x2={dotX}
            y2={dotY}
            stroke={catMeta.dotColor}
            strokeWidth={1.3}
            strokeDasharray="4 3"
          />
          <line
            x1={dotX}
            y1={dotY}
            x2={dotX}
            y2={padTop + plotH}
            stroke={catMeta.dotColor}
            strokeWidth={1.3}
            strokeDasharray="4 3"
          />

          {/* Live Operating Point Marker */}
          <circle
            cx={dotX}
            cy={dotY}
            r={9}
            fill={catMeta.dotColor}
            fillOpacity={0.22}
          />
          <circle
            cx={dotX}
            cy={dotY}
            r={5}
            fill={catMeta.dotColor}
            stroke="#ffffff"
            strokeWidth={2}
          />

          {/* Operating Point Dark-Navy HUD Callout */}
          <g pointerEvents="none">
            <rect
              x={tooltipX}
              y={tooltipY}
              width={tooltipW}
              height={tooltipH}
              rx={6}
              fill="#002b54"
              fillOpacity={0.94}
            />
            <text
              x={tooltipX + 10}
              y={tooltipY + 17}
              fontSize="10.2"
              fontFamily="IBM Plex Mono, monospace"
              fontWeight="600"
              fill="#ffffff"
            >
              {`PS = ${safePs.toFixed(1)} bar`}
            </text>
            <text
              x={tooltipX + 10}
              y={tooltipY + 33}
              fontSize="10.2"
              fontFamily="IBM Plex Mono, monospace"
              fontWeight="500"
              fill="#dbeafe"
            >
              {`${xLabelShort} = ${
                meta.equipment === 'PIPING' ? safeX.toFixed(1) : safeX.toFixed(2)
              } ${meta.xAxisUnit}`}
            </text>
            <text
              x={tooltipX + 10}
              y={tooltipY + 49}
              fontSize="10.2"
              fontFamily="IBM Plex Mono, monospace"
              fontWeight="600"
              fill="#93c5fd"
            >
              {productLabel}
            </text>
            {(isClampedX || isClampedY) && (
              <text
                x={tooltipX + 10}
                y={tooltipY + 64}
                fontSize="8.8"
                fill="#fde68a"
              >
                Plot marker clamped to axis bounds
              </text>
            )}
          </g>
        </svg>

        {/* Interactive Cursor / Touch Probe Footer Bar */}
        {!isPrint && (
          <div className="flex flex-wrap items-center justify-between gap-2 px-1.5 sm:px-2 pt-1.5 pb-0.5 text-xs text-slate-500 border-t border-slate-100 mt-1">
            {hoverPoint ? (
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 font-mono tabular-nums text-slate-700">
                <span>
                  Probe PS: <strong>{hoverPoint.yVal >= 10 ? hoverPoint.yVal.toFixed(1) : hoverPoint.yVal.toFixed(2)} bar</strong>
                </span>
                <span>
                  {meta.equipment === 'PIPING' ? 'DN' : 'V'}:{' '}
                  <strong>{hoverPoint.xVal >= 10 ? hoverPoint.xVal.toFixed(1) : hoverPoint.xVal.toFixed(2)} {meta.xAxisUnit}</strong>
                </span>
                <span className="font-sans font-semibold text-[#003366]">
                  Zone: {CATEGORY_META[hoverPoint.cat].label}
                </span>
                <button
                  type="button"
                  onClick={() => setHoverPoint(null)}
                  className="sm:hidden font-sans text-[11px] font-semibold text-slate-500 underline cursor-pointer"
                >
                  Clear
                </button>
              </div>
            ) : (
              <span>Tap or hover on the log-log curve to inspect boundary thresholds.</span>
            )}
            <span className="font-mono tabular-nums text-slate-500">
              {meta.equipment === 'PIPING' ? 'PS×DN' : `PS×${xLabelShort}`}:{' '}
              <strong className="text-slate-700">
                {meta.equipment === 'PIPING' ? productVal.toFixed(0) : productVal.toFixed(1)}{' '}
                bar·{meta.xAxisUnit}
              </strong>
            </span>
          </div>
        )}
      </div>
    </div>
  );
};

function escapeXml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

/**
 * Generates standalone SVG markup for any PED Annex II table diagram
 * so it can be rasterized into the single-page A4 PDF report with pixel accuracy.
 */
export function buildAnnexGraphSvgMarkup(params: {
  tableId: AnnexTableId;
  psBar: number;
  xValue: number;
  xLabelShort: string;
}): { svg: string; width: number; height: number } {
  const { tableId, psBar, xValue, xLabelShort } = params;
  const meta = getTableMeta(tableId);
  const geom = getTableGeometry(tableId);

  const width = 620;
  const height = 295;
  const padLeft = 58;
  const padRight = 22;
  const padTop = 14;
  const padBottom = 40;
  const plotW = width - padLeft - padRight;
  const plotH = height - padTop - padBottom;

  const logXMin = Math.log10(geom.xMin);
  const logXMax = Math.log10(geom.xMax);
  const logYMin = Math.log10(Y_MIN);
  const logYMax = Math.log10(Y_MAX);

  const toSvgX = (x: number) => {
    const clamped = Math.max(geom.xMin, Math.min(geom.xMax, x));
    return padLeft + ((Math.log10(clamped) - logXMin) / (logXMax - logXMin)) * plotW;
  };
  const toSvgY = (y: number) => {
    const clamped = Math.max(Y_MIN, Math.min(Y_MAX, y));
    return padTop + (1 - (Math.log10(clamped) - logYMin) / (logYMax - logYMin)) * plotH;
  };

  const safeX = Math.max(0.001, xValue);
  const safePs = Math.max(0.001, psBar);
  const pointCategory = evaluateTablePoint(tableId, safePs, safeX);
  const catMeta = CATEGORY_META[pointCategory];

  const isClampedX = safeX < geom.xMin || safeX > geom.xMax;
  const isClampedY = safePs < Y_MIN || safePs > Y_MAX;

  const dotX = toSvgX(safeX);
  const dotY = toSvgY(safePs);

  const productVal = safePs * safeX;
  const productLabel =
    meta.equipment === 'PIPING'
      ? `PS·DN = ${productVal.toFixed(0)} bar·mm`
      : `PS·${xLabelShort} = ${productVal.toFixed(1)} bar·L`;

  const tooltipW = 184;
  const tooltipH = isClampedX || isClampedY ? 74 : 62;
  const tooltipX =
    dotX + 16 + tooltipW > padLeft + plotW
      ? Math.max(padLeft + 6, dotX - tooltipW - 14)
      : dotX + 14;
  const tooltipY =
    dotY - tooltipH - 10 < padTop
      ? Math.min(padTop + plotH - tooltipH - 6, dotY + 14)
      : dotY - tooltipH - 10;

  const fontSans = 'Helvetica, Arial, sans-serif';
  const fontMono = 'Courier New, monospace';

  const polygonsSvg = geom.zones
    .map((zone) => {
      const polyStr = zone.points
        .map(([px, py]) => `${toSvgX(px).toFixed(1)},${toSvgY(py).toFixed(1)}`)
        .join(' ');
      return `<polygon points="${polyStr}" fill="${CATEGORY_META[zone.category].graphFill}" stroke="#0f3557" stroke-width="1.1" stroke-linejoin="round" />`;
    })
    .join('');

  const gridXSvg = geom.xTicks
    .map((t) => {
      const sx = toSvgX(t.value).toFixed(1);
      return `<line x1="${sx}" y1="${padTop}" x2="${sx}" y2="${padTop + plotH}" stroke="#003366" stroke-opacity="0.1" stroke-width="0.8" />`;
    })
    .join('');

  const gridYSvg = Y_TICKS.map((t) => {
    const sy = toSvgY(t.value).toFixed(1);
    const opacity = t.value === 0.5 ? '0.55' : '0.1';
    const sw = t.value === 0.5 ? '1.2' : '0.8';
    return `<line x1="${padLeft}" y1="${sy}" x2="${padLeft + plotW}" y2="${sy}" stroke="#003366" stroke-opacity="${opacity}" stroke-width="${sw}" />`;
  }).join('');

  const extraLinesSvg = geom.extraLines
    .map(
      ([p1, p2]) =>
        `<line x1="${toSvgX(p1[0]).toFixed(1)}" y1="${toSvgY(p1[1]).toFixed(1)}" x2="${toSvgX(p2[0]).toFixed(1)}" y2="${toSvgY(p2[1]).toFixed(1)}" stroke="#0f3557" stroke-width="1.1" />`
    )
    .join('');

  const zoneLabelsSvg = geom.zoneLabels
    .map(
      (lbl) =>
        `<text x="${toSvgX(lbl.x).toFixed(1)}" y="${toSvgY(lbl.y).toFixed(1)}" text-anchor="middle" dominant-baseline="middle" font-family="${fontSans}" font-size="${lbl.text === 'Art. 4.3' ? '11' : '14'}" font-weight="700" fill="${CATEGORY_META[lbl.category].graphStroke}">${escapeXml(lbl.text)}</text>`
    )
    .join('');

  const diagonalsSvg = geom.diagonals
    .map((d) => {
      const x1 = toSvgX(d.p1[0]);
      const y1 = toSvgY(d.p1[1]);
      const x2 = toSvgX(d.p2[0]);
      const y2 = toSvgY(d.p2[1]);
      const lx = x1 + (x2 - x1) * d.t;
      const ly = y1 + (y2 - y1) * d.t;
      const angle = (Math.atan2(y2 - y1, x2 - x1) * 180) / Math.PI;
      return `<text x="${lx.toFixed(1)}" y="${(ly + (d.dy ?? -4)).toFixed(1)}" text-anchor="middle" font-size="8.8" font-weight="600" font-family="${fontMono}" fill="#0b3d70" transform="rotate(${angle.toFixed(1)}, ${lx.toFixed(1)}, ${ly.toFixed(1)})">${escapeXml(d.text)}</text>`;
    })
    .join('');

  const xTicksSvg = geom.xTicks
    .map((t) => {
      const sx = toSvgX(t.value).toFixed(1);
      return `<line x1="${sx}" y1="${padTop + plotH}" x2="${sx}" y2="${padTop + plotH + 4}" stroke="#003366" stroke-width="1" /><text x="${sx}" y="${padTop + plotH + 16}" text-anchor="middle" font-size="9.5" font-family="${fontMono}" fill="#334155">${escapeXml(t.label)}</text>`;
    })
    .join('');

  const yTicksSvg = Y_TICKS.map((t) => {
    const sy = toSvgY(t.value);
    return `<line x1="${padLeft - 4}" y1="${sy.toFixed(1)}" x2="${padLeft}" y2="${sy.toFixed(1)}" stroke="#003366" stroke-width="1" /><text x="${padLeft - 8}" y="${(sy + 3.2).toFixed(1)}" text-anchor="end" font-size="9.5" font-family="${fontMono}" fill="#334155">${escapeXml(t.label)}</text>`;
  }).join('');

  const clampedNoteSvg =
    isClampedX || isClampedY
      ? `<text x="${(tooltipX + 10).toFixed(1)}" y="${(tooltipY + 64).toFixed(1)}" font-family="${fontSans}" font-size="8.8" fill="#fde68a">Plot marker clamped to axis bounds</text>`
      : '';

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">
    <rect x="0" y="0" width="${width}" height="${height}" fill="#ffffff" />
    <rect x="${padLeft}" y="${padTop}" width="${plotW}" height="${plotH}" fill="#ffffff" />
    <rect x="${padLeft}" y="${toSvgY(0.5).toFixed(1)}" width="${plotW}" height="${(toSvgY(Y_MIN) - toSvgY(0.5)).toFixed(1)}" fill="#f1f5f9" />
    ${polygonsSvg}
    ${gridXSvg}
    ${gridYSvg}
    ${extraLinesSvg}
    <text x="${(padLeft + plotW / 2).toFixed(1)}" y="${((toSvgY(0.5) + toSvgY(Y_MIN)) / 2 + 3.5).toFixed(1)}" text-anchor="middle" font-family="${fontSans}" font-size="10" fill="#475569" font-weight="500">PS ≤ 0.5 bar — Not submitted to PED</text>
    ${zoneLabelsSvg}
    ${diagonalsSvg}
    <rect x="${padLeft}" y="${padTop}" width="${plotW}" height="${plotH}" fill="none" stroke="#003366" stroke-width="1.4" />
    ${xTicksSvg}
    ${yTicksSvg}
    <text x="${(padLeft + plotW / 2).toFixed(1)}" y="${height - 7}" text-anchor="middle" font-family="${fontSans}" font-size="11" font-weight="700" fill="#003366">${escapeXml(meta.xAxisLabel)}</text>
    <text x="15" y="${(padTop + plotH / 2).toFixed(1)}" text-anchor="middle" font-family="${fontSans}" font-size="11" font-weight="700" fill="#003366" transform="rotate(-90, 15, ${(padTop + plotH / 2).toFixed(1)})">Max Allowable Pressure PS [bar]</text>
    <line x1="${padLeft}" y1="${dotY.toFixed(1)}" x2="${dotX.toFixed(1)}" y2="${dotY.toFixed(1)}" stroke="${catMeta.dotColor}" stroke-width="1.3" stroke-dasharray="4 3" />
    <line x1="${dotX.toFixed(1)}" y1="${dotY.toFixed(1)}" x2="${dotX.toFixed(1)}" y2="${padTop + plotH}" stroke="${catMeta.dotColor}" stroke-width="1.3" stroke-dasharray="4 3" />
    <circle cx="${dotX.toFixed(1)}" cy="${dotY.toFixed(1)}" r="9" fill="${catMeta.dotColor}" fill-opacity="0.22" />
    <circle cx="${dotX.toFixed(1)}" cy="${dotY.toFixed(1)}" r="5" fill="${catMeta.dotColor}" stroke="#ffffff" stroke-width="2" />
    <rect x="${tooltipX.toFixed(1)}" y="${tooltipY.toFixed(1)}" width="${tooltipW}" height="${tooltipH}" rx="6" fill="#002b54" fill-opacity="0.95" />
    <text x="${(tooltipX + 10).toFixed(1)}" y="${(tooltipY + 17).toFixed(1)}" font-size="10.2" font-family="${fontMono}" font-weight="600" fill="#ffffff">${escapeXml(`PS = ${safePs.toFixed(1)} bar`)}</text>
    <text x="${(tooltipX + 10).toFixed(1)}" y="${(tooltipY + 33).toFixed(1)}" font-size="10.2" font-family="${fontMono}" font-weight="500" fill="#dbeafe">${escapeXml(`${xLabelShort} = ${meta.equipment === 'PIPING' ? safeX.toFixed(1) : safeX.toFixed(2)} ${meta.xAxisUnit}`)}</text>
    <text x="${(tooltipX + 10).toFixed(1)}" y="${(tooltipY + 49).toFixed(1)}" font-size="10.2" font-family="${fontMono}" font-weight="600" fill="#93c5fd">${escapeXml(productLabel)}</text>
    ${clampedNoteSvg}
  </svg>`;

  return { svg, width, height };
}
