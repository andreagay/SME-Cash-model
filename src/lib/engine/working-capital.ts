/**
 * Working capital computation module.
 *
 * Computes ending balances for receivables, inventory, and payables based on
 * DSO/DIO/DPO metrics, then derives the period-over-period changes.
 */

export interface WorkingCapitalBalances {
  receivables: number;
  inventory: number;
  payables: number;
}

export interface WorkingCapitalChanges {
  deltaAR: number;   // Change in accounts receivable (positive = cash used)
  deltaInv: number;  // Change in inventory (positive = cash used)
  deltaAP: number;   // Change in accounts payable (positive = cash source)
}

/**
 * Compute ending accounts receivable from revenue and DSO.
 * AR = Revenue * DSO / 30
 */
export function computeReceivables(revenue: number, dso: number): number {
  return (revenue * dso) / 30;
}

/**
 * Compute ending inventory from COGS and DIO.
 * Inventory = COGS * DIO / 30
 */
export function computeInventory(cogs: number, dio: number): number {
  return (cogs * dio) / 30;
}

/**
 * Compute ending accounts payable from COGS and DPO.
 * AP = COGS * DPO / 30
 */
export function computePayables(cogs: number, dpo: number): number {
  return (cogs * dpo) / 30;
}

/**
 * Compute the working capital changes (deltas) between two periods.
 *
 * Convention:
 *   - An increase in AR or Inventory is a cash outflow (positive delta = cash used).
 *   - An increase in AP is a cash inflow (positive delta = cash source).
 *
 * @param prev    - Previous month's ending balances.
 * @param current - Current month's ending balances.
 * @returns The period-over-period changes for each working capital component.
 */
export function computeWorkingCapitalChanges(
  prev: WorkingCapitalBalances,
  current: WorkingCapitalBalances,
): WorkingCapitalChanges {
  return {
    deltaAR: current.receivables - prev.receivables,
    deltaInv: current.inventory - prev.inventory,
    deltaAP: current.payables - prev.payables,
  };
}
