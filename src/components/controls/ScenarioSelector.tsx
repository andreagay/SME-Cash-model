'use client';

import { ScenarioConfig } from '@/lib/types';
import { cn } from '@/lib/utils';
import { Tooltip } from '@/components/ui/tooltip';
import { Info } from 'lucide-react';

interface ScenarioSelectorProps {
  scenarios: ScenarioConfig[];
  activeIds: Set<string>;
  onToggle: (id: string) => void;
}

export function ScenarioSelector({
  scenarios,
  activeIds,
  onToggle,
}: ScenarioSelectorProps) {
  return (
    <div className="space-y-1.5">
      <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-500">
        Economic Scenarios
      </h3>
      <div className="space-y-1">
        {scenarios.map((s) => {
          const active = activeIds.has(s.id);
          return (
            <button
              key={s.id}
              onClick={() => onToggle(s.id)}
              className={cn(
                'flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm transition-all',
                active
                  ? 'bg-amber-50 text-amber-800 ring-1 ring-amber-200'
                  : 'text-zinc-600 hover:bg-zinc-50'
              )}
            >
              <div
                className={cn(
                  'h-2 w-2 shrink-0 rounded-full transition-colors',
                  active ? 'bg-amber-500' : 'bg-zinc-300'
                )}
              />
              <span className="flex-1 font-medium">{s.name}</span>
              <Tooltip content={s.description} side="right">
                <span className="text-zinc-400 hover:text-zinc-600">
                  <Info className="h-3.5 w-3.5" />
                </span>
              </Tooltip>
            </button>
          );
        })}
      </div>
    </div>
  );
}
