'use client';

import { cn } from '@/lib/utils';
import { ReactNode } from 'react';

interface TableShellProps {
  title: string;
  children: ReactNode;
}

export function TableShell({ title, children }: TableShellProps) {
  return (
    <div className="rounded-xl border border-zinc-200 bg-white shadow-sm overflow-hidden">
      <div className="px-4 py-3 border-b border-zinc-100">
        <h3 className="text-sm font-semibold text-zinc-800">{title}</h3>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          {children}
        </table>
      </div>
    </div>
  );
}

export function Th({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <th className={cn('px-3 py-2 text-left text-xs font-semibold text-zinc-500 bg-zinc-50 whitespace-nowrap', className)}>
      {children}
    </th>
  );
}

export function Td({
  children,
  className,
  negative,
  bold,
  subtotal,
}: {
  children: ReactNode;
  className?: string;
  negative?: boolean;
  bold?: boolean;
  subtotal?: boolean;
}) {
  return (
    <td
      className={cn(
        'px-3 py-1.5 text-right tabular-nums whitespace-nowrap',
        negative && 'text-red-600',
        bold && 'font-semibold',
        subtotal && 'border-t border-zinc-200 font-semibold bg-zinc-50/50',
        className
      )}
    >
      {children}
    </td>
  );
}

export function RowLabel({
  children,
  indent,
  bold,
  subtotal,
}: {
  children: ReactNode;
  indent?: boolean;
  bold?: boolean;
  subtotal?: boolean;
}) {
  return (
    <td
      className={cn(
        'px-3 py-1.5 text-left whitespace-nowrap text-zinc-700',
        indent && 'pl-6',
        bold && 'font-semibold text-zinc-900',
        subtotal && 'border-t border-zinc-200 font-semibold bg-zinc-50/50'
      )}
    >
      {children}
    </td>
  );
}
