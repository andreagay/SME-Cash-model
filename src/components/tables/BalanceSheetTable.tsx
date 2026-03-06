'use client';

import { MonthlySnapshot } from '@/lib/types';
import { formatCurrency } from '@/lib/utils';
import { TableShell, Th, Td, RowLabel } from './TableShell';

interface BalanceSheetTableProps {
  snapshots: MonthlySnapshot[];
}

export function BalanceSheetTable({ snapshots }: BalanceSheetTableProps) {
  const cells = (getter: (s: MonthlySnapshot) => number) =>
    snapshots.map((s) => {
      const v = getter(s);
      return <Td key={s.month} negative={v < 0}>{formatCurrency(v)}</Td>;
    });

  const subtotalCells = (getter: (s: MonthlySnapshot) => number) =>
    snapshots.map((s) => {
      const v = getter(s);
      return <Td key={s.month} negative={v < 0} subtotal>{formatCurrency(v)}</Td>;
    });

  return (
    <TableShell title="Balance Sheet">
      <thead>
        <tr>
          <Th className="min-w-[180px] sticky left-0 bg-zinc-50 z-10">Line Item</Th>
          {snapshots.map((s) => (
            <Th key={s.month} className="text-right min-w-[90px]">{s.monthLabel}</Th>
          ))}
        </tr>
      </thead>
      <tbody>
        {/* Assets */}
        <tr><td colSpan={snapshots.length + 1} className="px-3 pt-3 pb-1 text-xs font-bold uppercase text-zinc-400">Assets</td></tr>
        <tr>
          <RowLabel indent>Cash</RowLabel>
          {cells((s) => s.balanceSheet.cash)}
        </tr>
        <tr>
          <RowLabel indent>Accounts Receivable</RowLabel>
          {cells((s) => s.balanceSheet.accountsReceivable)}
        </tr>
        <tr>
          <RowLabel indent>Inventory</RowLabel>
          {cells((s) => s.balanceSheet.inventory)}
        </tr>
        <tr>
          <RowLabel subtotal>Total Current Assets</RowLabel>
          {subtotalCells((s) => s.balanceSheet.totalCurrentAssets)}
        </tr>
        <tr>
          <RowLabel indent>Fixed Assets (Gross)</RowLabel>
          {cells((s) => s.balanceSheet.fixedAssets)}
        </tr>
        <tr>
          <RowLabel indent>Accumulated Depreciation</RowLabel>
          {cells((s) => -s.balanceSheet.accumulatedDepreciation)}
        </tr>
        <tr>
          <RowLabel subtotal>Net Fixed Assets</RowLabel>
          {subtotalCells((s) => s.balanceSheet.netFixedAssets)}
        </tr>
        <tr className="bg-blue-50/50 border-t-2 border-blue-200">
          <RowLabel bold>Total Assets</RowLabel>
          {snapshots.map((s) => (
            <Td key={s.month} bold>{formatCurrency(s.balanceSheet.totalAssets)}</Td>
          ))}
        </tr>

        {/* Liabilities */}
        <tr><td colSpan={snapshots.length + 1} className="px-3 pt-3 pb-1 text-xs font-bold uppercase text-zinc-400">Liabilities</td></tr>
        <tr>
          <RowLabel indent>Accounts Payable</RowLabel>
          {cells((s) => s.balanceSheet.accountsPayable)}
        </tr>
        {snapshots.some((s) => s.balanceSheet.revolvingCreditBalance > 0) && (
          <tr>
            <RowLabel indent>Revolving Credit</RowLabel>
            {cells((s) => s.balanceSheet.revolvingCreditBalance)}
          </tr>
        )}
        <tr>
          <RowLabel indent>Current Portion of Debt</RowLabel>
          {cells((s) => s.balanceSheet.currentPortionDebt)}
        </tr>
        <tr>
          <RowLabel subtotal>Total Current Liabilities</RowLabel>
          {subtotalCells((s) => s.balanceSheet.totalCurrentLiabilities)}
        </tr>
        <tr>
          <RowLabel indent>Long-Term Debt</RowLabel>
          {cells((s) => s.balanceSheet.longTermDebt)}
        </tr>
        {snapshots.some((s) => s.balanceSheet.leaseLiability > 0) && (
          <tr>
            <RowLabel indent>Lease Liability</RowLabel>
            {cells((s) => s.balanceSheet.leaseLiability)}
          </tr>
        )}
        {snapshots.some((s) => s.balanceSheet.convertibleNotes > 0) && (
          <tr>
            <RowLabel indent>Convertible Notes</RowLabel>
            {cells((s) => s.balanceSheet.convertibleNotes)}
          </tr>
        )}
        <tr>
          <RowLabel subtotal>Total Liabilities</RowLabel>
          {subtotalCells((s) => s.balanceSheet.totalLiabilities)}
        </tr>

        {/* Equity */}
        <tr><td colSpan={snapshots.length + 1} className="px-3 pt-3 pb-1 text-xs font-bold uppercase text-zinc-400">Equity</td></tr>
        <tr>
          <RowLabel indent>Share Capital</RowLabel>
          {cells((s) => s.balanceSheet.equity)}
        </tr>
        <tr>
          <RowLabel indent>Retained Earnings</RowLabel>
          {cells((s) => s.balanceSheet.retainedEarnings)}
        </tr>
        <tr>
          <RowLabel subtotal>Total Equity</RowLabel>
          {subtotalCells((s) => s.balanceSheet.totalEquity)}
        </tr>

        <tr className="bg-blue-50/50 border-t-2 border-blue-200">
          <RowLabel bold>Total L + E</RowLabel>
          {snapshots.map((s) => (
            <Td key={s.month} bold>{formatCurrency(s.balanceSheet.totalLiabilitiesAndEquity)}</Td>
          ))}
        </tr>
      </tbody>
    </TableShell>
  );
}
