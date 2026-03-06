/**
 * Revenue computation module.
 *
 * Computes monthly revenue by applying seasonality and scenario multipliers
 * to a base monthly revenue figure.
 */

/**
 * Compute revenue for a given month.
 *
 * @param monthlyBaseRevenue - Annual revenue divided by 12 (before seasonality).
 * @param month              - Month number (1-12).
 * @param seasonality        - Array of 12 monthly multipliers (index 0 = Jan).
 * @param revenueMultiplier  - Scenario-adjusted multiplier (1.0 = no change).
 * @returns Monthly revenue after seasonality and scenario adjustments.
 */
export function computeRevenue(
  monthlyBaseRevenue: number,
  month: number,
  seasonality: number[],
  revenueMultiplier: number,
): number {
  const seasonalFactor = seasonality[month - 1] ?? 1;
  return monthlyBaseRevenue * seasonalFactor * revenueMultiplier;
}
