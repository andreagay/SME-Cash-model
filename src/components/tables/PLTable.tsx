'use client';

import { MonthlySnapshot } from '@/lib/types';
import { formatCurrency } from '@/lib/utils';
import { TableShell, Th, Td, RowLabel } from './TableShell';

interface PLTableProps {
  snapshots: MonthlySnapshot[];
}

export function PLTable({ snapshots }: PLTableProps) {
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
    <TableShell title="Profit & Loss Statement">
      <thead>
        <tr>
          <Th className="min-w-[160px] sticky left-0 bg-zinc-50 z-10">Line Item</Th>
          {snapshots.map((s) => (
            <Th key={s.month} className="text-right min-w-[90px]">{s.monthLabel}</Th>
          ))}
        </tr>
      </thead>
      <tbody>
        <tr>
          <RowLabel bold>Revenue</RowLabel>
          {snapshots.map((s) => <Td key={s.month} bold>{formatCurrency(s.pl.revenue)}</Td>)}
        </tr>
        <tr>
          <RowLabel indent>Cost of Goods Sold</RowLabel>
          {cells((s) => -s.pl.cogs)}
        </tr>
        <tr className="bg-zinc-50/50">
          <RowLabel subtotal>Gross Profit</RowLabel>
          {subtotalCells((s) => s.pl.grossProfit)}
        </tr>
        <tr>
          <RowLabel indent>Labor Expense</RowLabel>
          {cells((s) => -s.pl.laborExpense)}
        </tr>
        <tr>
          <RowLabel indent>Other Operating Expenses</RowLabel>
          {cells((s) => -s.pl.otherOpex)}
        </tr>
        {snapshots.some((s) => s.pl.leasingExpense > 0) && (
          <tr>
            <RowLabel indent>Leasing Expense</RowLabel>
            {cells((s) => -s.pl.leasingExpense)}
          </tr>
        )}
        <tr className="bg-zinc-50/50">
          <RowLabel subtotal>EBITDA</RowLabel>
          {subtotalCells((s) => s.pl.ebitda)}
        </tr>
        <tr>
          <RowLabel indent>Depreciation</RowLabel>
          {cells((s) => -s.pl.depreciation)}
        </tr>
        <tr className="bg-zinc-50/50">
          <RowLabel subtotal>EBIT</RowLabel>
          {subtotalCells((s) => s.pl.ebit)}
        </tr>
        <tr>
          <RowLabel indent>Interest Expense</RowLabel>
          {cells((s) => -s.pl.interestExpense)}
        </tr>
        {snapshots.some((s) => s.pl.factoringFees > 0) && (
          <tr>
            <RowLabel indent>Factoring Fees</RowLabel>
            {cells((s) => -s.pl.factoringFees)}
          </tr>
        )}
        {snapshots.some((s) => s.pl.otherFinancingCosts > 0) && (
          <tr>
            <RowLabel indent>Other Financing Costs</RowLabel>
            {cells((s) => -s.pl.otherFinancingCosts)}
          </tr>
        )}
        <tr className="bg-zinc-50/50">
          <RowLabel subtotal>EBT (Earnings Before Tax)</RowLabel>
          {subtotalCells((s) => s.pl.ebt)}
        </tr>
        <tr>
          <RowLabel indent>Tax</RowLabel>
          {cells((s) => -s.pl.tax)}
        </tr>
        <tr className="bg-blue-50/50 border-t-2 border-blue-200">
          <RowLabel bold>Net Income</RowLabel>
          {snapshots.map((s) => (
            <Td key={s.month} bold negative={s.pl.netIncome < 0}>
              {formatCurrency(s.pl.netIncome)}
            </Td>
          ))}
        </tr>
      </tbody>
    </TableShell>
  );
}
