'use client';

import { useSimulation } from '@/lib/hooks/useSimulation';
import type { SimulationWarning } from '@/lib/types/simulation';
import { CompanySelector } from '@/components/controls/CompanySelector';
import { ScenarioSelector } from '@/components/controls/ScenarioSelector';
import { FinancingPanel } from '@/components/controls/FinancingPanel';
import { MetricsBar } from '@/components/controls/MetricsBar';
import { PLTable } from '@/components/tables/PLTable';
import { CashFlowStatementTable } from '@/components/tables/CashFlowStatementTable';
import { BalanceSheetTable } from '@/components/tables/BalanceSheetTable';
import { CashFlowChart } from '@/components/charts/CashFlowChart';
import { CumulativeCashChart } from '@/components/charts/CumulativeCashChart';
import { BalanceSheetChart } from '@/components/charts/BalanceSheetChart';
import { WorkingCapitalChart } from '@/components/charts/WorkingCapitalChart';
import { CashCycleDiagram } from '@/components/visualization/CashCycleDiagram';
import { TooltipProvider } from '@/components/ui/tooltip';
import * as Tabs from '@radix-ui/react-tabs';
import { cn } from '@/lib/utils';
import { RotateCcw, AlertTriangle, AlertCircle, Info, BookOpen, ChevronDown } from 'lucide-react';
import { useState, useMemo } from 'react';
import Link from 'next/link';

export default function SimulatorPage() {
  const {
    company,
    companies,
    selectedCompanyId,
    scenarios,
    activeScenarioIds,
    financing,
    simulation,
    selectCompany,
    toggleScenario,
    updateFinancing,
    resetToDefaults,
  } = useSimulation();

  const { snapshots, warnings } = simulation;
  const lastSnapshot = snapshots[snapshots.length - 1];

  return (
    <TooltipProvider>
      <div className="min-h-screen bg-zinc-50">
        {/* Header */}
        <header className="sticky top-0 z-30 border-b border-zinc-200 bg-white/80 backdrop-blur-sm">
          <div className="mx-auto max-w-[1600px] px-4 py-3">
            <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
              <div>
                <h1 className="text-xl font-bold text-zinc-900">
                  SME Cash Flow Simulator
                </h1>
                <p className="text-sm text-zinc-500">
                  Explore how company type, economic scenarios, and financing decisions affect cash flow
                </p>
              </div>
              <div className="flex items-center gap-3">
                <Link
                  href="/theory"
                  className="flex items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-600 hover:bg-zinc-50 transition-colors"
                >
                  <BookOpen className="h-3.5 w-3.5" />
                  Theory
                </Link>
                <CompanySelector
                  companies={companies}
                  selectedId={selectedCompanyId}
                  onSelect={selectCompany}
                />
                <button
                  onClick={resetToDefaults}
                  className="flex items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-600 hover:bg-zinc-50 transition-colors"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Reset
                </button>
              </div>
            </div>
          </div>
        </header>

        <div className="mx-auto max-w-[1600px] px-4 py-4">
          {/* Metrics Bar */}
          <div className="mb-4">
            <MetricsBar snapshots={snapshots} />
          </div>

          {/* Warnings */}
          <WarningsPanel warnings={warnings} />

          {/* Main Layout: Sidebar + Content */}
          <div className="flex flex-col gap-4 lg:flex-row">
            {/* Sidebar */}
            <aside className="w-full shrink-0 lg:w-[340px]">
              <div className="sticky top-[85px] space-y-4 max-h-[calc(100vh-100px)] overflow-y-auto pr-1">
                <ScenarioSelector
                  scenarios={scenarios}
                  activeIds={activeScenarioIds}
                  onToggle={toggleScenario}
                />
                <FinancingPanel
                  instruments={financing}
                  onUpdate={updateFinancing}
                />
              </div>
            </aside>

            {/* Main Content */}
            <main className="min-w-0 flex-1">
              <Tabs.Root defaultValue="diagram">
                <Tabs.List className="mb-4 flex gap-1 rounded-lg bg-zinc-100 p-1">
                  {[
                    { value: 'diagram', label: 'Cash Cycle' },
                    { value: 'charts', label: 'Charts' },
                    { value: 'statements', label: 'Financial Statements' },
                  ].map((tab) => (
                    <Tabs.Trigger
                      key={tab.value}
                      value={tab.value}
                      className={cn(
                        'flex-1 rounded-md px-3 py-2 text-sm font-medium transition-all',
                        'text-zinc-600 hover:text-zinc-900',
                        'data-[state=active]:bg-white data-[state=active]:text-zinc-900 data-[state=active]:shadow-sm'
                      )}
                    >
                      {tab.label}
                    </Tabs.Trigger>
                  ))}
                </Tabs.List>

                {/* Cash Cycle Diagram */}
                <Tabs.Content value="diagram">
                  <div className="rounded-xl border border-zinc-200 bg-white p-4 shadow-sm">
                    <h3 className="mb-2 text-sm font-semibold text-zinc-800">
                      Cash Conversion Cycle - {company.name}
                    </h3>
                    <p className="mb-4 text-xs text-zinc-500">
                      Watch how cash flows through the business cycle. Dot speed reflects CCC length.
                      Red nodes indicate stress. Active financing instruments add shortcut flows.
                    </p>
                    {lastSnapshot && (
                      <CashCycleDiagram
                        snapshot={lastSnapshot}
                        financing={financing}
                      />
                    )}
                  </div>
                </Tabs.Content>

                {/* Charts */}
                <Tabs.Content value="charts">
                  <div className="grid gap-4 md:grid-cols-2">
                    <CashFlowChart snapshots={snapshots} />
                    <CumulativeCashChart snapshots={snapshots} />
                    <BalanceSheetChart snapshots={snapshots} />
                    <WorkingCapitalChart snapshots={snapshots} />
                  </div>
                </Tabs.Content>

                {/* Financial Statements */}
                <Tabs.Content value="statements">
                  <div className="space-y-4">
                    <PLTable snapshots={snapshots} />
                    <CashFlowStatementTable snapshots={snapshots} />
                    <BalanceSheetTable snapshots={snapshots} />
                  </div>
                </Tabs.Content>
              </Tabs.Root>
            </main>
          </div>
        </div>
      </div>
    </TooltipProvider>
  );
}

/* ─── Compact collapsible warnings panel ─── */

function WarningsPanel({ warnings }: { warnings: SimulationWarning[] }) {
  const [open, setOpen] = useState(false);

  const counts = useMemo(() => {
    const c = { critical: 0, warning: 0, info: 0 };
    for (const w of warnings) c[w.severity]++;
    return c;
  }, [warnings]);

  if (warnings.length === 0) return null;

  // Show the worst severity color on the bar
  const hasCritical = counts.critical > 0;
  const hasWarning = counts.warning > 0;

  return (
    <div className="mb-4">
      <button
        onClick={() => setOpen((o) => !o)}
        className={cn(
          'flex w-full items-center gap-3 rounded-lg border px-4 py-2 text-sm transition-colors',
          hasCritical
            ? 'border-red-200 bg-red-50 text-red-800 hover:bg-red-100'
            : hasWarning
              ? 'border-amber-200 bg-amber-50 text-amber-800 hover:bg-amber-100'
              : 'border-blue-200 bg-blue-50 text-blue-800 hover:bg-blue-100'
        )}
      >
        {hasCritical ? (
          <AlertCircle className="h-4 w-4 shrink-0" />
        ) : hasWarning ? (
          <AlertTriangle className="h-4 w-4 shrink-0" />
        ) : (
          <Info className="h-4 w-4 shrink-0" />
        )}

        <span className="font-medium">
          {warnings.length} alert{warnings.length !== 1 && 's'}
        </span>

        {/* Severity badges */}
        <span className="flex items-center gap-1.5">
          {counts.critical > 0 && (
            <span className="rounded-full bg-red-200 px-2 py-0.5 text-xs font-semibold text-red-900">
              {counts.critical} critical
            </span>
          )}
          {counts.warning > 0 && (
            <span className="rounded-full bg-amber-200 px-2 py-0.5 text-xs font-semibold text-amber-900">
              {counts.warning} warning
            </span>
          )}
          {counts.info > 0 && (
            <span className="rounded-full bg-blue-200 px-2 py-0.5 text-xs font-semibold text-blue-900">
              {counts.info} info
            </span>
          )}
        </span>

        <ChevronDown
          className={cn(
            'ml-auto h-4 w-4 shrink-0 transition-transform',
            open && 'rotate-180'
          )}
        />
      </button>

      {open && (
        <div className="mt-1 max-h-48 overflow-y-auto rounded-lg border border-zinc-200 bg-white">
          {warnings.map((w, i) => (
            <div
              key={i}
              className={cn(
                'flex items-center gap-2 border-b border-zinc-100 px-4 py-1.5 text-xs last:border-b-0',
                w.severity === 'critical' && 'text-red-700',
                w.severity === 'warning' && 'text-amber-700',
                w.severity === 'info' && 'text-blue-700'
              )}
            >
              {w.severity === 'critical' ? (
                <AlertCircle className="h-3 w-3 shrink-0" />
              ) : w.severity === 'warning' ? (
                <AlertTriangle className="h-3 w-3 shrink-0" />
              ) : (
                <Info className="h-3 w-3 shrink-0" />
              )}
              <span>
                <strong>M{w.month}:</strong> {w.message}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
