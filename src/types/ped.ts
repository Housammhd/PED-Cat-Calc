export type FluidState = 'GAS' | 'LIQUID';
export type FluidGroup = 1 | 2;
export type HeaderMaterial = 'AL' | 'Cu' | 'Steel';
export type JointType = 'Brazed' | 'Welded';
export type EquipmentType = 'PIPING' | 'VESSEL';

export type PedCategory =
  | 'NOT_SUBMITTED'
  | 'SEP'
  | 'I'
  | 'II'
  | 'III'
  | 'IV';

export type En14276Category = 'X' | 'Y';

export type AnnexTableId = 1 | 2 | 3 | 4 | 6 | 7 | 8 | 9;

export interface ApplicationOption {
  id: string;
  label: string;
  fluidState: FluidState;
  pipingEligible: boolean;
  notes: string;
}

export interface RefrigerantOption {
  id: string;
  label: string;
  group: FluidGroup;
  safetyClass: string;
  hazardNote: string;
}

export interface AnnexJRow {
  dn: number;
  steelOdMm: number;
  typicalWallMm: number;
  approxIdMm: number;
  alCuEquivOdMm: string;
  npsInches: string;
}

export interface CalculatorInput {
  projectName: string;
  sapCode: string;
  customerPartNumber: string;
  applicationId: string;
  refrigerantId: string;
  secondaryFluidAir: boolean;
  psBar: number;
  headerMaterial: HeaderMaterial;
  // Copper geometry
  headerOdMm: number;
  headerWallMm: number;
  // Steel / Aluminium geometry
  nominalDnMm: number;
  useCustomIdOverride: boolean;
  customIdMm: number;
  // Length
  headerLengthMm: number;
  // Joints
  jointType: JointType;
  // Optional total exchanger volume override (for Vessel evaluation)
  useManualTotalVolume: boolean;
  manualTotalVolumeL: number;
}

export interface DecisionStep {
  stepNumber: number;
  title: string;
  summary: string;
  detail: string;
  status: 'pass' | 'info' | 'warning' | 'critical';
  standardRef: string;
}

export interface CalculationResult {
  // Resolved options
  application: ApplicationOption;
  refrigerant: RefrigerantOption;
  fluidState: FluidState;
  fluidGroup: FluidGroup;
  // Derived geometry
  effectiveDnMm: number;
  internalDiameterMm: number;
  headerVolumeL: number;
  autoEstimatedTotalVolumeL: number;
  vesselEvalVolumeL: number;
  psTimesDn: number;
  psTimesVh: number;
  psTimesVTotal: number;
  // Intermediate categories
  pipingTableId: AnnexTableId;
  vesselTableId: AnnexTableId;
  catP: PedCategory;
  catVHeader: PedCategory;
  catVTotal: PedCategory;
  // Guideline B-04 predominance result
  guidelineB04Applied: boolean;
  guidelineB04Outcome: string;
  equipmentType: EquipmentType;
  activeTableId: AnnexTableId;
  finalCategory: PedCategory;
  // EN 14276-2
  en14276Category: En14276Category;
  en14276Rule: string;
  // Compliance & test recommendations
  ceMarkingText: string;
  conformityModules: string[];
  conformitySummary: string;
  pressureTestTitle: string;
  pressureTestDetail: string;
  pressureTestMinBar: number;
  pressureTestAltBar: number | null;
  jointQualificationNote: string;
  // Training trace
  steps: DecisionStep[];
  validationWarnings: string[];
}

export interface SavedCalculation {
  id: string;
  savedAt: string;
  projectName: string;
  input: CalculatorInput;
  result: CalculationResult;
}

export type SharedCalculationStatus =
  | 'submitted'
  | 'reviewed'
  | 'approved'
  | 'archived';

export interface SharedDatabaseRecord {
  id: string;
  createdAt: string;
  updatedAt: string;
  projectName: string;
  submittedByUid: string;
  submittedByEmail: string;
  submittedByName: string;
  status: SharedCalculationStatus;
  adminNotes: string;
  input: CalculatorInput;
  result: CalculationResult;
}

export interface DesignerProfile {
  uid: string;
  email: string;
  displayName: string;
  role: string;
  createdAt: string;
  lastLoginAt: string;
}

export interface AppConfig {
  applications: ApplicationOption[];
  refrigerants: RefrigerantOption[];
  defaults: {
    applicationId: string;
    refrigerantId: string;
    secondaryFluidAir: boolean;
    psBar: number;
    headerMaterial: HeaderMaterial;
    headerOdMm: number;
    headerWallMm: number;
    nominalDnMm: number;
    headerLengthMm: number;
    jointType: JointType;
    autoVolumeMultiplier: number;
  };
  adminPin: string;
}

export type ActiveTab = 'calculator' | 'history' | 'reference' | 'admin';
export type GraphViewMode = 'active' | 'piping' | 'vessel' | 'side-by-side';
