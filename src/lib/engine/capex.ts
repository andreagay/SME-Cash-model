/**
 * Capital expenditure and depreciation computation module.
 */

/**
 * Compute monthly CAPEX.
 *
 * @param annualCapex    - Planned annual capital expenditure.
 * @param capexMultiplier - Scenario-adjusted multiplier (1.0 = no change).
 * @returns Monthly capex amount.
 */
export function computeCapex(
  annualCapex: number,
  capexMultiplier: number,
): number {
  return (annualCapex * capexMultiplier) / 12;
}

/**
 * Compute monthly straight-line depreciation.
 *
 * @param grossFixedAssets  - Total gross fixed assets on the balance sheet.
 * @param depreciationYears - Useful life in years for straight-line depreciation.
 * @returns Monthly depreciation charge.
 */
export function computeDepreciation(
  grossFixedAssets: number,
  depreciationYears: number,
): number {
  if (depreciationYears <= 0) return 0;
  return grossFixedAssets / (depreciationYears * 12);
}
