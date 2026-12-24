# PED Category Calculator

**Engineering Calculator & Interactive Training Platform for PED 2014/68/EU, EN 378-2, and EN 14276-1/2 Heat Exchanger Classification**

[![Live Demo](https://img.shields.io/badge/Live%20Demo-GitHub%20Pages-0b3d70?style=for-the-badge)](https://housammhd.github.io/PED-Cat-Calc/)
[![PED 2014/68/EU](https://img.shields.io/badge/Directive-PED%202014%2F68%2FEU-1d4ed8?style=for-the-badge)](https://eur-lex.europa.eu/eli/dir/2014/68/oj)
[![Standards](https://img.shields.io/badge/Standards-EN%20378--2%20%7C%20EN%2014276-0f766e?style=for-the-badge)](#engineering-standards-covered)
[![React + TypeScript](https://img.shields.io/badge/Stack-React%2019%20%2B%20TypeScript%20%2B%20Vite-334155?style=for-the-badge)](#tech-stack)

**Live Application:** [https://housammhd.github.io/PED-Cat-Calc/](https://housammhd.github.io/PED-Cat-Calc/)

---

## Overview

**PED Category Calculator** is a standalone, client-side engineering web application designed for refrigeration, HVAC, and heat exchanger engineers. It calculates **Pressure Equipment Directive (PED 2014/68/EU)** hazard categories in real time while teaching the underlying decision logic step by step through live Annex II log-log graphs, reference tables, and a four-language interactive training center.

All calculations, saved history, custom configurations, and Help Center edits run 100% in the browser (`localStorage`) with zero external backend dependencies, making it fast, portable, and ready to host directly on GitHub Pages.

---

## Key Features

### 1. Real-Time PED 2014/68/EU Classification Engine
- **Heat Exchanger Application Mapping:** Supports Condensers, Evaporators (DX / Pump), Gas Coolers, Heat Pump Coils, Air/Dry Coolers (Water/Glycol $\le 110^\circ\text{C}$ and $> 110^\circ\text{C}$), Oil Coolers, and Process Liquid Coolers with automatic Gas vs. Liquid state assignment.
- **PED Fluid Group Library:** Built-in Fluid Group 1 (flammable/toxic: R290, R32, R454B, R454C, R455A, R1234yf, R1234ze(E), R1270, R717, R600a) and Fluid Group 2 (R744 $\text{CO}_2$, R134a, R410A, R407C, R404A, R513A, Water, Brine, Thermal Oil).
- **PED Guideline B-04 Check:** Dedicated **Secondary Fluid = Air (Yes / No)** selector to determine Piping vs. Vessel eligibility for heat exchanger coils.
- **Header Material & Geometry Rules:**
  - **Cu (Copper):** Auto-calculates internal diameter / nominal size $DN = OD - 2 \times t$ from external diameter and wall thickness.
  - **AL (Aluminium) & Steel (Stainless Steel):** Direct nominal size $DN$ entry with an interactive **EN 14276-1 Annex J Table J.1** quick-pick modal and optional internal diameter override for volume calculation.
- **Joint Type & Strength Test Guidance:** **Brazed** vs. **Welded** joint selection with automatic **EN 14276-2 Category X / Y**, conformity assessment modules (e.g., Module A, A2, D1, E1, B+C2, B+D, G, H1), CE marking status, and **EN 378-2 Table B.1 / B.2** pressure test factor ($PT$) recommendations.

### 2. Interactive PED Annex II Log-Log Diagrams
- Live operating point plotted directly onto official **PED 2014/68/EU Annex II** curves:
  - **Vessels:** Tables 1–4 ($PS$ vs. $V$)
  - **Piping:** Tables 6–9 ($PS$ vs. $DN$)
- Switch between **Active**, **Piping ($Cat_P$)**, **Vessel ($Cat_V$)**, and **Side-by-Side** comparison views with interactive coordinate callouts and color-coded category regions (`Not Submitted`, `Art. 4.3 SEP`, `Category I`, `Category II`, `Category III`, `Category IV`).

### 3. Reporting, History & Reference Tables
- **Saved Calculation History:** Save, search, reload, compare, export JSON/CSV, or delete calculation snapshots locally in the browser.
- **Print / Export PDF Report:** Clean, print-optimized engineering summary sheet including inputs, $DN$, $V$, $PS \times DN$, $PS \times V$, final PED & EN 14276-2 categories, conformity modules, pressure test values, and the active Annex II chart.
- **Email Report Summary:** Quick mailto report composer for sharing classification results with colleagues or QA teams.
- **Built-In Reference Tables:** Quick-reference tabs for **EN 14276-1 Annex J**, **EN 378-2 Tables B.1 / B.2**, and **EN 14276-2 Table 2**.
- **PIN-Protected Admin Settings:** Customize refrigerant lists, heat exchanger applications, and calculator defaults.

### 4. Four-Language Interactive Help & Training Center + Help Admin Studio
- **4 Full Languages:** Complete UI glossary, annotated technical illustrations, animated SVG visual explainers, and loadable worked training examples in **English (EN)**, **Italian (IT)**, **Polish (PL)**, and **Czech (CS)**.
- **Full Help Admin Control (`housamm81@gmail.com`):**
  - Sign in directly from the **Admin** button inside the Help Center modal (restricted to `housamm81@gmail.com`; default passcode `admin123`, customizable inside Admin Studio).
  - Full CRUD control to add, edit, duplicate, reorder, hide/show, or delete glossary items, technical pictures, built-in/custom GIF guides, and training examples across all 4 languages.
  - Upload custom images/GIFs with an interactive **click-to-place callout pin editor**.
  - Capture live calculator inputs into a new training example in one click.
  - **Admin Studio & Smart Recommendations:** Cross-language parity checks, live PED result verification for every training example, 20-step Undo, JSON backup/restore, and an admin activity log.

---

## Engineering Standards Covered

| Standard / Directive | Scope in Calculator |
| :--- | :--- |
| **PED 2014/68/EU** | Article 4.3 (SEP), Annex II Tables 1–4 (Vessels) & Tables 6–9 (Piping), Fluid Groups 1 & 2, Conformity Modules |
| **PED Guideline B-04** | Heat exchanger coil Piping vs. Vessel classification eligibility (secondary fluid = air) |
| **EN 14276-1 (Annex J)** | Table J.1 nominal size ($DN$) correspondence for steel and aluminium headers |
| **EN 14276-2 (Table 2)** | Refrigerating system piping & component Category X / Y mapping |
| **EN 378-2 (Annex B)** | Tables B.1 / B.2 strength pressure test factors ($PT$) and leak test guidance |

---

## Tech Stack

- **Framework:** React 19 + TypeScript
- **Build Tool:** Vite 8
- **Styling:** Tailwind CSS v4
- **Icons:** Lucide React
- **Hosting:** GitHub Pages via GitHub Actions (`.github/workflows/deploy.yml`)

---

## Project Structure

```text
PED-Cat-Calc/
├── .github/workflows/
│   └── deploy.yml                  # Automated GitHub Pages build & deployment workflow
├── public/
│   └── favicon.ico                 # Application favicon
├── src/
│   ├── assets/images/              # Technical training illustrations (bundled by Vite)
│   ├── components/
│   │   ├── AdminSettingsView.tsx   # PIN-protected dropdown & default settings
│   │   ├── AnnexGraph.tsx          # Interactive PED Annex II log-log SVG graphs
│   │   ├── AnnexJModal.tsx         # EN 14276-1 Annex J Table J.1 quick-pick modal
│   │   ├── CalculatorWorkspace.tsx # Main split-screen calculator & live breakdown
│   │   ├── HelpAdminSignInModal.tsx# Help Admin sign-in (housamm81@gmail.com)
│   │   ├── HelpAdminStudioTab.tsx  # Help audit, recommendations, undo, JSON backup
│   │   ├── HelpAnimatedVisuals.tsx # Looping animated SVG guides & custom GIF cards
│   │   ├── HelpAnnotatedPicture.tsx# Interactive pin-annotated technical pictures
│   │   ├── HelpCenterModal.tsx     # 4-language Help & Training Center modal
│   │   ├── HelpItemEditors.tsx     # CRUD modals for glossary, pictures, GIFs, examples
│   │   ├── PrintReportSheet.tsx    # Print / PDF formatted engineering report
│   │   ├── ReferenceTablesView.tsx # EN 14276-1/2 & EN 378-2 reference tables
│   │   └── SavedHistoryView.tsx    # Local calculation history & export manager
│   ├── data/
│   │   ├── defaults.ts             # Refrigerants, applications, PED metadata, Annex J
│   │   └── helpContent.ts          # EN / IT / PL / CS help & training content bundles
│   ├── types/
│   │   ├── helpAdmin.ts            # Help Admin Studio & recommendation types
│   │   └── ped.ts                  # PED calculation & configuration types
│   ├── utils/
│   │   ├── helpStorage.ts          # Help persistence, audit log, recommendations engine
│   │   └── pedCalculator.ts        # Core PED 2014/68/EU & EN 378-2/14276 engine
│   ├── App.tsx                     # Root application shell & navigation
│   ├── index.css                   # Tailwind CSS v4 entry & print rules
│   └── main.tsx                    # React entry point
├── index.html                      # HTML entry with SEO & OpenGraph metadata
├── package.json                    # Scripts & dependencies
├── tsconfig.json                   # TypeScript configuration
└── vite.config.ts                  # Vite config with GitHub Pages base path support
```

---

## Local Development

### Prerequisites
- **Node.js 20+** (recommended: Node.js 22)
- **npm 10+**

### Commands

```bash
# 1. Clone the repository
git clone https://github.com/housammhd/PED-Cat-Calc.git
cd PED-Cat-Calc

# 2. Install dependencies
npm install

# 3. Start local development server (http://localhost:3000)
npm run dev

# 4. Run TypeScript type check
npm run lint

# 5. Build production bundle (dist/)
npm run build

# 6. Preview production build locally
npm run preview
```

---

## GitHub Pages Deployment

This repository includes an automated GitHub Actions workflow (`.github/workflows/deploy.yml`) pre-configured for **`https://housammhd.github.io/PED-Cat-Calc/`**.

### One-Time Repository Setup
1. Push your commit to the `main` branch of `https://github.com/housammhd/PED-Cat-Calc`.
2. In GitHub, open **Settings → Pages**.
3. Under **Build and deployment → Source**, select **GitHub Actions**.
4. Open the **Actions** tab and verify that **Deploy PED Category Calculator to GitHub Pages** succeeds.
5. Visit **[https://housammhd.github.io/PED-Cat-Calc/](https://housammhd.github.io/PED-Cat-Calc/)**.

Every subsequent push to `main` automatically type-checks, builds with `VITE_BASE_PATH=/PED-Cat-Calc/`, and deploys the updated site.

---

## Checkpoint & Version Recovery

To mark this stable release in Git so you can return to it at any time:

```bash
git tag -a v1.0.0 -m "v1.0.0: PED Category Calculator with 4-language Help Center, Help Admin Studio, and GitHub Pages"
git push origin v1.0.0
```

You can inspect or restore this exact checkpoint later with `git checkout v1.0.0`.

---

## Engineering Disclaimer

This tool is intended as an engineering aid and interactive training platform based on **PED 2014/68/EU**, **PED Guideline B-04**, **EN 378-2**, and **EN 14276-1/2**. Final pressure equipment classification, conformity assessment module selection, and statutory CE compliance must always be verified by a qualified pressure equipment engineer and, where applicable, an accredited Notified Body against the official directive and harmonized standards.
