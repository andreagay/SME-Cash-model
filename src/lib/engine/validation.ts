/**
 * Balance sheet and cash flow validation module.
 */

import type { MonthlyBalanceSheet, MonthlyCashFlow } from '@/lib/types';

export interface ValidationResult {
  valid: boolean;
  difference: number;
}

/**
 * Validate that the balance sheet balances: totalAssets === totalLiabilitiesAndEquity.
 *
 * @param bs - A monthly balance sheet snapshot.
 * @returns Whether the balance sheet is valid and the difference (if any).
 */
export function validateBalanceSheet(bs: MonthlyBalanceSheet): ValidationResult {
  const difference = Math.round((bs.totalAssets - bs.totalLiabilitiesAndEquity) * 100) / 100;
  return {
    valid: Math.abs(difference) < 0.01,
    difference,
  };
}

/**
 * Validate that the cash flow statement is internally consistent:
 * openingCash + netCashFlow === closingCash.
 *
 * @param cf - A monthly cash flow snapshot.
 * @returns Whether the cash flow is valid and the difference (if any).
 */
export function validateCashFlow(cf: MonthlyCashFlow): ValidationResult {
  const expected = cf.openingCash + cf.netCashFlow;
  const difference = Math.round((expected - cf.closingCash) * 100) / 100;
  return {
    valid: Math.abs(difference) < 0.01,
    difference,
  };
}
