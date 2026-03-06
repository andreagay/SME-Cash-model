/**
 * Financing instruments processing module.
 *
 * Handles all financing instrument types: equity injections, bank loans,
 * revolving credit, factoring, supplier terms, leasing, convertible notes,
 * government grants, and trade finance.
 *
 * The key abstraction is FinancingState, which tracks running balances across
 * months and is threaded through the simulation loop.
 */

import type {
  FinancingInstrument,
  EquityInjection,
  BankLoan,
  RevolvingCredit,
  Factoring,
  SupplierTerms,
  Leasing,
  ConvertibleNote,
  GovernmentGrant,
  TradeFinance,
} from '@/lib/types';

// ── State ──────────────────────────────────────────────────────────

/**
 * Mutable state that tracks financing balances across the simulation.
 * A fresh instance is created at the start and threaded month-to-month.
 */
export interface FinancingState {
  /** Outstanding balance per bank loan, keyed by instrument id. */
  loanBalances: Map<string, number>;
  /** Outstanding revolving credit balance (single facility). */
  revolvingBalance: number;
  /** Outstanding balance per lease, keyed by instrument id. */
  leaseBalances: Map<string, number>;
  /** Outstanding balance per convertible note, keyed by instrument id. */
  convertibleNoteBalances: Map<string, number>;
}

export function createInitialFinancingState(): FinancingState {
  return {
    loanBalances: new Map(),
    revolvingBalance: 0,
    leaseBalances: new Map(),
    convertibleNoteBalances: new Map(),
  };
}

// ── Individual Instrument Results ──────────────────────────────────

export interface EquityInjectionResult {
  cashInflow: number;
  equityIncrease: number;
}

export interface BankLoanResult {
  drawdown: number;
  repayment: number;
  interest: number;
  remainingBalance: number;
}

export interface RevolvingCreditResult {
  drawdown: number;
  repayment: number;
  interest: number;
  balance: number;
  commitmentFee: number;
}

export interface FactoringResult {
  proceeds: number;
  fees: number;
  receivablesReduction: number;
}

export interface SupplierTermsResult {
  dpoExtension: number;
  discountCost: number;
}

export interface LeasingResult {
  payment: number;
  liabilityReduction: number;
  expense: number;
}

export interface ConvertibleNoteResult {
  drawdown: number;
  interest: number;
  balance: number;
}

export interface GovernmentGrantResult {
  proceeds: number;
}

export interface TradeFinanceResult {
  drawdown: number;
  interest: number;
}

// ── Aggregate Result ───────────────────────────────────────────────

export interface FinancingResult {
  // Cash flow items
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

  // P&L items
  interestExpense: number;
  factoringFees: number;
  otherFinancingCosts: number; // commitment fees, supplier discount costs
  leasingExpense: number;

  // Balance sheet impacts
  equityIncrease: number;
  receivablesReduction: number;
  dpoExtensionDays: number;

  // Updated state (for next month)
  state: FinancingState;
}

// ── PMT helper ─────────────────────────────────────────────────────

/**
 * Compute monthly payment for an amortizing loan (standard PMT formula).
 *
 * @param principal    - Loan principal.
 * @param monthlyRate  - Monthly interest rate (annual / 12).
 * @param totalMonths  - Total number of monthly payments.
 * @returns Fixed monthly payment amount.
 */
function pmt(principal: number, monthlyRate: number, totalMonths: number): number {
  if (monthlyRate === 0) return principal / totalMonths;
  const factor = Math.pow(1 + monthlyRate, totalMonths);
  return (principal * monthlyRate * factor) / (factor - 1);
}

// ── Individual Instrument Processors ──────────────────────────────

/**
 * Process an equity injection. The injection occurs only in the specified month.
 */
export function processEquityInjection(
  instrument: EquityInjection,
  month: number,
): EquityInjectionResult {
  if (month === instrument.month) {
    return { cashInflow: instrument.amount, equityIncrease: instrument.amount };
  }
  return { cashInflow: 0, equityIncrease: 0 };
}

/**
 * Process a bank loan with amortizing repayment schedule (PMT formula).
 * The loan draws down at startMonth and repayments begin the month after.
 *
 * @param rateAdd - Additional interest rate from scenarios.
 */
export function processBankLoan(
  instrument: BankLoan,
  month: number,
  rateAdd: number,
  currentBalance: number,
): BankLoanResult {
  let drawdown = 0;
  let repayment = 0;
  let interest = 0;
  let remainingBalance = currentBalance;

  const effectiveAnnualRate = instrument.annualRate + rateAdd;
  const monthlyRate = effectiveAnnualRate / 12;

  // Drawdown happens at startMonth
  if (month === instrument.startMonth) {
    drawdown = instrument.principal;
    remainingBalance = instrument.principal;
  }

  // Repayments start the month after drawdown, only if there is an outstanding balance
  if (remainingBalance > 0 && month > instrument.startMonth) {
    const monthlyPayment = pmt(instrument.principal, monthlyRate, instrument.termMonths);
    interest = remainingBalance * monthlyRate;
    const principalPortion = monthlyPayment - interest;

    // Don't overpay
    repayment = Math.min(principalPortion, remainingBalance);
    remainingBalance = Math.max(remainingBalance - repayment, 0);
  }

  return { drawdown, repayment, interest, remainingBalance };
}

/**
 * Process revolving credit. Auto-draws when cash would be negative and auto-repays
 * when there is excess cash.
 *
 * @param cashBeforeRevolving - Cash position before revolving credit adjustments.
 * @param rateAdd             - Additional interest rate from scenarios.
 */
export function processRevolvingCredit(
  instrument: RevolvingCredit,
  cashBeforeRevolving: number,
  rateAdd: number,
  currentBalance: number,
): RevolvingCreditResult {
  let drawdown = 0;
  let repayment = 0;
  let balance = currentBalance;

  const effectiveAnnualRate = instrument.annualRate + rateAdd;
  const monthlyRate = effectiveAnnualRate / 12;

  // Interest on existing balance
  const interest = balance * monthlyRate;

  // Cash available after paying interest on the revolver
  const cashAfterInterest = cashBeforeRevolving - interest;

  if (cashAfterInterest < 0) {
    // Need to draw on the revolver to cover the shortfall
    const needed = Math.abs(cashAfterInterest);
    const availableCredit = instrument.limit - balance;
    drawdown = Math.min(needed, availableCredit);
    balance += drawdown;
  } else if (cashAfterInterest > 0 && balance > 0) {
    // Repay as much of the revolver as possible with excess cash
    repayment = Math.min(cashAfterInterest, balance);
    balance -= repayment;
  }

  // Commitment fee on unused portion (monthly)
  const unusedPortion = instrument.limit - balance;
  const commitmentFee = (unusedPortion * instrument.commitmentFee) / 12;

  return { drawdown, repayment, interest, balance, commitmentFee };
}

/**
 * Process factoring of receivables.
 */
export function processFactoring(
  instrument: Factoring,
  receivablesBalance: number,
): FactoringResult {
  const factoredAmount = receivablesBalance * instrument.percentReceivables;
  const proceeds = factoredAmount * instrument.advanceRate;
  const fees = factoredAmount * instrument.feePercent;
  const receivablesReduction = factoredAmount;

  return { proceeds, fees, receivablesReduction };
}

/**
 * Process extended supplier terms.
 * Returns the DPO extension (used to adjust payables) and the discount cost
 * (the early-payment discount forfeited by extending terms).
 */
export function processSupplierTerms(
  instrument: SupplierTerms,
  monthlyCOGS: number,
): SupplierTermsResult {
  const dpoExtension = instrument.dpoExtensionDays;
  // Discount cost: the early-payment discount lost, applied to monthly COGS
  const discountCost = monthlyCOGS * instrument.earlyPaymentDiscount;

  return { dpoExtension, discountCost };
}

/**
 * Process a lease instrument. Payments occur from startMonth for termMonths.
 */
export function processLeasing(
  instrument: Leasing,
  month: number,
  currentLiability: number,
): LeasingResult {
  const endMonth = instrument.startMonth + instrument.termMonths - 1;

  if (month < instrument.startMonth || month > endMonth) {
    return { payment: 0, liabilityReduction: 0, expense: instrument.startMonth === month ? 0 : 0 };
  }

  const payment = instrument.monthlyPayment;
  // Simplified: treat a portion as liability reduction, the rest as expense (interest).
  // Use straight-line split: liability reduction = asset value / term months
  const liabilityReduction = Math.min(instrument.assetValue / instrument.termMonths, currentLiability);
  const expense = payment - liabilityReduction;

  return { payment, liabilityReduction, expense: Math.max(expense, 0) };
}

/**
 * Process a convertible note. Draws down at startMonth, accrues interest monthly.
 * Principal is not repaid during the simulation (converts or rolls over).
 */
export function processConvertibleNote(
  instrument: ConvertibleNote,
  month: number,
  rateAdd: number,
  currentBalance: number,
): ConvertibleNoteResult {
  let drawdown = 0;
  let balance = currentBalance;

  const effectiveAnnualRate = instrument.annualRate + rateAdd;
  const monthlyRate = effectiveAnnualRate / 12;

  if (month === instrument.startMonth) {
    drawdown = instrument.principal;
    balance = instrument.principal;
  }

  // Interest accrues (added to balance -- PIK interest)
  const interest = balance * monthlyRate;

  return { drawdown, interest, balance };
}

/**
 * Process a government grant. The grant is received in the specified month.
 */
export function processGovernmentGrant(
  instrument: GovernmentGrant,
  month: number,
): GovernmentGrantResult {
  if (month === instrument.month) {
    return { proceeds: instrument.amount };
  }
  return { proceeds: 0 };
}

/**
 * Process trade finance. Draws down proportional to import costs each month.
 */
export function processTradeFinance(
  instrument: TradeFinance,
  month: number,
  importCosts: number,
  rateAdd: number,
): TradeFinanceResult {
  // Trade finance covers a percentage of imports each month
  const drawdown = importCosts * instrument.coveragePercent;
  const cappedDrawdown = Math.min(drawdown, instrument.facilityAmount);

  const effectiveAnnualRate = instrument.annualRate + rateAdd;
  const monthlyRate = effectiveAnnualRate / 12;
  const interest = cappedDrawdown * monthlyRate;

  return { drawdown: cappedDrawdown, interest };
}

// ── Aggregate Processor ───────────────────────────────────────────

/**
 * Process all enabled financing instruments for a given month.
 *
 * @param instruments         - All configured financing instruments.
 * @param month               - Current month (1-12).
 * @param state               - Running financing state from previous month.
 * @param cashBeforeFinancing - Cash position before any financing activity.
 * @param receivablesBalance  - Current accounts receivable balance.
 * @param monthlyCOGS         - Monthly COGS (used for supplier terms and trade finance).
 * @param rateAdd             - Additional interest rate from scenarios.
 * @returns Aggregated financing result with updated state.
 */
export function processAllFinancing(
  instruments: FinancingInstrument[],
  month: number,
  state: FinancingState,
  cashBeforeFinancing: number,
  receivablesBalance: number,
  monthlyCOGS: number,
  rateAdd: number,
): FinancingResult {
  // Clone state for this month
  const newState: FinancingState = {
    loanBalances: new Map(state.loanBalances),
    revolvingBalance: state.revolvingBalance,
    leaseBalances: new Map(state.leaseBalances),
    convertibleNoteBalances: new Map(state.convertibleNoteBalances),
  };

  // Accumulators
  let totalEquityInjection = 0;
  let totalEquityIncrease = 0;
  let totalLoanDrawdown = 0;
  let totalLoanRepayment = 0;
  let totalRevolvingDrawdown = 0;
  let totalRevolvingRepayment = 0;
  let totalFactoringProceeds = 0;
  let totalLeasingPayment = 0;
  let totalGrantProceeds = 0;
  let totalTradeFinanceDrawdown = 0;
  let totalConvertibleNoteDrawdown = 0;
  let totalInterestExpense = 0;
  let totalFactoringFees = 0;
  let totalOtherFinancingCosts = 0;
  let totalLeasingExpense = 0;
  let totalReceivablesReduction = 0;
  let totalDpoExtensionDays = 0;

  const enabledInstruments = instruments.filter((i) => i.enabled);

  // Running cash tracker for revolving credit (updated as we process instruments)
  let runningCash = cashBeforeFinancing;

  // Process non-revolving instruments first so we know the cash position for revolving
  for (const instrument of enabledInstruments) {
    switch (instrument.kind) {
      case 'equity-injection': {
        const r = processEquityInjection(instrument, month);
        totalEquityInjection += r.cashInflow;
        totalEquityIncrease += r.equityIncrease;
        runningCash += r.cashInflow;
        break;
      }

      case 'bank-loan': {
        const currentBal = newState.loanBalances.get(instrument.id) ?? 0;
        const r = processBankLoan(instrument, month, rateAdd, currentBal);
        totalLoanDrawdown += r.drawdown;
        totalLoanRepayment += r.repayment;
        totalInterestExpense += r.interest;
        newState.loanBalances.set(instrument.id, r.remainingBalance);
        runningCash += r.drawdown - r.repayment - r.interest;
        break;
      }

      case 'factoring': {
        // Pass remaining (unfactored) receivables so multiple factoring
        // instruments can't factor the same receivables twice.
        const availableReceivables = Math.max(receivablesBalance - totalReceivablesReduction, 0);
        const r = processFactoring(instrument, availableReceivables);
        totalFactoringProceeds += r.proceeds;
        totalFactoringFees += r.fees;
        totalReceivablesReduction += r.receivablesReduction;
        runningCash += r.proceeds - r.fees;
        break;
      }

      case 'supplier-terms': {
        const r = processSupplierTerms(instrument, monthlyCOGS);
        totalDpoExtensionDays += r.dpoExtension;
        totalOtherFinancingCosts += r.discountCost;
        runningCash -= r.discountCost;
        break;
      }

      case 'leasing': {
        const currentLiab = newState.leaseBalances.get(instrument.id) ??
          (month >= instrument.startMonth ? instrument.assetValue : 0);
        // Initialize lease liability at start month
        if (month === instrument.startMonth && !state.leaseBalances.has(instrument.id)) {
          newState.leaseBalances.set(instrument.id, instrument.assetValue);
        }
        const actualLiab = newState.leaseBalances.get(instrument.id) ?? 0;
        const r = processLeasing(instrument, month, actualLiab);
        totalLeasingPayment += r.payment;
        totalLeasingExpense += r.expense;
        if (r.liabilityReduction > 0) {
          newState.leaseBalances.set(instrument.id, Math.max(actualLiab - r.liabilityReduction, 0));
        }
        runningCash -= r.payment;
        break;
      }

      case 'convertible-note': {
        const currentBal = newState.convertibleNoteBalances.get(instrument.id) ?? 0;
        const r = processConvertibleNote(instrument, month, rateAdd, currentBal);
        totalConvertibleNoteDrawdown += r.drawdown;
        totalInterestExpense += r.interest;
        newState.convertibleNoteBalances.set(instrument.id, r.balance);
        runningCash += r.drawdown;
        // Interest accrues (PIK), no cash outflow for interest on convertible notes
        break;
      }

      case 'government-grant': {
        const r = processGovernmentGrant(instrument, month);
        totalGrantProceeds += r.proceeds;
        runningCash += r.proceeds;
        break;
      }

      case 'trade-finance': {
        // Use COGS as a proxy for import costs
        const r = processTradeFinance(instrument, month, monthlyCOGS, rateAdd);
        totalTradeFinanceDrawdown += r.drawdown;
        totalInterestExpense += r.interest;
        runningCash += r.drawdown - r.interest;
        break;
      }

      // revolving-credit is processed after all others
      case 'revolving-credit':
        break;
    }
  }

  // Now process revolving credit with knowledge of the cash position
  for (const instrument of enabledInstruments) {
    if (instrument.kind === 'revolving-credit') {
      const r = processRevolvingCredit(
        instrument,
        runningCash,
        rateAdd,
        newState.revolvingBalance,
      );
      totalRevolvingDrawdown += r.drawdown;
      totalRevolvingRepayment += r.repayment;
      totalInterestExpense += r.interest;
      totalOtherFinancingCosts += r.commitmentFee;
      newState.revolvingBalance = r.balance;
      runningCash += r.drawdown - r.repayment - r.interest - r.commitmentFee;
    }
  }

  return {
    equityInjection: totalEquityInjection,
    loanDrawdown: totalLoanDrawdown,
    loanRepayment: totalLoanRepayment,
    revolvingDrawdown: totalRevolvingDrawdown,
    revolvingRepayment: totalRevolvingRepayment,
    factoringProceeds: totalFactoringProceeds,
    leasingPayment: totalLeasingPayment,
    grantProceeds: totalGrantProceeds,
    tradeFinanceDrawdown: totalTradeFinanceDrawdown,
    convertibleNoteDrawdown: totalConvertibleNoteDrawdown,
    interestExpense: totalInterestExpense,
    factoringFees: totalFactoringFees,
    otherFinancingCosts: totalOtherFinancingCosts,
    leasingExpense: totalLeasingExpense,
    equityIncrease: totalEquityIncrease,
    receivablesReduction: totalReceivablesReduction,
    dpoExtensionDays: totalDpoExtensionDays,
    state: newState,
  };
}
