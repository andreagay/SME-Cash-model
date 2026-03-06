import type { CompanyProfile } from '@/lib/types';

export const companyProfiles: CompanyProfile[] = [
  // ── Retail Shop ─────────────────────────────────────────────────
  {
    id: 'retail-shop',
    name: 'Retail Shop',
    description:
      'A brick-and-mortar retail store with strong holiday seasonality, moderate inventory requirements, and a short cash conversion cycle.',
    annualRevenue: 2_400_000,
    cogsPercent: 0.70,
    laborPercent: 0.15,
    otherOpexPercent: 0.05,
    dso: 15,
    dio: 30,
    dpo: 25,
    taxRate: 0.21,
    annualCapex: 60_000,
    depreciationYears: 5,
    // Holiday peak: Nov/Dec spike, Jan dip
    seasonality: [
      0.6, // Jan
      0.85, // Feb
      0.9, // Mar
      0.95, // Apr
      1.0, // May
      1.0, // Jun
      0.95, // Jul
      1.0, // Aug
      1.05, // Sep
      1.1, // Oct
      1.8, // Nov
      1.8, // Dec
    ],
    initialCash: 200_000,
    initialReceivables: 100_000,
    initialInventory: 200_000,
    initialPayables: 165_000,
    initialFixedAssets: 300_000,
    initialAccumulatedDepreciation: 100_000,
    initialDebt: 150_000,
    initialEquity: 200_000,
    initialRetainedEarnings: 185_000,
  },

  // ── Manufacturing Co ────────────────────────────────────────────
  {
    id: 'manufacturing-co',
    name: 'Manufacturing Co',
    description:
      'A mid-size manufacturer with heavy inventory and long receivables. High working capital needs and a cash conversion cycle exceeding 100 days.',
    annualRevenue: 6_000_000,
    cogsPercent: 0.55,
    laborPercent: 0.20,
    otherOpexPercent: 0.08,
    dso: 60,
    dio: 90,
    dpo: 45,
    taxRate: 0.21,
    annualCapex: 500_000,
    depreciationYears: 10,
    // Mild seasonality: Q4 up, Q1 down
    seasonality: [
      0.9, // Jan
      0.9, // Feb
      0.9, // Mar
      1.0, // Apr
      1.0, // May
      1.0, // Jun
      1.0, // Jul
      1.0, // Aug
      1.0, // Sep
      1.1, // Oct
      1.1, // Nov
      1.1, // Dec
    ],
    initialCash: 500_000,
    initialReceivables: 1_000_000,
    initialInventory: 1_500_000,
    initialPayables: 750_000,
    initialFixedAssets: 3_000_000,
    initialAccumulatedDepreciation: 1_000_000,
    initialDebt: 1_000_000,
    initialEquity: 1_500_000,
    initialRetainedEarnings: 1_750_000,
  },

  // ── Services Firm ───────────────────────────────────────────────
  {
    id: 'services-firm',
    name: 'Services Firm',
    description:
      'A professional services consultancy with low inventory, high labor costs, and relatively flat seasonality throughout the year.',
    annualRevenue: 1_200_000,
    cogsPercent: 0.20,
    laborPercent: 0.45,
    otherOpexPercent: 0.12,
    dso: 45,
    dio: 5,
    dpo: 20,
    taxRate: 0.21,
    annualCapex: 30_000,
    depreciationYears: 3,
    // Fairly flat seasonality
    seasonality: [
      0.95, // Jan
      0.95, // Feb
      1.0, // Mar
      1.0, // Apr
      1.0, // May
      1.0, // Jun
      1.0, // Jul
      0.95, // Aug
      1.05, // Sep
      1.05, // Oct
      1.05, // Nov
      1.0, // Dec
    ],
    initialCash: 150_000,
    initialReceivables: 150_000,
    initialInventory: 15_000,
    initialPayables: 50_000,
    initialFixedAssets: 80_000,
    initialAccumulatedDepreciation: 30_000,
    initialDebt: 50_000,
    initialEquity: 100_000,
    initialRetainedEarnings: 165_000,
  },

  // ── Construction LLC ────────────────────────────────────────────
  {
    id: 'construction-llc',
    name: 'Construction LLC',
    description:
      'A general contractor with high revenue, long receivables (90-day DSO), and pronounced summer/winter seasonality driven by weather.',
    annualRevenue: 8_000_000,
    cogsPercent: 0.60,
    laborPercent: 0.15,
    otherOpexPercent: 0.08,
    dso: 90,
    dio: 20,
    dpo: 60,
    taxRate: 0.21,
    annualCapex: 800_000,
    depreciationYears: 7,
    // Summer peak, winter trough
    seasonality: [
      0.5, // Jan
      0.5, // Feb
      0.8, // Mar
      1.0, // Apr
      1.2, // May
      1.5, // Jun
      1.5, // Jul
      1.5, // Aug
      1.2, // Sep
      1.0, // Oct
      0.8, // Nov
      0.5, // Dec
    ],
    initialCash: 800_000,
    initialReceivables: 2_000_000,
    initialInventory: 500_000,
    initialPayables: 1_300_000,
    initialFixedAssets: 4_000_000,
    initialAccumulatedDepreciation: 1_500_000,
    initialDebt: 2_000_000,
    initialEquity: 1_500_000,
    initialRetainedEarnings: 1_000_000,
  },

  // ── Tech Startup ────────────────────────────────────────────────
  {
    id: 'tech-startup',
    name: 'Tech Startup',
    description:
      'An early-stage SaaS company with high labor costs, zero inventory, and flat monthly revenue. Burning through cash reserves to fund growth.',
    annualRevenue: 600_000,
    cogsPercent: 0.15,
    laborPercent: 0.55,
    otherOpexPercent: 0.15,
    dso: 30,
    dio: 0,
    dpo: 30,
    taxRate: 0.21,
    annualCapex: 50_000,
    depreciationYears: 3,
    // Flat seasonality
    seasonality: [
      1.0, // Jan
      1.0, // Feb
      1.0, // Mar
      1.0, // Apr
      1.0, // May
      1.0, // Jun
      1.0, // Jul
      1.0, // Aug
      1.0, // Sep
      1.0, // Oct
      1.0, // Nov
      1.0, // Dec
    ],
    initialCash: 400_000,
    initialReceivables: 50_000,
    initialInventory: 0,
    initialPayables: 25_000,
    initialFixedAssets: 50_000,
    initialAccumulatedDepreciation: 10_000,
    initialDebt: 0,
    initialEquity: 500_000,
    initialRetainedEarnings: -35_000,
  },
];

/**
 * Look up a company profile by its `id` field.
 * Returns `undefined` if no matching profile exists.
 */
export function getCompanyById(id: string): CompanyProfile | undefined {
  return companyProfiles.find((p) => p.id === id);
}
