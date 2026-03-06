'use client';

import { ReactNode } from 'react';

interface ChartContainerProps {
  title: string;
  children: ReactNode;
}

export function ChartContainer({ title, children }: ChartContainerProps) {
  return (
    <div className="rounded-xl border border-zinc-200 bg-white shadow-sm overflow-hidden">
      <div className="px-4 py-3 border-b border-zinc-100">
        <h3 className="text-sm font-semibold text-zinc-800">{title}</h3>
      </div>
      <div className="p-4 h-[280px]">
        {children}
      </div>
    </div>
  );
}
