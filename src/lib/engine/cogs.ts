/**
 * Cost of Goods Sold computation module.
 */

/**
 * Compute COGS for a given month.
 *
 * @param revenue     - Monthly revenue.
 * @param cogsPercent - COGS as a fraction of revenue (0-1).
 * @returns Cost of goods sold for the month.
 */
export function computeCOGS(revenue: number, cogsPercent: number): number {
  return revenue * cogsPercent;
}
