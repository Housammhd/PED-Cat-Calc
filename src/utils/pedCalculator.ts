import {
  ANNEX_J_TABLE,
  CATEGORY_META,
  formatReferenceLabel,
  normalizeApplicationId,
} from '../data/defaults';
import { EXPORT_DISCLAIMER_TEXT } from '../data/disclaimer';
import {
  AnnexTableId,
  AppConfig,
  CalculationResult,
  CalculatorInput,
  DecisionStep,
  En14276Category,
  EquipmentType,
  FluidGroup,
  FluidState,
  PedCategory,
} from '../types/ped';

export function categoryRank(cat: PedCategory): number {
  return CATEGORY_META[cat].rank;
}

export function getTableMeta(tableId: AnnexTableId): {
  title: string;
  shortTitle: string;
  equipment: EquipmentType;
  fluidState: FluidState;
  fluidGroup: FluidGroup;
  xAxisLabel: string;
  xAxisUnit: string;
} {
  switch (tableId) {
    case 1:
      return {
        title: 'Annex II — Table 1',
        shortTitle: 'Vessel · Gas · Fluid Group 1',
        equipment: 'VESSEL',
        fluidState: 'GAS',
        fluidGroup: 1,
        xAxisLabel: 'Internal Volume V [L] (log scale)',
        xAxisUnit: 'L',
      };
    case 2:
      return {
        title: 'Annex II — Table 2',
        shortTitle: 'Vessel · Gas · Fluid Group 2',
        equipment: 'VESSEL',
        fluidState: 'GAS',
        fluidGroup: 2,
        xAxisLabel: 'Internal Volume V [L] (log scale)',
        xAxisUnit: 'L',
      };
    case 3:
      return {
        title: 'Annex II — Table 3',
        shortTitle: 'Vessel · Liquid · Fluid Group 1',
        equipment: 'VESSEL',
        fluidState: 'LIQUID',
        fluidGroup: 1,
        xAxisLabel: 'Internal Volume V [L] (log scale)',
        xAxisUnit: 'L',
      };
    case 4:
      return {
        title: 'Annex II — Table 4',
        shortTitle: 'Vessel · Liquid · Fluid Group 2',
        equipment: 'VESSEL',
        fluidState: 'LIQUID',
        fluidGroup: 2,
        xAxisLabel: 'Internal Volume V [L] (log scale)',
        xAxisUnit: 'L',
      };
    case 6:
      return {
        title: 'Annex II — Table 6',
        shortTitle: 'Piping · Gas · Fluid Group 1',
        equipment: 'PIPING',
        fluidState: 'GAS',
        fluidGroup: 1,
        xAxisLabel: 'Nominal Size DN [mm] (log scale)',
        xAxisUnit: 'mm',
      };
    case 7:
      return {
        title: 'Annex II — Table 7',
        shortTitle: 'Piping · Gas · Fluid Group 2',
        equipment: 'PIPING',
        fluidState: 'GAS',
        fluidGroup: 2,
        xAxisLabel: 'Nominal Size DN [mm] (log scale)',
        xAxisUnit: 'mm',
      };
    case 8:
      return {
        title: 'Annex II — Table 8',
        shortTitle: 'Piping · Liquid · Fluid Group 1',
        equipment: 'PIPING',
        fluidState: 'LIQUID',
        fluidGroup: 1,
        xAxisLabel: 'Nominal Size DN [mm] (log scale)',
        xAxisUnit: 'mm',
      };
    case 9:
      return {
        title: 'Annex II — Table 9',
        shortTitle: 'Piping · Liquid · Fluid Group 2',
        equipment: 'PIPING',
        fluidState: 'LIQUID',
        fluidGroup: 2,
        xAxisLabel: 'Nominal Size DN [mm] (log scale)',
        xAxisUnit: 'mm',
      };
  }
}

export function getVesselTableId(state: FluidState, group: FluidGroup): AnnexTableId {
  if (state === 'GAS') {
    return group === 1 ? 1 : 2;
  }
  return group === 1 ? 3 : 4;
}

export function getPipingTableId(state: FluidState, group: FluidGroup): AnnexTableId {
  if (state === 'GAS') {
    return group === 1 ? 6 : 7;
  }
  return group === 1 ? 8 : 9;
}

/**
 * Evaluates PED 2014/68/EU Annex II Tables 1–4 (Vessels) for given (PS [bar], V [L]).
 */
export function evaluateVesselTable(
  tableId: AnnexTableId,
  ps: number,
  v: number
): PedCategory {
  if (ps <= 0.5) return 'NOT_SUBMITTED';
  const psv = ps * v;

  switch (tableId) {
    case 1: {
      // Vessel, Gas, Group 1
      if (ps > 1000) return 'IV';
      if (v <= 1) {
        return ps <= 200 ? 'SEP' : 'III';
      }
      if (psv <= 25) return 'SEP';
      if (psv <= 50) return 'I';
      if (psv <= 200) return 'II';
      if (psv <= 1000) return 'III';
      return 'IV';
    }
    case 2: {
      // Vessel, Gas, Group 2
      if (ps > 3000) return 'IV';
      if (v <= 1) {
        return ps <= 1000 ? 'SEP' : 'III';
      }
      if (psv <= 50) return 'SEP';
      if (psv <= 200) return 'I';
      if (psv <= 1000) return 'II';
      if (psv <= 3000) return 'III';
      // psv > 3000
      if (ps <= 4) return 'III';
      return 'IV';
    }
    case 3: {
      // Vessel, Liquid, Group 1
      if (ps > 500) {
        return v <= 1 ? 'II' : 'III';
      }
      if (v <= 1) return 'SEP';
      if (psv <= 200) return 'SEP';
      if (ps <= 10) return 'I';
      return 'II';
    }
    case 4: {
      // Vessel, Liquid, Group 2
      if (ps <= 10) return 'SEP';
      if (ps <= 500) {
        return psv <= 10000 ? 'SEP' : 'I';
      }
      if (ps <= 1000) {
        return psv <= 10000 ? 'SEP' : 'II';
      }
      // ps > 1000
      return v <= 10 ? 'I' : 'II';
    }
    default:
      return 'SEP';
  }
}

/**
 * Evaluates PED 2014/68/EU Annex II Tables 6–9 (Piping) for given (PS [bar], DN [mm]).
 */
export function evaluatePipingTable(
  tableId: AnnexTableId,
  ps: number,
  dn: number
): PedCategory {
  if (ps <= 0.5) return 'NOT_SUBMITTED';
  const psdn = ps * dn;

  switch (tableId) {
    case 6: {
      // Piping, Gas, Group 1
      if (dn <= 25) return 'SEP';
      if (dn <= 100) {
        return psdn <= 1000 ? 'I' : 'II';
      }
      if (dn <= 350) {
        return psdn <= 3500 ? 'II' : 'III';
      }
      return 'III';
    }
    case 7: {
      // Piping, Gas, Group 2
      if (dn <= 32 || psdn <= 1000) return 'SEP';
      if (dn <= 100) {
        return 'I';
      }
      if (dn <= 250) {
        return psdn <= 3500 ? 'I' : 'II';
      }
      // dn > 250
      if (psdn <= 3500) return 'I';
      if (psdn <= 5000) return 'II';
      return 'III';
    }
    case 8: {
      // Piping, Liquid, Group 1
      if (dn <= 25 || psdn <= 2000) return 'SEP';
      if (ps <= 10) return 'I';
      if (ps <= 500) return 'II';
      return 'III';
    }
    case 9: {
      // Piping, Liquid, Group 2
      if (ps <= 10 || dn <= 200 || psdn <= 5000) return 'SEP';
      if (ps <= 500) return 'I';
      return 'II';
    }
    default:
      return 'SEP';
  }
}

export function evaluateTablePoint(
  tableId: AnnexTableId,
  ps: number,
  xValue: number
): PedCategory {
  if (tableId <= 4) {
    return evaluateVesselTable(tableId, ps, xValue);
  }
  return evaluatePipingTable(tableId, ps, xValue);
}

/**
 * Evaluates EN 14276-2 Table 2 (Piping Category X vs Y)
 */
export function evaluateEn14276Table2(
  group: FluidGroup,
  ps: number,
  dn: number
): { category: En14276Category; rule: string } {
  const psdn = ps * dn;
  if (ps < 0.5) {
    return {
      category: 'X',
      rule: 'PS < 0.5 bar → Category X (EN 14276-2 Table 2)',
    };
  }
  if (group === 1) {
    if (ps <= 10 && dn <= 100) {
      return {
        category: 'X',
        rule: 'Group 1: 0.5 ≤ PS ≤ 10 bar and DN ≤ 100 mm → Category X',
      };
    }
    if (ps > 10 && ps <= 40 && psdn <= 1000) {
      return {
        category: 'X',
        rule: `Group 1: 10 < PS ≤ 40 bar and PS·DN (${psdn.toFixed(0)}) ≤ 1000 → Category X`,
      };
    }
    if (ps > 40 && dn <= 25) {
      return {
        category: 'X',
        rule: 'Group 1: PS > 40 bar and DN ≤ 25 mm → Category X',
      };
    }
    return {
      category: 'Y',
      rule: `Group 1 limits for X exceeded (PS=${ps.toFixed(1)} bar, DN=${dn.toFixed(1)} mm, PS·DN=${psdn.toFixed(0)}) → Category Y`,
    };
  } else {
    // Group 2
    if (ps <= 35 && psdn <= 3500) {
      return {
        category: 'X',
        rule: `Group 2: 0.5 ≤ PS ≤ 35 bar and PS·DN (${psdn.toFixed(0)}) ≤ 3500 → Category X`,
      };
    }
    if (ps > 35 && dn <= 100) {
      return {
        category: 'X',
        rule: `Group 2: PS > 35 bar and DN (${dn.toFixed(1)} mm) ≤ 100 mm → Category X`,
      };
    }
    return {
      category: 'Y',
      rule: `Group 2 limits for X exceeded (PS=${ps.toFixed(1)} bar, DN=${dn.toFixed(1)} mm, PS·DN=${psdn.toFixed(0)}) → Category Y`,
    };
  }
}

export function getConformityInfo(category: PedCategory): {
  ceMarkingText: string;
  modules: string[];
  summary: string;
} {
  switch (category) {
    case 'NOT_SUBMITTED':
      return {
        ceMarkingText: 'No CE marking under PED (PS ≤ 0.5 bar — outside scope)',
        modules: ['Outside PED scope'],
        summary: 'Equipment operates at or below 0.5 bar gauge; PED 2014/68/EU does not apply.',
      };
    case 'SEP':
      return {
        ceMarkingText: 'No CE marking permitted under PED (Art. 4.3 — Sound Engineering Practice)',
        modules: ['Art. 4.3 (SEP)'],
        summary: 'Design & manufacture according to Sound Engineering Practice of a Member State.',
      };
    case 'I':
      return {
        ceMarkingText: 'CE marking required (manufacturer self-declaration)',
        modules: ['Module A'],
        summary: 'Module A (Internal production control) — EU Declaration of Conformity.',
      };
    case 'II':
      return {
        ceMarkingText: 'CE marking + Notified Body number required',
        modules: ['A2', 'D1', 'E1'],
        summary: 'Modules A2, D1, or E1 — Notified Body oversight of final assessment or QA.',
      };
    case 'III':
      return {
        ceMarkingText: 'CE marking + Notified Body number required',
        modules: ['B+D', 'B+F', 'B+E', 'B+C2', 'H'],
        summary: 'Modules B+D, B+F, B+E, B+C2, or H — EU-type examination + production control.',
      };
    case 'IV':
      return {
        ceMarkingText: 'CE marking + Notified Body number required (highest hazard)',
        modules: ['B+D', 'B+F', 'G', 'H1'],
        summary: 'Modules B+D, B+F, G, or H1 — Full QA with design examination or unit verification.',
      };
  }
}

export function getPressureTestInfo(
  category: PedCategory,
  ps: number,
  material: 'AL' | 'Cu' | 'Steel',
  jointType: 'Brazed' | 'Welded'
): {
  title: string;
  detail: string;
  minBar: number;
  altBar: number | null;
  jointNote: string;
} {
  const jointNote =
    category === 'NOT_SUBMITTED' || category === 'SEP'
      ? `${jointType} joints: Manufacturer internal qualification & workmanship standards (EN 14276 / SEP).`
      : category === 'I'
      ? `${jointType} joints (${
          jointType === 'Brazed' ? 'EN ISO 13585 / EN 13134' : 'EN ISO 9606 / EN ISO 15614'
        }): Qualified procedures & operators (manufacturer approval permitted in Cat. I).`
      : `${jointType} joints (${
          jointType === 'Brazed' ? 'EN ISO 13585 / EN 13134' : 'EN ISO 9606 / EN ISO 15614'
        }): Permanent joining procedures & personnel MUST be approved by a Notified Body or Recognized Third-Party Organization (PED Annex I §3.1.2).`;

  if (category === 'NOT_SUBMITTED') {
    const pt = Number((1.0 * ps).toFixed(2));
    return {
      title: `Tightness check ≥ ${pt.toFixed(1)} bar (1.0 × PS)`,
      detail: 'Outside PED scope (PS ≤ 0.5 bar). Standard manufacturer leak test recommended.',
      minBar: pt,
      altBar: null,
      jointNote,
    };
  }

  if (material === 'Steel') {
    const pt150 = Number((1.5 * ps).toFixed(1));
    const pt143 = Number((1.43 * ps).toFixed(1));
    return {
      title: `PT = ${pt150.toFixed(1)} bar (1.5 × PS) · PED min ${pt143.toFixed(1)} bar`,
      detail: `Stainless Steel header: EN 378-2 / PED Annex I §7.4 recommends 1.5 × PS (${pt150.toFixed(
        1
      )} bar) or max(1.43 × PS, 1.25 × PS × f₂₀/f).`,
      minBar: pt150,
      altBar: pt143,
      jointNote,
    };
  }

  // Cu or AL
  if (category === 'SEP') {
    const pt110 = Number((1.1 * ps).toFixed(1));
    const pt143 = Number((1.43 * ps).toFixed(1));
    return {
      title: `PT = ${pt110.toFixed(1)} bar (1.1 × PS + 100% visual) or ${pt143.toFixed(1)} bar (1.43 × PS)`,
      detail: `${
        material === 'Cu' ? 'Copper' : 'Aluminium'
      } Art. 4.3 (SEP): 1.1 × PS (${pt110.toFixed(
        1
      )} bar) with 100% visual inspection of ${jointType.toLowerCase()} joints, or 1.43 × PS (${pt143.toFixed(
        1
      )} bar) without visual test (EN 378-2 / EN 14276-2).`,
      minBar: pt110,
      altBar: pt143,
      jointNote,
    };
  }

  // Cu or AL in Cat I–IV
  const pt143 = Number((1.43 * ps).toFixed(1));
  return {
    title: `PT ≥ ${pt143.toFixed(1)} bar (1.43 × PS)`,
    detail: `${
      material === 'Cu' ? 'Copper' : 'Aluminium'
    } ${CATEGORY_META[category].label}: Hydrostatic/strength test at max(1.43 × PS, 1.25 × PS × f₂₀/f) per PED Annex I §7.4 & EN 378-2.`,
    minBar: pt143,
    altBar: null,
    jointNote,
  };
}

export function lookupAnnexJApproxId(dn: number): number {
  const exact = ANNEX_J_TABLE.find((r) => r.dn === dn);
  if (exact) return exact.approxIdMm;
  // Reasonable approximation when custom DN entered
  return Math.max(1, dn);
}

/**
 * Full PED 2014/68/EU, EN 378-2 & EN 14276-2 Calculation Engine
 */
export function calculatePedClassification(
  input: CalculatorInput,
  config: AppConfig
): CalculationResult {
  const resolvedAppId = normalizeApplicationId(input.applicationId);
  const application =
    config.applications.find((a) => a.id === resolvedAppId) ??
    config.applications[0];
  const refrigerant =
    config.refrigerants.find((r) => r.id === input.refrigerantId) ??
    config.refrigerants[0];

  const fluidState = application.fluidState;
  const fluidGroup = refrigerant.group;

  const ps = Math.max(0, Number.isFinite(input.psBar) ? input.psBar : 0);
  const lengthMm = Math.max(0, Number.isFinite(input.headerLengthMm) ? input.headerLengthMm : 0);

  const validationWarnings: string[] = [];

  let effectiveDnMm = 0;
  let internalDiameterMm = 0;

  if (input.headerMaterial === 'Cu') {
    const od = Math.max(0, Number.isFinite(input.headerOdMm) ? input.headerOdMm : 0);
    const wall = Math.max(0, Number.isFinite(input.headerWallMm) ? input.headerWallMm : 0);
    if (2 * wall >= od && od > 0) {
      validationWarnings.push('Wall thickness (2 × t) equals or exceeds header OD — check dimensions.');
    }
    effectiveDnMm = Math.max(0.1, Number((od - 2 * wall).toFixed(2)));
    internalDiameterMm = effectiveDnMm;
  } else {
    effectiveDnMm = Math.max(0.1, Number.isFinite(input.nominalDnMm) ? input.nominalDnMm : 1);
    internalDiameterMm = input.useCustomIdOverride
      ? Math.max(0.1, Number.isFinite(input.customIdMm) ? input.customIdMm : effectiveDnMm)
      : lookupAnnexJApproxId(effectiveDnMm);
  }

  if (ps <= 0) {
    validationWarnings.push('Max allowable pressure (PS) must be greater than 0 bar.');
  }
  if (lengthMm <= 0) {
    validationWarnings.push('Biggest header length must be greater than 0 mm.');
  }

  // Header Volume V_H [L] = (π * Di^2 / 4) * L * 1e-6
  const headerVolumeL =
    ((Math.PI * internalDiameterMm * internalDiameterMm) / 4) * lengthMm * 1e-6;

  const multiplier = config.defaults.autoVolumeMultiplier || 4.5;
  const autoEstimatedTotalVolumeL = headerVolumeL * multiplier;

  const vesselEvalVolumeL = input.useManualTotalVolume
    ? Math.max(0.001, Number.isFinite(input.manualTotalVolumeL) ? input.manualTotalVolumeL : autoEstimatedTotalVolumeL)
    : autoEstimatedTotalVolumeL;

  const psTimesDn = ps * effectiveDnMm;
  const psTimesVh = ps * headerVolumeL;
  const psTimesVTotal = ps * vesselEvalVolumeL;

  const pipingTableId = getPipingTableId(fluidState, fluidGroup);
  const vesselTableId = getVesselTableId(fluidState, fluidGroup);

  const catP = evaluatePipingTable(pipingTableId, ps, effectiveDnMm);
  const catVHeader = evaluateVesselTable(vesselTableId, ps, headerVolumeL);
  const catVTotal = evaluateVesselTable(vesselTableId, ps, vesselEvalVolumeL);

  let equipmentType: EquipmentType = 'VESSEL';
  let finalCategory: PedCategory = catVTotal;
  let activeTableId: AnnexTableId = vesselTableId;
  let guidelineB04Applied = false;
  let guidelineB04Outcome = '';

  if (ps <= 0.5) {
    equipmentType = input.secondaryFluidAir && application.pipingEligible ? 'PIPING' : 'VESSEL';
    activeTableId = equipmentType === 'PIPING' ? pipingTableId : vesselTableId;
    finalCategory = 'NOT_SUBMITTED';
    guidelineB04Applied = false;
    guidelineB04Outcome = 'PS ≤ 0.5 bar — Equipment is outside the scope of PED 2014/68/EU.';
  } else if (input.secondaryFluidAir && application.pipingEligible) {
    guidelineB04Applied = true;
    if (categoryRank(catP) >= categoryRank(catVHeader)) {
      equipmentType = 'PIPING';
      finalCategory = catP;
      activeTableId = pipingTableId;
      guidelineB04Outcome = `CatP (${CATEGORY_META[catP].shortLabel}) ≥ CatV_header (${CATEGORY_META[catVHeader].shortLabel}) → Classified as PIPING under Guideline B-04.`;
    } else {
      equipmentType = 'VESSEL';
      finalCategory = catVTotal;
      activeTableId = vesselTableId;
      guidelineB04Outcome = `CatV_header (${CATEGORY_META[catVHeader].shortLabel}) > CatP (${CATEGORY_META[catP].shortLabel}) → Vessel hazard predominates; evaluated on Total Volume V = ${vesselEvalVolumeL.toFixed(2)} L (${CATEGORY_META[catVTotal].shortLabel}).`;
    }
  } else {
    guidelineB04Applied = false;
    equipmentType = 'VESSEL';
    finalCategory = catVTotal;
    activeTableId = vesselTableId;
    guidelineB04Outcome = !input.secondaryFluidAir
      ? 'Secondary fluid is NOT Air → PED Guideline B-04 piping exemption does not apply. Evaluated directly as VESSEL using total exchanger volume.'
      : `Application "${application.label}" is not eligible for Guideline B-04 piping predominance → Evaluated directly as VESSEL.`;
  }

  const en14276 = evaluateEn14276Table2(fluidGroup, ps, effectiveDnMm);
  const conformity = getConformityInfo(finalCategory);
  const pressureTest = getPressureTestInfo(
    finalCategory,
    ps,
    input.headerMaterial,
    input.jointType
  );

  // Build live Step-by-Step Decision Trace (Steps 1–5)
  const steps: DecisionStep[] = [
    {
      stepNumber: 1,
      title: 'Scope Threshold Check (PS > 0.5 bar)',
      summary:
        ps <= 0.5
          ? `PS = ${ps.toFixed(1)} bar ≤ 0.5 bar → Outside PED 2014/68/EU scope`
          : `PS = ${ps.toFixed(1)} bar > 0.5 bar → Equipment falls within PED 2014/68/EU scope`,
      detail:
        ps <= 0.5
          ? 'Article 1(1) of PED 2014/68/EU applies only to pressure equipment with maximum allowable pressure PS greater than 0.5 bar gauge.'
          : `At PS = ${ps.toFixed(1)} bar gauge, the heat exchanger exceeds the 0.5 bar PED applicability threshold and must be classified under Annex II.`,
      status: ps <= 0.5 ? 'info' : 'pass',
      standardRef: 'PED Art. 1(1)',
    },
    {
      stepNumber: 2,
      title: 'Fluid Group & Physical State',
      summary: `Group ${fluidGroup} (${refrigerant.label}) · State: ${fluidState} (${application.label})`,
      detail: `${refrigerant.label} (${refrigerant.safetyClass}) is classified as Fluid Group ${fluidGroup} (${
        fluidGroup === 1 ? 'Dangerous — flammable/toxic' : 'Non-dangerous — all other fluids'
      }). Application "${application.label}" sets the PED fluid phase to ${fluidState}, pointing to Piping Table ${pipingTableId} and Vessel Table ${vesselTableId}.`,
      status: fluidGroup === 1 ? 'warning' : 'pass',
      standardRef: 'PED Art. 13',
    },
    {
      stepNumber: 3,
      title: 'Header Geometry & Volume Derivation',
      summary:
        input.headerMaterial === 'Cu'
          ? `Cu header: DN = OD − 2t = ${input.headerOdMm} − 2×${input.headerWallMm} = ${effectiveDnMm.toFixed(1)} mm · V_H = ${headerVolumeL.toFixed(3)} L`
          : `${input.headerMaterial} header: Annex J DN = ${effectiveDnMm.toFixed(1)} mm (ID ${internalDiameterMm.toFixed(1)} mm) · V_H = ${headerVolumeL.toFixed(3)} L`,
      detail: `Header internal volume V_H = (π × ${internalDiameterMm.toFixed(
        1
      )}² / 4) × ${lengthMm} × 10⁻⁶ = ${headerVolumeL.toFixed(
        3
      )} L. Total heat exchanger volume for Vessel checks: ${vesselEvalVolumeL.toFixed(2)} L (${
        input.useManualTotalVolume
          ? 'user manual value'
          : `auto-estimate ${multiplier}×V_H`
      }). Products: PS·DN = ${psTimesDn.toFixed(0)} bar·mm, PS·V_H = ${psTimesVh.toFixed(
        1
      )} bar·L, PS·V_total = ${psTimesVTotal.toFixed(1)} bar·L.`,
      status: 'pass',
      standardRef: input.headerMaterial === 'Cu' ? 'PED Art. 2(11)' : 'EN 14276-1 Annex J',
    },
    {
      stepNumber: 4,
      title: 'Guideline B-04 Predominance Check',
      summary: guidelineB04Applied
        ? `Air = Yes · CatP (${CATEGORY_META[catP].shortLabel}) vs CatV_header (${CATEGORY_META[catVHeader].shortLabel}) → ${equipmentType}`
        : `Guideline B-04 bypassed → Direct VESSEL evaluation (Table ${vesselTableId})`,
      detail: guidelineB04Outcome,
      status: equipmentType === 'PIPING' ? 'pass' : 'warning',
      standardRef: 'PED Guideline B-04',
    },
    {
      stepNumber: 5,
      title: 'Final Classification, EN 14276-2 & Pressure Test',
      summary: `${CATEGORY_META[finalCategory].label} (${equipmentType}, Table ${activeTableId}) · EN 14276-2 Cat. ${en14276.category}`,
      detail: `Conformity: ${conformity.summary} ${pressureTest.detail} ${pressureTest.jointNote}`,
      status:
        finalCategory === 'IV' || finalCategory === 'III'
          ? 'critical'
          : finalCategory === 'II'
          ? 'warning'
          : 'pass',
      standardRef: `Annex II Table ${activeTableId} · EN 14276-2`,
    },
  ];

  return {
    application,
    refrigerant,
    fluidState,
    fluidGroup,
    effectiveDnMm,
    internalDiameterMm,
    headerVolumeL,
    autoEstimatedTotalVolumeL,
    vesselEvalVolumeL,
    psTimesDn,
    psTimesVh,
    psTimesVTotal,
    pipingTableId,
    vesselTableId,
    catP,
    catVHeader,
    catVTotal,
    guidelineB04Applied,
    guidelineB04Outcome,
    equipmentType,
    activeTableId,
    finalCategory,
    en14276Category: en14276.category,
    en14276Rule: en14276.rule,
    ceMarkingText: conformity.ceMarkingText,
    conformityModules: conformity.modules,
    conformitySummary: conformity.summary,
    pressureTestTitle: pressureTest.title,
    pressureTestDetail: pressureTest.detail,
    pressureTestMinBar: pressureTest.minBar,
    pressureTestAltBar: pressureTest.altBar,
    jointQualificationNote: pressureTest.jointNote,
    steps,
    validationWarnings,
  };
}

/**
 * Generates plain-English "What Just Changed" engineering explanation
 */
export function describeInputChange(
  prev: CalculatorInput,
  next: CalculatorInput,
  prevRes: CalculationResult,
  nextRes: CalculationResult
): string {
  const catChanged =
    prevRes.finalCategory !== nextRes.finalCategory ||
    prevRes.equipmentType !== nextRes.equipmentType ||
    prevRes.activeTableId !== nextRes.activeTableId;

  const outcomeSuffix = catChanged
    ? ` → Classification shifted from ${CATEGORY_META[prevRes.finalCategory].shortLabel} (${prevRes.equipmentType}, Table ${prevRes.activeTableId}) to ${CATEGORY_META[nextRes.finalCategory].shortLabel} (${nextRes.equipmentType}, Table ${nextRes.activeTableId}).`
    : ` → Remains ${CATEGORY_META[nextRes.finalCategory].label} (${nextRes.equipmentType}, Table ${nextRes.activeTableId}).`;

  if (prev.secondaryFluidAir !== next.secondaryFluidAir) {
    return next.secondaryFluidAir
      ? `Checked Secondary Fluid Air = Yes → enabled PED Guideline B-04 piping predominance check (Table ${nextRes.pipingTableId} vs Table ${nextRes.vesselTableId})${outcomeSuffix}`
      : `Unchecked Secondary Fluid Air (No) → bypassed Guideline B-04 and forced full Vessel evaluation on Table ${nextRes.vesselTableId} with total volume ${nextRes.vesselEvalVolumeL.toFixed(2)} L${outcomeSuffix}`;
  }

  if (prev.headerMaterial !== next.headerMaterial) {
    if (next.headerMaterial === 'Cu') {
      return `Switched Header Material to Copper (Cu) → restored OD − 2×t geometry formula (DN = ${nextRes.effectiveDnMm.toFixed(1)} mm) and updated Cu pressure test factor${outcomeSuffix}`;
    }
    return `Switched Header Material to ${
      next.headerMaterial === 'Steel' ? 'Stainless Steel' : 'Aluminium (AL)'
    } → switched DN input to EN 14276-1 Annex J nominal size lookup (DN ${nextRes.effectiveDnMm.toFixed(0)} mm) and updated PT recommendation${outcomeSuffix}`;
  }

  if (prev.jointType !== next.jointType) {
    return `Changed Type of Joints to ${next.jointType} → updated permanent joining qualification criteria (${
      next.jointType === 'Brazed' ? 'EN ISO 13585 / EN 13134' : 'EN ISO 9606 / EN ISO 15614'
    })${outcomeSuffix}`;
  }

  if (prev.applicationId !== next.applicationId) {
    return `Changed Application to "${nextRes.application.label}" (Fluid state: ${nextRes.fluidState}, B-04 piping eligible: ${
      nextRes.application.pipingEligible ? 'Yes' : 'No'
    })${outcomeSuffix}`;
  }

  if (prev.refrigerantId !== next.refrigerantId) {
    return `Changed Refrigerant to ${nextRes.refrigerant.label} (PED Fluid Group ${nextRes.fluidGroup}, ${nextRes.refrigerant.safetyClass})${outcomeSuffix}`;
  }

  if (prev.psBar !== next.psBar) {
    return `Adjusted Max Allowable Pressure PS from ${prev.psBar} bar to ${next.psBar} bar (PS·DN = ${nextRes.psTimesDn.toFixed(
      0
    )} bar·mm, PS·V_H = ${nextRes.psTimesVh.toFixed(1)} bar·L)${outcomeSuffix}`;
  }

  if (prev.headerOdMm !== next.headerOdMm || prev.headerWallMm !== next.headerWallMm) {
    return `Updated Copper header dimensions (${next.headerOdMm} × ${next.headerWallMm} mm) → recalculated DN = ${nextRes.effectiveDnMm.toFixed(
      1
    )} mm and V_H = ${nextRes.headerVolumeL.toFixed(3)} L${outcomeSuffix}`;
  }

  if (
    prev.nominalDnMm !== next.nominalDnMm ||
    prev.useCustomIdOverride !== next.useCustomIdOverride ||
    prev.customIdMm !== next.customIdMm
  ) {
    return `Updated ${next.headerMaterial} header nominal size to DN ${nextRes.effectiveDnMm.toFixed(
      1
    )} mm (ID ${nextRes.internalDiameterMm.toFixed(1)} mm, V_H = ${nextRes.headerVolumeL.toFixed(
      3
    )} L)${outcomeSuffix}`;
  }

  if (prev.headerLengthMm !== next.headerLengthMm) {
    return `Changed biggest header length from ${prev.headerLengthMm} mm to ${next.headerLengthMm} mm → V_H is now ${nextRes.headerVolumeL.toFixed(
      3
    )} L${outcomeSuffix}`;
  }

  if (
    prev.useManualTotalVolume !== next.useManualTotalVolume ||
    prev.manualTotalVolumeL !== next.manualTotalVolumeL
  ) {
    return `Updated Total Heat Exchanger Volume to ${nextRes.vesselEvalVolumeL.toFixed(2)} L (${
      next.useManualTotalVolume ? 'manual override' : 'auto-estimate'
    })${outcomeSuffix}`;
  }

  const refLabel = formatReferenceLabel(
    next.sapCode,
    next.customerPartNumber,
    next.projectName
  );
  return `Loaded configuration "${refLabel || nextRes.application.label}"${outcomeSuffix}`;
}

export function buildPlainTextReport(
  input: CalculatorInput,
  result: CalculationResult
): string {
  const dateStr = new Date().toLocaleString();
  const sapCode = (input.sapCode ?? '').trim();
  const customerPartNumber = (input.customerPartNumber ?? '').trim();
  const geomLine =
    input.headerMaterial === 'Cu'
      ? `Header Material: Copper (Cu) | OD: ${input.headerOdMm} mm | Wall: ${input.headerWallMm} mm | Calculated DN: ${result.effectiveDnMm.toFixed(1)} mm`
      : `Header Material: ${
          input.headerMaterial === 'Steel' ? 'Stainless Steel' : 'Aluminium (AL)'
        } | Nominal DN: ${result.effectiveDnMm.toFixed(1)} mm | Internal Diameter (Di): ${result.internalDiameterMm.toFixed(1)} mm`;

  return [
    '============================================================',
    'PED 2014/68/EU HEAT EXCHANGER CLASSIFICATION REPORT',
    '============================================================',
    `SAP Code:            ${sapCode || '—'}`,
    `Customer Part No.:   ${customerPartNumber || '—'}`,
    `Generated:           ${dateStr}`,
    '',
    '--- DESIGN PARAMETERS ---',
    `Application:         ${result.application.label} (Fluid State: ${result.fluidState})`,
    `Refrigerant:         ${result.refrigerant.label} (PED Fluid Group ${result.fluidGroup} — ${result.refrigerant.safetyClass})`,
    `Secondary Fluid Air: ${input.secondaryFluidAir ? 'Yes (Guideline B-04 eligible)' : 'No (Vessel evaluation)'}`,
    `Max Pressure (PS):   ${input.psBar} bar`,
    geomLine,
    `Header Length (L):   ${input.headerLengthMm} mm`,
    `Type of Joints:      ${input.jointType}`,
    `Header Volume (V_H): ${result.headerVolumeL.toFixed(3)} L`,
    `Total Volume (V):    ${result.vesselEvalVolumeL.toFixed(2)} L (${input.useManualTotalVolume ? 'Manual' : 'Auto-estimate'})`,
    '',
    '--- CLASSIFICATION RESULTS ---',
    `Final PED Category:  ${CATEGORY_META[result.finalCategory].label}`,
    `Equipment Type:      ${result.equipmentType}`,
    `Active Reference:    Annex II — Table ${result.activeTableId}`,
    `Guideline B-04:      CatP = ${CATEGORY_META[result.catP].shortLabel} (Table ${result.pipingTableId}) vs CatV_header = ${CATEGORY_META[result.catVHeader].shortLabel} (Table ${result.vesselTableId})`,
    `PS × DN:             ${result.psTimesDn.toFixed(0)} bar·mm`,
    `PS × V_header:       ${result.psTimesVh.toFixed(1)} bar·L`,
    `PS × V_total:        ${result.psTimesVTotal.toFixed(1)} bar·L`,
    `EN 14276-2 Category: Category ${result.en14276Category} (${result.en14276Rule})`,
    '',
    '--- CONFORMITY & PRESSURE TEST ---',
    `CE Marking:          ${result.ceMarkingText}`,
    `Conformity Modules:  ${result.conformityModules.join(', ')}`,
    `Pressure Test (PT):  ${result.pressureTestTitle}`,
    `PT Notes:            ${result.pressureTestDetail}`,
    `Joint Qualification: ${result.jointQualificationNote}`,
    '',
    '--- ENGINEERING & COMPLIANCE DISCLAIMER ---',
    EXPORT_DISCLAIMER_TEXT,
    '============================================================',
  ].join('\n');
}
