'use client';

import { FinancingInstrument } from '@/lib/types';
import { Switch } from '@/components/ui/switch';
import { Slider } from '@/components/ui/slider';
import { Tooltip } from '@/components/ui/tooltip';
import { cn, formatCurrency, formatPercent } from '@/lib/utils';
import { Info, ChevronDown } from 'lucide-react';
import * as Accordion from '@radix-ui/react-accordion';

const instrumentDescriptions: Record<string, string> = {
  'equity-injection': 'Owner or investor puts cash into the business in exchange for equity shares.',
  'bank-loan': 'Fixed-term borrowing with regular principal + interest repayments.',
  'revolving-credit': 'Flexible credit line that auto-draws when cash is negative and repays when positive.',
  'factoring': 'Sell receivables at a discount to get cash immediately instead of waiting for customer payment.',
  'supplier-terms': 'Negotiate longer payment terms with suppliers, extending DPO days.',
  'leasing': 'Lease equipment instead of buying outright. Fixed monthly payments over the term.',
  'convertible-note': 'Short-term debt that may convert to equity. Interest accrues.',
  'government-grant': 'Non-dilutive cash from a government program. No repayment required.',
  'trade-finance': 'Bank finances import/export transactions. Covers a portion of trade costs.',
};

interface FinancingPanelProps {
  instruments: FinancingInstrument[];
  onUpdate: (index: number, instrument: FinancingInstrument) => void;
}

export function FinancingPanel({ instruments, onUpdate }: FinancingPanelProps) {
  return (
    <div className="space-y-1.5">
      <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-500">
        Financing Instruments
      </h3>
      <Accordion.Root type="multiple" className="space-y-1">
        {instruments.map((inst, idx) => (
          <FinancingCard
            key={inst.id}
            instrument={inst}
            onUpdate={(updated) => onUpdate(idx, updated)}
          />
        ))}
      </Accordion.Root>
    </div>
  );
}

function FinancingCard({
  instrument,
  onUpdate,
}: {
  instrument: FinancingInstrument;
  onUpdate: (inst: FinancingInstrument) => void;
}) {
  const desc = instrumentDescriptions[instrument.kind] || '';

  return (
    <Accordion.Item value={instrument.id} className="rounded-lg border border-zinc-200 overflow-hidden">
      <div className="flex items-center gap-2 px-3 py-2 bg-white">
        <Switch
          checked={instrument.enabled}
          onCheckedChange={(enabled) => onUpdate({ ...instrument, enabled })}
        />
        <Accordion.Trigger className="flex flex-1 items-center gap-2 text-sm font-medium text-zinc-700 [&[data-state=open]>svg]:rotate-180">
          <span className="flex-1 text-left">{instrument.name}</span>
          <Tooltip content={desc} side="right">
            <span className="text-zinc-400">
              <Info className="h-3.5 w-3.5" />
            </span>
          </Tooltip>
          <ChevronDown className="h-3.5 w-3.5 text-zinc-400 transition-transform duration-200" />
        </Accordion.Trigger>
      </div>
      <Accordion.Content className={cn(
        'overflow-hidden transition-all data-[state=open]:animate-accordion-down data-[state=closed]:animate-accordion-up',
        !instrument.enabled && 'opacity-50 pointer-events-none'
      )}>
        <div className="border-t border-zinc-100 px-3 py-3 bg-zinc-50/50 space-y-3">
          <InstrumentControls instrument={instrument} onUpdate={onUpdate} />
        </div>
      </Accordion.Content>
    </Accordion.Item>
  );
}

function InstrumentControls({
  instrument,
  onUpdate,
}: {
  instrument: FinancingInstrument;
  onUpdate: (inst: FinancingInstrument) => void;
}) {
  switch (instrument.kind) {
    case 'equity-injection':
      return (
        <>
          <Slider
            label="Amount"
            value={instrument.amount}
            onValueChange={(v) => onUpdate({ ...instrument, amount: v })}
            min={50000}
            max={2000000}
            step={50000}
            formatValue={(v) => formatCurrency(v, true)}
          />
          <Slider
            label="Month"
            value={instrument.month}
            onValueChange={(v) => onUpdate({ ...instrument, month: v })}
            min={1}
            max={12}
            step={1}
            formatValue={(v) => `Month ${v}`}
          />
        </>
      );
    case 'bank-loan':
      return (
        <>
          <Slider
            label="Principal"
            value={instrument.principal}
            onValueChange={(v) => onUpdate({ ...instrument, principal: v })}
            min={50000}
            max={2000000}
            step={50000}
            formatValue={(v) => formatCurrency(v, true)}
          />
          <Slider
            label="Annual Rate"
            value={instrument.annualRate}
            onValueChange={(v) => onUpdate({ ...instrument, annualRate: v })}
            min={0.02}
            max={0.15}
            step={0.005}
            formatValue={formatPercent}
          />
          <Slider
            label="Term"
            value={instrument.termMonths}
            onValueChange={(v) => onUpdate({ ...instrument, termMonths: v })}
            min={6}
            max={60}
            step={6}
            formatValue={(v) => `${v} months`}
          />
        </>
      );
    case 'revolving-credit':
      return (
        <>
          <Slider
            label="Credit Limit"
            value={instrument.limit}
            onValueChange={(v) => onUpdate({ ...instrument, limit: v })}
            min={50000}
            max={1000000}
            step={25000}
            formatValue={(v) => formatCurrency(v, true)}
          />
          <Slider
            label="Annual Rate"
            value={instrument.annualRate}
            onValueChange={(v) => onUpdate({ ...instrument, annualRate: v })}
            min={0.04}
            max={0.18}
            step={0.005}
            formatValue={formatPercent}
          />
        </>
      );
    case 'factoring':
      return (
        <>
          <Slider
            label="Advance Rate"
            value={instrument.advanceRate}
            onValueChange={(v) => onUpdate({ ...instrument, advanceRate: v })}
            min={0.7}
            max={0.95}
            step={0.05}
            formatValue={formatPercent}
          />
          <Slider
            label="Fee"
            value={instrument.feePercent}
            onValueChange={(v) => onUpdate({ ...instrument, feePercent: v })}
            min={0.01}
            max={0.08}
            step={0.005}
            formatValue={formatPercent}
          />
          <Slider
            label="% Receivables Factored"
            value={instrument.percentReceivables}
            onValueChange={(v) => onUpdate({ ...instrument, percentReceivables: v })}
            min={0.1}
            max={1.0}
            step={0.1}
            formatValue={formatPercent}
          />
        </>
      );
    case 'supplier-terms':
      return (
        <>
          <Slider
            label="DPO Extension"
            value={instrument.dpoExtensionDays}
            onValueChange={(v) => onUpdate({ ...instrument, dpoExtensionDays: v })}
            min={5}
            max={45}
            step={5}
            formatValue={(v) => `+${v} days`}
          />
          <Slider
            label="Discount Lost"
            value={instrument.earlyPaymentDiscount}
            onValueChange={(v) => onUpdate({ ...instrument, earlyPaymentDiscount: v })}
            min={0}
            max={0.05}
            step={0.005}
            formatValue={formatPercent}
          />
        </>
      );
    case 'leasing':
      return (
        <>
          <Slider
            label="Asset Value"
            value={instrument.assetValue}
            onValueChange={(v) => onUpdate({ ...instrument, assetValue: v })}
            min={25000}
            max={500000}
            step={25000}
            formatValue={(v) => formatCurrency(v, true)}
          />
          <Slider
            label="Monthly Payment"
            value={instrument.monthlyPayment}
            onValueChange={(v) => onUpdate({ ...instrument, monthlyPayment: v })}
            min={500}
            max={15000}
            step={500}
            formatValue={(v) => formatCurrency(v, true)}
          />
        </>
      );
    case 'convertible-note':
      return (
        <>
          <Slider
            label="Principal"
            value={instrument.principal}
            onValueChange={(v) => onUpdate({ ...instrument, principal: v })}
            min={50000}
            max={1000000}
            step={50000}
            formatValue={(v) => formatCurrency(v, true)}
          />
          <Slider
            label="Annual Rate"
            value={instrument.annualRate}
            onValueChange={(v) => onUpdate({ ...instrument, annualRate: v })}
            min={0.02}
            max={0.10}
            step={0.005}
            formatValue={formatPercent}
          />
        </>
      );
    case 'government-grant':
      return (
        <>
          <Slider
            label="Amount"
            value={instrument.amount}
            onValueChange={(v) => onUpdate({ ...instrument, amount: v })}
            min={10000}
            max={500000}
            step={10000}
            formatValue={(v) => formatCurrency(v, true)}
          />
          <Slider
            label="Month Received"
            value={instrument.month}
            onValueChange={(v) => onUpdate({ ...instrument, month: v })}
            min={1}
            max={12}
            step={1}
            formatValue={(v) => `Month ${v}`}
          />
        </>
      );
    case 'trade-finance':
      return (
        <>
          <Slider
            label="Facility Amount"
            value={instrument.facilityAmount}
            onValueChange={(v) => onUpdate({ ...instrument, facilityAmount: v })}
            min={50000}
            max={500000}
            step={25000}
            formatValue={(v) => formatCurrency(v, true)}
          />
          <Slider
            label="Annual Rate"
            value={instrument.annualRate}
            onValueChange={(v) => onUpdate({ ...instrument, annualRate: v })}
            min={0.02}
            max={0.10}
            step={0.005}
            formatValue={formatPercent}
          />
          <Slider
            label="Coverage"
            value={instrument.coveragePercent}
            onValueChange={(v) => onUpdate({ ...instrument, coveragePercent: v })}
            min={0.1}
            max={1.0}
            step={0.1}
            formatValue={formatPercent}
          />
        </>
      );
    default:
      return null;
  }
}
