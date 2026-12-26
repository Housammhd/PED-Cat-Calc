import {
  AnnexJRow,
  AppConfig,
  ApplicationOption,
  CalculatorInput,
  PedCategory,
  RefrigerantOption,
} from '../types/ped';

export const DEFAULT_APPLICATIONS: ApplicationOption[] = [
  {
    id: 'air-cooler-water-glycol',
    label: 'Air cooler Water + Glycol',
    fluidState: 'LIQUID',
    pipingEligible: true,
    notes: 'Chilled or warm water/glycol air cooler coil; eligible for PED Guideline B-04.',
  },
  {
    id: 'condenser',
    label: 'Condenser',
    fluidState: 'GAS',
    pipingEligible: true,
    notes: 'Two-phase / vapour refrigerant condensing coil; eligible for PED Guideline B-04.',
  },
  {
    id: 'evaporator',
    label: 'Evaporator',
    fluidState: 'GAS',
    pipingEligible: true,
    notes: 'Direct-expansion or pumped refrigerant evaporator coil; eligible for PED Guideline B-04.',
  },
  {
    id: 'gas-cooler',
    label: 'Gas Cooler',
    fluidState: 'GAS',
    pipingEligible: true,
    notes: 'Transcritical CO₂ / high-pressure gas cooler coil; eligible for PED Guideline B-04.',
  },
  {
    id: 'heat-pump',
    label: 'Heat Pump (Cond+Evap)',
    fluidState: 'GAS',
    pipingEligible: true,
    notes: 'Reversible heat pump condenser/evaporator coil; eligible for PED Guideline B-04.',
  },
  {
    id: 'other-applications',
    label: 'Other Applications',
    fluidState: 'GAS',
    pipingEligible: false,
    notes: 'Other non-standard heat exchanger applications; evaluated directly as Vessel under Annex II.',
  },
  {
    id: 'process-liquid-cooler',
    label: 'Process Liquid Cooler',
    fluidState: 'LIQUID',
    pipingEligible: false,
    notes: 'Industrial process liquid cooler; evaluated directly as Vessel under Annex II Tables 3–4.',
  },
];

const LEGACY_APP_ID_MAP: Record<string, string> = {
  'air-cooler-water-low': 'air-cooler-water-glycol',
  'dry-cooler-water-low': 'air-cooler-water-glycol',
  'air-cooler-water-high': 'air-cooler-water-glycol',
  'dry-cooler-water-high': 'air-cooler-water-glycol',
  'heat-pump-coil': 'heat-pump',
  'oil-cooler': 'other-applications',
};

export function normalizeApplicationId(id?: string): string {
  if (!id) return 'condenser';
  const mapped = LEGACY_APP_ID_MAP[id] ?? id;
  return DEFAULT_APPLICATIONS.some((a) => a.id === mapped) ? mapped : 'condenser';
}

export function confineApplications(): ApplicationOption[] {
  return DEFAULT_APPLICATIONS.map((a) => ({ ...a }));
}

export function formatReferenceLabel(
  sapCode?: string,
  customerPartNumber?: string,
  legacyProjectName?: string
): string {
  const sap = (sapCode ?? '').trim();
  const cpn = (customerPartNumber ?? '').trim();
  if (sap && cpn) return `SAP ${sap} — ${cpn}`;
  if (sap) return `SAP ${sap}`;
  if (cpn) return cpn;
  return (legacyProjectName ?? '').trim();
}

export const DEFAULT_REFRIGERANTS: RefrigerantOption[] = [
  // Group 1 (Flammable / Toxic)
  {
    id: 'r290',
    label: 'R290 (Propane)',
    group: 1,
    safetyClass: 'A3',
    hazardNote: 'Flammable hydrocarbon (Group 1 — Dangerous fluid)',
  },
  {
    id: 'r32',
    label: 'R32',
    group: 1,
    safetyClass: 'A2L',
    hazardNote: 'Mildly flammable HFC (Group 1 — Flammable gas)',
  },
  {
    id: 'r454b',
    label: 'R454B',
    group: 1,
    safetyClass: 'A2L',
    hazardNote: 'Mildly flammable HFO/HFC blend (Group 1)',
  },
  {
    id: 'r454c',
    label: 'R454C',
    group: 1,
    safetyClass: 'A2L',
    hazardNote: 'Mildly flammable HFO/HFC blend (Group 1)',
  },
  {
    id: 'r455a',
    label: 'R455A',
    group: 1,
    safetyClass: 'A2L',
    hazardNote: 'Mildly flammable blend (Group 1)',
  },
  {
    id: 'r1234yf',
    label: 'R1234yf',
    group: 1,
    safetyClass: 'A2L',
    hazardNote: 'Mildly flammable HFO (Group 1)',
  },
  {
    id: 'r1234ze',
    label: 'R1234ze(E)',
    group: 1,
    safetyClass: 'A2L',
    hazardNote: 'Mildly flammable HFO (Group 1)',
  },
  {
    id: 'r1270',
    label: 'R1270 (Propylene)',
    group: 1,
    safetyClass: 'A3',
    hazardNote: 'Flammable hydrocarbon (Group 1)',
  },
  {
    id: 'r717',
    label: 'R717 (Ammonia)',
    group: 1,
    safetyClass: 'B2L',
    hazardNote: 'Toxic & mildly flammable (Group 1)',
  },
  {
    id: 'r600a',
    label: 'R600a (Isobutane)',
    group: 1,
    safetyClass: 'A3',
    hazardNote: 'Flammable hydrocarbon (Group 1)',
  },
  // Group 2 (Non-flammable / Non-toxic)
  {
    id: 'r744',
    label: 'R744 (CO₂)',
    group: 2,
    safetyClass: 'A1',
    hazardNote: 'Non-flammable, non-toxic natural refrigerant (Group 2)',
  },
  {
    id: 'r134a',
    label: 'R134a',
    group: 2,
    safetyClass: 'A1',
    hazardNote: 'Non-flammable HFC (Group 2)',
  },
  {
    id: 'r410a',
    label: 'R410A',
    group: 2,
    safetyClass: 'A1',
    hazardNote: 'Non-flammable HFC blend (Group 2)',
  },
  {
    id: 'r407c',
    label: 'R407C',
    group: 2,
    safetyClass: 'A1',
    hazardNote: 'Non-flammable HFC blend (Group 2)',
  },
  {
    id: 'r404a',
    label: 'R404A',
    group: 2,
    safetyClass: 'A1',
    hazardNote: 'Non-flammable HFC blend (Group 2)',
  },
  {
    id: 'r513a',
    label: 'R513A',
    group: 2,
    safetyClass: 'A1',
    hazardNote: 'Non-flammable HFO/HFC blend (Group 2)',
  },
  {
    id: 'water',
    label: 'Water',
    group: 2,
    safetyClass: 'Non-ref.',
    hazardNote: 'Non-hazardous fluid (Group 2)',
  },
  {
    id: 'water-glycol',
    label: 'Water + Glycol (Brine)',
    group: 2,
    safetyClass: 'Non-ref.',
    hazardNote: 'Non-hazardous secondary coolant (Group 2)',
  },
  {
    id: 'thermal-oil',
    label: 'Thermal Oil',
    group: 2,
    safetyClass: 'Non-ref.',
    hazardNote: 'Non-flammable heat transfer oil (Group 2)',
  },
];

// EN 14276-1 Annex J Table J.1 — Standard Nominal Sizes (DN) for Steel & Aluminium Tubing
export const ANNEX_J_TABLE: AnnexJRow[] = [
  { dn: 6, steelOdMm: 10.2, typicalWallMm: 1.6, approxIdMm: 7.0, alCuEquivOdMm: '8.0 / 9.52', npsInches: '1/8"' },
  { dn: 8, steelOdMm: 13.5, typicalWallMm: 1.8, approxIdMm: 9.9, alCuEquivOdMm: '10.0 / 12.0', npsInches: '1/4"' },
  { dn: 10, steelOdMm: 17.2, typicalWallMm: 1.8, approxIdMm: 13.6, alCuEquivOdMm: '12.7 / 15.0', npsInches: '3/8"' },
  { dn: 15, steelOdMm: 21.3, typicalWallMm: 2.0, approxIdMm: 17.3, alCuEquivOdMm: '18.0 / 19.05', npsInches: '1/2"' },
  { dn: 20, steelOdMm: 26.9, typicalWallMm: 2.3, approxIdMm: 22.3, alCuEquivOdMm: '22.0 / 22.23', npsInches: '3/4"' },
  { dn: 25, steelOdMm: 33.7, typicalWallMm: 2.6, approxIdMm: 28.5, alCuEquivOdMm: '28.0 / 28.58', npsInches: '1"' },
  { dn: 32, steelOdMm: 42.4, typicalWallMm: 2.6, approxIdMm: 37.2, alCuEquivOdMm: '35.0 / 34.93', npsInches: '1 1/4"' },
  { dn: 40, steelOdMm: 48.3, typicalWallMm: 2.6, approxIdMm: 43.1, alCuEquivOdMm: '42.0 / 41.28', npsInches: '1 1/2"' },
  { dn: 50, steelOdMm: 60.3, typicalWallMm: 2.9, approxIdMm: 54.5, alCuEquivOdMm: '54.0 / 53.98', npsInches: '2"' },
  { dn: 65, steelOdMm: 76.1, typicalWallMm: 2.9, approxIdMm: 70.3, alCuEquivOdMm: '66.7 / 76.1', npsInches: '2 1/2"' },
  { dn: 80, steelOdMm: 88.9, typicalWallMm: 3.2, approxIdMm: 82.5, alCuEquivOdMm: '79.4 / 88.9', npsInches: '3"' },
  { dn: 100, steelOdMm: 114.3, typicalWallMm: 3.6, approxIdMm: 107.1, alCuEquivOdMm: '104.8 / 108.0', npsInches: '4"' },
  { dn: 125, steelOdMm: 139.7, typicalWallMm: 4.0, approxIdMm: 131.7, alCuEquivOdMm: '133.0', npsInches: '5"' },
  { dn: 150, steelOdMm: 168.3, typicalWallMm: 4.5, approxIdMm: 159.3, alCuEquivOdMm: '159.0', npsInches: '6"' },
  { dn: 200, steelOdMm: 219.1, typicalWallMm: 5.0, approxIdMm: 209.1, alCuEquivOdMm: '219.1', npsInches: '8"' },
  { dn: 250, steelOdMm: 273.0, typicalWallMm: 5.6, approxIdMm: 261.8, alCuEquivOdMm: '273.0', npsInches: '10"' },
  { dn: 300, steelOdMm: 323.9, typicalWallMm: 6.3, approxIdMm: 311.3, alCuEquivOdMm: '323.9', npsInches: '12"' },
  { dn: 350, steelOdMm: 355.6, typicalWallMm: 6.3, approxIdMm: 343.0, alCuEquivOdMm: '355.6', npsInches: '14"' },
  { dn: 400, steelOdMm: 406.4, typicalWallMm: 7.1, approxIdMm: 392.2, alCuEquivOdMm: '406.4', npsInches: '16"' },
];

export const DEFAULT_CONFIG: AppConfig = {
  applications: DEFAULT_APPLICATIONS,
  refrigerants: DEFAULT_REFRIGERANTS,
  defaults: {
    applicationId: 'condenser',
    refrigerantId: 'r410a',
    secondaryFluidAir: true,
    psBar: 45,
    headerMaterial: 'Cu',
    headerOdMm: 22.23,
    headerWallMm: 1.5,
    nominalDnMm: 50,
    headerLengthMm: 1200,
    jointType: 'Brazed',
    autoVolumeMultiplier: 4.5,
  },
  adminPin: 'admin123',
};

export function createDefaultInput(config: AppConfig): CalculatorInput {
  return {
    projectName: '',
    sapCode: '',
    customerPartNumber: '',
    applicationId: normalizeApplicationId(config.defaults.applicationId),
    refrigerantId: config.defaults.refrigerantId,
    secondaryFluidAir: config.defaults.secondaryFluidAir,
    psBar: config.defaults.psBar,
    headerMaterial: config.defaults.headerMaterial,
    headerOdMm: config.defaults.headerOdMm,
    headerWallMm: config.defaults.headerWallMm,
    nominalDnMm: config.defaults.nominalDnMm,
    useCustomIdOverride: false,
    customIdMm: config.defaults.nominalDnMm,
    headerLengthMm: config.defaults.headerLengthMm,
    jointType: config.defaults.jointType,
    useManualTotalVolume: false,
    manualTotalVolumeL: 10.0,
  };
}

export interface SamplePreset {
  id: string;
  label: string;
  description: string;
  patch: Partial<CalculatorInput>;
}

export const SAMPLE_PRESETS: SamplePreset[] = [
  {
    id: 'r410a-condenser-54',
    label: 'R410A Condenser (Cat I Piping)',
    description: 'PS 45 bar, Cu 54×2 mm, L 1200 mm — Table 7 Cat I',
    patch: {
      sapCode: '10452001',
      customerPartNumber: 'HX-COND-R410A-54',
      projectName: 'SAP 10452001 — HX-COND-R410A-54',
      applicationId: 'condenser',
      refrigerantId: 'r410a',
      secondaryFluidAir: true,
      psBar: 45,
      headerMaterial: 'Cu',
      headerOdMm: 54,
      headerWallMm: 2,
      headerLengthMm: 1200,
      jointType: 'Brazed',
      useManualTotalVolume: false,
    },
  },
  {
    id: 'r290-evap-cat2',
    label: 'R290 Propane Evaporator (Cat II)',
    description: 'Group 1 flammable gas, PS 28 bar, Cu 42×2 mm — Table 6',
    patch: {
      sapCode: '10290042',
      customerPartNumber: 'HX-EVAP-R290-42',
      projectName: 'SAP 10290042 — HX-EVAP-R290-42',
      applicationId: 'evaporator',
      refrigerantId: 'r290',
      secondaryFluidAir: true,
      psBar: 28,
      headerMaterial: 'Cu',
      headerOdMm: 42,
      headerWallMm: 2,
      headerLengthMm: 1500,
      jointType: 'Brazed',
      useManualTotalVolume: false,
    },
  },
  {
    id: 'co2-gas-cooler-steel',
    label: 'CO₂ Gas Cooler (Steel DN 50)',
    description: 'Transcritical R744, PS 120 bar, Steel DN 50, Welded',
    patch: {
      sapCode: '10744120',
      customerPartNumber: 'GC-CO2-DN50-120B',
      projectName: 'SAP 10744120 — GC-CO2-DN50-120B',
      applicationId: 'gas-cooler',
      refrigerantId: 'r744',
      secondaryFluidAir: true,
      psBar: 120,
      headerMaterial: 'Steel',
      nominalDnMm: 50,
      useCustomIdOverride: false,
      headerLengthMm: 1800,
      jointType: 'Welded',
      useManualTotalVolume: false,
    },
  },
  {
    id: 'water-vessel-plate',
    label: 'Brine / Non-Air Condenser (Vessel)',
    description: 'Secondary fluid Air = No → Full Vessel Table 2 evaluation',
    patch: {
      sapCode: '10410065',
      customerPartNumber: 'WC-COND-DN65-V28',
      projectName: 'SAP 10410065 — WC-COND-DN65-V28',
      applicationId: 'condenser',
      refrigerantId: 'r410a',
      secondaryFluidAir: false,
      psBar: 45,
      headerMaterial: 'Steel',
      nominalDnMm: 65,
      headerLengthMm: 1400,
      jointType: 'Welded',
      useManualTotalVolume: true,
      manualTotalVolumeL: 28,
    },
  },
];

export const CATEGORY_META: Record<
  PedCategory,
  {
    label: string;
    shortLabel: string;
    rank: number;
    pillClass: string;
    cardBorderClass: string;
    cardBgClass: string;
    titleTextClass: string;
    graphFill: string;
    graphStroke: string;
    dotColor: string;
  }
> = {
  NOT_SUBMITTED: {
    label: 'Not Submitted to PED',
    shortLabel: 'Not Submitted',
    rank: 0,
    pillClass: 'bg-slate-100 text-slate-700 border-slate-300',
    cardBorderClass: 'border-slate-300',
    cardBgClass: 'bg-slate-50/70',
    titleTextClass: 'text-slate-700',
    graphFill: '#f1f5f9',
    graphStroke: '#94a3b8',
    dotColor: '#475569',
  },
  SEP: {
    label: 'Art. 4.3 (SEP)',
    shortLabel: 'Art. 4.3',
    rank: 1,
    pillClass: 'bg-slate-100 text-slate-800 border-slate-300',
    cardBorderClass: 'border-slate-300',
    cardBgClass: 'bg-slate-50',
    titleTextClass: 'text-slate-800',
    graphFill: '#e4ecf5',
    graphStroke: '#64748b',
    dotColor: '#334155',
  },
  I: {
    label: 'Category I',
    shortLabel: 'Cat. I',
    rank: 2,
    pillClass: 'bg-emerald-50 text-emerald-800 border-emerald-300',
    cardBorderClass: 'border-emerald-400',
    cardBgClass: 'bg-emerald-50/45',
    titleTextClass: 'text-emerald-800',
    graphFill: '#dcfce7',
    graphStroke: '#15803d',
    dotColor: '#15803d',
  },
  II: {
    label: 'Category II',
    shortLabel: 'Cat. II',
    rank: 3,
    pillClass: 'bg-amber-50 text-amber-800 border-amber-300',
    cardBorderClass: 'border-amber-400',
    cardBgClass: 'bg-amber-50/50',
    titleTextClass: 'text-amber-800',
    graphFill: '#fef9c3',
    graphStroke: '#b45309',
    dotColor: '#b45309',
  },
  III: {
    label: 'Category III',
    shortLabel: 'Cat. III',
    rank: 4,
    pillClass: 'bg-orange-50 text-orange-800 border-orange-300',
    cardBorderClass: 'border-orange-400',
    cardBgClass: 'bg-orange-50/55',
    titleTextClass: 'text-orange-800',
    graphFill: '#ffedd5',
    graphStroke: '#c2410c',
    dotColor: '#c2410c',
  },
  IV: {
    label: 'Category IV',
    shortLabel: 'Cat. IV',
    rank: 5,
    pillClass: 'bg-red-50 text-red-800 border-red-300',
    cardBorderClass: 'border-red-400',
    cardBgClass: 'bg-red-50/55',
    titleTextClass: 'text-red-800',
    graphFill: '#fee2e2',
    graphStroke: '#b91c1c',
    dotColor: '#b91c1c',
  },
};

export const STORAGE_KEYS = {
  HISTORY: 'ped_calc_history_v1',
  CONFIG: 'ped_calc_config_v1',
};
