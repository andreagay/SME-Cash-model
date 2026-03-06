'use client';

import { MonthlySnapshot } from '@/lib/types';
import { formatCurrency } from '@/lib/utils';
import { TableShell, Th, Td, RowLabel } from './TableShell';

interface CashFlowStatementTableProps {
  snapshots: MonthlySnapshot[];
}

function cfRow(label: string, snapshots: MonthlySnapshot[], getter: (s: MonthlySnapshot) => number, options?: { indent?: boolean; bold?: boolean; subtotal?: boolean }) {
  const values = snapshots.map(getter);
  if (!options?.subtotal && !options?.bold && values.every((v) => v === 0)) return null;
  return (
    <tr key={label}>
      <RowLabel indent={options?.indent} bold={options?.bold} subtotal={options?.subtotal}>
        {label}
      </RowLabel>
      {snapshots.map((s, i) => {
        const v = values[i];
        if (options?.subtotal) {
          return <Td key={s.month} negative={v < 0} subtotal>{formatCurrency(v)}</Td>;
        }
        if (options?.bold) {
          return <Td key={s.month} bold negative={v < 0}>{formatCurrency(v)}</Td>;
        }
        return <Td key={s.month} negative={v < 0}>{formatCurrency(v)}</Td>;
      })}
    </tr>
  );
}

export function CashFlowStatementTable({ snapshots }: CashFlowStatementTableProps) {
  return (
    <TableShell title="Cash Flow Statement">
      <thead>
        <tr>
          <Th className="min-w-[180px] sticky left-0 bg-zinc-50 z-10">Line Item</Th>
          {snapshots.map((s) => (
            <Th key={s.month} className="text-right min-w-[90px]">{s.monthLabel}</Th>
          ))}
        </tr>
      </thead>
      <tbody>
        {/* Operating */}
        <tr><td colSpan={snapshots.length + 1} className="px-3 pt-3 pb-1 text-xs font-bold uppercase text-zinc-400">Operating Activities</td></tr>
        {cfRow('Net Income', snapshots, (s) => s.cashFlow.netIncome, { indent: true })}
        {cfRow('Depreciation (add-back)', snapshots, (s) => s.cashFlow.depreciation, { indent: true })}
        {cfRow('Change in Receivables', snapshots, (s) => s.cashFlow.changeInReceivables, { indent: true })}
        {cfRow('Change in Inventory', snapshots, (s) => s.cashFlow.changeInInventory, { indent: true })}
        {cfRow('Change in Payables', snapshots, (s) => s.cashFlow.changeInPayables, { indent: true })}
        {cfRow('Operating Cash Flow', snapshots, (s) => s.cashFlow.operatingCashFlow, { subtotal: true })}

        {/* Investing */}
        <tr><td colSpan={snapshots.length + 1} className="px-3 pt-3 pb-1 text-xs font-bold uppercase text-zinc-400">Investing Activities</td></tr>
        {cfRow('Capital Expenditures', snapshots, (s) => s.cashFlow.capex, { indent: true })}
        {cfRow('Investing Cash Flow', snapshots, (s) => s.cashFlow.investingCashFlow, { subtotal: true })}

        {/* Financing */}
        <tr><td colSpan={snapshots.length + 1} className="px-3 pt-3 pb-1 text-xs font-bold uppercase text-zinc-400">Financing Activities</td></tr>
        {cfRow('Equity Injection', snapshots, (s) => s.cashFlow.equityInjection, { indent: true })}
        {cfRow('Loan Drawdown', snapshots, (s) => s.cashFlow.loanDrawdown, { indent: true })}
        {cfRow('Loan Repayment', snapshots, (s) => s.cashFlow.loanRepayment, { indent: true })}
        {cfRow('Revolving Drawdown', snapshots, (s) => s.cashFlow.revolvingDrawdown, { indent: true })}
        {cfRow('Revolving Repayment', snapshots, (s) => s.cashFlow.revolvingRepayment, { indent: true })}
        {cfRow('Factoring Proceeds', snapshots, (s) => s.cashFlow.factoringProceeds, { indent: true })}
        {cfRow('Leasing Payment', snapshots, (s) => s.cashFlow.leasingPayment, { indent: true })}
        {cfRow('Grant Proceeds', snapshots, (s) => s.cashFlow.grantProceeds, { indent: true })}
        {cfRow('Trade Finance', snapshots, (s) => s.cashFlow.tradeFinanceDrawdown, { indent: true })}
        {cfRow('Convertible Note', snapshots, (s) => s.cashFlow.convertibleNoteDrawdown, { indent: true })}
        {cfRow('Financing Cash Flow', snapshots, (s) => s.cashFlow.financingCashFlow, { subtotal: true })}

        {/* Totals */}
        <tr className="bg-blue-50/50 border-t-2 border-blue-200">
          <RowLabel bold>Net Cash Flow</RowLabel>
          {snapshots.map((s) => (
            <Td key={s.month} bold negative={s.cashFlow.netCashFlow < 0}>
              {formatCurrency(s.cashFlow.netCashFlow)}
            </Td>
          ))}
        </tr>
        <tr>
          <RowLabel>Opening Cash</RowLabel>
          {snapshots.map((s) => (
            <Td key={s.month} negative={s.cashFlow.openingCash < 0}>{formatCurrency(s.cashFlow.openingCash)}</Td>
          ))}
        </tr>
        <tr className="bg-emerald-50/50 border-t border-emerald-200">
          <RowLabel bold>Closing Cash</RowLabel>
          {snapshots.map((s) => (
            <Td key={s.month} bold negative={s.cashFlow.closingCash < 0}>
              {formatCurrency(s.cashFlow.closingCash)}
            </Td>
          ))}
        </tr>
      </tbody>
    </TableShell>
  );
}
