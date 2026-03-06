import type { ScenarioConfig } from '@/lib/types';

export const scenarioDefaults: ScenarioConfig[] = [
  // ── Base Case ───────────────────────────────────────────────────
  {
    id: 'base-case',
    name: 'Base Case',
    description: 'No adjustments. Uses the company profile values as-is.',
    revenueMultiplier: 1.0,
    dsoAddDays: 0,
    dioAddDays: 0,
    dpoAddDays: 0,
    cogsAddPercent: 0,
    interestRateAdd: 0,
    capexMultiplier: 1.0,
    seasonalityOverride: null,
  },

  // ── Revenue Growth +20% ─────────────────────────────────────────
  {
    id: 'revenue-growth-20',
    name: 'Revenue Growth +20%',
    description:
      'Models a strong year with 20% top-line growth while all other assumptions remain constant.',
    revenueMultiplier: 1.2,
    dsoAddDays: 0,
    dioAddDays: 0,
    dpoAddDays: 0,
    cogsAddPercent: 0,
    interestRateAdd: 0,
    capexMultiplier: 1.0,
    seasonalityOverride: null,
  },

  // ── Revenue Decline -20% ────────────────────────────────────────
  {
    id: 'revenue-decline-20',
    name: 'Revenue Decline -20%',
    description:
      'Stress test with a 20% revenue drop, simulating an economic downturn or loss of a major customer.',
    revenueMultiplier: 0.8,
    dsoAddDays: 0,
    dioAddDays: 0,
    dpoAddDays: 0,
    cogsAddPercent: 0,
    interestRateAdd: 0,
    capexMultiplier: 1.0,
    seasonalityOverride: null,
  },

  // ── Late Payments ───────────────────────────────────────────────
  {
    id: 'late-payments',
    name: 'Late Payments',
    description:
      'Customers take an extra 30 days to pay, stretching receivables and pressuring working capital.',
    revenueMultiplier: 1.0,
    dsoAddDays: 30,
    dioAddDays: 0,
    dpoAddDays: 0,
    cogsAddPercent: 0,
    interestRateAdd: 0,
    capexMultiplier: 1.0,
    seasonalityOverride: null,
  },

  // ── Supply Chain Disruption ─────────────────────────────────────
  {
    id: 'supply-chain-disruption',
    name: 'Supply Chain Disruption',
    description:
      'Input costs rise 10 percentage points and inventory must be held 20 days longer due to supply chain delays.',
    revenueMultiplier: 1.0,
    dsoAddDays: 0,
    dioAddDays: 20,
    dpoAddDays: 0,
    cogsAddPercent: 0.10,
    interestRateAdd: 0,
    capexMultiplier: 1.0,
    seasonalityOverride: null,
  },

  // ── Interest Rate Shock ─────────────────────────────────────────
  {
    id: 'interest-rate-shock',
    name: 'Interest Rate Shock',
    description:
      'A sudden 300-basis-point increase across all borrowing rates, testing debt-service capacity.',
    revenueMultiplier: 1.0,
    dsoAddDays: 0,
    dioAddDays: 0,
    dpoAddDays: 0,
    cogsAddPercent: 0,
    interestRateAdd: 0.03,
    capexMultiplier: 1.0,
    seasonalityOverride: null,
  },

  // ── Seasonal Demand ─────────────────────────────────────────────
  {
    id: 'seasonal-demand',
    name: 'Seasonal Demand',
    description:
      'Overrides seasonality with exaggerated peaks and troughs to test cash resilience under volatile demand.',
    revenueMultiplier: 1.0,
    dsoAddDays: 0,
    dioAddDays: 0,
    dpoAddDays: 0,
    cogsAddPercent: 0,
    interestRateAdd: 0,
    capexMultiplier: 1.0,
    seasonalityOverride: [
      0.4, // Jan  - deep trough
      0.5, // Feb
      0.7, // Mar
      0.9, // Apr
      1.1, // May
      1.4, // Jun  - rising peak
      1.6, // Jul  - peak
      1.5, // Aug
      1.2, // Sep
      0.9, // Oct
      0.7, // Nov
      0.6, // Dec  - winter trough
    ],
  },

  // ── Rapid Expansion ─────────────────────────────────────────────
  {
    id: 'rapid-expansion',
    name: 'Rapid Expansion',
    description:
      'Heavy investment phase with 2.5x CAPEX and 10% revenue uplift, modelling aggressive growth spending.',
    revenueMultiplier: 1.1,
    dsoAddDays: 0,
    dioAddDays: 0,
    dpoAddDays: 0,
    cogsAddPercent: 0,
    interestRateAdd: 0,
    capexMultiplier: 2.5,
    seasonalityOverride: null,
  },
];
