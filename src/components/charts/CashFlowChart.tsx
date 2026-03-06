'use client';

import { MonthlySnapshot } from '@/lib/types';
import { formatCurrency } from '@/lib/utils';
import {
  ResponsiveContainer,
  ComposedChart,
  Bar,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';
import { ChartContainer } from './ChartContainer';

interface CashFlowChartProps {
  snapshots: MonthlySnapshot[];
}

export function CashFlowChart({ snapshots }: CashFlowChartProps) {
  const data = snapshots.map((s) => ({
    month: s.monthLabel,
    'Operating CF': Math.round(s.cashFlow.operatingCashFlow),
    'Investing CF': Math.round(s.cashFlow.investingCashFlow),
    'Financing CF': Math.round(s.cashFlow.financingCashFlow),
    'Net CF': Math.round(s.cashFlow.netCashFlow),
  }));

  return (
    <ChartContainer title="Cash Flow Components">
      <ResponsiveContainer width="100%" height="100%">
        <ComposedChart data={data} margin={{ top: 5, right: 5, bottom: 5, left: 5 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
          <XAxis dataKey="month" tick={{ fontSize: 11 }} />
          <YAxis tick={{ fontSize: 11 }} tickFormatter={(v) => formatCurrency(v, true)} />
          <Tooltip
            formatter={(value: number | undefined) => formatCurrency(value ?? 0)}
            contentStyle={{ fontSize: 12, borderRadius: 8, border: '1px solid #e4e4e7' }}
          />
          <Legend wrapperStyle={{ fontSize: 11 }} />
          <Bar dataKey="Operating CF" fill="#3b82f6" radius={[2, 2, 0, 0]} />
          <Bar dataKey="Investing CF" fill="#f59e0b" radius={[2, 2, 0, 0]} />
          <Bar dataKey="Financing CF" fill="#8b5cf6" radius={[2, 2, 0, 0]} />
          <Line type="monotone" dataKey="Net CF" stroke="#ef4444" strokeWidth={2} dot={{ r: 3 }} />
        </ComposedChart>
      </ResponsiveContainer>
    </ChartContainer>
  );
}
