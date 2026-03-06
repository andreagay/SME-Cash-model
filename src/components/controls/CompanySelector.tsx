'use client';

import { CompanyProfile } from '@/lib/types';
import { cn, formatCurrency } from '@/lib/utils';
import {
  Store,
  Factory,
  Briefcase,
  HardHat,
  Rocket,
} from 'lucide-react';
import { ReactNode } from 'react';

const icons: Record<string, ReactNode> = {
  'retail-shop': <Store className="h-4 w-4" />,
  'manufacturing-co': <Factory className="h-4 w-4" />,
  'services-firm': <Briefcase className="h-4 w-4" />,
  'construction-llc': <HardHat className="h-4 w-4" />,
  'tech-startup': <Rocket className="h-4 w-4" />,
};

interface CompanySelectorProps {
  companies: CompanyProfile[];
  selectedId: string;
  onSelect: (id: string) => void;
}

export function CompanySelector({
  companies,
  selectedId,
  onSelect,
}: CompanySelectorProps) {
  return (
    <div className="flex flex-wrap gap-2">
      {companies.map((c) => (
        <button
          key={c.id}
          onClick={() => onSelect(c.id)}
          className={cn(
            'flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition-all',
            'border',
            selectedId === c.id
              ? 'border-blue-600 bg-blue-50 text-blue-700 shadow-sm'
              : 'border-zinc-200 bg-white text-zinc-600 hover:border-zinc-300 hover:bg-zinc-50'
          )}
        >
          {icons[c.id] || <Store className="h-4 w-4" />}
          <div className="text-left">
            <div>{c.name}</div>
            <div className="text-xs font-normal opacity-70">
              {formatCurrency(c.annualRevenue, true)} rev
            </div>
          </div>
        </button>
      ))}
    </div>
  );
}
