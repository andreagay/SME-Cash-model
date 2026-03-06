/**
 * Operating expense computation module.
 */

export interface OpexResult {
  laborExpense: number;
  otherOpex: number;
  leasingExpense: number;
  totalOpex: number;
}

/**
 * Compute operating expenses for a given month.
 *
 * @param monthlyRevenue  - Monthly revenue (used as base for percentage-driven expenses).
 * @param laborPercent    - Labor cost as fraction of revenue (0-1).
 * @param otherOpexPercent - Other operating expenses as fraction of revenue (0-1).
 * @param leasingExpense  - Fixed monthly leasing expense (from financing instruments).
 * @returns Breakdown and total of operating expenses.
 */
export function computeOpex(
  monthlyRevenue: number,
  laborPercent: number,
  otherOpexPercent: number,
  leasingExpense: number,
): OpexResult {
  const laborExpenseVal = monthlyRevenue * laborPercent;
  const otherOpexVal = monthlyRevenue * otherOpexPercent;
  const totalOpex = laborExpenseVal + otherOpexVal + leasingExpense;

  return {
    laborExpense: laborExpenseVal,
    otherOpex: otherOpexVal,
    leasingExpense,
    totalOpex,
  };
}
