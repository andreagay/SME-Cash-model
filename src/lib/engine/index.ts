/**
 * SME Cash Flow Calculation Engine
 *
 * Re-exports the main simulation entry point and supporting utilities.
 */

export { runSimulation } from './simulate';
export { computeRevenue } from './revenue';
export { computeCOGS } from './cogs';
export { computeOpex } from './opex';
export type { OpexResult } from './opex';
export {
  computeReceivables,
  computeInventory,
  computePayables,
  computeWorkingCapitalChanges,
} from './working-capital';
export type { WorkingCapitalBalances, WorkingCapitalChanges } from './working-capital';
export { computeCapex, computeDepreciation } from './capex';
export { computeTax } from './tax';
export {
  processAllFinancing,
  processEquityInjection,
  processBankLoan,
  processRevolvingCredit,
  processFactoring,
  processSupplierTerms,
  processLeasing,
  processConvertibleNote,
  processGovernmentGrant,
  processTradeFinance,
  createInitialFinancingState,
} from './financing';
export type {
  FinancingState,
  FinancingResult,
  EquityInjectionResult,
  BankLoanResult,
  RevolvingCreditResult,
  FactoringResult,
  SupplierTermsResult,
  LeasingResult,
  ConvertibleNoteResult,
  GovernmentGrantResult,
  TradeFinanceResult,
} from './financing';
export { validateBalanceSheet, validateCashFlow } from './validation';
export type { ValidationResult } from './validation';
