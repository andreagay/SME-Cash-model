'use client';

import { MonthlySnapshot } from '@/lib/types';
import { formatCurrency } from '@/lib/utils';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';
import { ChartContainer } from './ChartContainer';

interface WorkingCapitalChartProps {
  snapshots: MonthlySnapshot[];
}

export function WorkingCapitalChart({ snapshots }: WorkingCapitalChartProps) {
  const data = snapshots.map((s) => ({
    month: s.monthLabel,
    'Receivables': Math.round(s.balanceSheet.accountsReceivable),
    'Inventory': Math.round(s.balanceSheet.inventory),
    'Payables': Math.round(s.balanceSheet.accountsPayable),
    'Working Capital': Math.round(s.metrics.workingCapital),
  }));

  return (
    <ChartContainer title="Working Capital Components">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data} margin={{ top: 5, right: 5, bottom: 5, left: 5 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
          <XAxis dataKey="month" tick={{ fontSize: 11 }} />
          <YAxis tick={{ fontSize: 11 }} tickFormatter={(v) => formatCurrency(v, true)} />
          <Tooltip
            formatter={(value: number | undefined) => formatCurrency(value ?? 0)}
            contentStyle={{ fontSize: 12, borderRadius: 8, border: '1px solid #e4e4e7' }}
          />
          <Legend wrapperStyle={{ fontSize: 11 }} />
          <Line type="monotone" dataKey="Receivables" stroke="#3b82f6" strokeWidth={2} dot={{ r: 3 }} />
          <Line type="monotone" dataKey="Inventory" stroke="#f59e0b" strokeWidth={2} dot={{ r: 3 }} />
          <Line type="monotone" dataKey="Payables" stroke="#ef4444" strokeWidth={2} dot={{ r: 3 }} />
          <Line type="monotone" dataKey="Working Capital" stroke="#10b981" strokeWidth={2.5} strokeDasharray="6 3" dot={{ r: 3 }} />
        </LineChart>
      </ResponsiveContainer>
    </ChartContainer>
  );
}
