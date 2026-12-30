import { jsPDF } from 'jspdf';
import { buildAnnexGraphSvgMarkup } from '../components/AnnexGraph';
import { CATEGORY_META } from '../data/defaults';
import { EXPORT_DISCLAIMER_TEXT } from '../data/disclaimer';
import { CalculationResult, CalculatorInput, PedCategory } from '../types/ped';
import { getTableMeta } from './pedCalculator';

export interface GeneratedPdfReport {
  blob: Blob;
  file: File;
  base64: string;
  filename: string;
  sizeKb: number;
}

const CATEGORY_PDF_COLORS: Record<
  PedCategory,
  { border: [number, number, number]; bg: [number, number, number]; text: [number, number, number] }
> = {
  NOT_SUBMITTED: { border: [148, 163, 184], bg: [248, 250, 252], text: [51, 65, 85] },
  SEP: { border: [100, 116, 139], bg: [241, 245, 249], text: [30, 41, 59] },
  I: { border: [16, 185, 129], bg: [236, 253, 245], text: [6, 95, 70] },
  II: { border: [245, 158, 11], bg: [255, 251, 235], text: [146, 64, 14] },
  III: { border: [249, 115, 22], bg: [255, 247, 237], text: [154, 52, 18] },
  IV: { border: [239, 68, 68], bg: [254, 242, 242], text: [153, 27, 27] },
};

function sanitizeFilenameSegment(raw: string): string {
  return raw
    .trim()
    .replace(/[^a-zA-Z0-9_-]+/g, '_')
    .replace(/^_+|_+$/g, '')
    .slice(0, 40);
}

/**
 * Replaces Unicode symbols unsupported by standard PDF Helvetica font
 * with crisp ASCII/Latin-1 equivalents so text renders cleanly everywhere.
 */
function pdfSafeText(text: string): string {
  return text
    .replace(/≤/g, '<=')
    .replace(/≥/g, '>=')
    .replace(/≠/g, '!=')
    .replace(/×/g, 'x')
    .replace(/→/g, '->')
    .replace(/—/g, '-')
    .replace(/–/g, '-')
    .replace(/·/g, ' | ')
    .replace(/₂/g, '2')
    .replace(/₀/g, '0')
    .replace(/π/g, 'pi');
}

function rasterizeSvgToPng(
  svgMarkup: string,
  width: number,
  height: number,
  scale = 3
): Promise<string> {
  return new Promise((resolve, reject) => {
    const svgBlob = new Blob([svgMarkup], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(svgBlob);
    const img = new Image();

    img.onload = () => {
      try {
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(width * scale);
        canvas.height = Math.round(height * scale);
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          URL.revokeObjectURL(url);
          reject(new Error('Canvas 2D context unavailable'));
          return;
        }
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        const pngDataUrl = canvas.toDataURL('image/png');
        URL.revokeObjectURL(url);
        resolve(pngDataUrl);
      } catch (err) {
        URL.revokeObjectURL(url);
        reject(err);
      }
    };

    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('Failed to render Annex II SVG graph for PDF'));
    };

    img.src = url;
  });
}

function loadImageAsPngDataUrl(
  src: string
): Promise<{ dataUrl: string; width: number; height: number }> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      try {
        const w = img.naturalWidth || img.width;
        const h = img.naturalHeight || img.height;
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Canvas 2D context unavailable'));
          return;
        }
        ctx.drawImage(img, 0, 0, w, h);
        resolve({ dataUrl: canvas.toDataURL('image/png'), width: w, height: h });
      } catch (err) {
        reject(err);
      }
    };
    img.onerror = () => reject(new Error(`Could not load logo image: ${src}`));
    img.src = src;
  });
}

function arrayBufferToBase64(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer);
  let binary = '';
  const chunkSize = 0x8000;
  for (let i = 0; i < bytes.length; i += chunkSize) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunkSize));
  }
  return btoa(binary);
}

/**
 * Generates a real, crisp single-page A4 PDF matching PrintReportSheet.tsx:
 * - Header with SAP Code & Customer Part Number
 * - Final PED 2014/68/EU Classification card
 * - Compact 2-column Design Inputs & Calculated Parameters grid
 * - CE Marking & Conformity + EN 14276-2 Piping Category (no Permanent Joints / Pressure Test)
 * - Live high-resolution PED Annex II log-log diagram
 */
export async function generatePedReportPdf(
  input: CalculatorInput,
  result: CalculationResult
): Promise<GeneratedPdfReport> {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
    compress: true,
  });

  const pageW = 210;
  const margin = 13;
  const contentW = pageW - margin * 2;
  const navy: [number, number, number] = [0, 51, 102];
  const slate900: [number, number, number] = [15, 23, 42];
  const slate600: [number, number, number] = [71, 85, 105];
  const slate200: [number, number, number] = [226, 232, 240];

  const catMeta = CATEGORY_META[result.finalCategory];
  const catColors = CATEGORY_PDF_COLORS[result.finalCategory];
  const sapCode = (input.sapCode ?? '').trim();
  const customerPartNumber = (input.customerPartNumber ?? '').trim();
  const now = new Date();

  let y = 14;

  // 1. Report Title & Identifiers (no repeated top header line)
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(15);
  doc.setTextColor(...navy);
  doc.text('Heat Exchanger PED Classification Report', margin, y);

  doc.setFont('courier', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(...slate600);
  doc.text(`Generated: ${now.toLocaleDateString()}`, pageW - margin, y - 2.2, { align: 'right' });
  doc.text(now.toLocaleTimeString(), pageW - margin, y + 1.8, { align: 'right' });

  y += 6;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(...slate600);
  doc.text('SAP Code: ', margin, y);
  const sapLabelW = doc.getTextWidth('SAP Code: ');
  doc.setFont('courier', 'bold');
  doc.setTextColor(...slate900);
  const sapText = sapCode || '-';
  doc.text(sapText, margin + sapLabelW, y);
  const sapValW = doc.getTextWidth(sapText);

  const partStartX = margin + sapLabelW + sapValW + 10;
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(...slate600);
  doc.text('Customer Part Number: ', partStartX, y);
  const partLabelW = doc.getTextWidth('Customer Part Number: ');
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(...slate900);
  doc.text(
    pdfSafeText(customerPartNumber || '-').slice(0, 42),
    partStartX + partLabelW,
    y
  );

  y += 3.5;
  doc.setDrawColor(...navy);
  doc.setLineWidth(0.7);
  doc.line(margin, y, pageW - margin, y);

  // 2. Final PED Classification Banner
  y += 4.5;
  const bannerH = 20;
  doc.setFillColor(...catColors.bg);
  doc.setDrawColor(...catColors.border);
  doc.setLineWidth(0.55);
  doc.roundedRect(margin, y, contentW, bannerH, 2.2, 2.2, 'FD');

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(...slate600);
  doc.text('Final PED 2014/68/EU Classification', margin + 4, y + 5.5);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(15.5);
  doc.setTextColor(...catColors.text);
  const catLabel = pdfSafeText(catMeta.label);
  doc.text(catLabel, margin + 4, y + 14.5);
  const catLabelW = doc.getTextWidth(catLabel);

  doc.setFontSize(9.5);
  doc.setTextColor(...navy);
  doc.text(`|  ${result.equipmentType}`, margin + 4 + catLabelW + 3, y + 14.2);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(...slate600);
  doc.text('Active Reference', pageW - margin - 4, y + 5.5, { align: 'right' });

  doc.setFont('courier', 'bold');
  doc.setFontSize(9.5);
  doc.setTextColor(...navy);
  doc.text(`Annex II - Table ${result.activeTableId}`, pageW - margin - 4, y + 11, {
    align: 'right',
  });

  doc.setFont('courier', 'bold');
  doc.setFontSize(8.5);
  doc.setTextColor(...slate900);
  doc.text(`EN 14276-2: Category ${result.en14276Category}`, pageW - margin - 4, y + 16, {
    align: 'right',
  });

  // 3. Two-Column Design Inputs & Calculated Parameters Grid
  y += bannerH + 4.5;
  const colGap = 4;
  const colW = (contentW - colGap) / 2;
  const cardH = 54;

  const drawKeyValCard = (
    x: number,
    topY: number,
    title: string,
    rows: [string, string][]
  ) => {
    doc.setFillColor(255, 255, 255);
    doc.setDrawColor(...slate200);
    doc.setLineWidth(0.35);
    doc.roundedRect(x, topY, colW, cardH, 2, 2, 'FD');

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9.5);
    doc.setTextColor(...navy);
    doc.text(title, x + 3.5, topY + 6);

    doc.setDrawColor(...slate200);
    doc.line(x + 3.5, topY + 8, x + colW - 3.5, topY + 8);

    let rowY = topY + 13;
    rows.forEach(([label, val]) => {
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8.2);
      doc.setTextColor(...slate600);
      doc.text(pdfSafeText(label), x + 3.5, rowY);

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8.2);
      doc.setTextColor(...slate900);
      const safeVal = pdfSafeText(val);
      const clipped =
        safeVal.length > 34 ? `${safeVal.slice(0, 32)}...` : safeVal;
      doc.text(clipped, x + colW - 3.5, rowY, { align: 'right' });
      rowY += 5.7;
    });
  };

  const geomRow: [string, string] =
    input.headerMaterial === 'Cu'
      ? ['Cu Header OD x Wall:', `${input.headerOdMm} x ${input.headerWallMm} mm`]
      : [
          'Nominal DN / Di:',
          `DN ${result.effectiveDnMm.toFixed(1)} / ${result.internalDiameterMm.toFixed(1)} mm`,
        ];

  drawKeyValCard(margin, y, 'Design Inputs', [
    ['Application:', result.application.label],
    [
      'Refrigerant / Fluid:',
      `${result.refrigerant.label} (Gr. ${result.fluidGroup}, ${result.fluidState})`,
    ],
    [
      'Secondary Fluid Air:',
      input.secondaryFluidAir ? 'Yes (Guideline B-04)' : 'No (Vessel)',
    ],
    ['Max Allowable Pressure (PS):', `${input.psBar.toFixed(1)} bar`],
    ['Header Material:', input.headerMaterial],
    geomRow,
    ['Biggest Header Length:', `${input.headerLengthMm} mm`],
  ]);

  drawKeyValCard(margin + colW + colGap, y, 'Calculated Parameters & Conformity', [
    ['Effective DN / Di:', `${result.effectiveDnMm.toFixed(1)} mm`],
    ['Header Volume (V_H):', `${result.headerVolumeL.toFixed(3)} L`],
    ['Total Exchanger Volume (V):', `${result.vesselEvalVolumeL.toFixed(2)} L`],
    ['PS x DN:', `${result.psTimesDn.toFixed(0)} bar*mm`],
    [
      'PS x V_H / PS x V_total:',
      `${result.psTimesVh.toFixed(1)} / ${result.psTimesVTotal.toFixed(1)} bar*L`,
    ],
    [
      'B-04 Comparison:',
      `CatP ${CATEGORY_META[result.catP].shortLabel} vs CatV_H ${CATEGORY_META[result.catVHeader].shortLabel}`,
    ],
    ['Conformity Modules:', result.conformityModules.join(', ')],
  ]);

  // 4. Streamlined Compliance Summary Box (CE Marking + EN 14276-2 only)
  y += cardH + 4.5;
  const ceLine = pdfSafeText(
    `CE Marking & Conformity: ${result.ceMarkingText} - ${result.conformitySummary}`
  );
  const enLine = pdfSafeText(
    `EN 14276-2 Piping Category: ${result.en14276Rule}`
  );

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  const ceWrapped = doc.splitTextToSize(ceLine, contentW - 8) as string[];
  const enWrapped = doc.splitTextToSize(enLine, contentW - 8) as string[];
  const boxH = Math.max(16, (ceWrapped.length + enWrapped.length) * 4.2 + 7);

  doc.setFillColor(255, 255, 255);
  doc.setDrawColor(...slate200);
  doc.setLineWidth(0.35);
  doc.roundedRect(margin, y, contentW, boxH, 2, 2, 'FD');

  let textY = y + 5.2;
  doc.setTextColor(...slate900);
  ceWrapped.forEach((line, idx) => {
    doc.setFont('helvetica', idx === 0 ? 'bold' : 'normal');
    doc.text(line, margin + 4, textY);
    textY += 4.2;
  });
  textY += 1;
  enWrapped.forEach((line, idx) => {
    doc.setFont('helvetica', idx === 0 ? 'bold' : 'normal');
    doc.text(line, margin + 4, textY);
    textY += 4.2;
  });

  // 5. Active PED Annex II Diagram Card
  y += boxH + 5;
  const tableMeta = getTableMeta(result.activeTableId);
  const xValue =
    result.equipmentType === 'PIPING'
      ? result.effectiveDnMm
      : result.vesselEvalVolumeL;
  const xLabelShort = result.equipmentType === 'PIPING' ? 'DN' : 'V_total';

  const { svg, width: svgW, height: svgH } = buildAnnexGraphSvgMarkup({
    tableId: result.activeTableId,
    psBar: input.psBar,
    xValue,
    xLabelShort,
  });

  const logoTargetH = 11.5;
  const logoBottomMargin = 9;
  const logoReservedSpace = logoTargetH + logoBottomMargin + 5;
  const graphHeaderH = 9;
  const maxGraphAreaH = 297 - logoReservedSpace - y - graphHeaderH - 4;
  const aspect = svgH / svgW;
  let drawW = contentW - 6;
  let drawH = drawW * aspect;
  if (drawH > maxGraphAreaH) {
    drawH = maxGraphAreaH;
    drawW = drawH / aspect;
  }
  const graphCardH = graphHeaderH + drawH + 5;

  doc.setFillColor(255, 255, 255);
  doc.setDrawColor(...slate200);
  doc.setLineWidth(0.35);
  doc.roundedRect(margin, y, contentW, graphCardH, 2, 2, 'FD');

  doc.setFillColor(248, 250, 252);
  doc.rect(margin + 0.2, y + 0.2, contentW - 0.4, graphHeaderH, 'F');
  doc.setDrawColor(...slate200);
  doc.line(margin, y + graphHeaderH, margin + contentW, y + graphHeaderH);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9.5);
  doc.setTextColor(...navy);
  doc.text(pdfSafeText(tableMeta.title), margin + 3.5, y + 6);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(...slate600);
  const titleW = doc.getTextWidth(pdfSafeText(tableMeta.title));
  doc.text(pdfSafeText(tableMeta.shortTitle), margin + 6 + titleW, y + 6);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.2);
  doc.setTextColor(...catColors.text);
  doc.text(
    pdfSafeText(
      `Active: ${result.equipmentType === 'PIPING' ? 'Piping' : 'Vessel'}  |  ${catMeta.label}`
    ),
    pageW - margin - 3.5,
    y + 6,
    { align: 'right' }
  );

  try {
    const pngDataUrl = await rasterizeSvgToPng(svg, svgW, svgH, 3);
    const imgX = margin + (contentW - drawW) / 2;
    doc.addImage(pngDataUrl, 'PNG', imgX, y + graphHeaderH + 2.5, drawW, drawH);
  } catch (err) {
    console.warn('Could not embed Annex II PNG graph into PDF:', err);
  }

  // Embed company logo at bottom right corner & concise disclaimer at bottom left
  let reservedLogoWidth = 44;
  try {
    const logoUrl = `${import.meta.env.BASE_URL}assets/aistudio/image_86f12632.png`;
    const logoImg = await loadImageAsPngDataUrl(logoUrl);
    const logoW = logoTargetH * (logoImg.width / Math.max(1, logoImg.height));
    reservedLogoWidth = logoW;
    const logoX = pageW - margin - logoW;
    const logoY = 297 - logoBottomMargin - logoTargetH;
    doc.addImage(logoImg.dataUrl, 'PNG', logoX, logoY, logoW, logoTargetH);
  } catch (err) {
    console.warn('Could not embed bottom-right logo into PDF:', err);
  }

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(6.6);
  doc.setTextColor(100, 116, 139);
  const disclaimerMaxW = Math.max(90, contentW - reservedLogoWidth - 6);
  const disclaimerLines = doc.splitTextToSize(
    pdfSafeText(EXPORT_DISCLAIMER_TEXT),
    disclaimerMaxW
  ) as string[];
  const lineH = 2.8;
  const bottomAnchorY = 297 - logoBottomMargin;
  const startY = bottomAnchorY - (disclaimerLines.length - 1) * lineH;
  disclaimerLines.forEach((line, idx) => {
    doc.text(line, margin, startY + idx * lineH);
  });

  const arrayBuffer = doc.output('arraybuffer');
  const blob = new Blob([arrayBuffer], { type: 'application/pdf' });
  const base64 = arrayBufferToBase64(arrayBuffer);

  const refPart =
    sanitizeFilenameSegment(sapCode) ||
    sanitizeFilenameSegment(customerPartNumber) ||
    sanitizeFilenameSegment(result.application.label) ||
    'Report';
  const catPart = sanitizeFilenameSegment(catMeta.shortLabel);
  const filename = `PED_Report_${refPart}_${catPart}.pdf`;
  const file = new File([blob], filename, { type: 'application/pdf' });
  const sizeKb = Math.max(1, Math.round(blob.size / 1024));

  return { blob, file, base64, filename, sizeKb };
}

function wrapBase64(base64: string): string {
  return base64.replace(/.{1,76}/g, '$&\r\n').trimEnd();
}

function utf8ToBase64(text: string): string {
  const bytes = new TextEncoder().encode(text);
  let binary = '';
  for (let i = 0; i < bytes.length; i += 1) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

/**
 * Builds a standards-compliant RFC 5322 .eml email draft (X-Unsent: 1)
 * with the recipient, subject, UTF-8 plain-text report body, AND the
 * single-page PDF embedded as a real application/pdf MIME attachment.
 */
export function buildEmlDraftWithPdf(params: {
  to: string;
  subject: string;
  body: string;
  pdfFilename: string;
  pdfBase64: string;
}): { blob: Blob; filename: string } {
  const boundary = `----=_PED_CALC_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
  const encodedSubject = `=?UTF-8?B?${utf8ToBase64(params.subject)}?=`;
  const bodyWithNote = `${params.body}\n\nAttached: ${params.pdfFilename} (Single-page A4 PED 2014/68/EU Classification Report with Annex II diagram)`;

  const emlLines = [
    `To: ${params.to}`,
    `Subject: ${encodedSubject}`,
    'X-Unsent: 1',
    'MIME-Version: 1.0',
    `Content-Type: multipart/mixed; boundary="${boundary}"`,
    '',
    `--${boundary}`,
    'Content-Type: text/plain; charset="UTF-8"',
    'Content-Transfer-Encoding: base64',
    '',
    wrapBase64(utf8ToBase64(bodyWithNote)),
    '',
    `--${boundary}`,
    `Content-Type: application/pdf; name="${params.pdfFilename}"`,
    'Content-Transfer-Encoding: base64',
    `Content-Disposition: attachment; filename="${params.pdfFilename}"`,
    '',
    wrapBase64(params.pdfBase64),
    '',
    `--${boundary}--`,
    '',
  ];

  const emlContent = emlLines.join('\r\n');
  const blob = new Blob([emlContent], { type: 'message/rfc822' });
  const filename = params.pdfFilename.replace(/\.pdf$/i, '.eml');
  return { blob, filename };
}

export function triggerBlobDownload(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.style.display = 'none';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.setTimeout(() => URL.revokeObjectURL(url), 1500);
}
