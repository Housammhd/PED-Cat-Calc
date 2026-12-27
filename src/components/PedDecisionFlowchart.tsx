import React, { useMemo, useState } from 'react';
import {
  ArrowUpRight,
  BookOpen,
  CheckCircle2,
  GitBranch,
  Info,
  RotateCcw,
} from 'lucide-react';
import { CATEGORY_META } from '../data/defaults';
import {
  AppConfig,
  CalculationResult,
  CalculatorInput,
  PedCategory,
} from '../types/ped';
import { calculatePedClassification } from '../utils/pedCalculator';
import { PedClauseFloatingWindow } from './PedClauseFloatingWindow';

interface PedDecisionFlowchartProps {
  currentInput: CalculatorInput;
  currentResult: CalculationResult;
  config: AppConfig;
  onApplyToCalculator?: (patch: Partial<CalculatorInput>) => void;
  onGoToCalculator?: () => void;
}

type FlowNodeId =
  | 'start'
  | 'scope'
  | 'not_submitted'
  | 'fluid'
  | 'geometry'
  | 'b04_eligible'
  | 'b04_compare'
  | 'eval_piping'
  | 'eval_vessel_b04'
  | 'eval_vessel_direct'
  | 'cat_SEP'
  | 'cat_I'
  | 'cat_II'
  | 'cat_III'
  | 'cat_IV'
  | 'std_en14276'
  | 'std_joints'
  | 'std_pt';

interface PreviewScenario {
  id: string;
  label: string;
  description: string;
  patch: Partial<CalculatorInput>;
}

const PREVIEW_SCENARIOS: PreviewScenario[] = [
  {
    id: 'ps-low',
    label: 'PS ≤ 0.5 bar (Not Submitted)',
    description: 'Tests PED Art. 1(1) scope exclusion branch',
    patch: {
      projectName: 'Low-Pressure Coil (0.4 bar)',
      applicationId: 'air-cooler-water-glycol',
      refrigerantId: 'water',
      secondaryFluidAir: true,
      psBar: 0.4,
      headerMaterial: 'Cu',
      headerOdMm: 22.23,
      headerWallMm: 1.5,
      headerLengthMm: 1200,
      jointType: 'Brazed',
      useManualTotalVolume: false,
    },
  },
  {
    id: 'sep-piping',
    label: 'Art. 4.3 (SEP) · Piping',
    description: 'Air = Yes, Cu DN 19.2 mm, R410A 45 bar',
    patch: {
      projectName: 'R410A Small Condenser (SEP)',
      applicationId: 'condenser',
      refrigerantId: 'r410a',
      secondaryFluidAir: true,
      psBar: 45,
      headerMaterial: 'Cu',
      headerOdMm: 22.23,
      headerWallMm: 1.5,
      headerLengthMm: 1200,
      jointType: 'Brazed',
      useManualTotalVolume: false,
    },
  },
  {
    id: 'cat1-piping',
    label: 'Category I · Piping (Table 7)',
    description: 'Air = Yes, Cu 54×2 mm (DN 50), R410A 45 bar',
    patch: {
      projectName: 'R410A Condenser 54 mm Header',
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
    id: 'cat2-gr1-piping',
    label: 'Category II · Group 1 Piping (Table 6)',
    description: 'R290 Propane (Group 1), PS 28 bar, Cu 42×2 mm',
    patch: {
      projectName: 'R290 Propane DX Evaporator',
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
    id: 'b04-vessel-predom',
    label: 'Guideline B-04 → Vessel Predominates',
    description: 'Air = Yes, CO₂ 120 bar, long Steel DN 50 header (CatV_H > CatP)',
    patch: {
      projectName: 'CO2 Transcritical Gas Cooler (Vessel Predom.)',
      applicationId: 'gas-cooler',
      refrigerantId: 'r744',
      secondaryFluidAir: true,
      psBar: 120,
      headerMaterial: 'Steel',
      nominalDnMm: 50,
      useCustomIdOverride: false,
      headerLengthMm: 2500,
      jointType: 'Welded',
      useManualTotalVolume: false,
    },
  },
  {
    id: 'direct-vessel',
    label: 'Secondary Fluid ≠ Air → Direct Vessel',
    description: 'Air = No bypasses Guideline B-04 → Vessel Table 2',
    patch: {
      projectName: 'Water-Cooled Condenser (Non-Air)',
      applicationId: 'condenser',
      refrigerantId: 'r410a',
      secondaryFluidAir: false,
      psBar: 45,
      headerMaterial: 'Steel',
      nominalDnMm: 65,
      useCustomIdOverride: false,
      headerLengthMm: 1400,
      jointType: 'Welded',
      useManualTotalVolume: true,
      manualTotalVolumeL: 28,
    },
  },
];

const OUTCOME_CATEGORIES: {
  cat: Exclude<PedCategory, 'NOT_SUBMITTED'>;
  nodeId: FlowNodeId;
  x: number;
  label: string;
  sub: string;
  activeFill: string;
  activeStroke: string;
  activeText: string;
}[] = [
  {
    cat: 'SEP',
    nodeId: 'cat_SEP',
    x: 17,
    label: 'Art. 4.3 (SEP)',
    sub: 'No CE · SEP',
    activeFill: '#f1f5f9',
    activeStroke: '#334155',
    activeText: '#1e293b',
  },
  {
    cat: 'I',
    nodeId: 'cat_I',
    x: 209,
    label: 'Category I',
    sub: 'Module A · CE',
    activeFill: '#dcfce7',
    activeStroke: '#15803d',
    activeText: '#166534',
  },
  {
    cat: 'II',
    nodeId: 'cat_II',
    x: 401,
    label: 'Category II',
    sub: 'A2 / D1 / E1 · CE+NB',
    activeFill: '#fef3c7',
    activeStroke: '#b45309',
    activeText: '#92400e',
  },
  {
    cat: 'III',
    nodeId: 'cat_III',
    x: 593,
    label: 'Category III',
    sub: 'B+D/F/E/C2, H · CE+NB',
    activeFill: '#ffedd5',
    activeStroke: '#c2410c',
    activeText: '#9a3412',
  },
  {
    cat: 'IV',
    nodeId: 'cat_IV',
    x: 785,
    label: 'Category IV',
    sub: 'B+D/F, G, H1 · CE+NB',
    activeFill: '#fee2e2',
    activeStroke: '#b91c1c',
    activeText: '#991b1b',
  },
];

function nodeToPedCategory(nodeId: FlowNodeId): PedCategory | null {
  switch (nodeId) {
    case 'not_submitted':
      return 'NOT_SUBMITTED';
    case 'cat_SEP':
      return 'SEP';
    case 'cat_I':
      return 'I';
    case 'cat_II':
      return 'II';
    case 'cat_III':
      return 'III';
    case 'cat_IV':
      return 'IV';
    default:
      return null;
  }
}

export const PedDecisionFlowchart: React.FC<PedDecisionFlowchartProps> = ({
  currentInput,
  currentResult,
  config,
  onApplyToCalculator,
  onGoToCalculator,
}) => {
  const [previewScenarioId, setPreviewScenarioId] = useState<string>('live');
  const [selectedNode, setSelectedNode] = useState<FlowNodeId | null>(null);
  const [clauseCategory, setClauseCategory] = useState<PedCategory | null>(null);

  const activeScenario = useMemo(
    () => PREVIEW_SCENARIOS.find((s) => s.id === previewScenarioId) ?? null,
    [previewScenarioId]
  );

  const evalInput: CalculatorInput = useMemo(() => {
    if (!activeScenario) return currentInput;
    return { ...currentInput, ...activeScenario.patch };
  }, [activeScenario, currentInput]);

  const evalResult: CalculationResult = useMemo(() => {
    if (!activeScenario) return currentResult;
    return calculatePedClassification(evalInput, config);
  }, [activeScenario, currentResult, evalInput, config]);

  // Determine exact active path booleans from evalResult
  const inScope = evalInput.psBar > 0.5;
  const isNotSubmitted = !inScope;
  const isB04Eligible = inScope && evalInput.secondaryFluidAir && evalResult.application.pipingEligible;
  const isDirectVessel = inScope && !isB04Eligible;
  const isPipingPath = isB04Eligible && evalResult.equipmentType === 'PIPING';
  const isB04VesselPath = isB04Eligible && evalResult.equipmentType === 'VESSEL';

  const activeEvalBranchX = isPipingPath ? 135 : isB04VesselPath ? 485 : 805;

  const activeCategoryNodeId: FlowNodeId = isNotSubmitted
    ? 'not_submitted'
    : (`cat_${evalResult.finalCategory}` as FlowNodeId);

  const activeCategoryCenterX = useMemo(() => {
    const found = OUTCOME_CATEGORIES.find((o) => o.cat === evalResult.finalCategory);
    return found ? found.x + 89 : 106;
  }, [evalResult.finalCategory]);

  const activeNodeSet = useMemo(() => {
    const set = new Set<FlowNodeId>(['start', 'scope']);
    if (isNotSubmitted) {
      set.add('not_submitted');
    } else {
      set.add('fluid');
      set.add('geometry');
      set.add('b04_eligible');
      if (isB04Eligible) {
        set.add('b04_compare');
        if (isPipingPath) set.add('eval_piping');
        if (isB04VesselPath) set.add('eval_vessel_b04');
      } else {
        set.add('eval_vessel_direct');
      }
      set.add(activeCategoryNodeId);
    }
    set.add('std_en14276');
    set.add('std_joints');
    set.add('std_pt');
    return set;
  }, [
    isNotSubmitted,
    isB04Eligible,
    isPipingPath,
    isB04VesselPath,
    activeCategoryNodeId,
  ]);

  // Default focused node in inspector follows the final outcome if user hasn't clicked a specific node
  const focusedNode: FlowNodeId = selectedNode ?? activeCategoryNodeId;

  const inspectorInfo = useMemo(() => {
    const onActivePath = activeNodeSet.has(focusedNode);
    const catMeta = CATEGORY_META[evalResult.finalCategory];

    const map: Record<
      FlowNodeId,
      {
        title: string;
        standardRef: string;
        liveEvaluation: string;
        ruleExplanation: string;
        metrics?: { label: string; value: string }[];
      }
    > = {
      start: {
        title: 'Design Input Parameters',
        standardRef: 'PED 2014/68/EU Design Basis',
        liveEvaluation: `${evalResult.application.label} · ${evalResult.refrigerant.label} · PS = ${evalInput.psBar} bar`,
        ruleExplanation:
          'Classification begins with the heat exchanger application (fluid phase), primary refrigerant (fluid group), secondary fluid medium (Air vs. Non-Air), maximum allowable pressure PS, largest header geometry, and permanent joint type.',
        metrics: [
          { label: 'Max Pressure PS', value: `${evalInput.psBar.toFixed(1)} bar` },
          { label: 'Header Material', value: evalInput.headerMaterial },
          { label: 'Secondary Air', value: evalInput.secondaryFluidAir ? 'Yes (Air)' : 'No (Non-Air)' },
          { label: 'Joints', value: evalInput.jointType },
        ],
      },
      scope: {
        title: 'PED Scope Threshold Check (PS > 0.5 bar)',
        standardRef: 'PED 2014/68/EU — Article 1(1)',
        liveEvaluation: inScope
          ? `PS = ${evalInput.psBar.toFixed(1)} bar > 0.5 bar → Inside PED scope (YES branch)`
          : `PS = ${evalInput.psBar.toFixed(1)} bar ≤ 0.5 bar → Outside PED scope (NO branch)`,
        ruleExplanation:
          'Article 1(1) states that Directive 2014/68/EU applies only to pressure equipment and assemblies with a maximum allowable pressure PS greater than 0.5 bar gauge.',
        metrics: [
          { label: 'Current PS', value: `${evalInput.psBar.toFixed(2)} bar` },
          { label: 'Threshold', value: '> 0.5 bar' },
        ],
      },
      not_submitted: {
        title: 'Not Submitted to PED',
        standardRef: 'PED 2014/68/EU — Article 1(1)',
        liveEvaluation: isNotSubmitted
          ? `Active outcome: PS = ${evalInput.psBar.toFixed(2)} bar ≤ 0.5 bar.`
          : `Not taken: current PS (${evalInput.psBar.toFixed(1)} bar) exceeds 0.5 bar.`,
        ruleExplanation:
          'Equipment operating at or below 0.5 bar gauge falls outside PED 2014/68/EU and must not carry CE marking under PED. Standard manufacturer leak verification applies.',
      },
      fluid: {
        title: 'Fluid Group & Physical State Mapping',
        standardRef: 'PED 2014/68/EU Art. 13 · EN 378-2 Table B.1',
        liveEvaluation: `Fluid Group ${evalResult.fluidGroup} (${evalResult.refrigerant.safetyClass}) · State: ${evalResult.fluidState} → Vessel Table ${evalResult.vesselTableId} / Piping Table ${evalResult.pipingTableId}`,
        ruleExplanation:
          'PED Article 13 divides fluids into Group 1 (flammable/toxic dangerous fluids: A2L, A2, A3, B classes) and Group 2 (all other fluids: A1, water, brine, oil). Liquids with vapour pressure > 0.5 bar above atmospheric at TS (e.g. water/glycol > 110°C) are classified as GAS.',
        metrics: [
          { label: 'Fluid Group', value: `Group ${evalResult.fluidGroup}` },
          { label: 'Physical State', value: evalResult.fluidState },
          { label: 'Piping Chart', value: `Annex II Table ${evalResult.pipingTableId}` },
          { label: 'Vessel Chart', value: `Annex II Table ${evalResult.vesselTableId}` },
        ],
      },
      geometry: {
        title: 'Header Geometry, DN & Internal Volume',
        standardRef:
          evalInput.headerMaterial === 'Cu'
            ? 'PED Art. 2(11) — Copper Header DN = OD − 2t'
            : 'EN 14276-1 Annex J — Table J.1 Nominal Size DN',
        liveEvaluation:
          evalInput.headerMaterial === 'Cu'
            ? `Cu: DN = ${evalInput.headerOdMm} − 2×${evalInput.headerWallMm} = ${evalResult.effectiveDnMm.toFixed(1)} mm · V_H = ${evalResult.headerVolumeL.toFixed(3)} L`
            : `${evalInput.headerMaterial}: Annex J DN = ${evalResult.effectiveDnMm.toFixed(1)} mm (Di = ${evalResult.internalDiameterMm.toFixed(1)} mm) · V_H = ${evalResult.headerVolumeL.toFixed(3)} L`,
        ruleExplanation:
          'Copper headers derive DN from internal diameter (OD − 2t). Steel and Aluminium headers use EN 14276-1 Annex J Table J.1 nominal sizes. Header volume V_H = (π · Di² / 4) · L × 10⁻⁶ is used for the Guideline B-04 vessel check, while V_total is used when classified as a Vessel.',
        metrics: [
          { label: 'Effective DN', value: `${evalResult.effectiveDnMm.toFixed(1)} mm` },
          { label: 'Header Vol. V_H', value: `${evalResult.headerVolumeL.toFixed(3)} L` },
          { label: 'Total Vol. V', value: `${evalResult.vesselEvalVolumeL.toFixed(2)} L` },
          { label: 'PS × DN', value: `${evalResult.psTimesDn.toFixed(0)} bar·mm` },
        ],
      },
      b04_eligible: {
        title: 'Guideline B-04 Air-Cooled Coil Eligibility',
        standardRef: 'PED Guideline B-04 · EN 378-2 Table B.2',
        liveEvaluation: isB04Eligible
          ? `YES — Secondary fluid is Air and "${evalResult.application.label}" is piping-eligible.`
          : `NO — ${
              !evalInput.secondaryFluidAir
                ? 'Secondary fluid is NOT Air'
                : `Application "${evalResult.application.label}" is evaluated directly as Vessel`
            }.`,
        ruleExplanation:
          'Under PED Guideline B-04 (and EN 378-2 Table B.2), finned-tube heat exchangers designed to heat or cool air (condensers, evaporators, gas coolers, dry coolers, air coolers) are eligible for the Piping vs. Vessel predominance test. Non-air exchangers (e.g. water-cooled or oil coolers) must be evaluated directly as Vessels.',
      },
      b04_compare: {
        title: 'Guideline B-04 Predominance Comparison',
        standardRef: 'PED Guideline B-04 — Piping vs. Header Vessel',
        liveEvaluation: `CatP = ${CATEGORY_META[evalResult.catP].shortLabel} (Table ${evalResult.pipingTableId}) vs. CatV_header = ${CATEGORY_META[evalResult.catVHeader].shortLabel} (Table ${evalResult.vesselTableId}) → ${
          isPipingPath ? 'CatP ≥ CatV_H (PIPING)' : 'CatV_H > CatP (VESSEL)'
        }`,
        ruleExplanation:
          'Compare the Piping category of the largest header (Annex II Tables 6–9 using DN) against the Vessel category of the largest header alone (Annex II Tables 1–4 using header volume V_H). If CatP ≥ CatV_header, piping hazard predominates; if CatV_header > CatP, vessel hazard predominates and the entire exchanger is classified as a Vessel.',
        metrics: [
          { label: 'CatP (Header DN)', value: CATEGORY_META[evalResult.catP].label },
          { label: 'CatV_H (Header V_H)', value: CATEGORY_META[evalResult.catVHeader].label },
          { label: 'PS × V_H', value: `${evalResult.psTimesVh.toFixed(1)} bar·L` },
          { label: 'Outcome', value: isPipingPath ? 'PIPING' : 'VESSEL' },
        ],
      },
      eval_piping: {
        title: 'Piping Classification (Guideline B-04)',
        standardRef: `PED 2014/68/EU Annex II — Table ${evalResult.pipingTableId}`,
        liveEvaluation: isPipingPath
          ? `Active branch: Annex II Table ${evalResult.pipingTableId} at PS = ${evalInput.psBar} bar, DN = ${evalResult.effectiveDnMm.toFixed(1)} mm → ${CATEGORY_META[evalResult.catP].label}`
          : `Alternative branch (not active): Table ${evalResult.pipingTableId} yields ${CATEGORY_META[evalResult.catP].label}.`,
        ruleExplanation:
          'Because CatP ≥ CatV_header for this air-cooled coil, the heat exchanger is classified as Piping using Annex II Tables 6–9 with PS and header DN (PS × DN).',
      },
      eval_vessel_b04: {
        title: 'Vessel Classification (B-04 Header Predominance)',
        standardRef: `PED 2014/68/EU Annex II — Table ${evalResult.vesselTableId}`,
        liveEvaluation: isB04VesselPath
          ? `Active branch: CatV_header exceeded CatP → evaluated on Total Volume V = ${evalResult.vesselEvalVolumeL.toFixed(2)} L (Table ${evalResult.vesselTableId}) → ${CATEGORY_META[evalResult.catVTotal].label}`
          : `Alternative branch (not active): Total Volume V = ${evalResult.vesselEvalVolumeL.toFixed(2)} L would give ${CATEGORY_META[evalResult.catVTotal].label}.`,
        ruleExplanation:
          'When the largest header evaluated as a vessel produces a higher hazard category than when evaluated as piping (CatV_header > CatP), the whole heat exchanger is classified as a Pressure Vessel using its total internal volume V_total.',
      },
      eval_vessel_direct: {
        title: 'Direct Pressure Vessel Classification',
        standardRef: `PED 2014/68/EU Annex II — Table ${evalResult.vesselTableId}`,
        liveEvaluation: isDirectVessel
          ? `Active branch: Annex II Table ${evalResult.vesselTableId} at PS = ${evalInput.psBar} bar, V_total = ${evalResult.vesselEvalVolumeL.toFixed(2)} L → ${CATEGORY_META[evalResult.catVTotal].label}`
          : `Alternative branch (not active): Applies when Secondary Fluid ≠ Air or application is not piping-eligible.`,
        ruleExplanation:
          'Heat exchangers where the secondary fluid is not air (e.g., water/brine cooled, plate, shell-and-tube, or oil coolers) do not qualify for Guideline B-04 piping classification and are evaluated directly as Vessels on Annex II Tables 1–4 using total volume V_total.',
      },
      cat_SEP: {
        title: 'Art. 4.3 (SEP) — Sound Engineering Practice',
        standardRef: 'PED 2014/68/EU — Article 4(3)',
        liveEvaluation:
          evalResult.finalCategory === 'SEP'
            ? `Active final result (${evalResult.equipmentType}, Annex II Table ${evalResult.activeTableId}).`
            : `Not active — current result is ${catMeta.label}.`,
        ruleExplanation:
          'Equipment at or below Annex II Category I thresholds must be designed and manufactured according to Sound Engineering Practice (SEP) of a Member State, accompanied by adequate instructions, and shall NOT bear CE marking under PED.',
      },
      cat_I: {
        title: 'PED Category I',
        standardRef: 'PED 2014/68/EU — Art. 14(2)(a) · Module A',
        liveEvaluation:
          evalResult.finalCategory === 'I'
            ? `Active final result (${evalResult.equipmentType}, Annex II Table ${evalResult.activeTableId}).`
            : `Not active — current result is ${catMeta.label}.`,
        ruleExplanation:
          'Category I requires Essential Safety Requirements (Annex I), Module A (Internal Production Control), EU Declaration of Conformity, and CE marking by manufacturer self-declaration (no Notified Body number).',
      },
      cat_II: {
        title: 'PED Category II',
        standardRef: 'PED 2014/68/EU — Art. 14(2)(b) · Modules A2 / D1 / E1',
        liveEvaluation:
          evalResult.finalCategory === 'II'
            ? `Active final result (${evalResult.equipmentType}, Annex II Table ${evalResult.activeTableId}).`
            : `Not active — current result is ${catMeta.label}.`,
        ruleExplanation:
          'Category II requires Notified Body involvement (Modules A2, D1, or E1), CE marking followed by the Notified Body ID number, and third-party approval of permanent joining procedures and personnel (Annex I §3.1.2).',
      },
      cat_III: {
        title: 'PED Category III',
        standardRef: 'PED 2014/68/EU — Art. 14(2)(c) · Modules B+D / B+F / B+E / B+C2 / H',
        liveEvaluation:
          evalResult.finalCategory === 'III'
            ? `Active final result (${evalResult.equipmentType}, Annex II Table ${evalResult.activeTableId}).`
            : `Not active — current result is ${catMeta.label}.`,
        ruleExplanation:
          'Category III requires EU-type examination + production control or Full QA (Module H), CE + Notified Body number, third-party approved permanent joining, and RTPO-approved NDT personnel (Annex I §3.1.3).',
      },
      cat_IV: {
        title: 'PED Category IV',
        standardRef: 'PED 2014/68/EU — Art. 14(2)(d) · Modules B+D / B+F / G / H1',
        liveEvaluation:
          evalResult.finalCategory === 'IV'
            ? `Active final result (${evalResult.equipmentType}, Annex II Table ${evalResult.activeTableId}).`
            : `Not active — current result is ${catMeta.label}.`,
        ruleExplanation:
          'Highest PED hazard category: requires Modules B (production) + D/F, Unit Verification (G), or Full QA with Design Examination (H1), CE + Notified Body number, approved joining, and RTPO-approved NDT personnel.',
      },
      std_en14276: {
        title: `EN 14276-2 Table 2 — Category ${evalResult.en14276Category}`,
        standardRef: 'EN 14276-2 Table 2 (Piping Category X / Y)',
        liveEvaluation: evalResult.en14276Rule,
        ruleExplanation:
          'EN 14276-2 Table 2 classifies refrigerating system piping into Category X (standard design/inspection requirements) or Category Y (enhanced design documentation, traceability, and inspection) based on Fluid Group, PS, and DN.',
      },
      std_joints: {
        title: `Permanent Joints — ${evalInput.jointType}`,
        standardRef:
          evalInput.jointType === 'Brazed'
            ? 'PED Annex I §3.1.2 · EN ISO 13585 / EN 13134'
            : 'PED Annex I §3.1.2 · EN ISO 9606 / EN ISO 15614',
        liveEvaluation: evalResult.jointQualificationNote,
        ruleExplanation:
          'In Categories II, III, and IV, permanent joining procedures and operators (brazing or welding) for pressure-bearing parts must be approved by a Notified Body or Recognised Third-Party Organisation (RTPO).',
      },
      std_pt: {
        title: 'Strength Pressure Test Recommendation (PT)',
        standardRef: 'PED Annex I §7.4 · EN 378-2 Annex B',
        liveEvaluation: evalResult.pressureTestTitle,
        ruleExplanation: evalResult.pressureTestDetail,
      },
    };

    return {
      ...map[focusedNode],
      onActivePath,
      pedClauseCategory: nodeToPedCategory(focusedNode),
    };
  }, [
    activeNodeSet,
    focusedNode,
    evalInput,
    evalResult,
    inScope,
    isNotSubmitted,
    isB04Eligible,
    isPipingPath,
    isB04VesselPath,
    isDirectVessel,
  ]);

  // SVG stroke helpers
  const activeStroke = '#003366';
  const inactiveStroke = '#cbd5e1';

  const edgeStyle = (active: boolean) => ({
    stroke: active ? activeStroke : inactiveStroke,
    strokeWidth: active ? 2.6 : 1.5,
    strokeDasharray: active ? undefined : '5 4',
    markerEnd: active ? 'url(#arrow-active)' : 'url(#arrow-inactive)',
  });

  const nodeBoxProps = (nodeId: FlowNodeId, customActive?: { fill: string; stroke: string }) => {
    const active = activeNodeSet.has(nodeId);
    const selected = focusedNode === nodeId;
    return {
      fill: active ? customActive?.fill ?? '#eef4fb' : '#ffffff',
      stroke: selected
        ? '#1d4ed8'
        : active
        ? customActive?.stroke ?? '#003366'
        : '#cbd5e1',
      strokeWidth: selected ? 3 : active ? 2.2 : 1.3,
      opacity: active || selected ? 1 : 0.58,
    };
  };

  return (
    <div className="space-y-4">
      {/* Top Toolbar: Live Calculator Sync + Optional Training Scenario Previewer */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-200">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <GitBranch className="w-4 h-4 text-[#003366] shrink-0" />
            <h2 className="text-sm font-bold text-slate-900">
              Interactive PED 2014/68/EU Classification Decision Tree Flowchart
            </h2>
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            Active decision path is highlighted live from your current parameters. Click any node to inspect the governing clause from PED 2014/68/EU, Guideline B-04, EN 14276-1/2, or EN 378-2.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
          <label htmlFor="flowchart-scenario-select" className="text-xs font-medium text-slate-600">
            Path Source:
          </label>
          <select
            id="flowchart-scenario-select"
            value={previewScenarioId}
            onChange={(e) => {
              setPreviewScenarioId(e.target.value);
              setSelectedNode(null);
            }}
            className="w-full sm:w-auto max-w-full min-h-[40px] px-2.5 py-1.5 text-xs font-semibold bg-white border border-[#003366]/60 rounded-md text-[#003366] focus:outline-none focus:ring-2 focus:ring-[#003366] cursor-pointer"
          >
            <option value="live">
              Live Calculator Inputs ({CATEGORY_META[currentResult.finalCategory].shortLabel} ·{' '}
              {currentResult.equipmentType})
            </option>
            <optgroup label="Preview Standard Decision Branches">
              {PREVIEW_SCENARIOS.map((s) => (
                <option key={s.id} value={s.id}>
                  Preview: {s.label}
                </option>
              ))}
            </optgroup>
          </select>

          {activeScenario ? (
            <>
              {onApplyToCalculator && (
                <button
                  type="button"
                  onClick={() => {
                    onApplyToCalculator(activeScenario.patch);
                    setPreviewScenarioId('live');
                  }}
                  className="inline-flex items-center justify-center gap-1 px-3 py-1.5 min-h-[40px] text-xs font-semibold text-white bg-[#003366] hover:bg-[#0b3d70] rounded-md transition-colors whitespace-nowrap cursor-pointer"
                >
                  <ArrowUpRight className="w-3.5 h-3.5" />
                  Apply to Calculator
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  setPreviewScenarioId('live');
                  setSelectedNode(null);
                }}
                className="inline-flex items-center justify-center gap-1 px-3 py-1.5 min-h-[40px] text-xs font-medium text-slate-600 bg-white border border-slate-300 hover:bg-slate-50 rounded-md transition-colors whitespace-nowrap cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Back to Live
              </button>
            </>
          ) : (
            onGoToCalculator && (
              <button
                type="button"
                onClick={onGoToCalculator}
                className="inline-flex items-center justify-center gap-1 px-3 py-1.5 min-h-[40px] text-xs font-semibold text-[#003366] bg-[#e6eef7] hover:bg-[#003366] hover:text-white rounded-md transition-colors whitespace-nowrap cursor-pointer"
              >
                <ArrowUpRight className="w-3.5 h-3.5" />
                Edit Inputs
              </button>
            )
          )}
        </div>
      </div>

      {/* Live Path Summary Strip (unboxed clean metadata) */}
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1.5 px-3.5 py-2.5 bg-[#f8fafc] border border-slate-200 rounded-lg text-xs">
        <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-slate-600">
          <span className="font-semibold text-[#003366]">
            {activeScenario ? `Previewing: ${activeScenario.label}` : 'Active Calculator Path'}
          </span>
          <span aria-hidden="true">·</span>
          <span className="font-mono tabular-nums">
            PS = <strong className="text-slate-900">{evalInput.psBar} bar</strong>
          </span>
          <span aria-hidden="true">·</span>
          <span>
            Gr.{evalResult.fluidGroup} {evalResult.fluidState}
          </span>
          <span aria-hidden="true">·</span>
          <span>Air: {evalInput.secondaryFluidAir ? 'Yes' : 'No'}</span>
          <span aria-hidden="true">·</span>
          <span className="font-mono tabular-nums">
            DN {evalResult.effectiveDnMm.toFixed(1)} mm · V_H {evalResult.headerVolumeL.toFixed(2)} L
          </span>
        </div>
        <div className="flex items-center gap-2 font-mono tabular-nums">
          <span className={`font-bold ${CATEGORY_META[evalResult.finalCategory].titleTextClass}`}>
            {CATEGORY_META[evalResult.finalCategory].label}
          </span>
          <span className="text-slate-400">·</span>
          <span className="text-[#003366] font-semibold">
            {evalResult.equipmentType} (Table {evalResult.activeTableId})
          </span>
        </div>
      </div>

      {/* Main Split: 8-Col Visual Flowchart + 4-Col Interactive Node Inspector */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
        {/* SVG FLOWCHART DIAGRAM */}
        <div className="xl:col-span-8 bg-[#fafcfe] border border-slate-200 rounded-xl p-3 overflow-x-auto">
          <div className="flex flex-wrap items-center justify-between gap-2 px-1 pb-2 text-[11px] text-slate-500">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
              <span className="inline-flex items-center gap-1.5">
                <span className="w-5 h-0.5 bg-[#003366] inline-block" />
                Active Decision Path
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-5 h-0.5 border-t-2 border-dashed border-slate-300 inline-block" />
                Alternative Path
              </span>
            </div>
            <span className="hidden sm:inline">Click any node to inspect governing clause</span>
            <span className="sm:hidden text-[#003366] font-medium">
              Swipe diagram left/right · Tap any node
            </span>
          </div>

          <svg
            viewBox="0 0 980 946"
            className="w-full min-w-[680px] h-auto block select-none"
            role="img"
            aria-label="Interactive PED 2014/68/EU classification decision tree flowchart"
          >
            <defs>
              <pattern
                id="flowchart-dot-grid"
                width="24"
                height="24"
                patternUnits="userSpaceOnUse"
              >
                <circle cx="2" cy="2" r="1" fill="#e2e8f0" />
              </pattern>
              <marker
                id="arrow-active"
                viewBox="0 0 10 10"
                refX="8.5"
                refY="5"
                markerWidth="6.5"
                markerHeight="6.5"
                orient="auto-start-reverse"
              >
                <path d="M 0 1 L 9 5 L 0 9 z" fill="#003366" />
              </marker>
              <marker
                id="arrow-inactive"
                viewBox="0 0 10 10"
                refX="8.5"
                refY="5"
                markerWidth="6"
                markerHeight="6"
                orient="auto-start-reverse"
              >
                <path d="M 0 1 L 9 5 L 0 9 z" fill="#cbd5e1" />
              </marker>
            </defs>

            {/* Subtle CAD Dot Grid */}
            <rect width="980" height="946" fill="url(#flowchart-dot-grid)" rx="8" />

            {/* ================= CONNECTING EDGES ================= */}
            {/* Start -> Scope */}
            <line x1="490" y1="86" x2="490" y2="128" {...edgeStyle(true)} />

            {/* Scope -> NO -> Not Submitted */}
            <line x1="360" y1="176" x2="254" y2="176" {...edgeStyle(isNotSubmitted)} />
            <rect x="273" y="154" width="70" height="18" rx="4" fill={isNotSubmitted ? '#334155' : '#f1f5f9'} />
            <text
              x="308"
              y="166"
              textAnchor="middle"
              fontSize="10"
              fontWeight="700"
              fill={isNotSubmitted ? '#ffffff' : '#64748b'}
            >
              NO ≤ 0.5
            </text>

            {/* Scope -> YES -> Bus to Fluid & Geometry */}
            <path
              d="M 490 222 L 490 246 L 260 246 L 260 264"
              fill="none"
              {...edgeStyle(inScope)}
            />
            <path
              d="M 490 222 L 490 246 L 720 246 L 720 264"
              fill="none"
              {...edgeStyle(inScope)}
            />
            <rect x="454" y="226" width="72" height="17" rx="4" fill={inScope ? '#003366' : '#f1f5f9'} />
            <text
              x="490"
              y="238"
              textAnchor="middle"
              fontSize="10"
              fontWeight="700"
              fill={inScope ? '#ffffff' : '#64748b'}
            >
              YES &gt; 0.5
            </text>

            {/* Fluid & Geometry -> Merge Bus -> B-04 Eligibility */}
            <path
              d="M 260 352 L 260 374 L 490 374 L 490 394"
              fill="none"
              {...edgeStyle(inScope)}
            />
            <path
              d="M 720 352 L 720 374 L 490 374"
              fill="none"
              stroke={inScope ? activeStroke : inactiveStroke}
              strokeWidth={inScope ? 2.6 : 1.5}
              strokeDasharray={inScope ? undefined : '5 4'}
            />

            {/* B-04 Eligibility -> YES -> B-04 Compare Diamond */}
            <path
              d="M 332 442 L 310 442 L 310 492"
              fill="none"
              {...edgeStyle(isB04Eligible)}
            />
            <rect x="236" y="424" width="68" height="18" rx="4" fill={isB04Eligible ? '#003366' : '#f1f5f9'} />
            <text
              x="270"
              y="436"
              textAnchor="middle"
              fontSize="10"
              fontWeight="700"
              fill={isB04Eligible ? '#ffffff' : '#64748b'}
            >
              YES (Air)
            </text>

            {/* B-04 Eligibility -> NO -> Direct Vessel */}
            <path
              d="M 648 442 L 805 442 L 805 620"
              fill="none"
              {...edgeStyle(isDirectVessel)}
            />
            <rect x="668" y="423" width="122" height="18" rx="4" fill={isDirectVessel ? '#b45309' : '#f1f5f9'} />
            <text
              x="729"
              y="435"
              textAnchor="middle"
              fontSize="10"
              fontWeight="700"
              fill={isDirectVessel ? '#ffffff' : '#64748b'}
            >
              NO (Non-Air / Vessel)
            </text>

            {/* B-04 Compare -> YES -> Piping */}
            <path
              d="M 172 540 L 135 540 L 135 620"
              fill="none"
              {...edgeStyle(isPipingPath)}
            />
            <rect x="66" y="556" width="62" height="18" rx="4" fill={isPipingPath ? '#15803d' : '#f1f5f9'} />
            <text
              x="97"
              y="568"
              textAnchor="middle"
              fontSize="10"
              fontWeight="700"
              fill={isPipingPath ? '#ffffff' : '#64748b'}
            >
              YES ≥
            </text>

            {/* B-04 Compare -> NO -> Vessel Predominates */}
            <path
              d="M 448 540 L 485 540 L 485 620"
              fill="none"
              {...edgeStyle(isB04VesselPath)}
            />
            <rect x="492" y="556" width="76" height="18" rx="4" fill={isB04VesselPath ? '#b45309' : '#f1f5f9'} />
            <text
              x="530"
              y="568"
              textAnchor="middle"
              fontSize="10"
              fontWeight="700"
              fill={isB04VesselPath ? '#ffffff' : '#64748b'}
            >
              NO (V_H &gt;)
            </text>

            {/* Evaluation Row -> Final PED Category Bus */}
            {/* Inactive reference lines from all 3 eval boxes to bus y=718 */}
            {[135, 485, 805].map((bx) => (
              <line
                key={bx}
                x1={bx}
                y1="700"
                x2={bx}
                y2="718"
                stroke={inScope && bx === activeEvalBranchX ? activeStroke : inactiveStroke}
                strokeWidth={inScope && bx === activeEvalBranchX ? 2.6 : 1.3}
                strokeDasharray={inScope && bx === activeEvalBranchX ? undefined : '4 4'}
              />
            ))}
            {/* Horizontal distribution bus */}
            <line
              x1="106"
              y1="718"
              x2="874"
              y2="718"
              stroke={inactiveStroke}
              strokeWidth="1.3"
              strokeDasharray="4 4"
            />
            {/* Inactive drops to each category */}
            {OUTCOME_CATEGORIES.map((o) => {
              const cx = o.x + 89;
              const isActiveOutcome = inScope && o.cat === evalResult.finalCategory;
              return (
                <line
                  key={o.cat}
                  x1={cx}
                  y1="718"
                  x2={cx}
                  y2="736"
                  {...edgeStyle(isActiveOutcome)}
                />
              );
            })}
            {/* Highlighted active segment along the y=718 bus */}
            {inScope && (
              <path
                d={`M ${activeEvalBranchX} 700 L ${activeEvalBranchX} 718 L ${activeCategoryCenterX} 718 L ${activeCategoryCenterX} 736`}
                fill="none"
                {...edgeStyle(true)}
              />
            )}

            {/* Final Outcome -> Downstream Standards Bus (y=834) */}
            {inScope ? (
              <>
                <line
                  x1={activeCategoryCenterX}
                  y1="814"
                  x2={activeCategoryCenterX}
                  y2="834"
                  stroke={activeStroke}
                  strokeWidth="2.4"
                />
                <line x1="169" y1="834" x2="811" y2="834" stroke={activeStroke} strokeWidth="2.4" />
                {[169, 490, 811].map((sx) => (
                  <line key={sx} x1={sx} y1="834" x2={sx} y2="852" {...edgeStyle(true)} />
                ))}
              </>
            ) : (
              <>
                <path
                  d="M 135 220 L 135 246 L 10 246 L 10 834 L 811 834"
                  fill="none"
                  stroke={activeStroke}
                  strokeWidth="2.2"
                  strokeDasharray="6 3"
                />
                {[169, 490, 811].map((sx) => (
                  <line key={sx} x1={sx} y1="834" x2={sx} y2="852" {...edgeStyle(true)} />
                ))}
              </>
            )}

            {/* ================= FLOWCHART NODES ================= */}

            {/* 1. START NODE */}
            <g
              onClick={() => setSelectedNode('start')}
              className="cursor-pointer"
              role="button"
              tabIndex={0}
              onKeyDown={(e) => e.key === 'Enter' && setSelectedNode('start')}
            >
              <rect x="215" y="16" width="550" height="70" rx="10" {...nodeBoxProps('start', { fill: '#003366', stroke: '#002244' })} />
              <text x="490" y="38" textAnchor="middle" fontSize="11" fontWeight="700" fill="#bfdbfe">
                START · HEAT EXCHANGER DESIGN PARAMETERS
              </text>
              <text x="490" y="57" textAnchor="middle" fontSize="12.5" fontWeight="700" fill="#ffffff">
                {evalResult.application.label} · {evalResult.refrigerant.label}
              </text>
              <text x="490" y="74" textAnchor="middle" fontSize="11" fontFamily="IBM Plex Mono, monospace" fill="#e2e8f0">
                PS = {evalInput.psBar} bar · {evalInput.headerMaterial} · Air ={' '}
                {evalInput.secondaryFluidAir ? 'Yes' : 'No'} · {evalInput.jointType}
              </text>
            </g>

            {/* 2. SCOPE DIAMOND (PS > 0.5 bar?) */}
            <g
              onClick={() => setSelectedNode('scope')}
              className="cursor-pointer"
              role="button"
              tabIndex={0}
              onKeyDown={(e) => e.key === 'Enter' && setSelectedNode('scope')}
            >
              <polygon
                points="490,132 620,176 490,220 360,176"
                {...nodeBoxProps('scope', { fill: '#eef4fb', stroke: '#003366' })}
              />
              <text x="490" y="165" textAnchor="middle" fontSize="10" fontWeight="600" fill="#475569">
                PED Art. 1(1)
              </text>
              <text x="490" y="181" textAnchor="middle" fontSize="13" fontWeight="700" fill="#003366">
                PS &gt; 0.5 bar?
              </text>
              <text x="490" y="197" textAnchor="middle" fontSize="10.5" fontFamily="IBM Plex Mono, monospace" fill="#334155">
                PS = {evalInput.psBar.toFixed(1)} bar
              </text>
            </g>

            {/* 2B. NOT SUBMITTED TERMINAL NODE */}
            <g
              onClick={() => setSelectedNode('not_submitted')}
              className="cursor-pointer"
              role="button"
              tabIndex={0}
              onKeyDown={(e) => e.key === 'Enter' && setSelectedNode('not_submitted')}
            >
              <rect
                x="22"
                y="138"
                width="228"
                height="78"
                rx="10"
                {...nodeBoxProps('not_submitted', { fill: '#f1f5f9', stroke: '#334155' })}
              />
              <text x="136" y="160" textAnchor="middle" fontSize="10" fontWeight="600" fill="#64748b">
                PED Art. 1(1) Exclusion
              </text>
              <text x="136" y="179" textAnchor="middle" fontSize="13" fontWeight="700" fill="#1e293b">
                Not Submitted to PED
              </text>
              <text x="136" y="197" textAnchor="middle" fontSize="10.5" fill="#475569">
                Outside PED · No CE Marking
              </text>
            </g>

            {/* 3A. FLUID GROUP & PHYSICAL STATE */}
            <g
              onClick={() => setSelectedNode('fluid')}
              className="cursor-pointer"
              role="button"
              tabIndex={0}
              onKeyDown={(e) => e.key === 'Enter' && setSelectedNode('fluid')}
            >
              <rect x="60" y="268" width="400" height="84" rx="10" {...nodeBoxProps('fluid')} />
              <text x="260" y="288" textAnchor="middle" fontSize="10" fontWeight="600" fill="#475569">
                PED Art. 13 · EN 378-2 Table B.1
              </text>
              <text x="260" y="307" textAnchor="middle" fontSize="12.5" fontWeight="700" fill="#003366">
                Fluid Group {evalResult.fluidGroup} ({evalResult.fluidGroup === 1 ? 'Dangerous' : 'Non-dangerous'}) · {evalResult.fluidState}
              </text>
              <text x="260" y="325" textAnchor="middle" fontSize="11" fontFamily="IBM Plex Mono, monospace" fill="#334155">
                Piping Table {evalResult.pipingTableId} · Vessel Table {evalResult.vesselTableId}
              </text>
              <text x="260" y="341" textAnchor="middle" fontSize="10" fill="#64748b">
                {evalResult.refrigerant.label} ({evalResult.refrigerant.safetyClass})
              </text>
            </g>

            {/* 3B. HEADER GEOMETRY & VOLUME */}
            <g
              onClick={() => setSelectedNode('geometry')}
              className="cursor-pointer"
              role="button"
              tabIndex={0}
              onKeyDown={(e) => e.key === 'Enter' && setSelectedNode('geometry')}
            >
              <rect x="520" y="268" width="400" height="84" rx="10" {...nodeBoxProps('geometry')} />
              <text x="720" y="288" textAnchor="middle" fontSize="10" fontWeight="600" fill="#475569">
                {evalInput.headerMaterial === 'Cu'
                  ? 'PED Art. 2(11) · Copper Header (DN = OD − 2t)'
                  : 'EN 14276-1 Annex J · Steel / Al Nominal Size'}
              </text>
              <text x="720" y="307" textAnchor="middle" fontSize="12.5" fontWeight="700" fill="#003366">
                DN = {evalResult.effectiveDnMm.toFixed(1)} mm · V_H = {evalResult.headerVolumeL.toFixed(3)} L
              </text>
              <text x="720" y="325" textAnchor="middle" fontSize="11" fontFamily="IBM Plex Mono, monospace" fill="#334155">
                PS·DN = {evalResult.psTimesDn.toFixed(0)} · PS·V_H = {evalResult.psTimesVh.toFixed(1)}
              </text>
              <text x="720" y="341" textAnchor="middle" fontSize="10" fill="#64748b">
                Total Vessel Vol. V_total = {evalResult.vesselEvalVolumeL.toFixed(2)} L (L = {evalInput.headerLengthMm} mm)
              </text>
            </g>

            {/* 4. GUIDELINE B-04 ELIGIBILITY DIAMOND */}
            <g
              onClick={() => setSelectedNode('b04_eligible')}
              className="cursor-pointer"
              role="button"
              tabIndex={0}
              onKeyDown={(e) => e.key === 'Enter' && setSelectedNode('b04_eligible')}
            >
              <polygon
                points="490,396 648,442 490,488 332,442"
                {...nodeBoxProps('b04_eligible')}
              />
              <text x="490" y="427" textAnchor="middle" fontSize="10" fontWeight="600" fill="#475569">
                PED Guideline B-04 · EN 378-2 B.2
              </text>
              <text x="490" y="444" textAnchor="middle" fontSize="12" fontWeight="700" fill="#003366">
                Secondary Fluid = Air
              </text>
              <text x="490" y="460" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#003366">
                &amp; Coil Eligible?
              </text>
            </g>

            {/* 5. GUIDELINE B-04 PREDOMINANCE DIAMOND */}
            <g
              onClick={() => setSelectedNode('b04_compare')}
              className="cursor-pointer"
              role="button"
              tabIndex={0}
              onKeyDown={(e) => e.key === 'Enter' && setSelectedNode('b04_compare')}
            >
              <polygon
                points="310,496 448,540 310,584 172,540"
                {...nodeBoxProps('b04_compare')}
              />
              <text x="310" y="527" textAnchor="middle" fontSize="10" fontWeight="600" fill="#475569">
                Guideline B-04 Check
              </text>
              <text x="310" y="544" textAnchor="middle" fontSize="12.5" fontWeight="700" fill="#003366">
                CatP ≥ CatV_header?
              </text>
              <text x="310" y="560" textAnchor="middle" fontSize="10.5" fontFamily="IBM Plex Mono, monospace" fill="#334155">
                {CATEGORY_META[evalResult.catP].shortLabel} vs {CATEGORY_META[evalResult.catVHeader].shortLabel}
              </text>
            </g>

            {/* 6A. PIPING EVALUATION BOX */}
            <g
              onClick={() => setSelectedNode('eval_piping')}
              className="cursor-pointer"
              role="button"
              tabIndex={0}
              onKeyDown={(e) => e.key === 'Enter' && setSelectedNode('eval_piping')}
            >
              <rect
                x="17"
                y="624"
                width="244"
                height="76"
                rx="10"
                {...nodeBoxProps('eval_piping', { fill: '#ecfdf5', stroke: '#15803d' })}
              />
              <text x="139" y="644" textAnchor="middle" fontSize="10" fontWeight="600" fill="#166534">
                B-04 Piping Predominates
              </text>
              <text x="139" y="663" textAnchor="middle" fontSize="13" fontWeight="700" fill="#0f172a">
                PIPING · Annex II Table {evalResult.pipingTableId}
              </text>
              <text x="139" y="683" textAnchor="middle" fontSize="10.5" fontFamily="IBM Plex Mono, monospace" fill="#334155">
                PS &amp; DN → {CATEGORY_META[evalResult.catP].shortLabel}
              </text>
            </g>

            {/* 6B. B-04 VESSEL PREDOMINATES BOX */}
            <g
              onClick={() => setSelectedNode('eval_vessel_b04')}
              className="cursor-pointer"
              role="button"
              tabIndex={0}
              onKeyDown={(e) => e.key === 'Enter' && setSelectedNode('eval_vessel_b04')}
            >
              <rect
                x="350"
                y="624"
                width="270"
                height="76"
                rx="10"
                {...nodeBoxProps('eval_vessel_b04', { fill: '#fffbeb', stroke: '#b45309' })}
              />
              <text x="485" y="644" textAnchor="middle" fontSize="10" fontWeight="600" fill="#92400e">
                B-04 Vessel Hazard Predominates
              </text>
              <text x="485" y="663" textAnchor="middle" fontSize="13" fontWeight="700" fill="#0f172a">
                VESSEL · Annex II Table {evalResult.vesselTableId}
              </text>
              <text x="485" y="683" textAnchor="middle" fontSize="10.5" fontFamily="IBM Plex Mono, monospace" fill="#334155">
                V_total = {evalResult.vesselEvalVolumeL.toFixed(1)} L → {CATEGORY_META[evalResult.catVTotal].shortLabel}
              </text>
            </g>

            {/* 6C. DIRECT VESSEL EVALUATION BOX */}
            <g
              onClick={() => setSelectedNode('eval_vessel_direct')}
              className="cursor-pointer"
              role="button"
              tabIndex={0}
              onKeyDown={(e) => e.key === 'Enter' && setSelectedNode('eval_vessel_direct')}
            >
              <rect
                x="665"
                y="624"
                width="298"
                height="76"
                rx="10"
                {...nodeBoxProps('eval_vessel_direct', { fill: '#fffbeb', stroke: '#b45309' })}
              />
              <text x="814" y="644" textAnchor="middle" fontSize="10" fontWeight="600" fill="#92400e">
                Direct Pressure Vessel (B-04 Bypassed)
              </text>
              <text x="814" y="663" textAnchor="middle" fontSize="13" fontWeight="700" fill="#0f172a">
                VESSEL · Annex II Table {evalResult.vesselTableId}
              </text>
              <text x="814" y="683" textAnchor="middle" fontSize="10.5" fontFamily="IBM Plex Mono, monospace" fill="#334155">
                V_total = {evalResult.vesselEvalVolumeL.toFixed(1)} L → {CATEGORY_META[evalResult.catVTotal].shortLabel}
              </text>
            </g>

            {/* 7. FINAL PED 2014/68/EU CATEGORY ROW */}
            {OUTCOME_CATEGORIES.map((o) => {
              const isActive = inScope && evalResult.finalCategory === o.cat;
              const isSelected = focusedNode === o.nodeId;
              return (
                <g
                  key={o.cat}
                  onClick={() => setSelectedNode(o.nodeId)}
                  className="cursor-pointer"
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => e.key === 'Enter' && setSelectedNode(o.nodeId)}
                >
                  <rect
                    x={o.x}
                    y="740"
                    width="178"
                    height="74"
                    rx="10"
                    fill={isActive ? o.activeFill : '#ffffff'}
                    stroke={isSelected ? '#1d4ed8' : isActive ? o.activeStroke : '#cbd5e1'}
                    strokeWidth={isSelected ? 3 : isActive ? 2.6 : 1.3}
                    opacity={isActive || isSelected ? 1 : 0.55}
                  />
                  <text
                    x={o.x + 89}
                    y="761"
                    textAnchor="middle"
                    fontSize="9.5"
                    fontWeight="700"
                    fill={isActive ? o.activeText : '#64748b'}
                  >
                    {isActive ? 'ACTIVE RESULT' : 'PED OUTCOME'}
                  </text>
                  <text
                    x={o.x + 89}
                    y="781"
                    textAnchor="middle"
                    fontSize="13.5"
                    fontWeight="700"
                    fill={isActive ? o.activeText : '#334155'}
                  >
                    {o.label}
                  </text>
                  <text
                    x={o.x + 89}
                    y="799"
                    textAnchor="middle"
                    fontSize="10"
                    fontFamily="IBM Plex Mono, monospace"
                    fill={isActive ? o.activeText : '#64748b'}
                  >
                    {o.sub}
                  </text>
                </g>
              );
            })}

            {/* 8. DOWNSTREAM HARMONIZED STANDARDS OUTPUTS */}
            {/* 8A. EN 14276-2 Table 2 */}
            <g
              onClick={() => setSelectedNode('std_en14276')}
              className="cursor-pointer"
              role="button"
              tabIndex={0}
              onKeyDown={(e) => e.key === 'Enter' && setSelectedNode('std_en14276')}
            >
              <rect x="17" y="856" width="304" height="72" rx="10" {...nodeBoxProps('std_en14276')} />
              <text x="169" y="876" textAnchor="middle" fontSize="10" fontWeight="600" fill="#475569">
                EN 14276-2 Table 2
              </text>
              <text x="169" y="895" textAnchor="middle" fontSize="13" fontWeight="700" fill="#003366">
                Piping Category {evalResult.en14276Category}
              </text>
              <text x="169" y="913" textAnchor="middle" fontSize="10.5" fill="#475569">
                {evalResult.en14276Category === 'X'
                  ? 'Standard piping design & inspection'
                  : 'Enhanced piping documentation & NDT'}
              </text>
            </g>

            {/* 8B. Permanent Joints (PED Annex I §3.1.2) */}
            <g
              onClick={() => setSelectedNode('std_joints')}
              className="cursor-pointer"
              role="button"
              tabIndex={0}
              onKeyDown={(e) => e.key === 'Enter' && setSelectedNode('std_joints')}
            >
              <rect x="338" y="856" width="304" height="72" rx="10" {...nodeBoxProps('std_joints')} />
              <text x="490" y="876" textAnchor="middle" fontSize="10" fontWeight="600" fill="#475569">
                PED Annex I §3.1.2 · Permanent Joints
              </text>
              <text x="490" y="895" textAnchor="middle" fontSize="13" fontWeight="700" fill="#003366">
                {evalInput.jointType} ({evalInput.jointType === 'Brazed' ? 'EN ISO 13585' : 'EN ISO 9606'})
              </text>
              <text x="490" y="913" textAnchor="middle" fontSize="10.5" fill="#475569">
                {evalResult.finalCategory === 'II' ||
                evalResult.finalCategory === 'III' ||
                evalResult.finalCategory === 'IV'
                  ? 'NB / RTPO Third-Party Approval Required'
                  : 'Manufacturer Internal Qualification'}
              </text>
            </g>

            {/* 8C. Pressure Test (EN 378-2 / Annex I §7.4) */}
            <g
              onClick={() => setSelectedNode('std_pt')}
              className="cursor-pointer"
              role="button"
              tabIndex={0}
              onKeyDown={(e) => e.key === 'Enter' && setSelectedNode('std_pt')}
            >
              <rect x="659" y="856" width="304" height="72" rx="10" {...nodeBoxProps('std_pt')} />
              <text x="811" y="876" textAnchor="middle" fontSize="10" fontWeight="600" fill="#475569">
                EN 378-2 / PED Annex I §7.4
              </text>
              <text x="811" y="895" textAnchor="middle" fontSize="13" fontWeight="700" fill="#003366">
                PT ≥ {evalResult.pressureTestMinBar.toFixed(1)} bar
                {evalResult.pressureTestAltBar
                  ? ` / ${evalResult.pressureTestAltBar.toFixed(1)} bar`
                  : ''}
              </text>
              <text x="811" y="913" textAnchor="middle" fontSize="10.5" fill="#475569">
                {evalInput.headerMaterial} header · {CATEGORY_META[evalResult.finalCategory].shortLabel}
              </text>
            </g>
          </svg>
        </div>

        {/* RIGHT INSPECTOR PANEL (4 cols) */}
        <div className="xl:col-span-4 space-y-4">
          <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-4">
            <div className="flex items-start justify-between gap-2 pb-3 border-b border-slate-200">
              <div className="min-w-0">
                <div className="flex items-center gap-1.5 text-[11px] font-semibold">
                  {inspectorInfo.onActivePath ? (
                    <>
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                      <span className="text-emerald-700">On Active Decision Path</span>
                    </>
                  ) : (
                    <>
                      <Info className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      <span className="text-slate-500">Alternative Branch (Not Taken)</span>
                    </>
                  )}
                </div>
                <h3 className="text-base font-bold text-[#003366] mt-1 leading-snug">
                  {inspectorInfo.title}
                </h3>
                <div className="text-[11px] font-mono text-slate-500 mt-0.5">
                  {inspectorInfo.standardRef}
                </div>
              </div>
            </div>

            {/* Live Evaluated Result for Selected Node */}
            <div className="bg-[#f8fafc] border border-slate-200 rounded-lg p-3 space-y-1">
              <div className="text-[11px] font-semibold text-slate-500">
                Live Parameter Evaluation
              </div>
              <p className="text-xs font-medium text-slate-900 leading-relaxed">
                {inspectorInfo.liveEvaluation}
              </p>
            </div>

            {/* Standard Rule Explanation */}
            <div className="space-y-1">
              <div className="text-[11px] font-semibold text-slate-500">
                Standard &amp; Directive Rule
              </div>
              <p className="text-xs text-slate-700 leading-relaxed">
                {inspectorInfo.ruleExplanation}
              </p>
            </div>

            {/* Optional Key Metrics Table */}
            {inspectorInfo.metrics && inspectorInfo.metrics.length > 0 && (
              <div className="grid grid-cols-2 gap-px bg-slate-200 border border-slate-200 rounded-lg overflow-hidden">
                {inspectorInfo.metrics.map((m) => (
                  <div key={m.label} className="bg-white px-2.5 py-2">
                    <div className="text-[10px] text-slate-500">{m.label}</div>
                    <div className="text-xs font-mono font-bold tabular-nums text-slate-900 mt-0.5">
                      {m.value}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Open Official 4-Language PED Directive Text if Outcome Node Selected */}
            {inspectorInfo.pedClauseCategory && (
              <button
                type="button"
                onClick={() => setClauseCategory(inspectorInfo.pedClauseCategory)}
                className="w-full inline-flex items-center justify-center gap-2 px-3.5 py-2 text-xs font-semibold text-white bg-[#003366] hover:bg-[#0b3d70] rounded-lg transition-colors cursor-pointer"
              >
                <BookOpen className="w-3.5 h-3.5" />
                Read Official PED Text (EN · CS · IT · PL)
              </button>
            )}
          </div>

          {/* Active Decision Path Breadcrumb Trail */}
          <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-2.5">
            <div className="text-xs font-bold text-[#003366]">
              Active Path Sequence (Click to Focus)
            </div>
            <ol className="space-y-1.5 text-xs">
              {(
                [
                  { id: 'scope' as FlowNodeId, label: `1. Scope Check: PS ${inScope ? '> 0.5 bar' : '≤ 0.5 bar'}` },
                  ...(isNotSubmitted
                    ? [
                        {
                          id: 'not_submitted' as FlowNodeId,
                          label: '2. Result: Not Submitted to PED',
                        },
                      ]
                    : [
                        {
                          id: 'fluid' as FlowNodeId,
                          label: `2. Fluid: Group ${evalResult.fluidGroup} · ${evalResult.fluidState} (T.${evalResult.pipingTableId} / T.${evalResult.vesselTableId})`,
                        },
                        {
                          id: 'geometry' as FlowNodeId,
                          label: `3. Geometry: ${evalInput.headerMaterial} · DN ${evalResult.effectiveDnMm.toFixed(1)} mm · V_H ${evalResult.headerVolumeL.toFixed(2)} L`,
                        },
                        {
                          id: 'b04_eligible' as FlowNodeId,
                          label: `4. Guideline B-04 Eligible: ${isB04Eligible ? 'Yes (Air Coil)' : 'No (Direct Vessel)'}`,
                        },
                        ...(isB04Eligible
                          ? [
                              {
                                id: 'b04_compare' as FlowNodeId,
                                label: `5. Predominance: CatP (${CATEGORY_META[evalResult.catP].shortLabel}) vs CatV_H (${CATEGORY_META[evalResult.catVHeader].shortLabel})`,
                              },
                              {
                                id: (isPipingPath ? 'eval_piping' : 'eval_vessel_b04') as FlowNodeId,
                                label: `6. Equipment: ${evalResult.equipmentType} (Annex II Table ${evalResult.activeTableId})`,
                              },
                            ]
                          : [
                              {
                                id: 'eval_vessel_direct' as FlowNodeId,
                                label: `5. Equipment: Direct VESSEL (Annex II Table ${evalResult.vesselTableId})`,
                              },
                            ]),
                        {
                          id: activeCategoryNodeId,
                          label: `${isB04Eligible ? '7' : '6'}. Final Category: ${CATEGORY_META[evalResult.finalCategory].label}`,
                        },
                      ]),
                ]
              ).map((step) => {
                const selected = focusedNode === step.id;
                return (
                  <li key={step.id}>
                    <button
                      type="button"
                      onClick={() => setSelectedNode(step.id)}
                      className={`w-full text-left px-3 py-2 min-h-[40px] rounded-md transition-colors cursor-pointer ${
                        selected
                          ? 'bg-[#e6eef7] text-[#003366] font-semibold'
                          : 'text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      {step.label}
                    </button>
                  </li>
                );
              })}
            </ol>
          </div>
        </div>
      </div>

      {/* 4-Language Official PED Directive Window */}
      {clauseCategory && (
        <PedClauseFloatingWindow
          open={true}
          category={clauseCategory}
          equipmentType={evalResult.equipmentType}
          activeTableId={evalResult.activeTableId}
          onClose={() => setClauseCategory(null)}
        />
      )}
    </div>
  );
};
