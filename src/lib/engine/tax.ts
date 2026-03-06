/**
 * Tax computation module.
 */

/**
 * Compute income tax for the month.
 * Only positive earnings before tax are taxed. Returns 0 for losses.
 *
 * @param ebt     - Earnings before tax.
 * @param taxRate - Corporate tax rate as a fraction (0-1).
 * @returns Tax amount (always >= 0).
 */
export function computeTax(ebt: number, taxRate: number): number {
  if (ebt <= 0) return 0;
  return ebt * taxRate;
}
