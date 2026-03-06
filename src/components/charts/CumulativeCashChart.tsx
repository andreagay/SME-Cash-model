'use client';

import { MonthlySnapshot } from '@/lib/types';
import { formatCurrency } from '@/lib/utils';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ReferenceLine,
} from 'recharts';
import { ChartContainer } from './ChartContainer';

interface CumulativeCashChartProps {
  snapshots: MonthlySnapshot[];
}

export function CumulativeCashChart({ snapshots }: CumulativeCashChartProps) {
  const data = snapshots.map((s) => ({
    month: s.monthLabel,
    Cash: Math.round(s.balanceSheet.cash),
  }));

  const hasNegative = data.some((d) => d.Cash < 0);

  return (
    <ChartContainer title="Cash Position Over Time">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 5, right: 5, bottom: 5, left: 5 }}>
          <defs>
            <linearGradient id="cashGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#10b981" stopOpacity={0.3} />
              <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
            </linearGradient>
            <linearGradient id="cashGradientNeg" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#ef4444" stopOpacity={0.3} />
              <stop offset="95%" stopColor="#ef4444" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
          <XAxis dataKey="month" tick={{ fontSize: 11 }} />
          <YAxis tick={{ fontSize: 11 }} tickFormatter={(v) => formatCurrency(v, true)} />
          <Tooltip
            formatter={(value: number | undefined) => formatCurrency(value ?? 0)}
            contentStyle={{ fontSize: 12, borderRadius: 8, border: '1px solid #e4e4e7' }}
          />
          {hasNegative && <ReferenceLine y={0} stroke="#ef4444" strokeDasharray="3 3" />}
          <Area
            type="monotone"
            dataKey="Cash"
            stroke="#10b981"
            fill="url(#cashGradient)"
            strokeWidth={2}
          />
        </AreaChart>
      </ResponsiveContainer>
    </ChartContainer>
  );
}
