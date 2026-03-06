'use client';

import { MonthlySnapshot, FinancingInstrument } from '@/lib/types';
import { formatCurrency, cn } from '@/lib/utils';
import { motion, useReducedMotion } from 'framer-motion';
import { useMemo } from 'react';

interface CashCycleDiagramProps {
  snapshot: MonthlySnapshot;
  financing: FinancingInstrument[];
}

// Six nodes in an oval layout
const NODES = [
  { id: 'cash', label: 'Cash', x: 300, y: 60, color: '#10b981' },
  { id: 'suppliers', label: 'Suppliers', x: 80, y: 150, color: '#f59e0b' },
  { id: 'inventory', label: 'Inventory', x: 80, y: 290, color: '#f97316' },
  { id: 'production', label: 'Production', x: 300, y: 380, color: '#8b5cf6' },
  { id: 'sales', label: 'Sales', x: 520, y: 290, color: '#3b82f6' },
  { id: 'receivables', label: 'Receivables', x: 520, y: 150, color: '#ef4444' },
];

const EDGES = [
  { from: 'cash', to: 'suppliers', label: 'Pay suppliers' },
  { from: 'suppliers', to: 'inventory', label: 'Receive goods' },
  { from: 'inventory', to: 'production', label: 'Use in production' },
  { from: 'production', to: 'sales', label: 'Sell products' },
  { from: 'sales', to: 'receivables', label: 'Invoice customers' },
  { from: 'receivables', to: 'cash', label: 'Collect payment' },
];

function getNodeValue(id: string, snapshot: MonthlySnapshot): number {
  const { balanceSheet } = snapshot;
  switch (id) {
    case 'cash': return balanceSheet.cash;
    case 'suppliers': return balanceSheet.accountsPayable;
    case 'inventory': return balanceSheet.inventory;
    case 'receivables': return balanceSheet.accountsReceivable;
    default: return 0;
  }
}

function isStressed(id: string, snapshot: MonthlySnapshot): boolean {
  const { metrics, balanceSheet } = snapshot;
  switch (id) {
    case 'cash': return balanceSheet.cash < 0;
    case 'receivables': return metrics.ccc > 60;
    case 'inventory': return snapshot.balanceSheet.inventory > snapshot.pl.cogs * 3;
    default: return false;
  }
}

export function CashCycleDiagram({ snapshot, financing }: CashCycleDiagramProps) {
  const reducedMotion = useReducedMotion();
  const ccc = snapshot.metrics.ccc;
  // Animation speed inversely proportional to CCC
  const animDuration = reducedMotion ? 0 : Math.max(2, Math.min(8, ccc / 15));

  const hasFactoring = financing.some(
    (f) => f.kind === 'factoring' && f.enabled
  );
  const hasRevolving = financing.some(
    (f) => f.kind === 'revolving-credit' && f.enabled
  );

  const maxNodeValue = useMemo(() => {
    return Math.max(
      ...NODES.map((n) => Math.abs(getNodeValue(n.id, snapshot))),
      1
    );
  }, [snapshot]);

  return (
    <div className="relative w-full">
      <svg viewBox="0 0 600 440" className="w-full h-auto">
        {/* Edges */}
        {EDGES.map((edge) => {
          const from = NODES.find((n) => n.id === edge.from)!;
          const to = NODES.find((n) => n.id === edge.to)!;
          return (
            <g key={`${edge.from}-${edge.to}`}>
              <line
                x1={from.x}
                y1={from.y}
                x2={to.x}
                y2={to.y}
                stroke="#d4d4d8"
                strokeWidth={2}
                strokeDasharray="6 4"
              />
              {/* Animated dot */}
              {!reducedMotion && (
                <motion.circle
                  r={4}
                  fill="#3b82f6"
                  initial={{ opacity: 0 }}
                  animate={{
                    cx: [from.x, to.x],
                    cy: [from.y, to.y],
                    opacity: [0, 1, 1, 0],
                  }}
                  transition={{
                    duration: animDuration,
                    repeat: Infinity,
                    ease: 'linear',
                    times: [0, 0.1, 0.9, 1],
                  }}
                />
              )}
              {/* Edge label */}
              <text
                x={(from.x + to.x) / 2}
                y={(from.y + to.y) / 2 - 8}
                textAnchor="middle"
                className="fill-zinc-400 text-[9px]"
              >
                {edge.label}
              </text>
            </g>
          );
        })}

        {/* Financing shortcut arrows */}
        {hasFactoring && (
          <g>
            <line
              x1={520}
              y1={150}
              x2={300}
              y2={60}
              stroke="#ef4444"
              strokeWidth={2.5}
              strokeDasharray="4 2"
              markerEnd="url(#arrowRed)"
            />
            <text x={420} y={90} textAnchor="middle" className="fill-red-500 text-[10px] font-semibold">
              Factoring
            </text>
          </g>
        )}
        {hasRevolving && (
          <g>
            <motion.rect
              x={270}
              y={25}
              width={60}
              height={20}
              rx={4}
              fill="none"
              stroke="#8b5cf6"
              strokeWidth={2}
              animate={reducedMotion ? {} : { strokeDashoffset: [0, 20] }}
              transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
              strokeDasharray="5 5"
            />
            <text x={300} y={39} textAnchor="middle" className="fill-purple-600 text-[9px] font-semibold">
              Revolver
            </text>
          </g>
        )}

        {/* Arrow markers */}
        <defs>
          <marker id="arrowRed" viewBox="0 0 10 10" refX="9" refY="5" markerWidth={6} markerHeight={6} orient="auto">
            <path d="M 0 0 L 10 5 L 0 10 z" fill="#ef4444" />
          </marker>
        </defs>

        {/* Nodes */}
        {NODES.map((node) => {
          const value = getNodeValue(node.id, snapshot);
          const stressed = isStressed(node.id, snapshot);
          const scale = 0.7 + (Math.abs(value) / maxNodeValue) * 0.6;
          const radius = 32 * Math.min(scale, 1.3);

          return (
            <g key={node.id}>
              <motion.circle
                cx={node.x}
                cy={node.y}
                r={radius}
                fill={stressed ? '#fef2f2' : 'white'}
                stroke={stressed ? '#ef4444' : node.color}
                strokeWidth={stressed ? 3 : 2}
                animate={
                  reducedMotion
                    ? {}
                    : stressed
                    ? { scale: [1, 1.05, 1] }
                    : {}
                }
                transition={{
                  duration: 1.5,
                  repeat: Infinity,
                  ease: 'easeInOut',
                }}
              />
              <text
                x={node.x}
                y={node.y - 6}
                textAnchor="middle"
                className={cn(
                  'text-[11px] font-semibold',
                  stressed ? 'fill-red-700' : 'fill-zinc-700'
                )}
              >
                {node.label}
              </text>
              <text
                x={node.x}
                y={node.y + 10}
                textAnchor="middle"
                className={cn(
                  'text-[9px] tabular-nums',
                  stressed ? 'fill-red-500' : 'fill-zinc-500'
                )}
              >
                {formatCurrency(value, true)}
              </text>
            </g>
          );
        })}

        {/* CCC Display */}
        <text x={300} y={225} textAnchor="middle" className="fill-zinc-800 text-sm font-bold">
          CCC: {Math.round(ccc)} days
        </text>
        <text x={300} y={242} textAnchor="middle" className="fill-zinc-500 text-[10px]">
          DSO {Math.round(snapshot.metrics.ccc > 0 ? snapshot.metrics.ccc : 0)} cycle
        </text>
      </svg>
    </div>
  );
}
