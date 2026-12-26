import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  limit,
  orderBy,
  query,
  setDoc,
  writeBatch,
} from 'firebase/firestore';
import type { User } from 'firebase/auth';
import { CATEGORY_META, formatReferenceLabel } from '../data/defaults';
import {
  buildFirestoreErrorInfo,
  db,
  formatFriendlyFirebaseError,
  OperationType,
} from '../firebase';
import {
  CalculationResult,
  CalculatorInput,
  DesignerProfile,
  SavedCalculation,
  SharedDatabaseRecord,
} from '../types/ped';

function stripUndefined<T>(obj: T): T {
  return JSON.parse(JSON.stringify(obj)) as T;
}

function makeValidDocId(prefix: string): string {
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
}

// ============================================================================
// 1. CENTRAL SHARED DATABASE ("Save to Database" -> sharedCalculations/{id})
// ============================================================================
export async function submitCalculationToDatabase(
  input: CalculatorInput,
  result: CalculationResult,
  user: User | null
): Promise<{ ok: boolean; record?: SharedDatabaseRecord; error?: string }> {
  const now = new Date().toISOString();
  const id = makeValidDocId('db');
  const sapCode = (input.sapCode ?? '').replace(/\D/g, '').slice(0, 8);
  const customerPartNumber = (input.customerPartNumber ?? '').trim();
  const projectName = (
    formatReferenceLabel(sapCode, customerPartNumber, input.projectName) ||
    `${result.application.label} — ${result.refrigerant.label} (${input.psBar} bar)`
  ).slice(0, 195);

  const submittedByUid = user?.uid ?? '';
  const submittedByEmail = (user?.email ?? 'guest@anonymous').slice(0, 195);
  const submittedByName = (
    user?.displayName?.trim() ||
    (user?.email ? user.email.split('@')[0] : 'Guest Designer')
  ).slice(0, 115);

  const record: SharedDatabaseRecord = {
    id,
    createdAt: now,
    updatedAt: now,
    projectName,
    submittedByUid,
    submittedByEmail,
    submittedByName,
    status: 'submitted',
    adminNotes: '',
    input: stripUndefined({
      ...input,
      sapCode,
      customerPartNumber,
      projectName,
    }),
    result: stripUndefined(result),
  };

  try {
    await setDoc(doc(db, 'sharedCalculations', id), record);
    return { ok: true, record };
  } catch (err) {
    console.error(
      'Firestore Error:',
      JSON.stringify(
        buildFirestoreErrorInfo(err, OperationType.CREATE, `sharedCalculations/${id}`)
      )
    );
    return { ok: false, error: formatFriendlyFirebaseError(err) };
  }
}

export async function loadSharedDatabaseRecords(
  maxRecords = 500
): Promise<{ ok: boolean; records: SharedDatabaseRecord[]; error?: string }> {
  try {
    const q = query(
      collection(db, 'sharedCalculations'),
      orderBy('createdAt', 'desc'),
      limit(maxRecords)
    );
    const snaps = await getDocs(q);
    const records: SharedDatabaseRecord[] = [];
    snaps.forEach((snap) => {
      const data = snap.data() as SharedDatabaseRecord;
      if (data && data.id && data.input && data.result) {
        records.push(data);
      }
    });
    return { ok: true, records };
  } catch (err) {
    console.error(
      'Firestore Error:',
      JSON.stringify(
        buildFirestoreErrorInfo(err, OperationType.LIST, 'sharedCalculations')
      )
    );
    return { ok: false, records: [], error: formatFriendlyFirebaseError(err) };
  }
}

export async function updateSharedDatabaseRecord(
  record: SharedDatabaseRecord
): Promise<{ ok: boolean; updated?: SharedDatabaseRecord; error?: string }> {
  const updated: SharedDatabaseRecord = {
    ...record,
    projectName: record.projectName.trim().slice(0, 195) || 'Untitled Calculation',
    adminNotes: record.adminNotes.slice(0, 1950),
    submittedByName: record.submittedByName.trim().slice(0, 115),
    submittedByEmail: record.submittedByEmail.trim().slice(0, 195),
    updatedAt: new Date().toISOString(),
    input: stripUndefined(record.input),
    result: stripUndefined(record.result),
  };

  try {
    await setDoc(doc(db, 'sharedCalculations', updated.id), updated);
    return { ok: true, updated };
  } catch (err) {
    console.error(
      'Firestore Error:',
      JSON.stringify(
        buildFirestoreErrorInfo(
          err,
          OperationType.UPDATE,
          `sharedCalculations/${updated.id}`
        )
      )
    );
    return { ok: false, error: formatFriendlyFirebaseError(err) };
  }
}

export async function deleteSharedDatabaseRecord(
  id: string
): Promise<{ ok: boolean; error?: string }> {
  try {
    await deleteDoc(doc(db, 'sharedCalculations', id));
    return { ok: true };
  } catch (err) {
    console.error(
      'Firestore Error:',
      JSON.stringify(
        buildFirestoreErrorInfo(err, OperationType.DELETE, `sharedCalculations/${id}`)
      )
    );
    return { ok: false, error: formatFriendlyFirebaseError(err) };
  }
}

// ============================================================================
// 2. PRIVATE PER-USER CLOUD HISTORY (users/{uid}/history/{id})
// ============================================================================
export async function loadUserCloudHistory(
  uid: string
): Promise<{ ok: boolean; items: SavedCalculation[]; error?: string }> {
  try {
    const q = query(
      collection(db, 'users', uid, 'history'),
      orderBy('savedAt', 'desc'),
      limit(250)
    );
    const snaps = await getDocs(q);
    const items: SavedCalculation[] = [];
    snaps.forEach((snap) => {
      const data = snap.data() as SavedCalculation;
      if (data && data.id && data.input && data.result) {
        items.push(data);
      }
    });
    return { ok: true, items };
  } catch (err) {
    console.warn('Could not load private cloud history:', err);
    return { ok: false, items: [], error: formatFriendlyFirebaseError(err) };
  }
}

export async function saveUserCloudHistoryItem(
  uid: string,
  entry: SavedCalculation
): Promise<{ ok: boolean; error?: string }> {
  const safeId = entry.id.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 96);
  const payload: SavedCalculation = {
    id: safeId,
    savedAt: entry.savedAt,
    projectName: entry.projectName.slice(0, 195),
    input: stripUndefined(entry.input),
    result: stripUndefined(entry.result),
  };

  try {
    await setDoc(doc(db, 'users', uid, 'history', safeId), payload);
    return { ok: true };
  } catch (err) {
    console.error(
      'Firestore Error:',
      JSON.stringify(
        buildFirestoreErrorInfo(
          err,
          OperationType.CREATE,
          `users/${uid}/history/${safeId}`
        )
      )
    );
    return { ok: false, error: formatFriendlyFirebaseError(err) };
  }
}

export async function deleteUserCloudHistoryItem(
  uid: string,
  calcId: string
): Promise<{ ok: boolean; error?: string }> {
  try {
    await deleteDoc(doc(db, 'users', uid, 'history', calcId));
    return { ok: true };
  } catch (err) {
    return { ok: false, error: formatFriendlyFirebaseError(err) };
  }
}

export async function clearUserCloudHistory(
  uid: string,
  calcIds: string[]
): Promise<{ ok: boolean; error?: string }> {
  try {
    const chunkSize = 400;
    for (let i = 0; i < calcIds.length; i += chunkSize) {
      const batch = writeBatch(db);
      for (const id of calcIds.slice(i, i + chunkSize)) {
        batch.delete(doc(db, 'users', uid, 'history', id));
      }
      await batch.commit();
    }
    return { ok: true };
  } catch (err) {
    return { ok: false, error: formatFriendlyFirebaseError(err) };
  }
}

export async function importLocalHistoryToCloud(
  uid: string,
  localItems: SavedCalculation[]
): Promise<{ ok: boolean; importedCount: number; error?: string }> {
  if (localItems.length === 0) return { ok: true, importedCount: 0 };
  try {
    const chunkSize = 200;
    for (let i = 0; i < localItems.length; i += chunkSize) {
      const batch = writeBatch(db);
      for (const item of localItems.slice(i, i + chunkSize)) {
        const safeId = item.id.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 96);
        batch.set(doc(db, 'users', uid, 'history', safeId), {
          id: safeId,
          savedAt: item.savedAt,
          projectName: item.projectName.slice(0, 195),
          input: stripUndefined(item.input),
          result: stripUndefined(item.result),
        });
      }
      await batch.commit();
    }
    return { ok: true, importedCount: localItems.length };
  } catch (err) {
    return {
      ok: false,
      importedCount: 0,
      error: formatFriendlyFirebaseError(err),
    };
  }
}

// ============================================================================
// 3. REGISTERED DESIGNERS DIRECTORY (Admin-Only Read)
// ============================================================================
export async function loadRegisteredDesigners(
  maxUsers = 500
): Promise<{ ok: boolean; designers: DesignerProfile[]; error?: string }> {
  try {
    const q = query(
      collection(db, 'users'),
      orderBy('lastLoginAt', 'desc'),
      limit(maxUsers)
    );
    const snaps = await getDocs(q);
    const designers: DesignerProfile[] = [];
    snaps.forEach((snap) => {
      const d = snap.data() as DesignerProfile;
      if (d && d.uid && d.email) {
        designers.push(d);
      }
    });
    return { ok: true, designers };
  } catch (err) {
    return { ok: false, designers: [], error: formatFriendlyFirebaseError(err) };
  }
}

// ============================================================================
// 4. MULTI-FORMAT DATABASE EXTRACTION (CSV, Excel .xls, JSON, TSV, HTML)
// ============================================================================
export type DatabaseExportFormat = 'csv' | 'excel' | 'json' | 'tsv' | 'html';

const EXPORT_HEADERS = [
  'Record ID',
  'Submitted At',
  'Updated At',
  'Status',
  'SAP Code',
  'Customer Part Number',
  'Reference Summary',
  'Designer Name',
  'Designer Email',
  'Application',
  'Refrigerant',
  'Fluid Group',
  'Fluid State',
  'Secondary Fluid Air',
  'PS (bar)',
  'Header Material',
  'Cu OD (mm)',
  'Cu Wall (mm)',
  'Effective DN (mm)',
  'Header Length (mm)',
  'Joint Type',
  'Header Vol V_H (L)',
  'Eval Vol V_total (L)',
  'PS x DN (bar·mm)',
  'PS x V_total (bar·L)',
  'Equipment Type',
  'Annex II Table',
  'Final PED Category',
  'EN 14276-2 Cat',
  'CE Marking',
  'Conformity Modules',
  'Pressure Test (PT)',
  'Admin Notes',
];

function recordToRow(rec: SharedDatabaseRecord): (string | number)[] {
  return [
    rec.id,
    rec.createdAt,
    rec.updatedAt,
    rec.status.toUpperCase(),
    rec.input.sapCode || '',
    rec.input.customerPartNumber || '',
    rec.projectName,
    rec.submittedByName,
    rec.submittedByEmail,
    rec.result.application.label,
    rec.result.refrigerant.label,
    `Group ${rec.result.fluidGroup}`,
    rec.result.fluidState,
    rec.input.secondaryFluidAir ? 'Yes' : 'No',
    Number(rec.input.psBar.toFixed(2)),
    rec.input.headerMaterial,
    rec.input.headerMaterial === 'Cu' ? rec.input.headerOdMm : '',
    rec.input.headerMaterial === 'Cu' ? rec.input.headerWallMm : '',
    Number(rec.result.effectiveDnMm.toFixed(2)),
    rec.input.headerLengthMm,
    rec.input.jointType,
    Number(rec.result.headerVolumeL.toFixed(3)),
    Number(rec.result.vesselEvalVolumeL.toFixed(2)),
    Number(rec.result.psTimesDn.toFixed(1)),
    Number(rec.result.psTimesVTotal.toFixed(2)),
    rec.result.equipmentType,
    `Table ${rec.result.activeTableId}`,
    CATEGORY_META[rec.result.finalCategory].label,
    rec.result.en14276Category,
    rec.result.ceMarkingText,
    rec.result.conformityModules.join(' / '),
    rec.result.pressureTestTitle,
    rec.adminNotes || '',
  ];
}

function escapeXml(val: string | number): string {
  return String(val)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function triggerDownload(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.style.display = 'none';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function exportSharedDatabaseRecords(
  records: SharedDatabaseRecord[],
  format: DatabaseExportFormat
): void {
  const dateStamp = new Date().toISOString().slice(0, 10);

  if (format === 'json') {
    const blob = new Blob([JSON.stringify(records, null, 2)], {
      type: 'application/json;charset=utf-8',
    });
    triggerDownload(blob, `ped-database-${dateStamp}.json`);
    return;
  }

  const rows = records.map(recordToRow);

  if (format === 'csv') {
    const escapeCsv = (val: string | number) => {
      const str = String(val);
      if (str.includes(',') || str.includes('"') || str.includes('\n')) {
        return `"${str.replace(/"/g, '""')}"`;
      }
      return str;
    };
    const content = [
      EXPORT_HEADERS.map(escapeCsv).join(','),
      ...rows.map((r) => r.map(escapeCsv).join(',')),
    ].join('\r\n');
    // UTF-8 BOM ensures Microsoft Excel renders symbols like bar·mm cleanly
    const blob = new Blob(['\uFEFF' + content], {
      type: 'text/csv;charset=utf-8;',
    });
    triggerDownload(blob, `ped-database-${dateStamp}.csv`);
    return;
  }

  if (format === 'tsv') {
    const escapeTsv = (val: string | number) =>
      String(val).replace(/\t/g, ' ').replace(/\r?\n/g, ' ');
    const content = [
      EXPORT_HEADERS.map(escapeTsv).join('\t'),
      ...rows.map((r) => r.map(escapeTsv).join('\t')),
    ].join('\r\n');
    const blob = new Blob(['\uFEFF' + content], {
      type: 'text/tab-separated-values;charset=utf-8;',
    });
    triggerDownload(blob, `ped-database-${dateStamp}.tsv`);
    return;
  }

  if (format === 'excel') {
    // SpreadsheetML 2003 XML (.xls) — opens natively in Excel & LibreOffice with formatting & numeric cells
    const headerCells = EXPORT_HEADERS.map(
      (h) => `<Cell ss:StyleID="Header"><Data ss:Type="String">${escapeXml(h)}</Data></Cell>`
    ).join('');
    const bodyRows = rows
      .map((row) => {
        const cells = row
          .map((cell) => {
            const isNum = typeof cell === 'number' && Number.isFinite(cell);
            return `<Cell><Data ss:Type="${isNum ? 'Number' : 'String'}">${escapeXml(cell)}</Data></Cell>`;
          })
          .join('');
        return `<Row>${cells}</Row>`;
      })
      .join('\n');

    const xml = `<?xml version="1.0" encoding="UTF-8"?>
<?mso-application progid="Excel.Sheet"?>
<Workbook xmlns="urn:schemas-microsoft-com:office:spreadsheet"
  xmlns:o="urn:schemas-microsoft-com:office:office"
  xmlns:x="urn:schemas-microsoft-com:office:excel"
  xmlns:ss="urn:schemas-microsoft-com:office:spreadsheet">
  <Styles>
    <Style ss:ID="Header">
      <Font ss:Bold="1" ss:Color="#FFFFFF"/>
      <Interior ss:Color="#003366" ss:Pattern="Solid"/>
    </Style>
  </Styles>
  <Worksheet ss:Name="PED_Database">
    <Table>
      <Row>${headerCells}</Row>
      ${bodyRows}
    </Table>
  </Worksheet>
</Workbook>`;
    const blob = new Blob([xml], {
      type: 'application/vnd.ms-excel;charset=utf-8;',
    });
    triggerDownload(blob, `ped-database-${dateStamp}.xls`);
    return;
  }

  // HTML standalone printable report
  const thCells = EXPORT_HEADERS.map(
    (h) => `<th>${escapeXml(h)}</th>`
  ).join('');
  const trRows = rows
    .map(
      (row) =>
        `<tr>${row.map((c) => `<td>${escapeXml(c)}</td>`).join('')}</tr>`
    )
    .join('\n');
  const html = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <title>PED Category Calculator — Database Extract (${dateStamp})</title>
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif; margin: 24px; color: #0f172a; }
    h1 { color: #003366; font-size: 20px; margin: 0 0 4px; }
    p { color: #475569; font-size: 12px; margin: 0 0 16px; }
    table { width: 100%; border-collapse: collapse; font-size: 11px; }
    th { background: #003366; color: #ffffff; text-align: left; padding: 7px 8px; border: 1px solid #002244; white-space: nowrap; }
    td { padding: 6px 8px; border: 1px solid #cbd5e1; vertical-align: top; }
    tr:nth-child(even) td { background: #f8fafc; }
  </style>
</head>
<body>
  <h1>PED 2014/68/EU Calculation Database Extract</h1>
  <p>Exported on ${new Date().toLocaleString()} · Total records: ${records.length}</p>
  <table>
    <thead><tr>${thCells}</tr></thead>
    <tbody>${trRows}</tbody>
  </table>
</body>
</html>`;
  const blob = new Blob([html], { type: 'text/html;charset=utf-8;' });
  triggerDownload(blob, `ped-database-report-${dateStamp}.html`);
}
