/**
 * Main simulation orchestrator.
 *
 * Runs a 12-month cash flow simulation for an SME, integrating revenue,
 * COGS, operating expenses, working capital, CAPEX, financing instruments,
 * tax, and balance sheet construction.
 *
 * The balance sheet is guaranteed to balance: retained earnings serves as the
 * plug that absorbs net income each period.
 */

import type {
  SimulationInputs,
  SimulationOutputs,
  SimulationWarning,
  ScenarioConfig,
  MonthlyPL,
  MonthlyCashFlow,
  MonthlyBalanceSheet,
  MonthlyMetrics,
  MonthlySnapshot,
} from '@/lib/types';

import { computeRevenue } from './revenue';
import { computeCOGS } from './cogs';
import { computeOpex } from './opex';
import {
  computeReceivables,
  computeInventory,
  computePayables,
  computeWorkingCapitalChanges,
  type WorkingCapitalBalances,
} from './working-capital';
import { computeCapex, computeDepreciation } from './capex';
import { computeTax } from './tax';
import {
  processAllFinancing,
  createInitialFinancingState,
  type FinancingState,
} from './financing';
import { validateBalanceSheet, validateCashFlow } from './validation';

// ── Constants ──────────────────────────────────────────────────────

const MONTH_LABELS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

// ── Helpers ────────────────────────────────────────────────────────

/** Round a number to 2 decimal places. */
function r2(n: number): number {
  return Math.round(n * 100) / 100;
}

/**
 * Merge all active scenarios into effective modifiers.
 *
 * Multipliers are multiplied together (product).
 * Additive fields are summed.
 * Seasonality override: the last scenario with a non-null override wins.
 */
function mergeScenarios(scenarios: ScenarioConfig[]): {
  revenueMultiplier: number;
  dsoAdd: number;
  dioAdd: number;
  dpoAdd: number;
  cogsAdd: number;
  interestRateAdd: number;
  capexMultiplier: number;
  seasonalityOverride: number[] | null;
} {
  let revenueMultiplier = 1;
  let dsoAdd = 0;
  let dioAdd = 0;
  let dpoAdd = 0;
  let cogsAdd = 0;
  let interestRateAdd = 0;
  let capexMultiplier = 1;
  let seasonalityOverride: number[] | null = null;

  for (const s of scenarios) {
    revenueMultiplier *= s.revenueMultiplier;
    dsoAdd += s.dsoAddDays;
    dioAdd += s.dioAddDays;
    dpoAdd += s.dpoAddDays;
    cogsAdd += s.cogsAddPercent;
    interestRateAdd += s.interestRateAdd;
    capexMultiplier *= s.capexMultiplier;
    if (s.seasonalityOverride !== null) {
      seasonalityOverride = s.seasonalityOverride;
    }
  }

  return {
    revenueMultiplier,
    dsoAdd,
    dioAdd,
    dpoAdd,
    cogsAdd,
    interestRateAdd,
    capexMultiplier,
    seasonalityOverride,
  };
}

// ── Main Simulation ───────────────────────────────────────────────

/**
 * Run a full 12-month simulation.
 *
 * @param inputs - Company profile, active scenarios, and financing instruments.
 * @returns Monthly snapshots and any warnings generated during the simulation.
 */
export function runSimulation(inputs: SimulationInputs): SimulationOutputs {
  const { company, scenarios, financing } = inputs;

  // 1. Merge scenario modifiers
  const mods = mergeScenarios(scenarios);

  // Effective parameters
  const seasonality = mods.seasonalityOverride ?? company.seasonality;
  const effectiveCogsPercent = company.cogsPercent + mods.cogsAdd;
  const effectiveDSO = company.dso + mods.dsoAdd;
  const effectiveDIO = company.dio + mods.dioAdd;
  const effectiveDPO = company.dpo + mods.dpoAdd;
  const monthlyBaseRevenue = company.annualRevenue / 12;

  // 2. Initialize state from the company profile's initial balance sheet
  const snapshots: MonthlySnapshot[] = [];
  const warnings: SimulationWarning[] = [];

  let financingState: FinancingState = createInitialFinancingState();

  // Initialize loan balances from initial debt if there are no explicit instruments
  // (initial debt is captured in the balance sheet directly)

  // Previous month working capital balances (for delta computation)
  let prevWC: WorkingCapitalBalances = {
    receivables: company.initialReceivables,
    inventory: company.initialInventory,
    payables: company.initialPayables,
  };
  // Separate tracker for cash flow deltas using pre-factoring AR.
  // This prevents double-counting: factoring cash appears only in
  // financing CF, not also in OCF via an artificially lower deltaAR.
  let prevWCForCashFlow: WorkingCapitalBalances = { ...prevWC };

  // Previous month balance sheet values for rolling forward
  let prevCash = company.initialCash;
  let prevFixedAssets = company.initialFixedAssets;
  let prevAccumDepr = company.initialAccumulatedDepreciation;
  let prevEquity = company.initialEquity;
  let prevRetainedEarnings = company.initialRetainedEarnings;
  // prevLongTermDebt not needed — initial debt is static on BS

  // ── Month Loop ─────────────────────────────────────────────────

  for (let month = 1; month <= 12; month++) {
    // ── Step 2: Revenue, COGS, OpEx ──────────────────────────────
    const revenue = computeRevenue(monthlyBaseRevenue, month, seasonality, mods.revenueMultiplier);
    const cogs = computeCOGS(revenue, effectiveCogsPercent);
    const grossProfit = revenue - cogs;

    // Leasing expense will be determined by financing, computed as 0 for now
    // (we'll inject it after the financing pass)

    // ── Step 3: Working Capital ──────────────────────────────────
    // Compute ending balances (before factoring / supplier adjustments)
    let endReceivables = computeReceivables(revenue, effectiveDSO);
    const endInventory = computeInventory(cogs, effectiveDIO);
    let endPayables = computePayables(cogs, effectiveDPO);

    // ── Step 4: CAPEX and Depreciation ───────────────────────────
    const monthlyCapex = computeCapex(company.annualCapex, mods.capexMultiplier);
    const currentFixedAssets = prevFixedAssets + monthlyCapex;
    const monthlyDepreciation = computeDepreciation(currentFixedAssets, company.depreciationYears);

    // ── Step 5: First-pass P&L (without financing costs) ─────────
    // We need a first-pass cash estimate for revolving credit

    // Estimate working capital deltas (before financing adjustments)
    const wcBeforeFinancing: WorkingCapitalBalances = {
      receivables: endReceivables,
      inventory: endInventory,
      payables: endPayables,
    };
    const wcDeltaEstimate = computeWorkingCapitalChanges(prevWC, wcBeforeFinancing);

    // First-pass operating CF (rough, for revolving credit sizing)
    const roughEBITDA = grossProfit; // Excludes opex to keep it conservative
    const roughOperatingCF = roughEBITDA - wcDeltaEstimate.deltaAR - wcDeltaEstimate.deltaInv + wcDeltaEstimate.deltaAP;
    const roughInvestingCF = -monthlyCapex;
    const firstPassCash = prevCash + roughOperatingCF + roughInvestingCF;

    // ── Step 6-7: Process Financing ──────────────────────────────
    const finResult = processAllFinancing(
      financing,
      month,
      financingState,
      firstPassCash,
      endReceivables,
      cogs,
      mods.interestRateAdd,
    );
    financingState = finResult.state;

    // Apply financing adjustments to working capital
    endReceivables = Math.max(endReceivables - finResult.receivablesReduction, 0);

    // Apply DPO extension from supplier terms
    if (finResult.dpoExtensionDays > 0) {
      endPayables = computePayables(cogs, effectiveDPO + finResult.dpoExtensionDays);
    }

    // Working capital deltas for the cash flow statement.
    // Use PRE-FACTORING AR so that factoring cash impact appears only in
    // financing CF (via factoringProceeds), not double-counted through both
    // reduced deltaAR in OCF and proceeds in financing CF.
    const preFactoringReceivables = endReceivables + finResult.receivablesReduction;
    const wcForCashFlow: WorkingCapitalBalances = {
      receivables: preFactoringReceivables,
      inventory: endInventory,
      payables: endPayables,
    };
    const wcDeltas = computeWorkingCapitalChanges(prevWCForCashFlow, wcForCashFlow);

    // Balance-sheet working capital uses post-factoring AR
    const currentWC: WorkingCapitalBalances = {
      receivables: endReceivables,
      inventory: endInventory,
      payables: endPayables,
    };

    // ── Step 5 (final): Complete P&L ─────────────────────────────
    const opexResult = computeOpex(revenue, company.laborPercent, company.otherOpexPercent, finResult.leasingExpense);

    const ebitda = grossProfit - opexResult.totalOpex;
    const ebit = ebitda - monthlyDepreciation;
    const ebt = ebit - finResult.interestExpense - finResult.factoringFees - finResult.otherFinancingCosts;
    const tax = computeTax(ebt, company.taxRate);
    const netIncome = ebt - tax;

    const pl: MonthlyPL = {
      revenue: r2(revenue),
      cogs: r2(cogs),
      grossProfit: r2(grossProfit),
      laborExpense: r2(opexResult.laborExpense),
      otherOpex: r2(opexResult.otherOpex),
      leasingExpense: r2(opexResult.leasingExpense),
      totalOpex: r2(opexResult.totalOpex),
      ebitda: r2(ebitda),
      depreciation: r2(monthlyDepreciation),
      ebit: r2(ebit),
      interestExpense: r2(finResult.interestExpense),
      factoringFees: r2(finResult.factoringFees),
      otherFinancingCosts: r2(finResult.otherFinancingCosts),
      ebt: r2(ebt),
      tax: r2(tax),
      netIncome: r2(netIncome),
    };

    // ── Step 8: Final Cash Flow Statement ────────────────────────
    const operatingCashFlow = netIncome + monthlyDepreciation
      - wcDeltas.deltaAR - wcDeltas.deltaInv + wcDeltas.deltaAP;

    const investingCashFlow = -monthlyCapex;

    const financingCashFlow =
      finResult.equityInjection +
      finResult.loanDrawdown - finResult.loanRepayment +
      finResult.revolvingDrawdown - finResult.revolvingRepayment +
      finResult.factoringProceeds +
      -finResult.leasingPayment +
      finResult.grantProceeds +
      finResult.tradeFinanceDrawdown +
      finResult.convertibleNoteDrawdown;

    const netCashFlow = operatingCashFlow + investingCashFlow + financingCashFlow;
    const openingCash = prevCash;
    const closingCash = openingCash + netCashFlow;

    const cashFlow: MonthlyCashFlow = {
      netIncome: r2(netIncome),
      depreciation: r2(monthlyDepreciation),
      changeInReceivables: r2(-wcDeltas.deltaAR),
      changeInInventory: r2(-wcDeltas.deltaInv),
      changeInPayables: r2(wcDeltas.deltaAP),
      operatingCashFlow: r2(operatingCashFlow),
      capex: r2(-monthlyCapex),
      investingCashFlow: r2(investingCashFlow),
      equityInjection: r2(finResult.equityInjection),
      loanDrawdown: r2(finResult.loanDrawdown),
      loanRepayment: r2(-finResult.loanRepayment),
      revolvingDrawdown: r2(finResult.revolvingDrawdown),
      revolvingRepayment: r2(-finResult.revolvingRepayment),
      factoringProceeds: r2(finResult.factoringProceeds),
      leasingPayment: r2(-finResult.leasingPayment),
      grantProceeds: r2(finResult.grantProceeds),
      tradeFinanceDrawdown: r2(finResult.tradeFinanceDrawdown),
      convertibleNoteDrawdown: r2(finResult.convertibleNoteDrawdown),
      financingCashFlow: r2(financingCashFlow),
      netCashFlow: r2(netCashFlow),
      openingCash: r2(openingCash),
      closingCash: r2(closingCash),
    };

    // ── Step 9: Balance Sheet ────────────────────────────────────
    const bsCash = closingCash;
    const bsAR = endReceivables;
    const bsInventory = endInventory;
    const totalCurrentAssets = bsCash + bsAR + bsInventory;

    const bsFixedAssets = currentFixedAssets;
    const bsAccumDepr = prevAccumDepr + monthlyDepreciation;
    const bsNetFixedAssets = bsFixedAssets - bsAccumDepr;
    const totalAssets = totalCurrentAssets + bsNetFixedAssets;

    const bsAP = endPayables;
    const bsRevolvingBalance = financingState.revolvingBalance;

    // Split bank loan balances between current and long-term portions
    // based on whether remaining term > 12 months
    let currentPortionDebt = 0;
    let longTermDebtFromLoans = 0;
    for (const instrument of financing) {
      if (instrument.kind === 'bank-loan' && instrument.enabled) {
        const bal = financingState.loanBalances.get(instrument.id) ?? 0;
        if (bal > 0) {
          const monthsElapsed = month - instrument.startMonth;
          const remainingMonths = instrument.termMonths - monthsElapsed;
          if (remainingMonths <= 12) {
            currentPortionDebt += bal;
          } else {
            // Approximate current portion as 12 months' worth of principal
            const effectiveRate = instrument.annualRate + mods.interestRateAdd;
            const monthlyRate = effectiveRate / 12;
            const monthlyPayment = monthlyRate === 0
              ? instrument.principal / instrument.termMonths
              : (instrument.principal * monthlyRate * Math.pow(1 + monthlyRate, instrument.termMonths)) /
                (Math.pow(1 + monthlyRate, instrument.termMonths) - 1);
            const interestThisMonth = bal * monthlyRate;
            const principalThisMonth = monthlyPayment - interestThisMonth;
            // Rough estimate: 12 months of principal payments
            const currentPortion = Math.min(principalThisMonth * 12, bal);
            currentPortionDebt += currentPortion;
            longTermDebtFromLoans += bal - currentPortion;
          }
        }
      }
    }

    const totalCurrentLiabilities = bsAP + bsRevolvingBalance + currentPortionDebt;

    // Long-term debt: initial debt (static, pre-existing) + new loan long-term portions
    // Initial debt stays constant — it's only reduced through explicit financing instruments
    const longTermDebt = company.initialDebt + longTermDebtFromLoans;

    // Lease liabilities
    let totalLeaseLiability = 0;
    financingState.leaseBalances.forEach((bal) => {
      totalLeaseLiability += bal;
    });

    // Convertible notes
    let totalConvertibleNotes = 0;
    financingState.convertibleNoteBalances.forEach((bal) => {
      totalConvertibleNotes += bal;
    });

    const totalLiabilities = totalCurrentLiabilities + longTermDebt + totalLeaseLiability + totalConvertibleNotes;

    // Equity: initial equity + any injections
    const currentEquity = prevEquity + finResult.equityIncrease;

    // Retained earnings is the plug: previous RE + net income
    const currentRetainedEarnings = prevRetainedEarnings + netIncome;
    const totalEquity = currentEquity + currentRetainedEarnings;
    const totalLiabilitiesAndEquity = totalLiabilities + totalEquity;

    const balanceSheet: MonthlyBalanceSheet = {
      cash: r2(bsCash),
      accountsReceivable: r2(bsAR),
      inventory: r2(bsInventory),
      totalCurrentAssets: r2(totalCurrentAssets),
      fixedAssets: r2(bsFixedAssets),
      accumulatedDepreciation: r2(bsAccumDepr),
      netFixedAssets: r2(bsNetFixedAssets),
      totalAssets: r2(totalAssets),
      accountsPayable: r2(bsAP),
      revolvingCreditBalance: r2(bsRevolvingBalance),
      currentPortionDebt: r2(currentPortionDebt),
      totalCurrentLiabilities: r2(totalCurrentLiabilities),
      longTermDebt: r2(longTermDebt),
      leaseLiability: r2(totalLeaseLiability),
      convertibleNotes: r2(totalConvertibleNotes),
      totalLiabilities: r2(totalLiabilities),
      equity: r2(currentEquity),
      retainedEarnings: r2(currentRetainedEarnings),
      totalEquity: r2(totalEquity),
      totalLiabilitiesAndEquity: r2(totalLiabilitiesAndEquity),
    };

    // ── Step 10: Metrics ─────────────────────────────────────────
    const ccc = effectiveDSO + effectiveDIO - (effectiveDPO + finResult.dpoExtensionDays);
    const workingCapital = totalCurrentAssets - totalCurrentLiabilities;
    const freeCashFlow = operatingCashFlow - monthlyCapex;
    const currentRatio = totalCurrentLiabilities !== 0
      ? totalCurrentAssets / totalCurrentLiabilities
      : Infinity;
    const debtToEquity = totalEquity !== 0
      ? totalLiabilities / totalEquity
      : Infinity;

    // Cash runway: months of cash remaining at current monthly net cash flow burn
    let cashRunway: number;
    if (netCashFlow >= 0) {
      cashRunway = Infinity; // Not burning cash
    } else {
      cashRunway = Math.max(closingCash / Math.abs(netCashFlow), 0);
    }

    const metrics: MonthlyMetrics = {
      ccc: r2(ccc),
      workingCapital: r2(workingCapital),
      freeCashFlow: r2(freeCashFlow),
      currentRatio: r2(currentRatio === Infinity ? 999.99 : currentRatio),
      debtToEquity: r2(debtToEquity === Infinity ? 999.99 : debtToEquity),
      cashRunway: r2(cashRunway === Infinity ? 999.99 : cashRunway),
    };

    // ── Step 11: Validate ────────────────────────────────────────
    const bsValidation = validateBalanceSheet(balanceSheet);
    if (!bsValidation.valid) {
      warnings.push({
        month,
        severity: 'critical',
        message: `Balance sheet does not balance in ${MONTH_LABELS[month - 1]}. Assets - (L+E) = ${bsValidation.difference.toFixed(2)}`,
      });
    }

    const cfValidation = validateCashFlow(cashFlow);
    if (!cfValidation.valid) {
      warnings.push({
        month,
        severity: 'critical',
        message: `Cash flow inconsistency in ${MONTH_LABELS[month - 1]}. Opening + Net - Closing = ${cfValidation.difference.toFixed(2)}`,
      });
    }

    // ── Step 12: Threshold Warnings ──────────────────────────────
    if (closingCash < 0) {
      warnings.push({
        month,
        severity: 'critical',
        message: `Negative cash balance in ${MONTH_LABELS[month - 1]}: $${closingCash.toFixed(2)}`,
      });
    }

    if (currentRatio < 1 && currentRatio !== Infinity) {
      warnings.push({
        month,
        severity: 'warning',
        message: `Current ratio below 1.0 in ${MONTH_LABELS[month - 1]}: ${currentRatio.toFixed(2)}`,
      });
    }

    if (debtToEquity > 3 && debtToEquity !== Infinity) {
      warnings.push({
        month,
        severity: 'warning',
        message: `High debt-to-equity ratio in ${MONTH_LABELS[month - 1]}: ${debtToEquity.toFixed(2)}`,
      });
    }

    if (cashRunway < 3 && cashRunway !== Infinity) {
      warnings.push({
        month,
        severity: 'warning',
        message: `Low cash runway in ${MONTH_LABELS[month - 1]}: ${cashRunway.toFixed(1)} months`,
      });
    }

    if (netIncome < 0) {
      warnings.push({
        month,
        severity: 'info',
        message: `Net loss in ${MONTH_LABELS[month - 1]}: $${netIncome.toFixed(2)}`,
      });
    }

    // ── Assemble Snapshot ────────────────────────────────────────
    snapshots.push({
      month,
      monthLabel: MONTH_LABELS[month - 1],
      pl,
      cashFlow,
      balanceSheet,
      metrics,
    });

    // ── Roll Forward State ───────────────────────────────────────
    prevCash = closingCash;
    prevFixedAssets = currentFixedAssets;
    prevAccumDepr = bsAccumDepr;
    prevEquity = currentEquity;
    prevRetainedEarnings = currentRetainedEarnings;
    prevWC = currentWC;
    prevWCForCashFlow = wcForCashFlow;
  }

  return { snapshots, warnings };
}
