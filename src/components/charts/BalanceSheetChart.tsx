'use client';

import { MonthlySnapshot } from '@/lib/types';
import { formatCurrency } from '@/lib/utils';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';
import { ChartContainer } from './ChartContainer';

interface BalanceSheetChartProps {
  snapshots: MonthlySnapshot[];
}

export function BalanceSheetChart({ snapshots }: BalanceSheetChartProps) {
  const data = snapshots.map((s) => ({
    month: s.monthLabel,
    'Current Assets': Math.round(s.balanceSheet.totalCurrentAssets),
    'Fixed Assets': Math.round(s.balanceSheet.netFixedAssets),
    'Current Liabilities': -Math.round(s.balanceSheet.totalCurrentLiabilities),
    'Long-Term Debt': -Math.round(
      s.balanceSheet.longTermDebt +
      s.balanceSheet.leaseLiability +
      s.balanceSheet.convertibleNotes
    ),
    Equity: -Math.round(s.balanceSheet.totalEquity),
  }));

  return (
    <ChartContainer title="Balance Sheet Structure">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 5, right: 5, bottom: 5, left: 5 }} stackOffset="sign">
          <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
          <XAxis dataKey="month" tick={{ fontSize: 11 }} />
          <YAxis tick={{ fontSize: 11 }} tickFormatter={(v) => formatCurrency(Math.abs(v), true)} />
          <Tooltip
            formatter={(value: number | undefined) => formatCurrency(Math.abs(value ?? 0))}
            contentStyle={{ fontSize: 12, borderRadius: 8, border: '1px solid #e4e4e7' }}
          />
          <Legend wrapperStyle={{ fontSize: 11 }} />
          <Bar dataKey="Current Assets" stackId="a" fill="#3b82f6" radius={[2, 2, 0, 0]} />
          <Bar dataKey="Fixed Assets" stackId="a" fill="#60a5fa" radius={[2, 2, 0, 0]} />
          <Bar dataKey="Current Liabilities" stackId="b" fill="#f59e0b" radius={[0, 0, 2, 2]} />
          <Bar dataKey="Long-Term Debt" stackId="b" fill="#fbbf24" radius={[0, 0, 2, 2]} />
          <Bar dataKey="Equity" stackId="b" fill="#10b981" radius={[0, 0, 2, 2]} />
        </BarChart>
      </ResponsiveContainer>
    </ChartContainer>
  );
}
