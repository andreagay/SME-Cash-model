'use client';

import { MonthlySnapshot } from '@/lib/types';
import { formatCurrency, formatDays, formatMonths, cn } from '@/lib/utils';
import { Tooltip } from '@/components/ui/tooltip';
import {
  Banknote,
  RotateCw,
  Wallet,
  TrendingUp,
  Clock,
} from 'lucide-react';
import { ReactNode } from 'react';

interface MetricsBarProps {
  snapshots: MonthlySnapshot[];
}

export function MetricsBar({ snapshots }: MetricsBarProps) {
  const last = snapshots[snapshots.length - 1];
  if (!last) return null;

  const { metrics, balanceSheet } = last;

  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
      <MetricCard
        icon={<Banknote className="h-4 w-4" />}
        label="Cash Position"
        value={formatCurrency(balanceSheet.cash, true)}
        tooltip="End of Month 12 cash balance"
        trend={balanceSheet.cash}
        sparkData={snapshots.map((s) => s.balanceSheet.cash)}
      />
      <MetricCard
        icon={<RotateCw className="h-4 w-4" />}
        label="Cash Cycle"
        value={formatDays(metrics.ccc)}
        tooltip="Cash Conversion Cycle = DSO + DIO - DPO. Lower is better."
        neutral
        sparkData={snapshots.map((s) => s.metrics.ccc)}
      />
      <MetricCard
        icon={<Wallet className="h-4 w-4" />}
        label="Working Capital"
        value={formatCurrency(metrics.workingCapital, true)}
        tooltip="Current Assets minus Current Liabilities"
        trend={metrics.workingCapital}
        sparkData={snapshots.map((s) => s.metrics.workingCapital)}
      />
      <MetricCard
        icon={<TrendingUp className="h-4 w-4" />}
        label="Free Cash Flow"
        value={formatCurrency(metrics.freeCashFlow, true)}
        tooltip="Operating Cash Flow minus CAPEX"
        trend={metrics.freeCashFlow}
        sparkData={snapshots.map((s) => s.metrics.freeCashFlow)}
      />
      <MetricCard
        icon={<Clock className="h-4 w-4" />}
        label="Cash Runway"
        value={formatMonths(metrics.cashRunway)}
        tooltip="Months of cash remaining at current monthly burn rate"
        trend={metrics.cashRunway > 6 ? 1 : metrics.cashRunway > 3 ? 0 : -1}
        sparkData={snapshots.map((s) => s.metrics.cashRunway)}
      />
    </div>
  );
}

function MetricCard({
  icon,
  label,
  value,
  tooltip,
  trend,
  neutral,
  sparkData,
}: {
  icon: ReactNode;
  label: string;
  value: string;
  tooltip: string;
  trend?: number;
  neutral?: boolean;
  sparkData: number[];
}) {
  const trendColor = neutral
    ? 'text-zinc-600'
    : trend !== undefined && trend > 0
    ? 'text-emerald-600'
    : trend !== undefined && trend < 0
    ? 'text-red-600'
    : 'text-zinc-600';

  return (
    <Tooltip content={tooltip}>
      <div className="rounded-xl border border-zinc-200 bg-white px-4 py-3 shadow-sm cursor-help">
        <div className="flex items-center gap-2 text-zinc-500">
          {icon}
          <span className="text-xs font-medium">{label}</span>
        </div>
        <div className={cn('mt-1 text-lg font-bold tabular-nums', trendColor)}>
          {value}
        </div>
        <Sparkline data={sparkData} color={trendColor} />
      </div>
    </Tooltip>
  );
}

function Sparkline({ data, color }: { data: number[]; color: string }) {
  if (data.length < 2) return null;

  const min = Math.min(...data);
  const max = Math.max(...data);
  const range = max - min || 1;
  const w = 80;
  const h = 20;

  const points = data
    .map((v, i) => {
      const x = (i / (data.length - 1)) * w;
      const y = h - ((v - min) / range) * h;
      return `${x},${y}`;
    })
    .join(' ');

  return (
    <svg width={w} height={h} className="mt-1">
      <polyline
        points={points}
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        className={color}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
