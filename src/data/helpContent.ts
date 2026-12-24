import { CalculatorInput } from '../types/ped';
import headerGeometryImg from '../assets/images/ped_header_geometry_1798020545019.jpg';
import jointsImg from '../assets/images/ped_brazed_welded_joints_1798020545849.jpg';
import airflowB04Img from '../assets/images/ped_coil_airflow_b04_1798020547097.jpg';
import pressureTestImg from '../assets/images/ped_pressure_test_setup_1798020545498.jpg';

export type HelpLang = 'en' | 'it' | 'pl' | 'cs';

export interface HelpLanguageMeta {
  code: HelpLang;
  nativeLabel: string;
  shortCode: string;
  englishName: string;
}

export const HELP_LANGUAGES: HelpLanguageMeta[] = [
  { code: 'en', nativeLabel: 'English', shortCode: 'EN', englishName: 'English' },
  { code: 'it', nativeLabel: 'Italiano', shortCode: 'IT', englishName: 'Italian' },
  { code: 'pl', nativeLabel: 'Polski', shortCode: 'PL', englishName: 'Polish' },
  { code: 'cs', nativeLabel: 'Čeština', shortCode: 'CS', englishName: 'Czech' },
];

export type GlossaryGroupId = 'inputs' | 'geometry' | 'classification' | 'compliance' | 'workspace';

export interface GlossaryItem {
  id: string;
  group: GlossaryGroupId;
  code: string;
  term: string;
  meaning: string;
  ruleOrFormula: string;
  example: string;
}

export interface PictureCallout {
  id: string;
  xPct: number;
  yPct: number;
  label: string;
  detail: string;
}

export interface HelpPictureGuide {
  id: string;
  imageSrc: string;
  maskTopBottom?: boolean;
  topLeftCaption?: string;
  topRightCaption?: string;
  bottomCaption?: string;
  title: string;
  subtitle: string;
  explanation: string;
  callouts: PictureCallout[];
}

export interface HelpAnimationText {
  id: 'geometry' | 'b04' | 'annex-zones' | 'pressure-test';
  title: string;
  subtitle: string;
  badge: string;
  description: string;
  labels: Record<string, string>;
}

export interface TrainingExample {
  id: string;
  title: string;
  expectedOutcome: string;
  scenario: string;
  keyTakeaway: string;
  patch: Partial<CalculatorInput>;
}

export interface HelpBundle {
  modalTitle: string;
  modalSubtitle: string;
  tabs: {
    glossary: string;
    pictures: string;
    animations: string;
    examples: string;
  };
  ui: {
    searchPlaceholder: string;
    allGroups: string;
    groups: Record<GlossaryGroupId, string>;
    formulaLabel: string;
    exampleLabel: string;
    noResults: string;
    playLabel: string;
    pauseLabel: string;
    stepLabel: string;
    tryInCalculator: string;
    expectedResultLabel: string;
    takeawayLabel: string;
    closeLabel: string;
    clickCalloutHint: string;
    languageLabel: string;
    animatedLoopTag: string;
  };
  glossary: GlossaryItem[];
  pictures: HelpPictureGuide[];
  animations: HelpAnimationText[];
  examples: TrainingExample[];
}

export const HELP_IMAGES = {
  headerGeometry: headerGeometryImg,
  joints: jointsImg,
  airflowB04: airflowB04Img,
  pressureTest: pressureTestImg,
};

export const LEGACY_HELP_IMAGE_MAP: Record<string, string> = {
  '/src/assets/images/ped_header_geometry_1798020545019.jpg': headerGeometryImg,
  '/src/assets/images/ped_brazed_welded_joints_1798020545849.jpg': jointsImg,
  '/src/assets/images/ped_coil_airflow_b04_1798020547097.jpg': airflowB04Img,
  '/src/assets/images/ped_pressure_test_setup_1798020545498.jpg': pressureTestImg,
};

const EN_BUNDLE: HelpBundle = {
  modalTitle: 'Interactive PED 2014/68/EU Help & Training Center',
  modalSubtitle:
    'Complete explanations of every interface term, annotated technical illustrations, animated visual explainers, and hands-on training examples.',
  tabs: {
    glossary: 'Interface Glossary',
    pictures: 'Technical Pictures',
    animations: 'Animated Guides (GIFs)',
    examples: 'Training Examples',
  },
  ui: {
    searchPlaceholder: 'Search any term (e.g. PS, DN, B-04, Annex J, Brazed, Category II)...',
    allGroups: 'All Terms',
    groups: {
      inputs: 'Fluid & Operating Inputs',
      geometry: 'Header Geometry & Volume',
      classification: 'PED & EN 14276 Classification',
      compliance: 'Conformity, Joints & PT',
      workspace: 'Diagrams & Tools',
    },
    formulaLabel: 'Rule / Formula',
    exampleLabel: 'Practical Example',
    noResults: 'No glossary terms match your search. Try another keyword.',
    playLabel: 'Play animation',
    pauseLabel: 'Pause animation',
    stepLabel: 'Frame',
    tryInCalculator: 'Load into Calculator',
    expectedResultLabel: 'Expected Classification',
    takeawayLabel: 'Engineering Takeaway',
    closeLabel: 'Close Help',
    clickCalloutHint: 'Click numbered pins on the illustration to inspect each engineering detail.',
    languageLabel: 'Help Language',
    animatedLoopTag: 'Interactive Loop',
  },
  glossary: [
    {
      id: 'application',
      group: 'inputs',
      code: 'APP',
      term: 'Heat Exchanger Application',
      meaning:
        'Defines the thermodynamic duty of the heat exchanger. Under PED 2014/68/EU, the application determines whether the internal fluid behaves as a GAS or a LIQUID and whether the coil is eligible for PED Guideline B-04 piping classification.',
      ruleOrFormula:
        'Condensers, evaporators, gas coolers, heat pump coils, and water/glycol coils above 110°C are treated as GAS (vapour pressure > 0.5 bar above atmospheric). Water/glycol ≤ 110°C and oil coolers are LIQUID.',
      example:
        'Switching from "Air Cooler Water/Glycol (TS ≤ 110°C)" to "TS > 110°C" shifts the active chart from Liquid (Table 9/4) to Gas (Table 7/2), often raising the PED category.',
    },
    {
      id: 'refrigerant-group',
      group: 'inputs',
      code: 'GR 1 / 2',
      term: 'Refrigerant & PED Fluid Group (1 or 2)',
      meaning:
        'PED Article 13 separates all pressurized fluids into two hazard groups based on CLP flammability and toxicity classifications.',
      ruleOrFormula:
        'Group 1 (Dangerous): Flammable (A2L, A2, A3 such as R32, R290, R454B, R1234yf) or Toxic (B2L such as R717 Ammonia). Group 2 (Non-dangerous): Non-flammable/non-toxic (A1 such as R410A, R134a, R744 CO₂, Water, Brine).',
      example:
        'Replacing R410A (Group 2) with R32 or R290 (Group 1) at PS = 45 bar and DN 32 moves a piping coil from Art. 4.3 (Table 7) into Category II (Table 6).',
    },
    {
      id: 'secondary-air',
      group: 'inputs',
      code: 'B-04',
      term: 'Is Secondary Fluid Air? (PED Guideline B-04)',
      meaning:
        'Indicates whether the heat exchanger cools or heats ambient air (finned-tube coil). This single checkbox governs whether PED Guideline B-04 (formerly 2/4) permits classifying the coil as PIPING instead of a VESSEL.',
      ruleOrFormula:
        'If Air = Yes and application is B-04 eligible: compare Piping CatP (Tables 6–9) vs biggest-header Vessel CatV_H (Tables 1–4). If CatP ≥ CatV_H → PIPING. If Air = No → always VESSEL using total internal volume.',
      example:
        'Unchecking "Yes — Air" on an R410A condenser with 28 L total volume forces Vessel Table 2 (PS×V = 1260 bar·L → Category III instead of Piping Category I).',
    },
    {
      id: 'ps',
      group: 'inputs',
      code: 'PS [bar]',
      term: 'Max Allowable Pressure (PS)',
      meaning:
        'The maximum gauge pressure for which the heat exchanger is designed, as specified by the manufacturer. All PED thresholds use PS in bar gauge (bar(g)).',
      ruleOrFormula:
        'Rule 1: If PS ≤ 0.5 bar(g), the equipment is Not Submitted to PED 2014/68/EU. Above 0.5 bar, PS multiplies with DN (bar·mm) or V (bar·L) on Annex II curves.',
      example:
        'Typical R134a coils use PS = 28–32 bar; R410A/R32 coils use PS = 45 bar; transcritical R744 (CO₂) gas coolers use PS = 120–130 bar.',
    },
    {
      id: 'header-material',
      group: 'geometry',
      code: 'Cu / AL / Steel',
      term: 'Header Material (Copper, Aluminium, Stainless Steel)',
      meaning:
        'Selects the metal of the largest distribution/collection header pipe. This switches both the DN determination method and the recommended hydrostatic/pneumatic Pressure Test factor.',
      ruleOrFormula:
        'Copper (Cu): DN is calculated directly as internal bore OD − 2t. Aluminium (AL) & Steel: DN is selected from standard nominal sizes per EN 14276-1 Annex J Table J.1.',
      example:
        'Selecting Steel switches the geometry input to Annex J DN lookup and updates the pressure test recommendation to 1.5 × PS.',
    },
    {
      id: 'od-wall-dn',
      group: 'geometry',
      code: 'OD / t / DN',
      term: 'External Diameter (OD), Wall Thickness (t) & Nominal Size (DN)',
      meaning:
        'DN is the numerical designation of piping size used on PED Annex II Piping Tables (6–9). For copper tubes without a formal DN rating, PED allows using the internal diameter Di = OD − 2 × t.',
      ruleOrFormula:
        'Cu: DN = Di = OD − (2 × t) [mm]. Steel/AL: DN per EN 14276-1 Annex J (optional Di override for exact V_H volume).',
      example:
        'A Copper header of OD = 54 mm and wall thickness t = 2.0 mm yields DN = 54 − 4 = 50.0 mm.',
    },
    {
      id: 'annex-j',
      group: 'geometry',
      code: 'Annex J',
      term: 'EN 14276-1 Annex J (Table J.1)',
      meaning:
        'European refrigeration standard table mapping Steel and Aluminium pipe outside diameters (and imperial NPS sizes) to official PED Nominal Size (DN) values.',
      ruleOrFormula:
        'Clicking the "Annex J Table J.1" info button opens the quick-pick table (DN 6 through DN 400) and automatically fills both DN and typical internal diameter.',
      example:
        'A 60.3 mm OD stainless steel header pipe maps to DN 50 (approx. ID 54.5 mm) in Table J.1.',
    },
    {
      id: 'length-volume',
      group: 'geometry',
      code: 'L / V_H / V',
      term: 'Header Length (L), Header Volume (V_H) & Total Volume (V)',
      meaning:
        'Biggest header length L [mm] computes the internal volume V_H of the largest header alone for the Guideline B-04 check. Total Exchanger Volume V [L] is used whenever the coil is classified as a VESSEL.',
      ruleOrFormula:
        'V_H = (π × Di² / 4) × L × 10⁻⁶ [L]. Auto-estimated Total Volume = 4.5 × V_H (editable via manual override or Admin Settings).',
      example:
        'At Di = 50 mm and L = 1200 mm, V_H = 2.356 L and auto-estimated total coil volume is 10.60 L.',
    },
    {
      id: 'ps-products',
      group: 'geometry',
      code: 'PS×DN / PS×V',
      term: 'Hazard Products (PS × DN and PS × V)',
      meaning:
        'Measures of stored mechanical energy under pressure. On PED Annex II log-log graphs, constant PS×DN or PS×V limits appear as diagonal 45° boundary lines.',
      ruleOrFormula:
        'Piping product = PS [bar] × DN [mm] [bar·mm]. Vessel product = PS [bar] × V [L] [bar·L].',
      example:
        'At PS = 45 bar and DN = 50 mm, PS×DN = 2250 bar·mm, placing Group 2 Gas piping squarely inside Table 7 Category I (between 1000 and 3500).',
    },
    {
      id: 'ped-categories',
      group: 'classification',
      code: 'SEP / I–IV',
      term: 'PED Categories (Not Submitted, Art. 4.3 SEP, Cat. I to IV)',
      meaning:
        'Six escalating hazard levels under PED 2014/68/EU. Higher categories require stricter design verification, Notified Body audits, and permanent joint approvals.',
      ruleOrFormula:
        'Gray: Not Submitted (PS ≤ 0.5) or Art. 4.3 SEP (No CE). Green: Cat. I (CE self-declared). Amber: Cat. II. Orange: Cat. III. Red: Cat. IV (highest hazard).',
      example:
        'Small 22.23×1.5 mm Cu coils at 45 bar R410A stay in Art. 4.3 (SEP) with no CE mark under PED; scaling header OD to 54 mm moves into Category I.',
    },
    {
      id: 'en14276-xy',
      group: 'classification',
      code: 'Cat. X / Y',
      term: 'EN 14276-2 Table 2 (Piping Category X vs. Y)',
      meaning:
        'Refrigeration-specific piping classification defining documentation, material certification, and testing requirements alongside PED categories.',
      ruleOrFormula:
        'Group 1 Cat. X: PS<0.5, or (PS≤10 & DN≤100), or (10<PS≤40 & PS·DN≤1000), or (PS>40 & DN≤25); else Y. Group 2 Cat. X: PS<0.5, or (PS≤35 & PS·DN≤3500), or (PS>35 & DN≤100); else Y.',
      example:
        'R410A (Group 2) at PS = 45 bar and DN = 50 mm satisfies PS > 35 & DN ≤ 100 → Category X.',
    },
    {
      id: 'joints',
      group: 'compliance',
      code: 'Brazed / Welded',
      term: 'Type of Joints (Brazed vs. Welded)',
      meaning:
        'Specifies the permanent joining process used to connect tubes, bends, and headers. Determines applicable European qualification standards and Notified Body oversight under PED Annex I §3.1.2.',
      ruleOrFormula:
        'Brazed: EN ISO 13585 / EN 13134. Welded: EN ISO 9606 / EN ISO 15614. In Categories II, III, and IV, permanent joining procedures and operators MUST be approved by a Notified Body or RTPO.',
      example:
        'A Cat. II R290 brazed copper coil requires third-party approved brazing procedures (BPAR) and certified brazers.',
    },
    {
      id: 'conformity-modules',
      group: 'compliance',
      code: 'CE / Modules',
      term: 'CE Marking & Conformity Assessment Modules',
      meaning:
        'Conformity routes defining how the manufacturer proves PED compliance before placing the heat exchanger on the EU market.',
      ruleOrFormula:
        'Art. 4.3: No CE mark. Cat. I: Module A. Cat. II: A2, D1, E1. Cat. III: B+D, B+F, B+E, B+C2, H. Cat. IV: B+D, B+F, G, H1.',
      example:
        'In Category I (Module A), the manufacturer signs the EU Declaration of Conformity without a Notified Body; in Category II+, the Notified Body 4-digit ID appears next to CE.',
    },
    {
      id: 'pressure-test',
      group: 'compliance',
      code: 'PT [bar]',
      term: 'Recommended Pressure Test (PT)',
      meaning:
        'Strength proof test pressure applied during factory final inspection to verify pressure-bearing integrity under PED Annex I §7.4 and EN 378-2.',
      ruleOrFormula:
        'Cu/Al Art. 4.3: 1.1×PS (with 100% visual test) or 1.43×PS (without). Cu/Al Cat. I–IV: ≥ 1.43×PS. Steel: 1.5×PS or max(1.43×PS, 1.25×PS×f₂₀/f).',
      example:
        'A 45 bar copper coil in Art. 4.3 tests at 49.5 bar (1.1×PS + 100% visual) or 64.4 bar (1.43×PS); a 120 bar steel CO₂ gas cooler tests at 180.0 bar (1.5×PS).',
    },
    {
      id: 'diagrams-trace',
      group: 'workspace',
      code: 'Graphs / Trace',
      term: 'Annex II Log-Log Diagrams, "What Just Changed" & Decision Trace',
      meaning:
        'Interactive training tools on the right panel. Hover over any log-log curve to probe hypothetical operating points, switch between Active / Piping / Vessel / Side-by-Side views, and expand Steps 1–5.',
      ruleOrFormula:
        'Every edit triggers the "What Just Changed" banner explaining in plain language why the PED category or table shifted.',
      example:
        'Switch to "Side-by-Side" to visually compare CatP on Table 7 next to CatV on Table 2 at the same time.',
    },
    {
      id: 'history-export-admin',
      group: 'workspace',
      code: 'Save / PDF / Admin',
      term: 'Saved History, PDF Report, Send Email & Admin Settings',
      meaning:
        'Workflow utilities for archiving runs locally, printing formatted PDF engineering datasheets, drafting pre-filled plain-text email reports, and customizing dropdown lists.',
      ruleOrFormula:
        'Saved History persists in browser localStorage with CSV/JSON export. Admin Settings unlock with PIN (default: admin123) to add custom refrigerants, applications, or default values.',
      example:
        'Click "Submit (Save to History)" to store a coil snapshot, or enter a colleague’s email and click "Send Email" to generate an instant report.',
    },
  ],
  pictures: [
    {
      id: 'pic-geometry',
      imageSrc: HELP_IMAGES.headerGeometry,
      title: 'Figure 1 — Header Pipe Geometry (OD, Wall Thickness t, DN & Length L)',
      subtitle: 'How external dimensions determine internal diameter Di and header volume V_H',
      explanation:
        'PED piping classification depends on Nominal Size (DN), while Guideline B-04 Vessel comparison depends on the internal volume V_H of the single largest header pipe.',
      callouts: [
        {
          id: 'c1',
          xPct: 22,
          yPct: 68,
          label: '1. Pipe Wall Thickness (t)',
          detail: 'Measured in mm. For Copper headers, subtract 2 × t from OD to obtain internal diameter Di = DN.',
        },
        {
          id: 'c2',
          xPct: 33,
          yPct: 48,
          label: '2. Internal Bore (Di / DN)',
          detail: 'Controls both the Piping DN axis and the squared area (π·Di²/4) used to calculate V_H.',
        },
        {
          id: 'c3',
          xPct: 64,
          yPct: 29,
          label: '3. External Diameter (OD)',
          detail: 'Standard copper sizes (e.g. 22.23 mm, 28.58 mm, 54 mm) are entered directly when Cu is selected.',
        },
        {
          id: 'c4',
          xPct: 56,
          yPct: 60,
          label: '4. Header Length (L)',
          detail: 'Total cylindrical length of the biggest header in mm. Multiplied by bore area to compute V_H [L].',
        },
      ],
    },
    {
      id: 'pic-airflow',
      imageSrc: HELP_IMAGES.airflowB04,
      title: 'Figure 2 — Air-Cooled Finned-Tube Coil & PED Guideline B-04',
      subtitle: 'Why "Is Secondary Fluid Air? = Yes" unlocks Piping predominance',
      explanation:
        'When air is the secondary heat-transfer medium (condensers, evaporators, gas coolers, dry coolers), PED Guideline B-04 lets engineers compare Piping CatP against the largest header Vessel CatV_H.',
      callouts: [
        {
          id: 'a1',
          xPct: 24,
          yPct: 42,
          label: '1. Biggest Distribution Header',
          detail: 'Evaluated both as Piping (using DN) and as an individual Vessel (using header volume V_H alone).',
        },
        {
          id: 'a2',
          xPct: 50,
          yPct: 62,
          label: '2. Secondary Fluid = Air',
          detail: 'Airflow across aluminium fins qualifies the coil for Guideline B-04. Non-air coils (water/brine shell) must be Vessels.',
        },
        {
          id: 'a3',
          xPct: 71,
          yPct: 36,
          label: '3. Finned Tube Bundle',
          detail: 'Only included in Total Volume V when CatV_H > CatP or when Secondary Fluid Air is set to No.',
        },
      ],
    },
    {
      id: 'pic-joints',
      imageSrc: HELP_IMAGES.joints,
      maskTopBottom: true,
      topLeftCaption: 'Brazed Copper Joint (EN ISO 13585)',
      topRightCaption: 'TIG-Welded Steel Joint (EN ISO 9606)',
      bottomCaption: 'PED Annex I §3.1.2 — Permanent Joining Qualification by Category',
      title: 'Figure 3 — Permanent Joints: Brazed vs. Welded',
      subtitle: 'Qualification requirements under PED Annex I §3.1.2',
      explanation:
        'Selecting Brazed or Welded updates the exact joining qualification standards. Starting at Category II, permanent joining procedures and operators require third-party Notified Body / RTPO approval.',
      callouts: [
        {
          id: 'j1',
          xPct: 24,
          yPct: 52,
          label: '1. Brazed Capillary Fillet',
          detail: 'Standard for Copper headers & coils. Governed by EN ISO 13585 (brazers) and EN 13134 (procedures).',
        },
        {
          id: 'j2',
          xPct: 75,
          yPct: 52,
          label: '2. TIG-Welded Bead',
          detail: 'Standard for Stainless Steel & CO₂ high-pressure headers. Governed by EN ISO 9606 & EN ISO 15614.',
        },
      ],
    },
    {
      id: 'pic-pt',
      imageSrc: HELP_IMAGES.pressureTest,
      title: 'Figure 4 — Factory Strength Pressure Test (PT) Setup',
      subtitle: 'Applying 1.1×PS, 1.43×PS, or 1.5×PS during final assessment',
      explanation:
        'Before delivery, every pressure-bearing heat exchanger undergoes a strength test based on PS, Header Material, and PED Category per PED Annex I §7.4 and EN 378-2.',
      callouts: [
        {
          id: 'p1',
          xPct: 33,
          yPct: 35,
          label: '1. Calibrated Pressure Gauges',
          detail: 'Verify test pressure PT reaches 1.1×PS (Cu/Al SEP + visual), 1.43×PS (PED min), or 1.5×PS (Steel).',
        },
        {
          id: 'p2',
          xPct: 46,
          yPct: 26,
          label: '2. Safety Relief Valve',
          detail: 'Protects the test bench and heat exchanger against over-pressurization during pneumatic or hydrostatic testing.',
        },
        {
          id: 'p3',
          xPct: 68,
          yPct: 48,
          label: '3. Sealed Heat Exchanger Coil',
          detail: 'All brazed or welded joints are inspected for zero permanent deformation or leakage.',
        },
      ],
    },
  ],
  animations: [
    {
      id: 'geometry',
      title: 'How Wall Thickness & Material Change DN and Header Volume',
      subtitle: 'Copper (OD − 2t) vs. Steel/Aluminium (EN 14276-1 Annex J)',
      badge: 'Geometry',
      description:
        'Watch how increasing wall thickness reduces the internal bore Di on a Copper header, directly shrinking V_H and shifting DN on the Annex II chart.',
      labels: {
        s1Title: 'Copper Standard Wall',
        s2Title: 'Copper Heavy Wall',
        s3Title: 'Steel Annex J DN 50',
        od: 'OD',
        wall: 'Wall t',
        dn: 'Effective DN',
        vh: 'Header V_H (L=1200mm)',
      },
    },
    {
      id: 'b04',
      title: 'PED Guideline B-04 Decision Flow (Piping vs. Vessel)',
      subtitle: 'Animated comparison of Air = Yes vs. Air = No',
      badge: 'Guideline B-04',
      description:
        'Traces how the calculator evaluates CatP against CatV_header when Secondary Fluid Air is checked, and why unchecking Air forces full Vessel evaluation.',
      labels: {
        inputNode: 'Heat Exchanger Input',
        airCheck: 'Secondary Fluid = Air?',
        yesBranch: 'YES → Compare CatP vs CatV_H',
        noBranch: 'NO → Direct Vessel',
        pipingWin: 'CatP ≥ CatV_H → PIPING',
        vesselWin: 'Use Total Volume V → VESSEL',
        step1: 'Air = Yes & CatP ≥ CatV_H → Classified as PIPING',
        step2: 'Air = Yes & CatV_H > CatP → Header Vessel predominates',
        step3: 'Air = No (Water/Oil) → Always VESSEL (Total Volume)',
      },
    },
    {
      id: 'annex-zones',
      title: 'Operating Point Crossing PED Annex II Category Zones',
      subtitle: 'Live trajectory from PS ≤ 0.5 bar up to Category III',
      badge: 'Annex II Curve',
      description:
        'Shows how rising PS and DN push the operating point across diagonal PS·DN boundary lines and change CE marking and Notified Body requirements.',
      labels: {
        notSub: 'Not Submitted (≤ 0.5 bar)',
        sep: 'Art. 4.3 (SEP) — No CE',
        cat1: 'Category I — Module A (CE)',
        cat2: 'Category II — Notified Body',
        cat3: 'Category III — EU-Type + NB',
      },
    },
    {
      id: 'pressure-test',
      title: 'Recommended Pressure Test (PT) Factor Comparison',
      subtitle: 'Sweep across 1.1×PS, 1.43×PS, and 1.5×PS at PS = 45 bar',
      badge: 'Pressure Test',
      description:
        'Visualizes the three factory strength test thresholds used for Copper/Aluminium Art. 4.3, PED Cat. I–IV, and Stainless Steel headers.',
      labels: {
        m1: 'Cu/Al Art. 4.3 (+100% Visual)',
        m2: 'Cu/Al PED Standard (Annex I §7.4)',
        m3: 'Stainless Steel Header',
        psBase: 'Design PS = 45 bar',
      },
    },
  ],
  examples: [
    {
      id: 'ex-sep-cu',
      title: 'Example 1 — Small Copper R410A Condenser (Art. 4.3 SEP)',
      expectedOutcome: 'Art. 4.3 (SEP) · PIPING · Table 7 · EN 14276-2 Cat. X',
      scenario:
        'Standard commercial air-cooled condenser: R410A (Group 2, Gas), Secondary Fluid Air = Yes, PS = 45 bar, Copper header 22.23 × 1.5 mm (DN = 19.2 mm ≤ 32 mm), Length = 1200 mm, Brazed joints.',
      keyTakeaway:
        'Because DN (19.2 mm) ≤ 32 mm on Table 7 and header volume V_H (0.348 L) ≤ 1 L on Table 2, both CatP and CatV_H are Art. 4.3 (SEP). No CE mark under PED is permitted; PT = 49.5 bar with 100% visual check.',
      patch: {
        projectName: 'Ex. 1 — Small R410A Condenser (SEP)',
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
      id: 'ex-cat1-cu',
      title: 'Example 2 — Large Header R410A Condenser (Category I Piping)',
      expectedOutcome: 'Category I · PIPING · Table 7 · Module A (CE)',
      scenario:
        'Same R410A air-cooled condenser at PS = 45 bar, but scaled up to a 54 × 2.0 mm Copper header (DN = 50.0 mm, V_H = 2.356 L, PS×DN = 2250 bar·mm).',
      keyTakeaway:
        'Increasing DN above 32 mm moves Table 7 into Category I (32 < DN ≤ 100 & PS·DN > 1000). Header CatV_H on Table 2 is also Category I (PS·V_H = 106 bar·L), so CatP ≥ CatV_H holds → PIPING Category I.',
      patch: {
        projectName: 'Ex. 2 — 54mm Header R410A Condenser (Cat. I)',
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
      id: 'ex-r290-cat2',
      title: 'Example 3 — Flammable R290 Propane Evaporator (Category II)',
      expectedOutcome: 'Category II · PIPING · Table 6 · Notified Body Required',
      scenario:
        'Air-cooled DX Evaporator using R290 Propane (Group 1 Flammable A3), PS = 28 bar, Copper 42 × 2.0 mm header (DN = 38.0 mm), Length = 1500 mm, Brazed joints.',
      keyTakeaway:
        'Fluid Group 1 uses the stricter Table 6! At DN = 38 mm (> 25 mm) and PS×DN = 1064 (> 1000), the coil reaches Category II (Modules A2/D1/E1) and requires Notified Body approval of brazing procedures & operators.',
      patch: {
        projectName: 'Ex. 3 — R290 Propane Evaporator (Cat. II)',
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
      id: 'ex-co2-steel',
      title: 'Example 4 — Transcritical CO₂ Gas Cooler (Steel DN 50, Welded)',
      expectedOutcome: 'Category II · VESSEL · Table 2 (Header Vessel Predominates)',
      scenario:
        'High-pressure R744 (CO₂, Group 2) air-cooled Gas Cooler at PS = 120 bar with Stainless Steel DN 50 welded header (ID = 54.5 mm), Length = 1800 mm.',
      keyTakeaway:
        'Even with Air = Yes, CatP on Table 7 is Category I (DN ≤ 100), whereas header CatV_H on Table 2 is Category II (PS·V_H = 504 bar·L > 200). Because CatV_H > CatP, Guideline B-04 forces full VESSEL evaluation using Total Volume!',
      patch: {
        projectName: 'Ex. 4 — CO2 Gas Cooler 120 bar Steel',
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
      id: 'ex-non-air-vessel',
      title: 'Example 5 — Water-Cooled Condenser (Secondary Fluid Air = No)',
      expectedOutcome: 'Category III · VESSEL · Table 2 · Total Volume 28 L',
      scenario:
        'R410A condenser cooled by water instead of air (Secondary Fluid Air = No), PS = 45 bar, Steel DN 65 welded header, manual Total Internal Volume V = 28 L.',
      keyTakeaway:
        'Unchecking "Secondary Fluid Air" immediately disables Guideline B-04. Evaluated on Vessel Table 2 with PS×V = 1260 bar·L (between 1000 and 3000) → Category III with full Notified Body & welding approvals.',
      patch: {
        projectName: 'Ex. 5 — Water-Cooled Condenser (Vessel Cat. III)',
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
  ],
};

const IT_BUNDLE: HelpBundle = {
  modalTitle: 'Guida Interattiva e Formazione PED 2014/68/UE',
  modalSubtitle:
    'Spiegazione completa di ogni termine dell’interfaccia, illustrazioni tecniche annotate, schemi animati ed esempi pratici caricabili nel calcolatore.',
  tabs: {
    glossary: 'Glossario Interfaccia',
    pictures: 'Immagini Tecniche',
    animations: 'Guide Animate (GIF)',
    examples: 'Esempi Formativi',
  },
  ui: {
    searchPlaceholder: 'Cerca un termine (es. PS, DN, B-04, Annex J, Brasato, Categoria II)...',
    allGroups: 'Tutti i termini',
    groups: {
      inputs: 'Fluido e Condizioni Operative',
      geometry: 'Geometria Collettore e Volume',
      classification: 'Classificazione PED e EN 14276',
      compliance: 'Conformità, Giunzioni e PT',
      workspace: 'Grafici e Strumenti',
    },
    formulaLabel: 'Regola / Formula',
    exampleLabel: 'Esempio Pratico',
    noResults: 'Nessun termine trovato per la ricerca. Prova un’altra parola chiave.',
    playLabel: 'Avvia animazione',
    pauseLabel: 'Metti in pausa',
    stepLabel: 'Fase',
    tryInCalculator: 'Carica nel Calcolatore',
    expectedResultLabel: 'Classificazione Attesa',
    takeawayLabel: 'Nota Ingegneristica',
    closeLabel: 'Chiudi Guida',
    clickCalloutHint: 'Clicca sui punti numerati sull’immagine per leggere ogni dettaglio tecnico.',
    languageLabel: 'Lingua Guida',
    animatedLoopTag: 'Animazione Continua',
  },
  glossary: [
    {
      id: 'application',
      group: 'inputs',
      code: 'APP',
      term: 'Applicazione Scambiatore di Calore',
      meaning:
        'Definisce il tipo di scambiatore termico. Secondo la Direttiva PED 2014/68/UE determina lo stato fisico del fluido (GAS o LIQUIDO) e l’idoneità alla Linea Guida B-04 per la classificazione come Tubazione.',
      ruleOrFormula:
        'Condensatori, evaporatori, gas cooler, batterie pompa di calore e acqua/glicole > 110°C sono trattati come GAS (tensione di vapore > 0,5 bar). Acqua/glicole ≤ 110°C e refrigeranti olio sono LIQUIDI.',
      example:
        'Passando da "Air Cooler Water/Glycol (TS ≤ 110°C)" a "TS > 110°C" la tabella passa da Liquido (Tab. 9/4) a Gas (Tab. 7/2).',
    },
    {
      id: 'refrigerant-group',
      group: 'inputs',
      code: 'GR 1 / 2',
      term: 'Refrigerante e Gruppo Fluido PED (1 o 2)',
      meaning:
        'L’Articolo 13 della PED divide tutti i fluidi in pressione in due gruppi di pericolosità secondo infiammabilità e tossicità (CLP).',
      ruleOrFormula:
        'Gruppo 1 (Pericolosi): Infiammabili (A2L, A2, A3 come R32, R290, R454B, R1234yf) o Tossici (B2L come R717 Ammoniaca). Gruppo 2 (Non pericolosi): Non infiammabili/non tossici (A1 come R410A, R134a, R744 CO₂, Acqua).',
      example:
        'Sostituire R410A (Gruppo 2) con R290 o R32 (Gruppo 1) a PS = 45 bar e DN 32 sposta la tubazione da Art. 4.3 (Tab. 7) a Categoria II (Tab. 6).',
    },
    {
      id: 'secondary-air',
      group: 'inputs',
      code: 'B-04',
      term: 'Il Fluido Secondario è Aria? (Linea Guida PED B-04)',
      meaning:
        'Indica se lo scambiatore raffredda o riscalda aria ambiente (batteria alettata). Questa spunta attiva la verifica di predominanza PED B-04 tra Tubazione e Recipiente.',
      ruleOrFormula:
        'Se Aria = Sì e applicazione idonea B-04: confronta CatP (Tubazioni Tab. 6–9) con CatV_H del solo collettore più grande (Tab. 1–4). Se CatP ≥ CatV_H → TUBAZIONE. Se Aria = No → sempre RECIPIENTE su volume totale.',
      example:
        'Deselezionando "Yes — Air" su un condensatore R410A da 28 L totali si forza la Tabella 2 Recipienti (PS×V = 1260 bar·L → Categoria III).',
    },
    {
      id: 'ps',
      group: 'inputs',
      code: 'PS [bar]',
      term: 'Pressione Massima Ammissibile (PS)',
      meaning:
        'Massima pressione relativa di progetto specificata dal fabbricante in bar relativi (bar(g)).',
      ruleOrFormula:
        'Regola 1: se PS ≤ 0,5 bar(g), l’attrezzatura non è soggetta alla PED 2014/68/UE. Oltre 0,5 bar, PS si moltiplica con DN o V sui grafici Allegato II.',
      example:
        'Valori tipici: R134a = 28–32 bar; R410A/R32 = 45 bar; Gas Cooler CO₂ transcritico = 120–130 bar.',
    },
    {
      id: 'header-material',
      group: 'geometry',
      code: 'Cu / AL / Steel',
      term: 'Materiale del Collettore (Rame, Alluminio, Acciaio Inox)',
      meaning:
        'Seleziona il materiale del collettore principale. Determina sia la modalità di calcolo del DN sia il coefficiente consigliato per la prova di pressione PT.',
      ruleOrFormula:
        'Rame (Cu): DN = diametro interno OD − 2t. Alluminio (AL) e Acciaio (Steel): DN da tabella unificata EN 14276-1 Allegato J Tabella J.1.',
      example:
        'Selezionando Steel si attiva la tabella DN Allegato J e la prova di pressione consigliata passa a 1,5 × PS.',
    },
    {
      id: 'od-wall-dn',
      group: 'geometry',
      code: 'OD / t / DN',
      term: 'Diametro Esterno (OD), Spessore Parete (t) e DN',
      meaning:
        'DN è la dimensione nominale usata nelle Tabelle Tubazioni (6–9). Per tubi in rame privi di DN normalizzato, la PED utilizza il diametro interno Di = OD − 2 × t.',
      ruleOrFormula:
        'Cu: DN = Di = OD − (2 × t) [mm]. Acciaio/AL: DN da EN 14276-1 Allegato J (con opzione override Di per il volume V_H).',
      example:
        'Un collettore in rame OD = 54 mm e spessore t = 2,0 mm genera DN = 54 − 4 = 50,0 mm.',
    },
    {
      id: 'annex-j',
      group: 'geometry',
      code: 'Allegato J',
      term: 'EN 14276-1 Allegato J (Tabella J.1)',
      meaning:
        'Tabella normativa europea che associa i diametri esterni dei tubi in acciaio e alluminio (e pollici NPS) ai valori ufficiali di DN per la classificazione PED.',
      ruleOrFormula:
        'Il pulsante informativo "Annex J Table J.1" apre la tabella interattiva (DN 6 – DN 400) per compilare automaticamente DN e diametro interno.',
      example:
        'Un tubo inox OD 60,3 mm corrisponde a DN 50 (diametro interno medio 54,5 mm).',
    },
    {
      id: 'length-volume',
      group: 'geometry',
      code: 'L / V_H / V',
      term: 'Lunghezza Collettore (L), Volume Collettore (V_H) e Volume Totale (V)',
      meaning:
        'La lunghezza L [mm] del collettore più grande serve a calcolare V_H per il test B-04. Il Volume Totale V [L] si usa quando lo scambiatore ricade nei Recipienti.',
      ruleOrFormula:
        'V_H = (π × Di² / 4) × L × 10⁻⁶ [L]. Volume Totale stimato = 4,5 × V_H (modificabile manualmente o nelle Impostazioni Admin).',
      example:
        'Con Di = 50 mm e L = 1200 mm si ottiene V_H = 2,356 L e volume totale stimato 10,60 L.',
    },
    {
      id: 'ps-products',
      group: 'geometry',
      code: 'PS×DN / PS×V',
      term: 'Prodotti di Pericolosità (PS × DN e PS × V)',
      meaning:
        'Misurano l’energia accumulata nel fluido in pressione. Sui diagrammi log-log dell’Allegato II corrispondono alle linee diagonali di confine tra categorie.',
      ruleOrFormula:
        'Tubazioni: PS [bar] × DN [mm] [bar·mm]. Recipienti: PS [bar] × V [L] [bar·L].',
      example:
        'A PS = 45 bar e DN = 50 mm, PS×DN = 2250 bar·mm → Categoria I su Tabella 7.',
    },
    {
      id: 'ped-categories',
      group: 'classification',
      code: 'SEP / I–IV',
      term: 'Categorie PED (Non Soggetto, Art. 4.3 SEP, Cat. I–IV)',
      meaning:
        'Sei livelli crescenti di rischio secondo la Direttiva PED 2014/68/UE. All’aumentare della categoria crescono i controlli e l’intervento dell’Organismo Notificato.',
      ruleOrFormula:
        'Grigio: Non soggetto (PS ≤ 0,5) o Art. 4.3 SEP (No CE). Verde: Cat. I (CE autocertificata). Giallo: Cat. II. Arancione: Cat. III. Rosso: Cat. IV.',
      example:
        'Una batteria in rame 22,23×1,5 mm a 45 bar R410A è Art. 4.3 (SEP); con collettore da 54 mm sale in Categoria I.',
    },
    {
      id: 'en14276-xy',
      group: 'classification',
      code: 'Cat. X / Y',
      term: 'EN 14276-2 Tabella 2 (Categoria Tubazioni X vs Y)',
      meaning:
        'Classificazione specifica per tubazioni frigorifere che definisce requisiti di progettazione, materiali e collaudo in aggiunta alla PED.',
      ruleOrFormula:
        'Gruppo 1 Cat. X: PS<0,5 oppure (PS≤10 & DN≤100) oppure (10<PS≤40 & PS·DN≤1000) oppure (PS>40 & DN≤25); altrimenti Y. Gruppo 2 Cat. X: PS<0,5 oppure (PS≤35 & PS·DN≤3500) oppure (PS>35 & DN≤100); altrimenti Y.',
      example:
        'R410A (Gruppo 2) a PS = 45 bar e DN = 50 mm rispetta PS > 35 e DN ≤ 100 → Categoria X.',
    },
    {
      id: 'joints',
      group: 'compliance',
      code: 'Brasato / Saldato',
      term: 'Tipo di Giunzioni (Brasate vs. Saldate)',
      meaning:
        'Indica il processo di giunzione permanente tra tubi e collettori. Determina le norme di qualifica di processi e operatori richieste dall’Allegato I §3.1.2.',
      ruleOrFormula:
        'Brasate: EN ISO 13585 / EN 13134. Saldate: EN ISO 9606 / EN ISO 15614. Dalla Categoria II in su è obbligatoria l’approvazione da Organismo Notificato o Entità Terza Riconosciuta.',
      example:
        'Un evaporatore R290 brasato in Categoria II richiede qualifica BPAR e brasatori certificati da ente terzo.',
    },
    {
      id: 'conformity-modules',
      group: 'compliance',
      code: 'CE / Moduli',
      term: 'Marcatura CE e Moduli di Valutazione Conformità',
      meaning:
        'Percorsi normativi che il costruttore deve seguire prima di immettere lo scambiatore sul mercato europeo.',
      ruleOrFormula:
        'Art. 4.3: Nessuna marcatura CE. Cat. I: Modulo A. Cat. II: A2, D1, E1. Cat. III: B+D, B+F, B+E, B+C2, H. Cat. IV: B+D, B+F, G, H1.',
      example:
        'In Categoria I (Modulo A) il fabbricante redige la Dichiarazione UE in autonomia; in Categoria II+ serve il numero dell’Organismo Notificato.',
    },
    {
      id: 'pressure-test',
      group: 'compliance',
      code: 'PT [bar]',
      term: 'Prova di Pressione Consigliata (PT)',
      meaning:
        'Pressione di prova di resistenza in fabbrica secondo PED Allegato I §7.4 e norma EN 378-2.',
      ruleOrFormula:
        'Cu/Al Art. 4.3: 1,1×PS (con controllo visivo 100%) o 1,43×PS. Cu/Al Cat. I–IV: ≥ 1,43×PS. Acciaio: 1,5×PS oppure max(1,43×PS, 1,25×PS×f₂₀/f).',
      example:
        'Batteria Cu 45 bar in Art. 4.3: 49,5 bar (con visivo 100%) o 64,4 bar; Gas Cooler inox 120 bar: 180,0 bar.',
    },
    {
      id: 'diagrams-trace',
      group: 'workspace',
      code: 'Grafici / Traccia',
      term: 'Diagrammi Log-Log Allegato II, "Cosa è Cambiato" e Traccia Decisionale',
      meaning:
        'Strumenti interattivi sul pannello destro: muovi il cursore sui grafici per ispezionare qualsiasi punto, confronta Tubazione e Recipiente affiancati ed espandi i 5 passaggi.',
      ruleOrFormula:
        'Ogni modifica aggiorna il banner "What Just Changed" spiegando l’impatto esatto sulla categoria finale.',
      example:
        'Usa la vista "Side-by-Side" per osservare contemporaneamente Tabella 7 (Tubazione) e Tabella 2 (Recipiente).',
    },
    {
      id: 'history-export-admin',
      group: 'workspace',
      code: 'Storico / PDF / Admin',
      term: 'Storico Salvato, Report PDF, Invio Email e Impostazioni Admin',
      meaning:
        'Funzioni per archiviare i calcoli in locale, stampare la scheda tecnica in PDF, preparare email precompilate e personalizzare i menu a tendina.',
      ruleOrFormula:
        'Lo storico si salva in localStorage con esportazione CSV/JSON. Le Impostazioni Admin si sbloccano con PIN (predefinito: admin123).',
      example:
        'Salva un progetto nello storico o esporta subito il PDF completo di grafico Allegato II.',
    },
  ],
  pictures: [
    {
      id: 'pic-geometry',
      imageSrc: HELP_IMAGES.headerGeometry,
      title: 'Figura 1 — Geometria del Collettore (OD, Spessore t, DN e Lunghezza L)',
      subtitle: 'Come le quote esterne determinano diametro interno Di e volume V_H',
      explanation:
        'La classificazione Tubazioni usa il DN, mentre la verifica Recipiente B-04 utilizza il volume interno V_H del collettore più grande.',
      callouts: [
        {
          id: 'c1',
          xPct: 22,
          yPct: 68,
          label: '1. Spessore Parete (t)',
          detail: 'In mm. Per collettori in Rame si sottrae 2 × t dal diametro esterno OD per ricavare Di = DN.',
        },
        {
          id: 'c2',
          xPct: 33,
          yPct: 48,
          label: '2. Diametro Interno (Di / DN)',
          detail: 'Determina l’asse DN delle tubazioni e la sezione (π·Di²/4) per il volume V_H.',
        },
        {
          id: 'c3',
          xPct: 64,
          yPct: 29,
          label: '3. Diametro Esterno (OD)',
          detail: 'Valori standard rame (es. 22,23 mm, 28,58 mm, 54 mm) inseriti direttamente con Cu selezionato.',
        },
        {
          id: 'c4',
          xPct: 56,
          yPct: 60,
          label: '4. Lunghezza Collettore (L)',
          detail: 'Lunghezza cilindrica del collettore maggiore in mm per il calcolo di V_H [L].',
        },
      ],
    },
    {
      id: 'pic-airflow',
      imageSrc: HELP_IMAGES.airflowB04,
      title: 'Figura 2 — Batteria Alettata ad Aria e Linea Guida PED B-04',
      subtitle: 'Perché "Fluido Secondario = Aria (Sì)" abilita la predominanza Tubazione',
      explanation:
        'Quando il fluido secondario è aria (condensatori, evaporatori, gas cooler, dry cooler), la Linea Guida B-04 confronta CatP con CatV_H del collettore più grande.',
      callouts: [
        {
          id: 'a1',
          xPct: 24,
          yPct: 42,
          label: '1. Collettore Principale',
          detail: 'Valutato sia come Tubazione (DN) sia come Recipiente singolo (solo V_H).',
        },
        {
          id: 'a2',
          xPct: 50,
          yPct: 62,
          label: '2. Fluido Secondario = Aria',
          detail: 'Il flusso d’aria sulle alette qualifica la batteria per B-04. Scambiatori a liquido vanno sempre nei Recipienti.',
        },
        {
          id: 'a3',
          xPct: 71,
          yPct: 36,
          label: '3. Fascio Tubiero Alettato',
          detail: 'Incluso nel Volume Totale V solo quando CatV_H > CatP o quando Aria = No.',
        },
      ],
    },
    {
      id: 'pic-joints',
      imageSrc: HELP_IMAGES.joints,
      maskTopBottom: true,
      topLeftCaption: 'Giunzione Brasata Rame (EN ISO 13585)',
      topRightCaption: 'Giunzione Saldata TIG Inox (EN ISO 9606)',
      bottomCaption: 'PED Allegato I §3.1.2 — Qualifica Giunzioni Permanenti per Categoria',
      title: 'Figura 3 — Giunzioni Permanenti: Brasate vs. Saldate',
      subtitle: 'Requisiti di qualifica secondo PED Allegato I §3.1.2',
      explanation:
        'La scelta tra Brasato e Saldato aggiorna le norme di qualifica. Dalla Categoria II in poi, procedure e operatori devono essere approvati da un Organismo Notificato o RTPO.',
      callouts: [
        {
          id: 'j1',
          xPct: 24,
          yPct: 52,
          label: '1. Brasatura Forte Capillare',
          detail: 'Tipica dei collettori in rame. Regolata da EN ISO 13585 (operatori) e EN 13134 (procedure).',
        },
        {
          id: 'j2',
          xPct: 75,
          yPct: 52,
          label: '2. Saldatura TIG Inox',
          detail: 'Tipica di acciaio inox e CO₂ ad alta pressione. Regolata da EN ISO 9606 e EN ISO 15614.',
        },
      ],
    },
    {
      id: 'pic-pt',
      imageSrc: HELP_IMAGES.pressureTest,
      title: 'Figura 4 — Banco Prova di Pressione in Fabbrica (PT)',
      subtitle: 'Applicazione di 1,1×PS, 1,43×PS o 1,5×PS nel collaudo finale',
      explanation:
        'Prima della spedizione ogni scambiatore esegue la prova di resistenza in base a PS, materiale del collettore e categoria PED (Allegato I §7.4 e EN 378-2).',
      callouts: [
        {
          id: 'p1',
          xPct: 33,
          yPct: 35,
          label: '1. Manometri Tarati',
          detail: 'Verificano il raggiungimento di 1,1×PS (Cu/Al SEP + visivo), 1,43×PS (minimo PED) o 1,5×PS (Acciaio).',
        },
        {
          id: 'p2',
          xPct: 46,
          yPct: 26,
          label: '2. Valvola di Sicurezza',
          detail: 'Protegge il banco e la batteria da sovrappressioni durante la prova pneumatica o idrostatica.',
        },
        {
          id: 'p3',
          xPct: 68,
          yPct: 48,
          label: '3. Batteria in Prova',
          detail: 'Verifica assenza di deformazioni permanenti e tenuta di tutte le giunzioni brasate o saldate.',
        },
      ],
    },
  ],
  animations: [
    {
      id: 'geometry',
      title: 'Effetto di Spessore e Materiale su DN e Volume Collettore',
      subtitle: 'Rame (OD − 2t) vs. Acciaio/Alluminio (EN 14276-1 Allegato J)',
      badge: 'Geometria',
      description:
        'Osserva come l’aumento dello spessore parete riduca il diametro interno Di del rame, diminuendo V_H e spostando DN sul grafico.',
      labels: {
        s1Title: 'Rame Spessore Standard',
        s2Title: 'Rame Parete Rinforzata',
        s3Title: 'Acciaio Allegato J DN 50',
        od: 'OD',
        wall: 'Spessore t',
        dn: 'DN Effettivo',
        vh: 'Volume V_H (L=1200mm)',
      },
    },
    {
      id: 'b04',
      title: 'Flusso Decisionale Linea Guida PED B-04 (Tubazione vs Recipiente)',
      subtitle: 'Confronto animato tra Aria = Sì e Aria = No',
      badge: 'Linea Guida B-04',
      description:
        'Mostra come il calcolatore confronta CatP e CatV_H quando il fluido secondario è aria, e perché disattivando Aria si passa al Recipiente.',
      labels: {
        inputNode: 'Dati Scambiatore',
        airCheck: 'Fluido Secondario = Aria?',
        yesBranch: 'SÌ → Confronta CatP vs CatV_H',
        noBranch: 'NO → Recipiente Diretto',
        pipingWin: 'CatP ≥ CatV_H → TUBAZIONE',
        vesselWin: 'Usa Volume Totale V → RECIPIENTE',
        step1: 'Aria = Sì e CatP ≥ CatV_H → Classificato TUBAZIONE',
        step2: 'Aria = Sì e CatV_H > CatP → Predomina il Recipiente',
        step3: 'Aria = No (Acqua/Olio) → Sempre RECIPIENTE (Volume Totale)',
      },
    },
    {
      id: 'annex-zones',
      title: 'Punto Operativo tra le Zone dell’Allegato II PED',
      subtitle: 'Traiettoria da PS ≤ 0,5 bar fino alla Categoria III',
      badge: 'Curva Allegato II',
      description:
        'Mostra come l’aumento di PS e DN attraversa le diagonali PS·DN cambiando marcatura CE e moduli di conformità.',
      labels: {
        notSub: 'Non Soggetto (≤ 0,5 bar)',
        sep: 'Art. 4.3 (SEP) — No CE',
        cat1: 'Categoria I — Modulo A (CE)',
        cat2: 'Categoria II — Org. Notificato',
        cat3: 'Categoria III — Esame UE + ON',
      },
    },
    {
      id: 'pressure-test',
      title: 'Confronto Fattori Prova di Pressione (PT)',
      subtitle: 'Passaggio tra 1,1×PS, 1,43×PS e 1,5×PS con PS = 45 bar',
      badge: 'Prova PT',
      description:
        'Visualizza le tre soglie di prova di resistenza in fabbrica per Rame/Alluminio Art. 4.3, Cat. I–IV e Acciaio Inox.',
      labels: {
        m1: 'Cu/Al Art. 4.3 (+100% Visivo)',
        m2: 'Cu/Al Standard PED (All. I §7.4)',
        m3: 'Collettore Acciaio Inox',
        psBase: 'Progetto PS = 45 bar',
      },
    },
  ],
  examples: EN_BUNDLE.examples.map((ex, idx) => {
    const itOverrides = [
      {
        title: 'Esempio 1 — Piccolo Condensatore R410A in Rame (Art. 4.3 SEP)',
        expectedOutcome: 'Art. 4.3 (SEP) · TUBAZIONE · Tabella 7 · EN 14276-2 Cat. X',
        scenario:
          'Condensatore ad aria standard: R410A (Gruppo 2, Gas), Aria = Sì, PS = 45 bar, collettore Rame 22,23 × 1,5 mm (DN = 19,2 mm ≤ 32 mm), L = 1200 mm, brasato.',
        keyTakeaway:
          'Con DN ≤ 32 mm su Tabella 7 e V_H (0,348 L) ≤ 1 L su Tabella 2, sia CatP sia CatV_H sono Art. 4.3 (SEP). Nessuna marcatura CE PED; PT = 49,5 bar con controllo visivo 100%.',
      },
      {
        title: 'Esempio 2 — Condensatore R410A Collettore 54 mm (Categoria I)',
        expectedOutcome: 'Categoria I · TUBAZIONE · Tabella 7 · Modulo A (CE)',
        scenario:
          'Stesso condensatore R410A a PS = 45 bar ma con collettore Rame 54 × 2,0 mm (DN = 50,0 mm, V_H = 2,356 L, PS×DN = 2250 bar·mm).',
        keyTakeaway:
          'Superando DN 32 mm si entra in Categoria I su Tabella 7. Anche CatV_H è Categoria I (PS·V_H = 106 bar·L), quindi CatP ≥ CatV_H → TUBAZIONE Categoria I.',
      },
      {
        title: 'Esempio 3 — Evaporatore a Propano R290 Infiammabile (Categoria II)',
        expectedOutcome: 'Categoria II · TUBAZIONE · Tabella 6 · Organismo Notificato',
        scenario:
          'Evaporatore DX ad aria con R290 (Gruppo 1 Infiammabile A3), PS = 28 bar, Rame 42 × 2,0 mm (DN = 38,0 mm), L = 1500 mm, brasato.',
        keyTakeaway:
          'Il Gruppo 1 impone la Tabella 6: con DN > 25 mm e PS×DN = 1064 (> 1000) si sale in Categoria II con obbligo di qualifica brasature da ente terzo.',
      },
      {
        title: 'Esempio 4 — Gas Cooler CO₂ Transcritico (Acciaio DN 50, Saldato)',
        expectedOutcome: 'Categoria II · RECIPIENTE · Tabella 2 (Predomina Recipiente)',
        scenario:
          'Gas Cooler ad aria R744 (CO₂, Gruppo 2) a PS = 120 bar con collettore Acciaio Inox DN 50 saldato (Di = 54,5 mm), L = 1800 mm.',
        keyTakeaway:
          'Anche con Aria = Sì, CatP è Categoria I mentre CatV_H del collettore è Categoria II (PS·V_H = 504 bar·L > 200). Poiché CatV_H > CatP, B-04 impone la classificazione come RECIPIENTE su volume totale.',
      },
      {
        title: 'Esempio 5 — Condensatore ad Acqua (Fluido Secondario Aria = No)',
        expectedOutcome: 'Categoria III · RECIPIENTE · Tabella 2 · Volume Totale 28 L',
        scenario:
          'Condensatore R410A raffreddato ad acqua (Aria = No), PS = 45 bar, Acciaio DN 65 saldato, Volume Totale manuale V = 28 L.',
        keyTakeaway:
          'Disattivando "Aria" si esclude la Linea Guida B-04. Su Tabella 2 con PS×V = 1260 bar·L si ottiene Categoria III con Organismo Notificato e saldature qualificate.',
      },
    ][idx];
    return { ...ex, ...itOverrides };
  }),
};

const PL_BUNDLE: HelpBundle = {
  modalTitle: 'Interaktywne Centrum Pomocy i Szkoleń PED 2014/68/UE',
  modalSubtitle:
    'Pełne wyjaśnienie każdego pojęcia w interfejsie, ilustracje techniczne z opisami, animowane schematy oraz gotowe przykłady szkoleniowe.',
  tabs: {
    glossary: 'Słownik Interfejsu',
    pictures: 'Ilustracje Techniczne',
    animations: 'Animowane Poradniki (GIF)',
    examples: 'Przykłady Szkoleniowe',
  },
  ui: {
    searchPlaceholder: 'Szukaj pojęcia (np. PS, DN, B-04, Załącznik J, Lutowane, Kategoria II)...',
    allGroups: 'Wszystkie pojęcia',
    groups: {
      inputs: 'Czynnik i Parametry Pracy',
      geometry: 'Geometria Kolektora i Objętość',
      classification: 'Klasyfikacja PED i EN 14276',
      compliance: 'Zgodność, Połączenia i PT',
      workspace: 'Wykresy i Narzędzia',
    },
    formulaLabel: 'Zasada / Wzór',
    exampleLabel: 'Przykład Praktyczny',
    noResults: 'Brak haseł pasujących do wyszukiwania. Spróbuj innego słowa.',
    playLabel: 'Odtwórz animację',
    pauseLabel: 'Wstrzymaj animację',
    stepLabel: 'Klatka',
    tryInCalculator: 'Wczytaj do Kalkulatora',
    expectedResultLabel: 'Oczekiwana Klasyfikacja',
    takeawayLabel: 'Wniosek Inżynierski',
    closeLabel: 'Zamknij Pomoc',
    clickCalloutHint: 'Kliknij numerowane punkty na ilustracji, aby zobaczyć szczegóły techniczne.',
    languageLabel: 'Język Pomocy',
    animatedLoopTag: 'Pętla Animowana',
  },
  glossary: [
    {
      id: 'application',
      group: 'inputs',
      code: 'APP',
      term: 'Zastosowanie Wymiennika Ciepła',
      meaning:
        'Określa funkcję termodynamiczną wymiennika. Według dyrektywy PED 2014/68/UE wyznacza stan skupienia czynnika (GAZ lub CIECZ) oraz kwalifikację do Wytycznej PED B-04.',
      ruleOrFormula:
        'Skraplacze, parowniki, chłodnice gazu, wymienniki pomp ciepła oraz woda/glikol > 110°C traktowane są jako GAZ (prężność par > 0,5 bar). Woda/glikol ≤ 110°C i chłodnice oleju to CIECZ.',
      example:
        'Zmiana z „Air Cooler Water/Glycol (TS ≤ 110°C)” na „TS > 110°C” przełącza wykres z Cieczy (Tab. 9/4) na Gaz (Tab. 7/2).',
    },
    {
      id: 'refrigerant-group',
      group: 'inputs',
      code: 'GR 1 / 2',
      term: 'Czynnik Chłodniczy i Grupa Płynu PED (1 lub 2)',
      meaning:
        'Artykuł 13 dyrektywy PED dzieli płyny pod ciśnieniem na dwie grupy zagrożenia według klasyfikacji CLP (palność i toksyczność).',
      ruleOrFormula:
        'Grupa 1 (Niebezpieczne): Palne (A2L, A2, A3 np. R32, R290, R454B, R1234yf) lub Toksyczne (B2L np. R717 Amoniak). Grupa 2 (Pozostałe): Niepalne/nietoksyczne (A1 np. R410A, R134a, R744 CO₂, Woda).',
      example:
        'Zmiana R410A (Grupa 2) na R290 lub R32 (Grupa 1) przy PS = 45 bar i DN 32 przenosi rurociąg z Art. 4.3 (Tab. 7) do Kategorii II (Tab. 6).',
    },
    {
      id: 'secondary-air',
      group: 'inputs',
      code: 'B-04',
      term: 'Czy Czynnikiem Wtórnym Jest Powietrze? (Wytyczna PED B-04)',
      meaning:
        'Określa, czy wymiennik chłodzi lub ogrzewa powietrze (wymiennik lamelowy). To pole wyboru decyduje o możliwości zastosowania Wytycznej PED B-04 (klasyfikacja jako RUROCIĄG).',
      ruleOrFormula:
        'Jeśli Powietrze = Tak i zastosowanie kwalifikuje się do B-04: porównaj CatP (Rurociągi Tab. 6–9) z CatV_H największego kolektora (Tab. 1–4). Gdy CatP ≥ CatV_H → RUROCIĄG. Gdy Powietrze = Nie → zawsze ZBIORNIK dla objętości całkowitej.',
      example:
        'Odznaczenie opcji „Yes — Air” w skraplaczu R410A o objętości 28 L wymusza Tabelę 2 Zbiorników (PS×V = 1260 bar·L → Kategoria III).',
    },
    {
      id: 'ps',
      group: 'inputs',
      code: 'PS [bar]',
      term: 'Maksymalne Dopuszczalne Ciśnienie (PS)',
      meaning:
        'Najwyższe nadciśnienie obliczeniowe w bar(g), dla którego zaprojektowano wymiennik ciepła.',
      ruleOrFormula:
        'Zasada 1: Gdy PS ≤ 0,5 bar(g), urządzenie nie podlega dyrektywie PED 2014/68/UE. Powyżej 0,5 bar wartość PS mnoży się przez DN lub V na wykresach Załącznika II.',
      example:
        'Typowo: R134a = 28–32 bar; R410A/R32 = 45 bar; transkrytyczne chłodnice gazu CO₂ = 120–130 bar.',
    },
    {
      id: 'header-material',
      group: 'geometry',
      code: 'Cu / AL / Steel',
      term: 'Materiał Kolektora (Miedź, Aluminium, Stal Nierdzewna)',
      meaning:
        'Wybór materiału największego kolektora rozdzielczego/zbiorczego. Zmienia sposób wyznaczania DN oraz zalecany współczynnik próby ciśnieniowej PT.',
      ruleOrFormula:
        'Miedź (Cu): DN obliczane jako średnica wewnętrzna OD − 2t. Aluminium (AL) i Stal (Steel): DN z tabeli EN 14276-1 Załącznik J Tabela J.1.',
      example:
        'Wybór Stali przełącza pole na wybór DN z Załącznika J oraz ustawia zalecaną próbę ciśnieniową na 1,5 × PS.',
    },
    {
      id: 'od-wall-dn',
      group: 'geometry',
      code: 'OD / t / DN',
      term: 'Średnica Zewnętrzna (OD), Grubość Ścianki (t) i DN',
      meaning:
        'DN to wymiar nominalny stosowany w Tabelach Rurociągów (6–9). Dla rur miedzianych bez formalnego DN dyrektywa PED używa średnicy wewnętrznej Di = OD − 2 × t.',
      ruleOrFormula:
        'Cu: DN = Di = OD − (2 × t) [mm]. Stal/AL: DN wg EN 14276-1 Załącznik J (z opcją ręcznego nadpisania Di dla objętości V_H).',
      example:
        'Kolektor miedziany OD = 54 mm i ścianka t = 2,0 mm daje DN = 54 − 4 = 50,0 mm.',
    },
    {
      id: 'annex-j',
      group: 'geometry',
      code: 'Załącznik J',
      term: 'EN 14276-1 Załącznik J (Tabela J.1)',
      meaning:
        'Europejska tabela normatywna przypisująca średnice zewnętrzne rur stalowych i aluminiowych (oraz cale NPS) do oficjalnych wartości DN dla PED.',
      ruleOrFormula:
        'Przycisk „Annex J Table J.1” otwiera tabelę szybkiego wyboru (DN 6 – DN 400), automatycznie uzupełniając DN i średnicę wewnętrzną.',
      example:
        'Rura nierdzewna o średnicy zewnętrznej 60,3 mm odpowiada DN 50 (średnica wewn. ok. 54,5 mm).',
    },
    {
      id: 'length-volume',
      group: 'geometry',
      code: 'L / V_H / V',
      term: 'Długość Kolektora (L), Objętość Kolektora (V_H) i Całkowita (V)',
      meaning:
        'Długość L [mm] największego kolektora służy do obliczenia jego objętości V_H w teście B-04. Objętość całkowita V [L] używana jest przy klasyfikacji jako ZBIORNIK.',
      ruleOrFormula:
        'V_H = (π × Di² / 4) × L × 10⁻⁶ [L]. Szacowana objętość całkowita = 4,5 × V_H (można wpisać własną lub zmienić w Ustawieniach Admina).',
      example:
        'Dla Di = 50 mm i L = 1200 mm objętość V_H wynosi 2,356 L, a szacowana objętość całkowita 10,60 L.',
    },
    {
      id: 'ps-products',
      group: 'geometry',
      code: 'PS×DN / PS×V',
      term: 'Iloczyny Zagrożenia (PS × DN oraz PS × V)',
      meaning:
        'Miara zmagazynowanej energii ciśnienia. Na wykresach log-log Załącznika II stałe granice PS×DN i PS×V tworzą skośne linie pod kątem 45°.',
      ruleOrFormula:
        'Rurociągi: PS [bar] × DN [mm] [bar·mm]. Zbiorniki: PS [bar] × V [L] [bar·L].',
      example:
        'Dla PS = 45 bar i DN = 50 mm iloczyn PS×DN = 2250 bar·mm → Kategoria I w Tabeli 7.',
    },
    {
      id: 'ped-categories',
      group: 'classification',
      code: 'SEP / I–IV',
      term: 'Kategorie PED (Nie podlega, Art. 4.3 SEP, Kat. I–IV)',
      meaning:
        'Sześć poziomów zagrożenia w dyrektywie PED 2014/68/UE. Wyższa kategoria wymaga bardziej rygorystycznej oceny zgodności i udziału Jednostki Notyfikowanej.',
      ruleOrFormula:
        'Szary: Nie podlega (PS ≤ 0,5) lub Art. 4.3 SEP (Bez CE). Zielony: Kat. I (CE deklaracja własna). Żółty: Kat. II. Pomarańczowy: Kat. III. Czerwony: Kat. IV.',
      example:
        'Mały wymiennik Cu 22,23×1,5 mm na R410A (45 bar) to Art. 4.3 (SEP); zwiększenie kolektora do 54 mm podnosi go do Kategorii I.',
    },
    {
      id: 'en14276-xy',
      group: 'classification',
      code: 'Kat. X / Y',
      term: 'EN 14276-2 Tabela 2 (Kategoria Rurociągów X vs Y)',
      meaning:
        'Chłodnicza klasyfikacja rurociągów określająca wymagania projektowe, materiałowe i odbiorowe uzupełniające kategorie PED.',
      ruleOrFormula:
        'Grupa 1 Kat. X: PS<0,5 lub (PS≤10 i DN≤100) lub (10<PS≤40 i PS·DN≤1000) lub (PS>40 i DN≤25); inaczej Y. Grupa 2 Kat. X: PS<0,5 lub (PS≤35 i PS·DN≤3500) lub (PS>35 i DN≤100); inaczej Y.',
      example:
        'R410A (Grupa 2) przy PS = 45 bar i DN = 50 mm spełnia PS > 35 i DN ≤ 100 → Kategoria X.',
    },
    {
      id: 'joints',
      group: 'compliance',
      code: 'Lutowane / Spawane',
      term: 'Rodzaj Połączeń (Lutowane twardo vs. Spawane)',
      meaning:
        'Określa technologię połączeń nierozłącznych rur i kolektorów oraz wymagania kwalifikacyjne według Załącznika I §3.1.2 PED.',
      ruleOrFormula:
        'Lutowane: EN ISO 13585 / EN 13134. Spawane: EN ISO 9606 / EN ISO 15614. Od Kategorii II wzwyż technologie i personel muszą być zatwierdzone przez Jednostkę Notyfikowaną lub RTPO.',
      example:
        'Lutowany parownik R290 w Kategorii II wymaga zatwierdzonych procedur lutowania (BPAR) oraz certyfikowanych lutowaczy.',
    },
    {
      id: 'conformity-modules',
      group: 'compliance',
      code: 'CE / Moduły',
      term: 'Oznakowanie CE i Moduły Oceny Zgodności',
      meaning:
        'Ścieżki potwierdzania zgodności urządzenia ciśnieniowego przed wprowadzeniem na rynek UE.',
      ruleOrFormula:
        'Art. 4.3: Zakaz oznakowania CE wg PED. Kat. I: Moduł A. Kat. II: A2, D1, E1. Kat. III: B+D, B+F, B+E, B+C2, H. Kat. IV: B+D, B+F, G, H1.',
      example:
        'W Kategorii I (Moduł A) producent wystawia deklarację UE samodzielnie; od Kategorii II przy znaku CE pojawia się numer Jednostki Notyfikowanej.',
    },
    {
      id: 'pressure-test',
      group: 'compliance',
      code: 'PT [bar]',
      term: 'Zalecana Próba Ciśnieniowa (PT)',
      meaning:
        'Fabryczne ciśnienie próby wytrzymałościowej zgodnie z PED Załącznik I §7.4 oraz normą EN 378-2.',
      ruleOrFormula:
        'Cu/Al Art. 4.3: 1,1×PS (ze 100% badaniem wizualnym) lub 1,43×PS. Cu/Al Kat. I–IV: ≥ 1,43×PS. Stal: 1,5×PS lub max(1,43×PS, 1,25×PS×f₂₀/f).',
      example:
        'Wymiennik Cu 45 bar w Art. 4.3: 49,5 bar (z wizualną 100%) lub 64,4 bar; stalowa chłodnica CO₂ 120 bar: 180,0 bar.',
    },
    {
      id: 'diagrams-trace',
      group: 'workspace',
      code: 'Wykresy / Ścieżka',
      term: 'Wykresy Log-Log Załącznika II, „Co się zmieniło” i Ścieżka Decyzyjna',
      meaning:
        'Interaktywny panel szkoleniowy po prawej stronie: najedź kursorem na wykres, aby sprawdzić dowolny punkt, porównuj Rurociąg i Zbiornik obok siebie oraz rozwijaj kroki 1–5.',
      ruleOrFormula:
        'Każda zmiana aktualizuje pasek „What Just Changed”, tłumacząc wpływ parametru na kategorię PED.',
      example:
        'Przełącz tryb na „Side-by-Side”, aby jednocześnie widzieć Tabelę 7 (Rurociąg) i Tabelę 2 (Zbiornik).',
    },
    {
      id: 'history-export-admin',
      group: 'workspace',
      code: 'Historia / PDF / Admin',
      term: 'Zapisana Historia, Raport PDF, Wyślij E-mail i Ustawienia Admina',
      meaning:
        'Narzędzia do lokalnego archiwizowania obliczeń, drukowania kart katalogowych PDF, wysyłania raportów e-mail i edycji list wyboru.',
      ruleOrFormula:
        'Historia zapisuje się w localStorage z eksportem CSV/JSON. Panel Admina odblokowuje się kodem PIN (domyślnie: admin123).',
      example:
        'Zapisz wynik w Historii lub wydrukuj raport PDF z aktywnym wykresem Załącznika II.',
    },
  ],
  pictures: [
    {
      id: 'pic-geometry',
      imageSrc: HELP_IMAGES.headerGeometry,
      title: 'Rysunek 1 — Geometria Kolektora (OD, Ścianka t, DN i Długość L)',
      subtitle: 'Jak wymiary zewnętrzne określają średnicę wewnętrzną Di i objętość V_H',
      explanation:
        'Klasyfikacja Rurociągów opiera się na DN, natomiast porównanie Zbiornika wg Wytycznej B-04 korzysta z objętości wewnętrznej V_H największego kolektora.',
      callouts: [
        {
          id: 'c1',
          xPct: 22,
          yPct: 68,
          label: '1. Grubość Ścianki (t)',
          detail: 'W mm. Dla kolektorów miedzianych odejmujemy 2 × t od OD, otrzymując Di = DN.',
        },
        {
          id: 'c2',
          xPct: 33,
          yPct: 48,
          label: '2. Średnica Wewnętrzna (Di / DN)',
          detail: 'Wyznacza oś DN rurociągu oraz przekrój (π·Di²/4) użyty do obliczenia objętości V_H.',
        },
        {
          id: 'c3',
          xPct: 64,
          yPct: 29,
          label: '3. Średnica Zewnętrzna (OD)',
          detail: 'Typowe rury Cu (np. 22,23 mm, 28,58 mm, 54 mm) wpisywane bezpośrednio po wyborze miedzi.',
        },
        {
          id: 'c4',
          xPct: 56,
          yPct: 60,
          label: '4. Długość Kolektora (L)',
          detail: 'Długość części cylindrycznej największego kolektora w mm do wyliczenia V_H [L].',
        },
      ],
    },
    {
      id: 'pic-airflow',
      imageSrc: HELP_IMAGES.airflowB04,
      title: 'Rysunek 2 — Wymiennik Lamelowy Powietrzny i Wytyczna PED B-04',
      subtitle: 'Dlaczego zaznaczenie „Powietrze = Tak” uruchamia analizę Rurociąg vs Zbiornik',
      explanation:
        'Gdy czynnikiem wtórnym jest powietrze (skraplacze, parowniki, chłodnice gazu, dry coolery), Wytyczna B-04 pozwala porównać CatP z CatV_H największego kolektora.',
      callouts: [
        {
          id: 'a1',
          xPct: 24,
          yPct: 42,
          label: '1. Największy Kolektor',
          detail: 'Oceniany zarówno jako Rurociąg (DN), jak i pojedynczy Zbiornik (wyłącznie V_H).',
        },
        {
          id: 'a2',
          xPct: 50,
          yPct: 62,
          label: '2. Czynnik Wtórny = Powietrze',
          detail: 'Przepływ powietrza przez lamele uprawnia do B-04. Wymienniki cieczowe trafiają zawsze do Zbiorników.',
        },
        {
          id: 'a3',
          xPct: 71,
          yPct: 36,
          label: '3. Blok Rurek Lamelowych',
          detail: 'Wliczany do Objętości Całkowitej V tylko gdy CatV_H > CatP lub gdy Powietrze = Nie.',
        },
      ],
    },
    {
      id: 'pic-joints',
      imageSrc: HELP_IMAGES.joints,
      maskTopBottom: true,
      topLeftCaption: 'Połączenie Lutowane Cu (EN ISO 13585)',
      topRightCaption: 'Połączenie Spawane TIG Stal (EN ISO 9606)',
      bottomCaption: 'PED Załącznik I §3.1.2 — Kwalifikacja Połączeń Nierozłącznych',
      title: 'Rysunek 3 — Połączenia Nierozłączne: Lutowane vs. Spawane',
      subtitle: 'Wymagania kwalifikacji wg PED Załącznik I §3.1.2',
      explanation:
        'Wybór opcji Lutowane lub Spawane zmienia normy kwalifikacyjne. Od Kategorii II procedury i wykonawcy wymagają zatwierdzenia przez Jednostkę Notyfikowaną lub RTPO.',
      callouts: [
        {
          id: 'j1',
          xPct: 24,
          yPct: 52,
          label: '1. Spoina Lutowana Kapilarnie',
          detail: 'Standard dla wymienników miedzianych. Normy EN ISO 13585 (lutowacze) i EN 13134 (procedury).',
        },
        {
          id: 'j2',
          xPct: 75,
          yPct: 52,
          label: '2. Spoina Spawana TIG',
          detail: 'Standard dla stali nierdzewnej i wysokociśnieniowego CO₂. Normy EN ISO 9606 i EN ISO 15614.',
        },
      ],
    },
    {
      id: 'pic-pt',
      imageSrc: HELP_IMAGES.pressureTest,
      title: 'Rysunek 4 — Stanowisko Fabrycznej Próby Ciśnieniowej (PT)',
      subtitle: 'Zastosowanie 1,1×PS, 1,43×PS lub 1,5×PS podczas odbioru końcowego',
      explanation:
        'Każdy wymiennik przechodzi próbę wytrzymałości ciśnieniowej zależną od PS, materiału kolektora oraz kategorii PED (Załącznik I §7.4 i EN 378-2).',
      callouts: [
        {
          id: 'p1',
          xPct: 33,
          yPct: 35,
          label: '1. Manometry Wzorcowane',
          detail: 'Potwierdzają osiągnięcie 1,1×PS (Cu/Al SEP + wizualna), 1,43×PS (minimum PED) lub 1,5×PS (Stal).',
        },
        {
          id: 'p2',
          xPct: 46,
          yPct: 26,
          label: '2. Zawór Bezpieczeństwa',
          detail: 'Zabezpiecza stanowisko i wymiennik przed nadmiernym wzrostem ciśnienia w czasie próby.',
        },
        {
          id: 'p3',
          xPct: 68,
          yPct: 48,
          label: '3. Badany Wymiennik Ciepła',
          detail: 'Kontrola szczelności i braku trwałych odkształceń wszystkich połączeń lutowanych lub spawanych.',
        },
      ],
    },
  ],
  animations: [
    {
      id: 'geometry',
      title: 'Wpływ Grubości Ścianki i Materiału na DN oraz Objętość V_H',
      subtitle: 'Miedź (OD − 2t) vs. Stal/Aluminium (EN 14276-1 Załącznik J)',
      badge: 'Geometria',
      description:
        'Zobacz, jak pogrubienie ścianki zmniejsza średnicę wewnętrzną Di kolektora miedzianego, obniżając V_H i przesuwając DN.',
      labels: {
        s1Title: 'Miedź Ścianka Standardowa',
        s2Title: 'Miedź Ścianka Wzmocniona',
        s3Title: 'Stal Załącznik J DN 50',
        od: 'OD',
        wall: 'Ścianka t',
        dn: 'Efektywne DN',
        vh: 'Objętość V_H (L=1200mm)',
      },
    },
    {
      id: 'b04',
      title: 'Schemat Decyzyjny Wytycznej PED B-04 (Rurociąg vs Zbiornik)',
      subtitle: 'Animowane porównanie Powietrze = Tak vs. Nie',
      badge: 'Wytyczna B-04',
      description:
        'Pokazuje porównanie CatP z CatV_H dla wymienników powietrznych oraz wymuszenie oceny jako Zbiornik przy czynniku innym niż powietrze.',
      labels: {
        inputNode: 'Dane Wymiennika',
        airCheck: 'Czynnik Wtórny = Powietrze?',
        yesBranch: 'TAK → Porównaj CatP vs CatV_H',
        noBranch: 'NIE → Zbiornik Bezpośrednio',
        pipingWin: 'CatP ≥ CatV_H → RUROCIĄG',
        vesselWin: 'Użyj Objętości Całk. V → ZBIORNIK',
        step1: 'Powietrze = Tak i CatP ≥ CatV_H → Klasyfikacja RUROCIĄG',
        step2: 'Powietrze = Tak i CatV_H > CatP → Dominuje Zbiornik',
        step3: 'Powietrze = Nie (Woda/Olej) → Zawsze ZBIORNIK (Obj. Całk.)',
      },
    },
    {
      id: 'annex-zones',
      title: 'Przejście Punktu Pracy przez Strefy Załącznika II PED',
      subtitle: 'Trajektoria od PS ≤ 0,5 bar do Kategorii III',
      badge: 'Wykres Zał. II',
      description:
        'Obrazuje, jak wzrost PS i DN przekracza przekątne granice PS·DN, zmieniając wymagania CE i Jednostki Notyfikowanej.',
      labels: {
        notSub: 'Nie podlega (≤ 0,5 bar)',
        sep: 'Art. 4.3 (SEP) — Bez CE',
        cat1: 'Kategoria I — Moduł A (CE)',
        cat2: 'Kategoria II — Jedn. Notyfikowana',
        cat3: 'Kategoria III — Badanie UE + JN',
      },
    },
    {
      id: 'pressure-test',
      title: 'Porównanie Współczynników Próby Ciśnieniowej (PT)',
      subtitle: 'Porównanie 1,1×PS, 1,43×PS i 1,5×PS przy PS = 45 bar',
      badge: 'Próba PT',
      description:
        'Wizualizuje trzy progi próby wytrzymałościowej dla Cu/Al Art. 4.3, standardu PED Kat. I–IV oraz kolektorów ze Stali Nierdzewnej.',
      labels: {
        m1: 'Cu/Al Art. 4.3 (+100% Wizualna)',
        m2: 'Cu/Al Standard PED (Zał. I §7.4)',
        m3: 'Kolektor Stal Nierdzewna',
        psBase: 'Projekt PS = 45 bar',
      },
    },
  ],
  examples: EN_BUNDLE.examples.map((ex, idx) => {
    const plOverrides = [
      {
        title: 'Przykład 1 — Mały Skraplacz Miedziany R410A (Art. 4.3 SEP)',
        expectedOutcome: 'Art. 4.3 (SEP) · RUROCIĄG · Tabela 7 · EN 14276-2 Kat. X',
        scenario:
          'Typowy skraplacz powietrzny: R410A (Grupa 2, Gaz), Powietrze = Tak, PS = 45 bar, kolektor Cu 22,23 × 1,5 mm (DN = 19,2 mm ≤ 32 mm), L = 1200 mm, lutowany.',
        keyTakeaway:
          'Ponieważ DN ≤ 32 mm w Tabeli 7 oraz V_H (0,348 L) ≤ 1 L w Tabeli 2, obie oceny dają Art. 4.3 (SEP). Bez znaku CE wg PED; PT = 49,5 bar z kontrolą wizualną 100%.',
      },
      {
        title: 'Przykład 2 — Skraplacz R410A z Kolektorem 54 mm (Kategoria I)',
        expectedOutcome: 'Kategoria I · RUROCIĄG · Tabela 7 · Moduł A (CE)',
        scenario:
          'Ten sam skraplacz R410A (PS = 45 bar), ale z kolektorem Cu 54 × 2,0 mm (DN = 50,0 mm, V_H = 2,356 L, PS×DN = 2250 bar·mm).',
        keyTakeaway:
          'Przekroczenie DN 32 mm przenosi Tabelę 7 do Kategorii I. Ocena CatV_H kolektora to także Kategoria I, więc CatP ≥ CatV_H → RUROCIĄG Kategoria I.',
      },
      {
        title: 'Przykład 3 — Palny Parownik na Propan R290 (Kategoria II)',
        expectedOutcome: 'Kategoria II · RUROCIĄG · Tabela 6 · Jednostka Notyfikowana',
        scenario:
          'Parownik DX powietrzny na R290 (Grupa 1 Palny A3), PS = 28 bar, kolektor Cu 42 × 2,0 mm (DN = 38,0 mm), L = 1500 mm, lutowany.',
        keyTakeaway:
          'Grupa 1 wymaga bardziej rygorystycznej Tabeli 6: przy DN > 25 mm i PS×DN = 1064 (> 1000) wymiennik wpada w Kategorię II i wymaga zatwierdzenia lutowania przez JN.',
      },
      {
        title: 'Przykład 4 — Chłodnica Gazu CO₂ (Stal DN 50, Spawana, 120 bar)',
        expectedOutcome: 'Kategoria II · ZBIORNIK · Tabela 2 (Dominuje Zbiornik)',
        scenario:
          'Transkrytyczna chłodnica gazu R744 (CO₂, Grupa 2) przy PS = 120 bar ze spawanym kolektorem Stal DN 50 (Di = 54,5 mm), L = 1800 mm.',
        keyTakeaway:
          'Mimo Powietrza = Tak, CatP wynosi Kategoria I, natomiast CatV_H kolektora wynosi Kategoria II (PS·V_H = 504 bar·L > 200). Ponieważ CatV_H > CatP, B-04 wymusza ocenę ZBIORNIKA dla objętości całkowitej.',
      },
      {
        title: 'Przykład 5 — Skraplacz Chłodzony Wodą (Powietrze = Nie)',
        expectedOutcome: 'Kategoria III · ZBIORNIK · Tabela 2 · Objętość 28 L',
        scenario:
          'Skraplacz R410A chłodzony wodą zamiast powietrzem (Powietrze = Nie), PS = 45 bar, Stal DN 65 spawana, ręczna objętość całkowita V = 28 L.',
        keyTakeaway:
          'Wyłączenie opcji „Powietrze” blokuje Wytyczną B-04. Na Tabeli 2 przy PS×V = 1260 bar·L wynik to Kategoria III z pełnym udziałem Jednostki Notyfikowanej.',
      },
    ][idx];
    return { ...ex, ...plOverrides };
  }),
};

const CS_BUNDLE: HelpBundle = {
  modalTitle: 'Interaktivní Nápověda a Školení PED 2014/68/EU',
  modalSubtitle:
    'Úplné vysvětlení všech pojmů v rozhraní, technické ilustrace s popisky, animované průvodce a praktické školicí příklady.',
  tabs: {
    glossary: 'Slovník Rozhraní',
    pictures: 'Technické Obrázky',
    animations: 'Animované Návody (GIF)',
    examples: 'Školicí Příklady',
  },
  ui: {
    searchPlaceholder: 'Hledat pojem (např. PS, DN, B-04, Příloha J, Pájené, Kategorie II)...',
    allGroups: 'Všechny pojmy',
    groups: {
      inputs: 'Médium a Provozní Parametry',
      geometry: 'Geometrie Sběrače a Objem',
      classification: 'Klasifikace PED a EN 14276',
      compliance: 'Shoda, Spoje a PT',
      workspace: 'Grafy a Nástroje',
    },
    formulaLabel: 'Pravidlo / Vzorec',
    exampleLabel: 'Praktický Příklad',
    noResults: 'Hledanému výrazu neodpovídá žádný pojem. Zkuste jiné klíčové slovo.',
    playLabel: 'Spustit animaci',
    pauseLabel: 'Pozastavit animaci',
    stepLabel: 'Krok',
    tryInCalculator: 'Načíst do Kalkulačky',
    expectedResultLabel: 'Očekávaná Klasifikace',
    takeawayLabel: 'Inženýrské Shrnutí',
    closeLabel: 'Zavřít Nápovědu',
    clickCalloutHint: 'Klikněte na očíslované body na obrázku pro zobrazení technických detailů.',
    languageLabel: 'Jazyk Nápovědy',
    animatedLoopTag: 'Animovaná Smyčka',
  },
  glossary: [
    {
      id: 'application',
      group: 'inputs',
      code: 'APP',
      term: 'Aplikace Výmeníku Tepla',
      meaning:
        'Určuje termodynamickou funkci výměníku. Podle směrnice PED 2014/68/EU stanovuje skupenství tekutiny (PLYN nebo KAPALINA) a způsobilost pro směrnici PED Guideline B-04.',
      ruleOrFormula:
        'Kondenzátory, výparníky, chladiče plynu, výměníky tepelných čerpadel a voda/glykol > 110 °C se hodnotí jako PLYN (tlak par > 0,5 bar). Voda/glykol ≤ 110 °C a chladiče oleje jako KAPALINA.',
      example:
        'Přepnutí z „Air Cooler Water/Glycol (TS ≤ 110°C)“ na „TS > 110°C“ změní graf z Kapaliny (Tab. 9/4) na Plyn (Tab. 7/2).',
    },
    {
      id: 'refrigerant-group',
      group: 'inputs',
      code: 'GR 1 / 2',
      term: 'Chladivo a Skupina Tekutiny PED (1 nebo 2)',
      meaning:
        'Článek 13 PED rozděluje tlakové tekutiny do dvou skupin nebezpečnosti podle hořlavosti a toxicity (CLP).',
      ruleOrFormula:
        'Skupina 1 (Nebezpečné): Hořlavé (A2L, A2, A3 např. R32, R290, R454B, R1234yf) nebo Toxické (B2L např. R717 Čpavek). Skupina 2 (Ostatní): Nehořlavé/netoxické (A1 např. R410A, R134a, R744 CO₂, Voda).',
      example:
        'Změna R410A (Skupina 2) na R290 nebo R32 (Skupina 1) při PS = 45 bar a DN 32 posune potrubí z čl. 4.3 (Tab. 7) do Kategorie II (Tab. 6).',
    },
    {
      id: 'secondary-air',
      group: 'inputs',
      code: 'B-04',
      term: 'Je Sekundární Médium Vzduch? (PED Guideline B-04)',
      meaning:
        'Určuje, zda výměník chladí nebo ohřívá vzduch (lamelový výměník). Toto zaškrtávací pole rozhoduje, zda lze použít pravidlo PED B-04 pro klasifikaci jako POTRUBÍ.',
      ruleOrFormula:
        'Pokud Vzduch = Ano a aplikace splňuje B-04: porovnejte CatP (Potrubí Tab. 6–9) a CatV_H největšího sběrače (Tab. 1–4). Pokud CatP ≥ CatV_H → POTRUBÍ. Pokud Vzduch = Ne → vždy NÁDOBA podle celkového objemu.',
      example:
        'Odznačení „Yes — Air“ u kondenzátoru R410A s celkovým objemem 28 L vynutí Tabulku 2 Nádob (PS×V = 1260 bar·L → Kategorie III).',
    },
    {
      id: 'ps',
      group: 'inputs',
      code: 'PS [bar]',
      term: 'Nejvyšší Dovolený Tlak (PS)',
      meaning:
        'Maximální přetlak v bar(g), pro který je výměník tepla navržen výrobcem.',
      ruleOrFormula:
        'Pravidlo 1: Pokud PS ≤ 0,5 bar(g), zařízení nespadá pod PED 2014/68/EU. Nad 0,5 bar se PS násobí hodnotou DN nebo V na diagramech Přílohy II.',
      example:
        'Běžné hodnoty: R134a = 28–32 bar; R410A/R32 = 45 bar; transkritický chladič plynu CO₂ = 120–130 bar.',
    },
    {
      id: 'header-material',
      group: 'geometry',
      code: 'Cu / AL / Steel',
      term: 'Materiál Sběrače (Měď, Hliník, Nerezová Ocel)',
      meaning:
        'Volba materiálu největšího sběrného/rozdělovacího potrubí. Přepíná jak způsob výpočtu DN, tak doporučený součinitel tlakové zkoušky PT.',
      ruleOrFormula:
        'Měď (Cu): DN se počítá jako vnitřní průměr OD − 2t. Hliník (AL) a Ocel (Steel): DN podle tabulky EN 14276-1 Příloha J Tabulka J.1.',
      example:
        'Volba Oceli (Steel) přepne zadání na výběr DN dle Přílohy J a doporučí tlakovou zkoušku 1,5 × PS.',
    },
    {
      id: 'od-wall-dn',
      group: 'geometry',
      code: 'OD / t / DN',
      term: 'Vnější Průměr (OD), Tloušťka Stěny (t) a Jmenovitá Světlost (DN)',
      meaning:
        'DN je jmenovitý rozměr používaný v Tabulkách Potrubí (6–9). U měděných trubek bez normalizovaného DN používá PED vnitřní průměr Di = OD − 2 × t.',
      ruleOrFormula:
        'Cu: DN = Di = OD − (2 × t) [mm]. Ocel/AL: DN dle EN 14276-1 Příloha J (s možností ruční úpravy Di pro výpočet V_H).',
      example:
        'Měděný sběrač OD = 54 mm se stěnou t = 2,0 mm má DN = 54 − 4 = 50,0 mm.',
    },
    {
      id: 'annex-j',
      group: 'geometry',
      code: 'Příloha J',
      term: 'EN 14276-1 Příloha J (Tabulka J.1)',
      meaning:
        'Evropská normová tabulka přiřazující vnější průměry ocelových a hliníkových trubek (a palcové rozměry NPS) k oficiálním hodnotám DN pro PED.',
      ruleOrFormula:
        'Tlačítko „Annex J Table J.1“ otevře přehled (DN 6 až DN 400) a jedním kliknutím doplní DN i vnitřní průměr.',
      example:
        'Nerezová trubka OD 60,3 mm odpovídá DN 50 (vnitřní průměr cca 54,5 mm).',
    },
    {
      id: 'length-volume',
      group: 'geometry',
      code: 'L / V_H / V',
      term: 'Délka Sběrače (L), Objem Sběrače (V_H) a Celkový Objem (V)',
      meaning:
        'Délka L [mm] největšího sběrače určuje jeho vnitřní objem V_H pro test B-04. Celkový objem výměníku V [L] se uplatní při zařazení mezi Nádoby.',
      ruleOrFormula:
        'V_H = (π × Di² / 4) × L × 10⁻⁶ [L]. Automatický odhad celkového objemu = 4,5 × V_H (lze ručně přepsat nebo upravit v Adminu).',
      example:
        'Při Di = 50 mm a L = 1200 mm vychází V_H = 2,356 L a odhadovaný celkový objem 10,60 L.',
    },
    {
      id: 'ps-products',
      group: 'geometry',
      code: 'PS×DN / PS×V',
      term: 'Součiny Nebezpečnosti (PS × DN a PS × V)',
      meaning:
        'Vyjadřují akumulovanou tlakovou energii. Na log-log grafech Přílohy II tvoří konstantní meze PS×DN a PS×V šikmé 45° dělící čáry.',
      ruleOrFormula:
        'Potrubí: PS [bar] × DN [mm] [bar·mm]. Nádoby: PS [bar] × V [L] [bar·L].',
      example:
        'Při PS = 45 bar a DN = 50 mm je PS×DN = 2250 bar·mm → Kategorie I v Tabulce 7.',
    },
    {
      id: 'ped-categories',
      group: 'classification',
      code: 'SEP / I–IV',
      term: 'Kategorie PED (Nepodléhá, Čl. 4.3 SEP, Kat. I–IV)',
      meaning:
        'Šest rostoucích stupňů rizika podle PED 2014/68/EU. Vyšší kategorie vyžaduje přísnější posouzení shody a zapojení Oznámeného subjektu.',
      ruleOrFormula:
        'Šedá: Nepodléhá (PS ≤ 0,5) nebo Čl. 4.3 SEP (Bez CE). Zelená: Kat. I (CE prohlášení výrobce). Žlutá: Kat. II. Oranžová: Kat. III. Červená: Kat. IV.',
      example:
        'Malý Cu výměník 22,23×1,5 mm s R410A (45 bar) je v Čl. 4.3 (SEP); zvětšení sběrače na 54 mm posune zařízení do Kategorie I.',
    },
    {
      id: 'en14276-xy',
      group: 'classification',
      code: 'Kat. X / Y',
      term: 'EN 14276-2 Tabulka 2 (Kategorie Potrubí X vs. Y)',
      meaning:
        'Chladírenská klasifikace potrubí určující požadavky na návrh, materiály a zkoušení vedle kategorií PED.',
      ruleOrFormula:
        'Skupina 1 Kat. X: PS<0,5 nebo (PS≤10 a DN≤100) nebo (10<PS≤40 a PS·DN≤1000) nebo (PS>40 a DN≤25); jinak Y. Skupina 2 Kat. X: PS<0,5 nebo (PS≤35 a PS·DN≤3500) nebo (PS>35 a DN≤100); jinak Y.',
      example:
        'R410A (Skupina 2) při PS = 45 bar a DN = 50 mm splňuje PS > 35 a DN ≤ 100 → Kategorie X.',
    },
    {
      id: 'joints',
      group: 'compliance',
      code: 'Pájené / Svařované',
      term: 'Typ Spojů (Tvrdé pájení vs. Svařování)',
      meaning:
        'Určuje technologii nerozebíratelných spojů a požadavky na kvalifikaci postupů i pracovníků dle PED Příloha I §3.1.2.',
      ruleOrFormula:
        'Pájené: EN ISO 13585 / EN 13134. Svařované: EN ISO 9606 / EN ISO 15614. Od Kategorie II výše musí postupy a personál schválit Oznámený subjekt nebo RTPO.',
      example:
        'Pájený výparník na R290 v Kategorii II vyžaduje schválené postupy pájení (BPAR) a certifikované páječe.',
    },
    {
      id: 'conformity-modules',
      group: 'compliance',
      code: 'CE / Moduly',
      term: 'Označení CE a Moduly Posuzování Shody',
      meaning:
        'Postupy prokazování shody tlakového zařízení před uvedením na trh EU.',
      ruleOrFormula:
        'Čl. 4.3: Bez označení CE dle PED. Kat. I: Modul A. Kat. II: A2, D1, E1. Kat. III: B+D, B+F, B+E, B+C2, H. Kat. IV: B+D, B+F, G, H1.',
      example:
        'V Kategorii I (Modul A) vydává EU prohlášení výrobce sám; od Kategorie II se u značky CE uvádí číslo Oznámeného subjektu.',
    },
    {
      id: 'pressure-test',
      group: 'compliance',
      code: 'PT [bar]',
      term: 'Doporučená Tlaková Zkouška (PT)',
      meaning:
        'Výrobní pevnostní tlaková zkouška podle PED Příloha I §7.4 a EN 378-2.',
      ruleOrFormula:
        'Cu/Al Čl. 4.3: 1,1×PS (se 100% vizuální kontrolou) nebo 1,43×PS. Cu/Al Kat. I–IV: ≥ 1,43×PS. Ocel: 1,5×PS nebo max(1,43×PS, 1,25×PS×f₂₀/f).',
      example:
        'Cu výměník 45 bar v Čl. 4.3: 49,5 bar (100% vizuální) nebo 64,4 bar; ocelový CO₂ chladič 120 bar: 180,0 bar.',
    },
    {
      id: 'diagrams-trace',
      group: 'workspace',
      code: 'Grafy / Kroky',
      term: 'Log-Log Diagramy Přílohy II, „Co se změnilo“ a Rozhodovací Postup',
      meaning:
        'Interaktivní školicí panel vpravo: najetím myši prozkoumáte jakýkoli bod na křivce, přepnete pohledy (Aktivní / Potrubí / Nádoba / Vedle sebe) a rozbalíte kroky 1–5.',
      ruleOrFormula:
        'Každá změna vstupu aktualizuje lištu „What Just Changed“ s jasným vysvětlením dopadu na klasifikaci.',
      example:
        'Přepněte na „Side-by-Side“ pro současné srovnání Tabulky 7 (Potrubí) a Tabulky 2 (Nádoba).',
    },
    {
      id: 'history-export-admin',
      group: 'workspace',
      code: 'Historie / PDF / Admin',
      term: 'Uložená Historie, PDF Report, Odeslat E-mail a Nastavení Admina',
      meaning:
        'Nástroje pro lokální ukládání výpočtů, tisk PDF protokolů, přípravu e-mailového reportu a úpravu rozbalovacích seznamů.',
      ruleOrFormula:
        'Historie se ukládá v localStorage s exportem CSV/JSON. Nastavení Admina se odemyká PINem (výchozí: admin123).',
      example:
        'Uložte výpočet do Historie nebo vyexportujte PDF protokol včetně aktivního diagramu Přílohy II.',
    },
  ],
  pictures: [
    {
      id: 'pic-geometry',
      imageSrc: HELP_IMAGES.headerGeometry,
      title: 'Obrázek 1 — Geometrie Sběrače (OD, Stěna t, DN a Délka L)',
      subtitle: 'Jak vnější rozměry určují vnitřní průměr Di a objem sběrače V_H',
      explanation:
        'Klasifikace Potrubí používá DN, zatímco porovnání Nádoby dle B-04 využívá vnitřní objem V_H největšího sběrače.',
      callouts: [
        {
          id: 'c1',
          xPct: 22,
          yPct: 68,
          label: '1. Tloušťka Stěny (t)',
          detail: 'V mm. U měděných sběračů se odečítá 2 × t od OD pro získání Di = DN.',
        },
        {
          id: 'c2',
          xPct: 33,
          yPct: 48,
          label: '2. Vnitřní Průměr (Di / DN)',
          detail: 'Určuje osu DN u potrubí i průřez (π·Di²/4) pro výpočet objemu V_H.',
        },
        {
          id: 'c3',
          xPct: 64,
          yPct: 29,
          label: '3. Vnější Průměr (OD)',
          detail: 'Standardní měděné trubky (např. 22,23 mm, 28,58 mm, 54 mm) zadávané přímo při volbě Cu.',
        },
        {
          id: 'c4',
          xPct: 56,
          yPct: 60,
          label: '4. Délka Sběrače (L)',
          detail: 'Válcová délka největšího sběrače v mm pro výpočet V_H [L].',
        },
      ],
    },
    {
      id: 'pic-airflow',
      imageSrc: HELP_IMAGES.airflowB04,
      title: 'Obrázek 2 — Vzduchový Lamelový Výměník a Směrnice PED B-04',
      subtitle: 'Proč „Sekundární Médium = Vzduch (Ano)“ povoluje porovnání Potrubí',
      explanation:
        'Pokud je sekundárním médiem vzduch (kondenzátory, výparníky, chladiče plynu, suché chladiče), PED B-04 porovnává CatP s CatV_H největšího sběrače.',
      callouts: [
        {
          id: 'a1',
          xPct: 24,
          yPct: 42,
          label: '1. Největší Sběrač',
          detail: 'Hodnocen současně jako Potrubí (DN) i jako samostatná Nádoba (pouze objem V_H).',
        },
        {
          id: 'a2',
          xPct: 50,
          yPct: 62,
          label: '2. Sekundární Médium = Vzduch',
          detail: 'Proudění vzduchu přes lamely umožňuje B-04. Kapalinové výměníky se hodnotí vždy jako Nádoby.',
        },
        {
          id: 'a3',
          xPct: 71,
          yPct: 36,
          label: '3. Lamelový Svazek Trubek',
          detail: 'Zahrnuje se do Celkového Objemu V jen tehdy, když CatV_H > CatP nebo když Vzduch = Ne.',
        },
      ],
    },
    {
      id: 'pic-joints',
      imageSrc: HELP_IMAGES.joints,
      maskTopBottom: true,
      topLeftCaption: 'Pájený Měděný Spoj (EN ISO 13585)',
      topRightCaption: 'Svařovaný TIG Ocelový Spoj (EN ISO 9606)',
      bottomCaption: 'PED Příloha I §3.1.2 — Kvalifikace Nerozebíratelných Spojů',
      title: 'Obrázek 3 — Nerozebíratelné Spoje: Pájené vs. Svařované',
      subtitle: 'Požadavky kvalifikace dle PED Příloha I §3.1.2',
      explanation:
        'Volba Pájené nebo Svařované přepíná příslušné evropské normy. Od Kategorie II výše musí postupy i pracovníky schválit Oznámený subjekt nebo RTPO.',
      callouts: [
        {
          id: 'j1',
          xPct: 24,
          yPct: 52,
          label: '1. Kapilární Tvrdé Pájení',
          detail: 'Standard pro měděné sběrače. Normy EN ISO 13585 (páječi) a EN 13134 (postupy).',
        },
        {
          id: 'j2',
          xPct: 75,
          yPct: 52,
          label: '2. Svar TIG na Nerezu',
          detail: 'Standard pro nerezovou ocel a vysokotlaký CO₂. Normy EN ISO 9606 a EN ISO 15614.',
        },
      ],
    },
    {
      id: 'pic-pt',
      imageSrc: HELP_IMAGES.pressureTest,
      title: 'Obrázek 4 — Zkušebna Tlakové Pevnostní Zkoušky (PT)',
      subtitle: 'Aplikace 1,1×PS, 1,43×PS nebo 1,5×PS při výstupní kontrole',
      explanation:
        'Před expedicí prochází každý výměník tlakovou zkouškou podle PS, materiálu sběrače a kategorie PED (Příloha I §7.4 a EN 378-2).',
      callouts: [
        {
          id: 'p1',
          xPct: 33,
          yPct: 35,
          label: '1. Kalibrované Manometry',
          detail: 'Ověřují dosažení 1,1×PS (Cu/Al SEP + vizuální), 1,43×PS (minimum PED) nebo 1,5×PS (Ocel).',
        },
        {
          id: 'p2',
          xPct: 46,
          yPct: 26,
          label: '2. Pojistný Ventil',
          detail: 'Chrání zkušební stolici i výměník před překročením zkušebního tlaku.',
        },
        {
          id: 'p3',
          xPct: 68,
          yPct: 48,
          label: '3. Zkoušený Výměník',
          detail: 'Kontrola těsnosti a vyloučení trvalých deformací všech pájených či svařovaných spojů.',
        },
      ],
    },
  ],
  animations: [
    {
      id: 'geometry',
      title: 'Vliv Tloušťky Stěny a Materiálu na DN a Objem V_H',
      subtitle: 'Měď (OD − 2t) vs. Ocel/Hliník (EN 14276-1 Příloha J)',
      badge: 'Geometrie',
      description:
        'Sledujte, jak silnější stěna zmenšuje vnitřní průměr Di měděného sběrače, snižuje V_H a posouvá DN na diagramu.',
      labels: {
        s1Title: 'Měď Standardní Stěna',
        s2Title: 'Měď Zesílená Stěna',
        s3Title: 'Ocel Příloha J DN 50',
        od: 'OD',
        wall: 'Stěna t',
        dn: 'Efektivní DN',
        vh: 'Objem V_H (L=1200mm)',
      },
    },
    {
      id: 'b04',
      title: 'Rozhodovací Tok PED Guideline B-04 (Potrubí vs. Nádoba)',
      subtitle: 'Animované porovnání Vzduch = Ano vs. Ne',
      badge: 'Guideline B-04',
      description:
        'Znázorňuje porovnání CatP a CatV_H u vzduchových výměníků a proč vypnutí volby Vzduch vynutí hodnocení jako Nádoba.',
      labels: {
        inputNode: 'Vstupy Výměníku',
        airCheck: 'Sekundární Médium = Vzduch?',
        yesBranch: 'ANO → Porovnat CatP vs CatV_H',
        noBranch: 'NE → Přímo Nádoba',
        pipingWin: 'CatP ≥ CatV_H → POTRUBÍ',
        vesselWin: 'Použít Celk. Objem V → NÁDOBA',
        step1: 'Vzduch = Ano a CatP ≥ CatV_H → Klasifikováno POTRUBÍ',
        step2: 'Vzduch = Ano a CatV_H > CatP → Převládá Nádoba',
        step3: 'Vzduch = Ne (Voda/Olej) → Vždy NÁDOBA (Celk. objem)',
      },
    },
    {
      id: 'annex-zones',
      title: 'Pohyb Pracovního Bodu napříč Zónami Přílohy II PED',
      subtitle: 'Trajektorie od PS ≤ 0,5 bar až do Kategorie III',
      badge: 'Křivka Přílohy II',
      description:
        'Ukazuje, jak nárůst PS a DN překračuje šikmé meze PS·DN a mění požadavky na CE a Oznámený subjekt.',
      labels: {
        notSub: 'Nepodléhá (≤ 0,5 bar)',
        sep: 'Čl. 4.3 (SEP) — Bez CE',
        cat1: 'Kategorie I — Modul A (CE)',
        cat2: 'Kategorie II — Oznámený subjekt',
        cat3: 'Kategorie III — EU Typ + OS',
      },
    },
    {
      id: 'pressure-test',
      title: 'Srovnání Součinitelů Tlakové Zkoušky (PT)',
      subtitle: 'Přehled 1,1×PS, 1,43×PS a 1,5×PS při PS = 45 bar',
      badge: 'Zkouška PT',
      description:
        'Vizualizuje tři prahy výrobní pevnostní zkoušky pro Cu/Al Čl. 4.3, standard PED Kat. I–IV a nerezové sběrače.',
      labels: {
        m1: 'Cu/Al Čl. 4.3 (+100% Vizuální)',
        m2: 'Cu/Al Standard PED (Příl. I §7.4)',
        m3: 'Nerezový Sběrač (Steel)',
        psBase: 'Návrhový tlak PS = 45 bar',
      },
    },
  ],
  examples: EN_BUNDLE.examples.map((ex, idx) => {
    const csOverrides = [
      {
        title: 'Příklad 1 — Malý Měděný Kondenzátor R410A (Čl. 4.3 SEP)',
        expectedOutcome: 'Čl. 4.3 (SEP) · POTRUBÍ · Tabulka 7 · EN 14276-2 Kat. X',
        scenario:
          'Běžný vzduchový kondenzátor: R410A (Skupina 2, Plyn), Vzduch = Ano, PS = 45 bar, Cu sběrač 22,23 × 1,5 mm (DN = 19,2 mm ≤ 32 mm), L = 1200 mm, pájený.',
        keyTakeaway:
          'Protože DN ≤ 32 mm v Tabulce 7 a V_H (0,348 L) ≤ 1 L v Tabulce 2, obě větve jsou Čl. 4.3 (SEP). Bez značky CE dle PED; PT = 49,5 bar se 100% vizuální kontrolou.',
      },
      {
        title: 'Příklad 2 — Kondenzátor R410A se Sběračem 54 mm (Kategorie I)',
        expectedOutcome: 'Kategorie I · POTRUBÍ · Tabulka 7 · Modul A (CE)',
        scenario:
          'Stejný kondenzátor R410A (PS = 45 bar), ale s měděným sběračem 54 × 2,0 mm (DN = 50,0 mm, V_H = 2,356 L, PS×DN = 2250 bar·mm).',
        keyTakeaway:
          'Překročení DN 32 mm posouvá Tabulku 7 do Kategorie I. CatV_H sběrače je rovněž Kategorie I, takže CatP ≥ CatV_H → POTRUBÍ Kategorie I.',
      },
      {
        title: 'Příklad 3 — Hořlavý Výparník na Propan R290 (Kategorie II)',
        expectedOutcome: 'Kategorie II · POTRUBÍ · Tabulka 6 · Oznámený subjekt',
        scenario:
          'Vzduchový DX výparník na R290 (Skupina 1 Hořlavý A3), PS = 28 bar, Cu 42 × 2,0 mm (DN = 38,0 mm), L = 1500 mm, pájený.',
        keyTakeaway:
          'Skupina 1 vyžaduje přísnější Tabulku 6: při DN > 25 mm a PS×DN = 1064 (> 1000) přechází do Kategorie II s povinným schválením pájení Oznámeným subjektem.',
      },
      {
        title: 'Příklad 4 — Chladič Plynu CO₂ (Ocel DN 50, Svařovaný, 120 bar)',
        expectedOutcome: 'Kategorie II · NÁDOBA · Tabulka 2 (Převládá Nádoba)',
        scenario:
          'Transkritický chladič plynu R744 (CO₂, Skupina 2) při PS = 120 bar se svařovaným nerezovým sběračem DN 50 (Di = 54,5 mm), L = 1800 mm.',
        keyTakeaway:
          'I při Vzduch = Ano je CatP v Kategorii I, ale CatV_H sběrače je v Kategorii II (PS·V_H = 504 bar·L > 200). Protože CatV_H > CatP, pravidlo B-04 vyžaduje hodnocení NÁDOBY na celkový objem.',
      },
      {
        title: 'Příklad 5 — Vodou Chlazený Kondenzátor (Vzduch = Ne)',
        expectedOutcome: 'Kategorie III · NÁDOBA · Tabulka 2 · Celkový Objem 28 L',
        scenario:
          'Kondenzátor R410A chlazený vodou místo vzduchem (Vzduch = Ne), PS = 45 bar, nerez DN 65 svařovaný, ručně zadaný celkový objem V = 28 L.',
        keyTakeaway:
          'Vypnutí volby „Vzduch“ okamžitě vyloučí směrnici B-04. V Tabulce 2 při PS×V = 1260 bar·L vychází Kategorie III s plným dohledem Oznámeného subjektu.',
      },
    ][idx];
    return { ...ex, ...csOverrides };
  }),
};

export const HELP_CONTENT: Record<HelpLang, HelpBundle> = {
  en: EN_BUNDLE,
  it: IT_BUNDLE,
  pl: PL_BUNDLE,
  cs: CS_BUNDLE,
};
