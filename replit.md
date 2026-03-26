# Workspace

## Overview

pnpm workspace monorepo using TypeScript. Each package manages its own dependencies.

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **API framework**: Express 5
- **Database**: PostgreSQL + Drizzle ORM
- **Validation**: Zod (`zod/v4`), `drizzle-zod`
- **API codegen**: Orval (from OpenAPI spec)
- **Build**: esbuild (CJS bundle)

## Structure

```text
artifacts-monorepo/
├── artifacts/              # Deployable applications
│   ├── api-server/         # Express API server
│   └── falcon-dashboard/   # India Fintech & Payments Dashboard (React + Vite)
├── lib/                    # Shared libraries
│   ├── api-spec/           # OpenAPI spec + Orval codegen config
│   ├── api-client-react/   # Generated React Query hooks
│   ├── api-zod/            # Generated Zod schemas from OpenAPI
│   └── db/                 # Drizzle ORM schema + DB connection
├── scripts/                # Utility scripts (single workspace package)
│   └── src/                # Individual .ts scripts
├── pnpm-workspace.yaml     # pnpm workspace
├── tsconfig.base.json      # Shared TS options
├── tsconfig.json           # Root TS project references
└── package.json            # Root package with hoisted devDeps
```

## Applications

### `artifacts/falcon-dashboard` — India Fintech & Payments Dashboard

**INDIA FINTECH & PAYMENTS LANDSCAPE ANALYSIS | MACRO DASHBOARD**

A full-stack internal intelligence tool for Falcon Fintech's CEO to monitor India's payments market.

- **Tech**: React + Vite (frontend), Express API (backend)
- **Preview path**: `/` (root)
- **Data**: Served from JSON flat files in `artifacts/api-server/data/`
- **Theme**: Falcon Navy/Blue — dark navy sidebar, midblue accents

**11 Dashboard Tabs + Bank Landing Pages:**
1. Overview — 8 KPI tiles (CC Cards, Spends, Outstanding, UPI Vol/Val, Repo, G-Sec, Credit Growth), CC/UPI charts, banks bar, SCB credit/deposits
2. CC India — Dual-axis 24M chart, stacked area chart, outstanding+ATS chart, full stats table (incl. outstanding, avg ticket size)
3. UPI & Payments — Dual-axis 24M chart, VPT trend chart, doughnut market share, data table (incl. value/txn, YoY)
4. Banks (CC Scorecards) — Bubble chart, scorecard table (incl. Cards YoY Growth, Outstanding ₹ Cr), tier filter, clickable bank names
5. SFB Banking Metrics — Grouped bar charts, full table, insight box
6. NBFC Watch — Top 10 NBFCs: AUM bar, credit growth bar, NIM/ROA/GNPA comparison, risk-scale scatter, full metrics table
7. SCB Aggregate (RBI) — Horizontal grouped bar, NIM/ROA bar, summary table, credit growth trend
8. SCB Universe — All 31 SCBs (12 Public + 19 Private): summary KPIs, loan book chart, GNPA vs credit growth, filterable full table, clickable bank names
9. Macro & Regulatory — GDP/CPI/Repo chart, Credit Growth/G-Sec/INR/USD chart, full quarterly table (7 columns), regulatory timeline
10. DC & PPI — Digital Commerce and Prepaid Payment Instruments tab
11. Macro Tailwinds — Structural tailwind driver cards, regulatory timeline

**Bank Landing Pages** (`/bank/:slug`):
- `bank-detail.tsx` — 9-section landing page: At a Glance KPIs, Balance Sheet, Asset Quality, Profitability trend + P&L, Capital Adequacy, CC Deep-Dive, Loan Book donut, Digital & Payments grid, Peer Comparison table
- HDFC Bank (`/bank/hdfc-bank`) — LIVE with `bank_hdfc-bank.json`
- All other banks — show "Coming Soon" gracefully
- `bankSlug()` utility: `name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')`

**Global MetricTooltip Component** (`components/ui.tsx`):
- `MetricTooltip` — portal-based, edge-aware, dark (`#1C1C26`) tooltip with `createPortal` to document.body
- `ColumnDef<T>` interface has `tooltip?: TooltipDef` — renders `ⓘ` icon in DataTable column headers
- `TooltipDef = { label?, scope?, definition, fintech_note? }`
- Tooltips wired across ALL pages: Overview KPI tiles, Banks, CC India, SFB, SCB Aggregate, SCB Universe, NBFC Watch, Macro & Regulatory

**Search Bar**: Pill-shaped (`rounded-full`) in DataTable, filters all rows on every keystroke.

**API Routes:**
- `GET /api/data` — all dashboard data combined
- `GET /api/bank/:slug` — individual bank profile (reads `bank_${slug}.json`)
- `GET /api/status` — data freshness status
- `POST /api/refresh?token=<DASH_TOKEN>` — manual refresh trigger

**Data Files** (in `artifacts/api-server/data/`):
- `cc_monthly.json` — 24M CC data (Mar-24–Feb-26): cards, spends, pos, ecom, vol, outstanding, ats
- `upi_monthly.json` — 24M UPI data: vol, value, vpt (value per transaction ₹)
- `banks.json` — 17 banks: cards, spendShare, npa, spendCard, outstanding, cardsGrowthYoy
- `sfb_banking.json` — 6 SFBs: loans, deposits, casa, gnpa, nim, roa, branches
- `scb_aggregate.json` — 6 SCB groups: credit, deposits, creditGrowth, gnpa, crar, nim, roa
- `macro.json` — 11 quarters Q1FY24–Q3FY26: gdp, cpi, repo, creditGrowth, gsec10y, inrUsd
- `meta.json` — timestamps, 187 data points, KPIs incl. outstanding, gsec10y, inr_usd, credit_growth_yoy
- `nbfc.json` — 10 NBFCs: aum, pat, gnpa, nim, roa, roe, creditGrowthYoy, focus
- `scb_full.json` — 31 SCBs (12 public + 19 private): loans, deposits, gnpa, nim, roa, roe, crar, creditGrowthYoy
- `bank_hdfc-bank.json` — HDFC Bank full profile: at_a_glance, balance_sheet, asset_quality, profitability, profitability_trend, capital, credit_card, loan_book, digital, peer_comparison

**Environment Variables:**
- `DASH_TOKEN` — token for /api/refresh endpoint protection

### `artifacts/api-server` (`@workspace/api-server`)

Express 5 API server. Routes live in `src/routes/` and use `@workspace/api-zod` for response validation.

- Entry: `src/index.ts`
- App setup: `src/app.ts`
- Routes: `src/routes/index.ts`, `src/routes/health.ts`, `src/routes/dashboard.ts`
- `pnpm --filter @workspace/api-server run dev` — run the dev server
- `pnpm --filter @workspace/api-server run build` — production esbuild bundle

## TypeScript & Composite Projects

Every package extends `tsconfig.base.json` which sets `composite: true`. The root `tsconfig.json` lists all packages as project references.

- **Always typecheck from the root** — run `pnpm run typecheck`
- **`emitDeclarationOnly`** — only emit `.d.ts` files during typecheck

## Root Scripts

- `pnpm run build` — runs `typecheck` first, then recursively runs `build` in all packages
- `pnpm run typecheck` — runs `tsc --build --emitDeclarationOnly` using project references
