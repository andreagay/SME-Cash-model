// ── Company Profile ──────────────────────────────────────────────

export interface CompanyProfile {
  id: string;
  name: string;
  description: string;
  annualRevenue: number;       // Annual revenue in dollars
  cogsPercent: number;         // COGS as % of revenue (0-1)
  laborPercent: number;        // Labor as % of revenue (0-1)
  otherOpexPercent: number;    // Other operating expenses as % of revenue (0-1)
  dso: number;                 // Days Sales Outstanding
  dio: number;                 // Days Inventory Outstanding
  dpo: number;                 // Days Payable Outstanding
  taxRate: number;             // Corporate tax rate (0-1)
  annualCapex: number;         // Annual CAPEX spend
  depreciationYears: number;   // Useful life for depreciation
  seasonality: number[];       // 12 monthly multipliers (should average ~1.0)
  initialCash: number;
  initialReceivables: number;
  initialInventory: number;
  initialPayables: number;
  initialFixedAssets: number;
  initialAccumulatedDepreciation: number;
  initialDebt: number;
  initialEquity: number;
  initialRetainedEarnings: number;
}

// ── Scenarios ────────────────────────────────────────────────────

export interface ScenarioConfig {
  id: string;
  name: string;
  description: string;
  revenueMultiplier: number;       // 1.0 = no change
  dsoAddDays: number;              // Add to DSO
  dioAddDays: number;              // Add to DIO
  dpoAddDays: number;              // Add to DPO
  cogsAddPercent: number;          // Add to COGS% (e.g. 0.10 = +10%)
  interestRateAdd: number;         // Add to all interest rates
  capexMultiplier: number;         // 1.0 = no change
  seasonalityOverride: number[] | null; // Replace seasonality if not null
}

// ── Financing Instruments ────────────────────────────────────────

export type FinancingInstrument =
  | EquityInjection
  | BankLoan
  | RevolvingCredit
  | Factoring
  | SupplierTerms
  | Leasing
  | ConvertibleNote
  | GovernmentGrant
  | TradeFinance;

interface FinancingBase {
  id: string;
  name: string;
  enabled: boolean;
}

export interface EquityInjection extends FinancingBase {
  kind: 'equity-injection';
  amount: number;        // Total equity injected
  month: number;         // Month of injection (1-12)
}

export interface BankLoan extends FinancingBase {
  kind: 'bank-loan';
  principal: number;
  annualRate: number;    // e.g. 0.06 for 6%
  termMonths: number;    // Loan term in months
  startMonth: number;    // Month when loan is drawn (1-12)
}

export interface RevolvingCredit extends FinancingBase {
  kind: 'revolving-credit';
  limit: number;         // Maximum credit line
  annualRate: number;
  commitmentFee: number; // Fee on unused portion (annual, e.g. 0.005)
}

export interface Factoring extends FinancingBase {
  kind: 'factoring';
  advanceRate: number;   // % of receivables advanced (e.g. 0.85)
  feePercent: number;    // Fee per invoice (e.g. 0.03 for 3%)
  percentReceivables: number; // % of receivables factored (0-1)
}

export interface SupplierTerms extends FinancingBase {
  kind: 'supplier-terms';
  dpoExtensionDays: number; // Additional DPO days negotiated
  earlyPaymentDiscount: number; // Discount lost by extending (e.g. 0.02)
}

export interface Leasing extends FinancingBase {
  kind: 'leasing';
  assetValue: number;
  monthlyPayment: number;
  termMonths: number;
  startMonth: number;
}

export interface ConvertibleNote extends FinancingBase {
  kind: 'convertible-note';
  principal: number;
  annualRate: number;
  startMonth: number;
}

export interface GovernmentGrant extends FinancingBase {
  kind: 'government-grant';
  amount: number;
  month: number;          // Month received
  conditions: string;     // Display text for conditions
}

export interface TradeFinance extends FinancingBase {
  kind: 'trade-finance';
  facilityAmount: number;
  annualRate: number;
  coveragePercent: number; // % of imports covered
}

// ── Monthly Snapshots ────────────────────────────────────────────

export interface MonthlyPL {
  revenue: number;
  cogs: number;
  grossProfit: number;
  laborExpense: number;
  otherOpex: number;
  leasingExpense: number;
  totalOpex: number;
  ebitda: number;
  depreciation: number;
  ebit: number;
  interestExpense: number;
  factoringFees: number;
  otherFinancingCosts: number;
  ebt: number;
  tax: number;
  netIncome: number;
}

export interface MonthlyCashFlow {
  // Operating
  netIncome: number;
  depreciation: number;
  changeInReceivables: number;
  changeInInventory: number;
  changeInPayables: number;
  operatingCashFlow: number;

  // Investing
  capex: number;
  investingCashFlow: number;

  // Financing
  equityInjection: number;
  loanDrawdown: number;
  loanRepayment: number;
  revolvingDrawdown: number;
  revolvingRepayment: number;
  factoringProceeds: number;
  leasingPayment: number;
  grantProceeds: number;
  tradeFinanceDrawdown: number;
  convertibleNoteDrawdown: number;
  financingCashFlow: number;

  netCashFlow: number;
  openingCash: number;
  closingCash: number;
}

export interface MonthlyBalanceSheet {
  // Assets
  cash: number;
  accountsReceivable: number;
  inventory: number;
  totalCurrentAssets: number;
  fixedAssets: number;
  accumulatedDepreciation: number;
  netFixedAssets: number;
  totalAssets: number;

  // Liabilities
  accountsPayable: number;
  revolvingCreditBalance: number;
  currentPortionDebt: number;
  totalCurrentLiabilities: number;
  longTermDebt: number;
  leaseLiability: number;
  convertibleNotes: number;
  totalLiabilities: number;

  // Equity
  equity: number;
  retainedEarnings: number;
  totalEquity: number;
  totalLiabilitiesAndEquity: number;
}

export interface MonthlyMetrics {
  ccc: number;               // Cash Conversion Cycle in days
  workingCapital: number;    // Current Assets - Current Liabilities
  freeCashFlow: number;      // Operating CF - CAPEX
  currentRatio: number;      // Current Assets / Current Liabilities
  debtToEquity: number;      // Total Liabilities / Total Equity
  cashRunway: number;        // Months of cash remaining at current burn
}

export interface MonthlySnapshot {
  month: number;             // 1-12
  monthLabel: string;        // "Jan", "Feb", etc.
  pl: MonthlyPL;
  cashFlow: MonthlyCashFlow;
  balanceSheet: MonthlyBalanceSheet;
  metrics: MonthlyMetrics;
}

// ── Simulation I/O ───────────────────────────────────────────────

export interface SimulationInputs {
  company: CompanyProfile;
  scenarios: ScenarioConfig[];
  financing: FinancingInstrument[];
}

export interface SimulationOutputs {
  snapshots: MonthlySnapshot[];
  warnings: SimulationWarning[];
}

export interface SimulationWarning {
  month: number;
  severity: 'info' | 'warning' | 'critical';
  message: string;
}
