# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm run dev          # Start dev server (Next.js with Turbopack)
npm run build        # Production build — use to verify TypeScript and static generation
npm run lint         # ESLint
```

No test framework is configured. Verify changes with `npm run build`.

## Architecture

This is an **educational SME cash flow simulator** built with Next.js 16, React 19, and TypeScript. All computation runs client-side — there is no backend or API.

### Simulation Engine (`src/lib/engine/`)

The core is a **12-month monthly simulation loop** in `simulate.ts` that produces P&L, Cash Flow Statement, and Balance Sheet snapshots. The flow per month:

1. **Revenue/COGS** → computed from company profile + scenario modifiers
2. **Working Capital** → AR, Inventory, AP derived from DSO/DIO/DPO ratios (`revenue * DSO / 30` etc.)
3. **CAPEX/Depreciation** → straight-line depreciation on gross fixed assets
4. **Financing** → `processAllFinancing()` in `financing.ts` processes all 9 instrument types, returns cash flows, interest, fees, and balance sheet impacts
5. **P&L** → Revenue → Gross Profit → EBITDA → EBIT → EBT → Net Income
6. **Cash Flow Statement** → OCF (indirect method) + ICF + FCF = Net Cash Flow
7. **Balance Sheet** → Assets = Liabilities + Equity (retained earnings is the plug)
8. **Validation** → balance sheet must balance, cash flow must reconcile (within $0.01)

**Key design decisions:**
- **Scenario merging**: multipliers are multiplied (product), additive fields are summed
- **Financing state threading**: `FinancingState` tracks loan/lease/note balances across months
- **Pre-factoring AR tracking**: OCF working capital deltas use pre-factoring AR to avoid double-counting factoring cash (which appears separately in financing CF)
- **Double-factoring guard**: each factoring instrument sees only the remaining unfactored receivables

Each sub-module (`revenue.ts`, `cogs.ts`, `working-capital.ts`, `capex.ts`, `tax.ts`, `opex.ts`) is a pure function. `financing.ts` is stateful (tracks balances via `FinancingState`).

### State Management (`src/lib/hooks/useSimulation.ts`)

Single `useSimulation` hook owns all app state: selected company, active scenarios (Set), financing instruments array. The simulation result is `useMemo`'d on these inputs — no Redux or external state library.

### Data Layer (`src/lib/data/`)

Static defaults: 5 company profiles, 8 scenarios, 9 financing instrument defaults. Company profiles include full initial balance sheets. Financing defaults are deep-copied on init (mutable).

### Type System (`src/lib/types/simulation.ts`)

Financing instruments use a **discriminated union** on the `kind` field (`'bank-loan'`, `'factoring'`, `'revolving-credit'`, etc.). Monthly outputs are structured as `MonthlySnapshot` containing `MonthlyPL`, `MonthlyCashFlow`, `MonthlyBalanceSheet`, and `MonthlyMetrics`.

### Routes

- `/` → redirects to `/simulator`
- `/simulator` → main interactive simulator (client component)
- `/theory` → static educational reference page

### Component Organization

- `components/ui/` — Radix UI primitives (Card, Slider, Switch, Tooltip)
- `components/controls/` — CompanySelector, ScenarioSelector, FinancingPanel, MetricsBar
- `components/charts/` — Recharts wrappers with ChartContainer
- `components/tables/` — Financial statement tables with TableShell
- `components/visualization/` — CashCycleDiagram (animated)

## Conventions

- Path alias: `@/*` maps to `./src/*`
- Styling: Tailwind CSS v4 (inline `@theme` in globals.css, no tailwind.config). Use `cn()` from `src/lib/utils.ts` for conditional classes.
- Formatting utilities: `formatCurrency()`, `formatNumber()`, `formatPercent()`, `formatDays()`, `formatMonths()` in `src/lib/utils.ts`
- All monetary values rounded to 2 decimal places via `r2()` in simulate.ts
- Icons: `lucide-react`. UI primitives: `@radix-ui/react-*`. Charts: `recharts`. Animation: `framer-motion`.
- Simulator page uses a sticky header (`sticky top-0 z-30`) + sidebar layout (340px fixed sidebar on desktop)
