import Link from 'next/link';
import { Card, CardHeader, CardContent } from '@/components/ui/card';
import {
  ArrowLeft,
  RefreshCw,
  Landmark,
  FileText,
  Banknote,
  TrendingDown,
  BarChart3,
  Link2,
} from 'lucide-react';

const sections = [
  { id: 'cash-conversion-cycle', label: 'Cash Conversion Cycle', icon: RefreshCw },
  { id: 'working-capital', label: 'Working Capital Management', icon: Landmark },
  { id: 'financial-statements', label: 'The Three Financial Statements', icon: FileText },
  { id: 'financing-instruments', label: 'Financing Instruments', icon: Banknote },
  { id: 'economic-scenarios', label: 'Economic Scenarios & Sensitivity', icon: TrendingDown },
  { id: 'key-metrics', label: 'Key Metrics & Ratios', icon: BarChart3 },
  { id: 'connecting-the-dots', label: 'Connecting the Dots', icon: Link2 },
];

function Formula({ children }: { children: React.ReactNode }) {
  return (
    <div className="my-3 rounded-lg bg-zinc-100 px-4 py-3 font-mono text-sm text-zinc-800">
      {children}
    </div>
  );
}

function Highlight({
  children,
  color,
}: {
  children: React.ReactNode;
  color: 'blue' | 'amber' | 'emerald' | 'red';
}) {
  const colors = {
    blue: 'bg-blue-50 text-blue-800 border-blue-200',
    amber: 'bg-amber-50 text-amber-800 border-amber-200',
    emerald: 'bg-emerald-50 text-emerald-800 border-emerald-200',
    red: 'bg-red-50 text-red-800 border-red-200',
  };
  return (
    <span className={`inline rounded border px-1.5 py-0.5 text-sm font-medium ${colors[color]}`}>
      {children}
    </span>
  );
}

function SectionHeading({
  id,
  icon: Icon,
  number,
  title,
}: {
  id: string;
  icon: React.ComponentType<{ className?: string }>;
  number: number;
  title: string;
}) {
  return (
    <h2 id={id} className="mb-4 flex items-center gap-3 scroll-mt-20 text-2xl font-bold text-zinc-900">
      <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-600 text-white">
        <Icon className="h-5 w-5" />
      </span>
      <span>
        <span className="text-blue-600">{number}.</span> {title}
      </span>
    </h2>
  );
}

export default function TheoryPage() {
  return (
    <div className="min-h-screen bg-zinc-50">
      {/* Header */}
      <header className="sticky top-0 z-30 border-b border-zinc-200 bg-white/80 backdrop-blur-sm">
        <div className="mx-auto max-w-4xl px-4 py-3">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-xl font-bold text-zinc-900">
                Financial Theory Reference
              </h1>
              <p className="text-sm text-zinc-500">
                Core concepts behind the SME Cash Flow Simulator
              </p>
            </div>
            <Link
              href="/simulator"
              className="flex items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-600 hover:bg-zinc-50 transition-colors"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Simulator
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-4xl px-4 py-8">
        {/* Table of Contents */}
        <Card className="mb-8">
          <CardHeader>
            <h2 className="text-lg font-semibold text-zinc-900">Table of Contents</h2>
          </CardHeader>
          <CardContent>
            <nav className="grid gap-2 sm:grid-cols-2">
              {sections.map((s, i) => {
                const Icon = s.icon;
                return (
                  <a
                    key={s.id}
                    href={`#${s.id}`}
                    className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-zinc-700 hover:bg-zinc-50 transition-colors"
                  >
                    <Icon className="h-4 w-4 text-blue-600 shrink-0" />
                    <span>
                      <span className="font-semibold text-blue-600">{i + 1}.</span> {s.label}
                    </span>
                  </a>
                );
              })}
            </nav>
          </CardContent>
        </Card>

        {/* Section 1: Cash Conversion Cycle */}
        <Card className="mb-8">
          <CardContent className="pt-6">
            <SectionHeading id="cash-conversion-cycle" icon={RefreshCw} number={1} title="The Cash Conversion Cycle" />

            <p className="mb-4 text-zinc-700 leading-relaxed">
              The <strong>Cash Conversion Cycle (CCC)</strong> measures how many days it takes a company to convert its
              investments in inventory and other resources into cash flows from sales. It is the single most important
              metric for understanding an SME&apos;s short-term liquidity.
            </p>

            <Formula>CCC = DSO + DIO − DPO</Formula>

            <div className="mb-6 space-y-3">
              <div className="rounded-lg border border-blue-100 bg-blue-50/50 p-4">
                <p className="font-semibold text-blue-800">DSO — Days Sales Outstanding</p>
                <p className="mt-1 text-sm text-blue-700">
                  How many days, on average, it takes to collect payment from customers after a sale.
                  Higher DSO means more cash is tied up in <Highlight color="blue">Accounts Receivable</Highlight>.
                </p>
              </div>
              <div className="rounded-lg border border-blue-100 bg-blue-50/50 p-4">
                <p className="font-semibold text-blue-800">DIO — Days Inventory Outstanding</p>
                <p className="mt-1 text-sm text-blue-700">
                  How many days inventory sits in stock before being sold.
                  Higher DIO means more cash is locked in <Highlight color="blue">Inventory</Highlight>.
                </p>
              </div>
              <div className="rounded-lg border border-amber-100 bg-amber-50/50 p-4">
                <p className="font-semibold text-amber-800">DPO — Days Payable Outstanding</p>
                <p className="mt-1 text-sm text-amber-700">
                  How many days the company takes to pay its suppliers.
                  Higher DPO means more free financing from <Highlight color="amber">Accounts Payable</Highlight> — cash stays in your pocket longer.
                </p>
              </div>
            </div>

            <h3 className="mb-2 text-lg font-semibold text-zinc-800">Why Shorter is Better</h3>
            <p className="mb-4 text-zinc-700 leading-relaxed">
              A shorter CCC means the company recovers cash faster, reducing the need for external financing.
              A <strong>negative</strong> CCC (like some retailers) means you collect from customers before you pay suppliers — the business
              finances itself.
            </p>

            <h3 className="mb-2 text-lg font-semibold text-zinc-800">Worked Example</h3>
            <div className="rounded-lg border border-zinc-200 bg-zinc-50 p-4">
              <p className="mb-2 text-sm text-zinc-700">
                <strong>TechStartup SaaS Ltd.</strong> has DSO = 45 days, DIO = 0 days (digital product), DPO = 30 days.
              </p>
              <Formula>CCC = 45 + 0 − 30 = 15 days</Formula>
              <p className="text-sm text-zinc-600">
                This means from the moment a sale is made, it takes 15 days net to convert it into actual cash.
                If monthly revenue is €100k, roughly €50k is always &quot;in transit&quot; as working capital.
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Section 2: Working Capital Management */}
        <Card className="mb-8">
          <CardContent className="pt-6">
            <SectionHeading id="working-capital" icon={Landmark} number={2} title="Working Capital Management" />

            <p className="mb-4 text-zinc-700 leading-relaxed">
              <strong>Working capital</strong> is the difference between a company&apos;s current assets and current liabilities.
              It represents the operating liquidity available to run day-to-day business.
            </p>

            <Formula>Working Capital = Current Assets − Current Liabilities</Formula>

            <div className="mb-6 grid gap-4 sm:grid-cols-2">
              <div className="rounded-lg border border-blue-200 bg-blue-50 p-4">
                <p className="mb-2 font-semibold text-blue-800">Current Assets</p>
                <ul className="space-y-1 text-sm text-blue-700">
                  <li>• <Highlight color="blue">Cash & equivalents</Highlight></li>
                  <li>• <Highlight color="blue">Accounts receivable</Highlight></li>
                  <li>• <Highlight color="blue">Inventory</Highlight></li>
                  <li>• Prepaid expenses</li>
                </ul>
              </div>
              <div className="rounded-lg border border-amber-200 bg-amber-50 p-4">
                <p className="mb-2 font-semibold text-amber-800">Current Liabilities</p>
                <ul className="space-y-1 text-sm text-amber-700">
                  <li>• <Highlight color="amber">Accounts payable</Highlight></li>
                  <li>• <Highlight color="amber">Short-term debt</Highlight></li>
                  <li>• <Highlight color="amber">Accrued expenses</Highlight></li>
                  <li>• Tax payable</li>
                </ul>
              </div>
            </div>

            <h3 className="mb-2 text-lg font-semibold text-zinc-800">The Profitable-But-Insolvent Paradox</h3>
            <p className="mb-4 text-zinc-700 leading-relaxed">
              A company can be <strong>profitable on paper</strong> yet run out of cash. This happens because revenue is
              recorded at the time of sale (accrual accounting), but cash arrives later. If a company grows rapidly,
              it must finance larger inventories and receivables before collecting. Many fast-growing SMEs fail not because
              they lack customers, but because they lack <em>cash</em>.
            </p>

            <div className="rounded-lg border border-red-200 bg-red-50 p-4">
              <p className="font-semibold text-red-800">Key Insight</p>
              <p className="mt-1 text-sm text-red-700">
                Growth consumes working capital. Every euro of new revenue requires financing the gap between
                when you pay for inputs and when you collect from customers. The faster you grow, the more cash you burn
                — even if every sale is profitable.
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Section 3: The Three Financial Statements */}
        <Card className="mb-8">
          <CardContent className="pt-6">
            <SectionHeading id="financial-statements" icon={FileText} number={3} title="The Three Financial Statements" />

            <p className="mb-6 text-zinc-700 leading-relaxed">
              Every business is described by three interconnected financial statements. Understanding how they relate
              is essential for interpreting the simulator&apos;s outputs.
            </p>

            <div className="mb-6 space-y-4">
              <div className="rounded-lg border border-zinc-200 p-4">
                <h4 className="mb-2 text-lg font-semibold text-zinc-800">Profit & Loss Statement (Income Statement)</h4>
                <p className="mb-2 text-sm text-zinc-600">
                  <em>Measures performance over a period (e.g., one month)</em>
                </p>
                <p className="text-zinc-700 leading-relaxed">
                  Shows <strong>revenue</strong>, <strong>costs of goods sold (COGS)</strong>, <strong>operating expenses</strong>,
                  and the resulting <strong>net income</strong>. Uses <strong>accrual accounting</strong> — revenue is recorded
                  when earned (not when cash arrives) and expenses when incurred (not when paid).
                </p>
                <Formula>Net Income = Revenue − COGS − OpEx − Interest − Tax</Formula>
              </div>

              <div className="rounded-lg border border-zinc-200 p-4">
                <h4 className="mb-2 text-lg font-semibold text-zinc-800">Cash Flow Statement</h4>
                <p className="mb-2 text-sm text-zinc-600">
                  <em>Tracks actual cash movements over a period</em>
                </p>
                <p className="text-zinc-700 leading-relaxed">
                  Reconciles net income to actual cash by adjusting for non-cash items and changes in working capital.
                  Split into three sections:
                </p>
                <ul className="mt-2 space-y-1 text-sm text-zinc-700">
                  <li><strong>Operating:</strong> Cash from core business (net income ± working capital changes)</li>
                  <li><strong>Investing:</strong> Cash spent on or received from long-term assets (CapEx, asset sales)</li>
                  <li><strong>Financing:</strong> Cash from debt, equity, or repayments</li>
                </ul>
              </div>

              <div className="rounded-lg border border-zinc-200 p-4">
                <h4 className="mb-2 text-lg font-semibold text-zinc-800">Balance Sheet</h4>
                <p className="mb-2 text-sm text-zinc-600">
                  <em>A snapshot at a point in time</em>
                </p>
                <p className="text-zinc-700 leading-relaxed">
                  Shows what the company <strong>owns</strong> (assets), what it <strong>owes</strong> (liabilities),
                  and the residual <strong>equity</strong> belonging to owners. The fundamental identity always holds:
                </p>
                <Formula>Assets = Liabilities + Equity</Formula>
                <div className="mt-3 grid gap-3 sm:grid-cols-3">
                  <div className="rounded border border-blue-200 bg-blue-50 p-2 text-center text-sm font-medium text-blue-800">
                    Assets
                  </div>
                  <div className="rounded border border-amber-200 bg-amber-50 p-2 text-center text-sm font-medium text-amber-800">
                    Liabilities
                  </div>
                  <div className="rounded border border-emerald-200 bg-emerald-50 p-2 text-center text-sm font-medium text-emerald-800">
                    Equity
                  </div>
                </div>
              </div>
            </div>

            <h3 className="mb-2 text-lg font-semibold text-zinc-800">How They Connect</h3>
            <p className="text-zinc-700 leading-relaxed">
              Net income from the P&L flows into <Highlight color="emerald">retained earnings</Highlight> on the balance sheet.
              The cash flow statement explains why cash on the balance sheet changed between two periods. Together, these three
              statements provide a complete picture: profitability (P&L), liquidity (Cash Flow), and solvency (Balance Sheet).
            </p>
          </CardContent>
        </Card>

        {/* Section 4: Financing Instruments */}
        <Card className="mb-8">
          <CardContent className="pt-6">
            <SectionHeading id="financing-instruments" icon={Banknote} number={4} title="Financing Instruments" />

            <p className="mb-6 text-zinc-700 leading-relaxed">
              When operating cash flow isn&apos;t enough to cover working capital needs, SMEs turn to external financing.
              Each instrument has different costs, risks, and use cases.
            </p>

            {/* Equity */}
            <h3 className="mb-3 text-lg font-semibold text-emerald-800">Equity Financing</h3>
            <div className="mb-6 space-y-3">
              <div className="rounded-lg border border-emerald-200 bg-emerald-50/50 p-4">
                <p className="font-semibold text-emerald-800">Equity Injection</p>
                <p className="mt-1 text-sm text-zinc-700">
                  Owners or investors put fresh capital into the business. No repayment required, but dilutes ownership.
                </p>
                <p className="mt-2 text-xs text-zinc-500">
                  <strong>When to use:</strong> Early-stage funding, recapitalizing a distressed business, funding major expansion.
                  <br />
                  <strong>Trade-off:</strong> No interest cost, but permanent loss of ownership share and future profits.
                </p>
              </div>
            </div>

            {/* Debt */}
            <h3 className="mb-3 text-lg font-semibold text-amber-800">Debt Financing</h3>
            <div className="mb-6 space-y-3">
              <div className="rounded-lg border border-amber-200 bg-amber-50/50 p-4">
                <p className="font-semibold text-amber-800">Bank Loan</p>
                <p className="mt-1 text-sm text-zinc-700">
                  A fixed sum borrowed at an agreed interest rate, repaid in installments over a set term.
                </p>
                <p className="mt-2 text-xs text-zinc-500">
                  <strong>When to use:</strong> Known, one-time capital needs (equipment, expansion).
                  <br />
                  <strong>Trade-off:</strong> Fixed repayment schedule regardless of business performance. Often requires collateral.
                </p>
              </div>
              <div className="rounded-lg border border-amber-200 bg-amber-50/50 p-4">
                <p className="font-semibold text-amber-800">Revolving Credit Facility</p>
                <p className="mt-1 text-sm text-zinc-700">
                  A flexible credit line you draw from as needed and repay when cash is available — like a corporate credit card.
                </p>
                <p className="mt-2 text-xs text-zinc-500">
                  <strong>When to use:</strong> Smoothing seasonal cash flow gaps, bridging timing mismatches.
                  <br />
                  <strong>Trade-off:</strong> Higher interest rate than term loans. Commitment fees on unused balance.
                </p>
              </div>
              <div className="rounded-lg border border-amber-200 bg-amber-50/50 p-4">
                <p className="font-semibold text-amber-800">Convertible Note</p>
                <p className="mt-1 text-sm text-zinc-700">
                  A loan that converts into equity at a future financing round, typically at a discount.
                </p>
                <p className="mt-2 text-xs text-zinc-500">
                  <strong>When to use:</strong> Bridge financing between funding rounds for startups.
                  <br />
                  <strong>Trade-off:</strong> Defers valuation discussion but may dilute more than a direct equity round.
                </p>
              </div>
            </div>

            {/* Asset-Based */}
            <h3 className="mb-3 text-lg font-semibold text-blue-800">Asset-Based Financing</h3>
            <div className="mb-6 space-y-3">
              <div className="rounded-lg border border-blue-200 bg-blue-50/50 p-4">
                <p className="font-semibold text-blue-800">Invoice Factoring</p>
                <p className="mt-1 text-sm text-zinc-700">
                  Sell your unpaid invoices to a factor at a discount (typically 1–5%) to receive immediate cash.
                </p>
                <p className="mt-2 text-xs text-zinc-500">
                  <strong>When to use:</strong> High DSO with creditworthy customers. Need to accelerate cash collection.
                  <br />
                  <strong>Trade-off:</strong> Reduces effective margin. Customers may learn you factor their invoices.
                </p>
              </div>
              <div className="rounded-lg border border-blue-200 bg-blue-50/50 p-4">
                <p className="font-semibold text-blue-800">Leasing</p>
                <p className="mt-1 text-sm text-zinc-700">
                  Instead of buying equipment outright, lease it — spreading the cost into monthly payments.
                </p>
                <p className="mt-2 text-xs text-zinc-500">
                  <strong>When to use:</strong> Expensive equipment needed for operations. Preserving cash for working capital.
                  <br />
                  <strong>Trade-off:</strong> Higher total cost than buying. You don&apos;t own the asset (operating lease).
                </p>
              </div>
              <div className="rounded-lg border border-blue-200 bg-blue-50/50 p-4">
                <p className="font-semibold text-blue-800">Trade Finance</p>
                <p className="mt-1 text-sm text-zinc-700">
                  Bank-intermediated instruments (letters of credit, guarantees) that facilitate international trade
                  by reducing counterparty risk.
                </p>
                <p className="mt-2 text-xs text-zinc-500">
                  <strong>When to use:</strong> International supply chains where trust between buyer and seller is limited.
                  <br />
                  <strong>Trade-off:</strong> Bank fees and documentation complexity. Requires established banking relationship.
                </p>
              </div>
            </div>

            {/* Other */}
            <h3 className="mb-3 text-lg font-semibold text-zinc-800">Other Sources</h3>
            <div className="space-y-3">
              <div className="rounded-lg border border-zinc-200 bg-zinc-50 p-4">
                <p className="font-semibold text-zinc-800">Government Grants & Subsidies</p>
                <p className="mt-1 text-sm text-zinc-700">
                  Non-repayable funding from government programs, typically for innovation, employment, or regional development.
                </p>
                <p className="mt-2 text-xs text-zinc-500">
                  <strong>When to use:</strong> R&D projects, sustainability initiatives, hiring programs.
                  <br />
                  <strong>Trade-off:</strong> Lengthy application process. Compliance and reporting requirements. Uncertain timing.
                </p>
              </div>
              <div className="rounded-lg border border-zinc-200 bg-zinc-50 p-4">
                <p className="font-semibold text-zinc-800">Extended Supplier Terms</p>
                <p className="mt-1 text-sm text-zinc-700">
                  Negotiating longer payment terms (e.g., net-60 instead of net-30) with suppliers to keep cash longer.
                </p>
                <p className="mt-2 text-xs text-zinc-500">
                  <strong>When to use:</strong> Strong supplier relationships. When you have negotiating leverage.
                  <br />
                  <strong>Trade-off:</strong> May lose early-payment discounts. Risk straining supplier relationship.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Section 5: Economic Scenarios & Sensitivity */}
        <Card className="mb-8">
          <CardContent className="pt-6">
            <SectionHeading id="economic-scenarios" icon={TrendingDown} number={5} title="Economic Scenarios & Sensitivity" />

            <p className="mb-6 text-zinc-700 leading-relaxed">
              Cash flow is highly sensitive to external conditions. The simulator lets you toggle scenarios to see
              how shocks propagate through the cash cycle.
            </p>

            <div className="space-y-4">
              <div className="rounded-lg border border-zinc-200 p-4">
                <h4 className="font-semibold text-zinc-800">Revenue Shock</h4>
                <p className="mt-1 text-sm text-zinc-700">
                  A sudden drop in sales (e.g., −20%) reduces operating cash inflows. Because many costs are fixed
                  in the short term, the cash impact is amplified — a 20% revenue drop can mean a 50%+ drop in free cash flow.
                </p>
              </div>
              <div className="rounded-lg border border-zinc-200 p-4">
                <h4 className="font-semibold text-zinc-800">Late Payments</h4>
                <p className="mt-1 text-sm text-zinc-700">
                  When customers pay slowly, DSO rises. This doesn&apos;t affect reported revenue (accrual) but directly
                  reduces operating cash flow. The gap must be financed — often by drawing on credit lines.
                </p>
              </div>
              <div className="rounded-lg border border-zinc-200 p-4">
                <h4 className="font-semibold text-zinc-800">Supply Chain Disruption</h4>
                <p className="mt-1 text-sm text-zinc-700">
                  Disruptions force companies to hold more safety stock (higher DIO) or accept worse supplier terms (lower DPO).
                  Both increase the cash conversion cycle and working capital needs.
                </p>
              </div>
              <div className="rounded-lg border border-zinc-200 p-4">
                <h4 className="font-semibold text-zinc-800">Interest Rate Increase</h4>
                <p className="mt-1 text-sm text-zinc-700">
                  Higher rates increase the cost of all variable-rate debt (revolving credit, bank loans with floating rates).
                  This compresses free cash flow and makes new financing more expensive — precisely when you may need it most.
                </p>
              </div>
              <div className="rounded-lg border border-zinc-200 p-4">
                <h4 className="font-semibold text-zinc-800">Seasonality</h4>
                <p className="mt-1 text-sm text-zinc-700">
                  Many businesses have uneven revenue across the year. Costs (rent, salaries) are constant, but income peaks
                  and troughs. Working capital facilities must be sized for the worst month, not the average.
                </p>
              </div>
              <div className="rounded-lg border border-zinc-200 p-4">
                <h4 className="font-semibold text-zinc-800">Rapid Expansion</h4>
                <p className="mt-1 text-sm text-zinc-700">
                  Growth is the most counterintuitive cash drain. Expanding means buying more inventory, hiring ahead of revenue,
                  and extending credit to new customers — all before the cash returns. Many successful businesses fail during
                  their fastest growth phase.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Section 6: Key Metrics & Ratios */}
        <Card className="mb-8">
          <CardContent className="pt-6">
            <SectionHeading id="key-metrics" icon={BarChart3} number={6} title="Key Metrics & Ratios" />

            <p className="mb-6 text-zinc-700 leading-relaxed">
              These ratios help assess whether a company has enough cash to operate, grow, and survive downturns.
            </p>

            <div className="space-y-6">
              <div>
                <h4 className="mb-1 font-semibold text-zinc-800">Free Cash Flow (FCF)</h4>
                <Formula>FCF = Operating Cash Flow − Capital Expenditures</Formula>
                <p className="text-sm text-zinc-700">
                  The cash available after maintaining/expanding the asset base. Positive FCF means the business generates
                  surplus cash; negative FCF means it must rely on financing.
                </p>
                <div className="mt-2 flex gap-2">
                  <span className="rounded bg-emerald-100 px-2 py-0.5 text-xs font-medium text-emerald-800">Good: Positive & growing</span>
                  <span className="rounded bg-red-100 px-2 py-0.5 text-xs font-medium text-red-800">Bad: Persistently negative</span>
                </div>
              </div>

              <div>
                <h4 className="mb-1 font-semibold text-zinc-800">Current Ratio</h4>
                <Formula>Current Ratio = Current Assets ÷ Current Liabilities</Formula>
                <p className="text-sm text-zinc-700">
                  Measures short-term solvency. Can the company pay its bills due within 12 months?
                </p>
                <div className="mt-2 flex gap-2">
                  <span className="rounded bg-emerald-100 px-2 py-0.5 text-xs font-medium text-emerald-800">Good: 1.5 – 2.0</span>
                  <span className="rounded bg-amber-100 px-2 py-0.5 text-xs font-medium text-amber-800">Caution: 1.0 – 1.2</span>
                  <span className="rounded bg-red-100 px-2 py-0.5 text-xs font-medium text-red-800">Danger: Below 1.0</span>
                </div>
              </div>

              <div>
                <h4 className="mb-1 font-semibold text-zinc-800">Debt-to-Equity Ratio</h4>
                <Formula>D/E = Total Liabilities ÷ Total Equity</Formula>
                <p className="text-sm text-zinc-700">
                  Shows financial leverage. Higher ratios mean more reliance on borrowed money. For SMEs, high leverage
                  amplifies both returns and risk.
                </p>
                <div className="mt-2 flex gap-2">
                  <span className="rounded bg-emerald-100 px-2 py-0.5 text-xs font-medium text-emerald-800">Good: Below 1.5</span>
                  <span className="rounded bg-amber-100 px-2 py-0.5 text-xs font-medium text-amber-800">Caution: 1.5 – 3.0</span>
                  <span className="rounded bg-red-100 px-2 py-0.5 text-xs font-medium text-red-800">Danger: Above 3.0</span>
                </div>
              </div>

              <div>
                <h4 className="mb-1 font-semibold text-zinc-800">Cash Runway</h4>
                <Formula>Runway (months) = Cash Balance ÷ Monthly Cash Burn</Formula>
                <p className="text-sm text-zinc-700">
                  How many months can the company survive at its current burn rate before running out of cash?
                  Critical for startups and companies in turnaround situations.
                </p>
                <div className="mt-2 flex gap-2">
                  <span className="rounded bg-emerald-100 px-2 py-0.5 text-xs font-medium text-emerald-800">Good: 12+ months</span>
                  <span className="rounded bg-amber-100 px-2 py-0.5 text-xs font-medium text-amber-800">Caution: 6 – 12 months</span>
                  <span className="rounded bg-red-100 px-2 py-0.5 text-xs font-medium text-red-800">Danger: Below 3 months</span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Section 7: Connecting the Dots */}
        <Card className="mb-8">
          <CardContent className="pt-6">
            <SectionHeading id="connecting-the-dots" icon={Link2} number={7} title="Connecting the Dots" />

            <p className="mb-4 text-zinc-700 leading-relaxed">
              Financial metrics don&apos;t exist in isolation — they form a chain reaction. Understanding this cascade
              is the key to mastering cash flow management.
            </p>

            <h3 className="mb-3 text-lg font-semibold text-zinc-800">The Chain Reaction</h3>
            <p className="mb-4 text-sm text-zinc-600">
              Follow what happens when DSO increases by 15 days (customers pay slower):
            </p>

            <div className="mb-6 space-y-2">
              {[
                { step: 1, color: 'blue' as const, text: 'DSO increases → Accounts Receivable grows (more cash stuck in unpaid invoices)' },
                { step: 2, color: 'blue' as const, text: 'Higher AR → Working Capital requirement increases' },
                { step: 3, color: 'amber' as const, text: 'More working capital needed → Operating Cash Flow decreases (same profit, less cash)' },
                { step: 4, color: 'amber' as const, text: 'Lower operating cash → Cash position on balance sheet drops' },
                { step: 5, color: 'red' as const, text: 'Falling cash → May trigger credit facility draw or breach loan covenants' },
                { step: 6, color: 'red' as const, text: 'If unaddressed → Cash runway shrinks, solvency risk rises' },
              ].map((item) => (
                <div key={item.step} className="flex items-start gap-3 rounded-lg border border-zinc-200 bg-white p-3">
                  <span className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-sm font-bold text-white ${
                    item.color === 'blue' ? 'bg-blue-600' : item.color === 'amber' ? 'bg-amber-500' : 'bg-red-500'
                  }`}>
                    {item.step}
                  </span>
                  <p className="text-sm text-zinc-700 pt-0.5">{item.text}</p>
                </div>
              ))}
            </div>

            <h3 className="mb-3 text-lg font-semibold text-zinc-800">The Mental Model</h3>
            <p className="mb-4 text-zinc-700 leading-relaxed">
              Think of the company as a system of connected pools. Cash flows from customers (AR) through the business
              (inventory, operations) and out to suppliers (AP) and creditors (debt). The CCC measures how long cash takes
              to complete this loop. Every management decision either speeds up or slows down this cycle.
            </p>

            <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-4">
              <p className="font-semibold text-emerald-800">The Ultimate Goal</p>
              <p className="mt-1 text-sm text-emerald-700">
                Match or exceed the speed at which cash leaves the business with the speed at which it returns.
                When outflows consistently exceed inflows — regardless of profitability — the company is on a path to insolvency.
                The simulator helps you see this dynamic in real time and experiment with solutions.
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Back to top */}
        <div className="pb-8 text-center">
          <a
            href="#"
            className="text-sm text-zinc-400 hover:text-zinc-600 transition-colors"
          >
            ↑ Back to top
          </a>
        </div>
      </main>
    </div>
  );
}
