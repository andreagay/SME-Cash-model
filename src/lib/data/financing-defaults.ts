import type { FinancingInstrument } from '@/lib/types';

export const financingDefaults: FinancingInstrument[] = [
  // ── Equity Injection ────────────────────────────────────────────
  {
    id: 'equity-injection',
    name: 'Equity Injection',
    kind: 'equity-injection',
    enabled: false,
    amount: 500_000,
    month: 1,
  },

  // ── Bank Loan ───────────────────────────────────────────────────
  {
    id: 'bank-loan',
    name: 'Bank Loan',
    kind: 'bank-loan',
    enabled: false,
    principal: 300_000,
    annualRate: 0.06,
    termMonths: 36,
    startMonth: 1,
  },

  // ── Revolving Credit ────────────────────────────────────────────
  {
    id: 'revolving-credit',
    name: 'Revolving Credit',
    kind: 'revolving-credit',
    enabled: false,
    limit: 200_000,
    annualRate: 0.08,
    commitmentFee: 0.005,
  },

  // ── Factoring ───────────────────────────────────────────────────
  {
    id: 'factoring',
    name: 'Factoring',
    kind: 'factoring',
    enabled: false,
    advanceRate: 0.85,
    feePercent: 0.03,
    percentReceivables: 0.50,
  },

  // ── Supplier Terms ──────────────────────────────────────────────
  {
    id: 'supplier-terms',
    name: 'Supplier Terms',
    kind: 'supplier-terms',
    enabled: false,
    dpoExtensionDays: 15,
    earlyPaymentDiscount: 0.02,
  },

  // ── Leasing ─────────────────────────────────────────────────────
  {
    id: 'leasing',
    name: 'Leasing',
    kind: 'leasing',
    enabled: false,
    assetValue: 100_000,
    monthlyPayment: 2_500,
    termMonths: 48,
    startMonth: 1,
  },

  // ── Convertible Note ────────────────────────────────────────────
  {
    id: 'convertible-note',
    name: 'Convertible Note',
    kind: 'convertible-note',
    enabled: false,
    principal: 250_000,
    annualRate: 0.05,
    startMonth: 1,
  },

  // ── Government Grant ────────────────────────────────────────────
  {
    id: 'government-grant',
    name: 'Government Grant',
    kind: 'government-grant',
    enabled: false,
    amount: 100_000,
    month: 3,
    conditions: 'Must maintain headcount for 12 months and submit quarterly compliance reports.',
  },

  // ── Trade Finance ───────────────────────────────────────────────
  {
    id: 'trade-finance',
    name: 'Trade Finance',
    kind: 'trade-finance',
    enabled: false,
    facilityAmount: 200_000,
    annualRate: 0.05,
    coveragePercent: 0.40,
  },
];
