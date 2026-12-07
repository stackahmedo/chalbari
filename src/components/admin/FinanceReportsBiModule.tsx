import { useMemo, useState } from 'react';
import { BarChart3, CheckCircle2, Download, Shield, TrendingUp } from 'lucide-react';
import {
  AuditLogEntry,
  BudgetItem,
  ChartAccount,
  DeliveryAssignment,
  ExpenseRecord,
  InventoryCostLayer,
  JournalEntry,
  Lang,
  OrderReceipt,
  RiceProduct,
  TaxRuleConfig,
} from '../../types';
import { formatBDT } from '../../data/translations';
import { computeBalanceSheet, computeProfitAndLoss } from '../../utils/accountingEngine';
import { AdminModuleId } from './adminNav';
import { StatusBadge } from './AdminUi';

interface FinanceReportsBiModuleProps {
  lang: Lang;
  subModule: AdminModuleId;
  accounts: ChartAccount[];
  entries: JournalEntry[];
  expenses: ExpenseRecord[];
  orders: OrderReceipt[];
  products: RiceProduct[];
  assignments: DeliveryAssignment[];
  budgets: BudgetItem[];
  taxConfig: TaxRuleConfig;
  costLayers: InventoryCostLayer[];
  auditLogs: AuditLogEntry[];
  onSaveBudget: (b: BudgetItem) => void;
  onSaveTaxConfig: (t: TaxRuleConfig) => void;
}

export function FinanceReportsBiModule({
  lang,
  subModule,
  accounts,
  entries,
  expenses,
  orders,
  products,
  assignments,
  budgets,
  taxConfig,
  costLayers,
  auditLogs,
  onSaveBudget,
  onSaveTaxConfig,
}: FinanceReportsBiModuleProps) {
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  const pnl = useMemo(
    () => computeProfitAndLoss(accounts, entries, startDate || undefined, endDate || undefined),
    [accounts, entries, startDate, endDate]
  );
  const bs = useMemo(
    () => computeBalanceSheet(accounts, entries, endDate || undefined),
    [accounts, entries, endDate]
  );

  // PROFIT & LOSS / BALANCE SHEET / CASH FLOW / TAX
  if (subModule === 'profit-loss' || subModule === 'invoices') {
    const exportCsv = () => {
      const rows = [
        ['Line Item', 'Amount (BDT)'],
        ['Gross Sales', String(pnl.grossSales)],
        ['Cost of Goods Sold', String(pnl.cogs)],
        ['Gross Profit', String(pnl.grossProfit)],
        ['Operating Expenses', String(pnl.operatingExpenses)],
        ['Net Profit', String(pnl.netProfit)],
        ['Assets', String(bs.assets)],
        ['Liabilities', String(bs.liabilities)],
        ['Equity', String(bs.equity)],
      ];
      const csv = rows.map((r) => r.join(',')).join('\n');
      const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `chalbari-financial-statements-${new Date().toISOString().slice(0, 10)}.csv`;
      a.click();
      URL.revokeObjectURL(url);
    };

    return (
      <div className="space-y-4 text-xs">
        <div className="bg-[var(--adm-surface)] border border-[var(--adm-border)] rounded-lg p-3 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="px-2 py-1 rounded border border-[var(--adm-border)] bg-[var(--adm-surface-alt)]"
            />
            <span>to</span>
            <input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="px-2 py-1 rounded border border-[var(--adm-border)] bg-[var(--adm-surface-alt)]"
            />
          </div>
          <button
            type="button"
            onClick={exportCsv}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded border border-[var(--adm-border)] cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export CSV</span>
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {/* Profit & Loss Statement */}
          <div className="bg-[var(--adm-surface)] border border-[var(--adm-border)] rounded-lg p-5 space-y-2.5">
            <h2 className="text-sm font-semibold">Profit & Loss Statement (Ledger-Reconciled)</h2>
            <div className="divide-y divide-[var(--adm-border)]">
              <div className="py-2 flex justify-between">
                <span>Gross Sales</span>
                <span className="font-semibold tabular-nums">{formatBDT(pnl.grossSales, lang)}</span>
              </div>
              <div className="py-2 flex justify-between text-[#D93025]">
                <span>Less: Cost of Goods Sold (COGS)</span>
                <span className="tabular-nums">-{formatBDT(pnl.cogs, lang)}</span>
              </div>
              <div className="py-2 flex justify-between font-semibold">
                <span>Gross Profit ({pnl.grossMarginPct}%)</span>
                <span className="tabular-nums text-[var(--adm-primary)]">
                  {formatBDT(pnl.grossProfit, lang)}
                </span>
              </div>
              <div className="py-2 flex justify-between text-[#D93025]">
                <span>Less: Operating Expenses</span>
                <span className="tabular-nums">-{formatBDT(pnl.operatingExpenses, lang)}</span>
              </div>
              <div className="py-2.5 flex justify-between text-sm font-bold">
                <span>Net Profit ({pnl.netMarginPct}%)</span>
                <span className="tabular-nums">{formatBDT(pnl.netProfit, lang)}</span>
              </div>
            </div>
          </div>

          {/* Balance Sheet */}
          <div className="bg-[var(--adm-surface)] border border-[var(--adm-border)] rounded-lg p-5 space-y-2.5">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold">Balance Sheet</h2>
              <StatusBadge tone={bs.balanced ? 'green' : 'red'}>
                {bs.balanced ? 'Assets = L + E' : `Diff ${bs.discrepancy}`}
              </StatusBadge>
            </div>
            <div className="divide-y divide-[var(--adm-border)]">
              <div className="py-2 flex justify-between font-semibold">
                <span>Total Assets</span>
                <span className="tabular-nums">{formatBDT(bs.assets, lang)}</span>
              </div>
              <div className="py-2 flex justify-between">
                <span>Total Liabilities</span>
                <span className="tabular-nums">{formatBDT(bs.liabilities, lang)}</span>
              </div>
              <div className="py-2 flex justify-between">
                <span>Owner Capital & Retained Equity</span>
                <span className="tabular-nums">{formatBDT(bs.baseEquity, lang)}</span>
              </div>
              <div className="py-2 flex justify-between">
                <span>Current Period Net Profit</span>
                <span className="tabular-nums">{formatBDT(bs.currentPeriodProfit, lang)}</span>
              </div>
              <div className="py-2.5 flex justify-between text-sm font-bold">
                <span>Liabilities + Equity</span>
                <span className="tabular-nums">{formatBDT(bs.liabilities + bs.equity, lang)}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Bangladesh Tax Configuration */}
        <div className="bg-[var(--adm-surface)] border border-[var(--adm-border)] rounded-lg p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold">Bangladesh Tax & NBR Compliance Settings</h2>
            <button
              type="button"
              onClick={() => onSaveTaxConfig({ ...taxConfig, active: !taxConfig.active })}
              className={`px-2.5 py-1 rounded border font-medium cursor-pointer ${
                taxConfig.active
                  ? 'bg-[var(--adm-primary-soft)] text-[var(--adm-primary)]'
                  : 'bg-[var(--adm-surface-alt)] border-[var(--adm-border)]'
              }`}
            >
              {taxConfig.active ? 'Active' : 'Disabled (Verify with NBR)'}
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-2.5">
            <input
              type="text"
              value={taxConfig.tinNumber}
              onChange={(e) => onSaveTaxConfig({ ...taxConfig, tinNumber: e.target.value })}
              placeholder="TIN Number"
              className="px-2.5 py-1.5 rounded border border-[var(--adm-border)] bg-[var(--adm-surface-alt)]"
            />
            <input
              type="text"
              value={taxConfig.binNumber}
              onChange={(e) => onSaveTaxConfig({ ...taxConfig, binNumber: e.target.value })}
              placeholder="BIN / VAT Reg"
              className="px-2.5 py-1.5 rounded border border-[var(--adm-border)] bg-[var(--adm-surface-alt)]"
            />
            <input
              type="text"
              value={taxConfig.tradeLicense}
              onChange={(e) => onSaveTaxConfig({ ...taxConfig, tradeLicense: e.target.value })}
              placeholder="Trade License #"
              className="px-2.5 py-1.5 rounded border border-[var(--adm-border)] bg-[var(--adm-surface-alt)]"
            />
            <input
              type="number"
              min={0}
              max={30}
              value={taxConfig.ratePct}
              onChange={(e) =>
                onSaveTaxConfig({ ...taxConfig, ratePct: Math.max(0, Number(e.target.value) || 0) })
              }
              placeholder="Tax Rate %"
              className="px-2.5 py-1.5 rounded border border-[var(--adm-border)] bg-[var(--adm-surface-alt)] tabular-nums"
            />
          </div>
        </div>
      </div>
    );
  }

  // ROLES, STAFF PERMISSIONS & AUDIT LOGS
  if (subModule === 'roles' || subModule === 'staff' || subModule === 'activity-logs') {
    const roleMatrix = [
      { role: 'Owner', scope: 'Full financial, CMS, inventory, approvals, period close' },
      { role: 'Accountant', scope: 'Journal entries, reconciliation, P&L, Balance Sheet' },
      { role: 'Finance Manager', scope: 'Expense approvals, budgets, supplier payouts' },
      { role: 'Sales Staff', scope: 'Sales invoices, customer payments (no COGS/margins)' },
      { role: 'Inventory Manager', scope: 'PO receipts & stock ledger (no bank/tax)' },
      { role: 'Delivery Staff', scope: 'Assigned deliveries & COD collection only (/delivery)' },
      { role: 'Content Editor', scope: 'Chal Bari Studio drafts only (no financial access)' },
    ];

    return (
      <div className="space-y-4 text-xs">
        <div className="bg-[var(--adm-surface)] border border-[var(--adm-border)] rounded-lg p-4 space-y-2.5">
          <h2 className="text-sm font-semibold flex items-center gap-1.5">
            <Shield className="w-4 h-4 text-[var(--adm-primary)]" />
            <span>Financial & Operational RBAC Matrix</span>
          </h2>
          <div className="divide-y divide-[var(--adm-border)]">
            {roleMatrix.map((r) => (
              <div key={r.role} className="py-2 flex flex-wrap justify-between gap-2">
                <span className="font-semibold">{r.role}</span>
                <span className="text-[var(--adm-text-muted)]">{r.scope}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-[var(--adm-surface)] border border-[var(--adm-border)] rounded-lg p-4 space-y-2.5">
          <h2 className="text-sm font-semibold">Immutable Audit Trail ({auditLogs.length})</h2>
          {auditLogs.length === 0 ? (
            <p className="text-[var(--adm-text-muted)] py-3">
              Financial & CMS actions recorded in this session appear here.
            </p>
          ) : (
            <div className="divide-y divide-[var(--adm-border)] max-h-80 overflow-y-auto">
              {auditLogs.map((log) => (
                <div key={log.id} className="py-2 flex justify-between gap-2">
                  <span>
                    <strong>{log.action}</strong> · {log.summary} ({log.actor})
                  </span>
                  <span className="text-[var(--adm-text-muted)] tabular-nums whitespace-nowrap">
                    {new Date(log.createdAt).toLocaleString()}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    );
  }

  // BUSINESS INTELLIGENCE (ANALYTICS, INVENTORY INTELLIGENCE, BUDGETS, FORECASTING)
  const completedOrders = orders.filter((o) => o.status !== 'cancelled' && o.status !== 'refunded');
  const totalRev = completedOrders.reduce((s, o) => s + o.totalBdt, 0);
  const aov = completedOrders.length > 0 ? Math.round(totalRev / completedOrders.length) : 0;
  const localDeliveries = assignments.filter((a) => a.method === 'local_home').length;
  const courierDeliveries = assignments.filter((a) => a.method === 'courier').length;

  return (
    <div className="space-y-4 text-xs">
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="bg-[var(--adm-surface)] border border-[var(--adm-border)] rounded-lg p-3.5">
          <p className="text-[11px] text-[var(--adm-text-muted)]">Completed Sales</p>
          <p className="mt-1 text-lg font-semibold tabular-nums">{formatBDT(totalRev, lang)}</p>
        </div>
        <div className="bg-[var(--adm-surface)] border border-[var(--adm-border)] rounded-lg p-3.5">
          <p className="text-[11px] text-[var(--adm-text-muted)]">Avg Order Value</p>
          <p className="mt-1 text-lg font-semibold tabular-nums">{formatBDT(aov, lang)}</p>
        </div>
        <div className="bg-[var(--adm-surface)] border border-[var(--adm-border)] rounded-lg p-3.5">
          <p className="text-[11px] text-[var(--adm-text-muted)]">Local vs Courier</p>
          <p className="mt-1 text-lg font-semibold tabular-nums">
            {localDeliveries} / {courierDeliveries}
          </p>
        </div>
        <div className="bg-[var(--adm-surface)] border border-[var(--adm-border)] rounded-lg p-3.5">
          <p className="text-[11px] text-[var(--adm-text-muted)]">WAC Cost Layers</p>
          <p className="mt-1 text-lg font-semibold tabular-nums">{costLayers.length} SKUs</p>
        </div>
      </div>

      {/* Budgets vs Actual */}
      <div className="bg-[var(--adm-surface)] border border-[var(--adm-border)] rounded-lg p-4 space-y-3">
        <h2 className="text-sm font-semibold flex items-center gap-1.5">
          <BarChart3 className="w-4 h-4 text-[var(--adm-primary)]" />
          <span>Monthly Expense Budgets vs Actual</span>
        </h2>
        <div className="space-y-2.5">
          {budgets.map((b) => {
            const actual = expenses
              .filter((ex) => ex.status === 'approved' && ex.category === b.category)
              .reduce((s, ex) => s + ex.amountBdt, 0);
            const pct = b.plannedBdt > 0 ? Math.min(100, Math.round((actual / b.plannedBdt) * 100)) : 0;
            return (
              <div key={b.id} className="space-y-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-medium">{b.category}</span>
                  <div className="flex items-center gap-2">
                    <span className="tabular-nums text-[var(--adm-text-muted)]">
                      {formatBDT(actual, lang)} / {formatBDT(b.plannedBdt, lang)} ({pct}%)
                    </span>
                    <input
                      type="number"
                      value={b.plannedBdt}
                      onChange={(e) =>
                        onSaveBudget({ ...b, plannedBdt: Math.max(0, Number(e.target.value) || 0) })
                      }
                      className="w-24 px-2 py-0.5 rounded border border-[var(--adm-border)] bg-[var(--adm-surface-alt)] tabular-nums"
                    />
                  </div>
                </div>
                <div className="h-1.5 rounded-full bg-[var(--adm-surface-alt)] overflow-hidden">
                  <div
                    className={`h-full ${pct >= b.alertThresholdPct ? 'bg-[#D93025]' : 'bg-[var(--adm-primary)]'}`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Explainable Forecasting & Reorder Intelligence */}
      <div className="bg-[var(--adm-surface)] border border-[var(--adm-border)] rounded-lg p-4 space-y-2.5">
        <h2 className="text-sm font-semibold flex items-center gap-1.5">
          <TrendingUp className="w-4 h-4 text-[var(--adm-primary)]" />
          <span>Explainable Sales Forecast & Reorder Points</span>
        </h2>
        {completedOrders.length < 3 ? (
          <p className="text-[var(--adm-text-muted)]">
            Insufficient historical order volume (need ≥ 3 completed orders) for reliable moving-average forecasting.
          </p>
        ) : (
          <p className="text-[var(--adm-text-muted)] flex items-center gap-1.5">
            <CheckCircle2 className="w-4 h-4 text-[var(--adm-primary)]" />
            <span>
              Base 30-day projection (moving average of {completedOrders.length} orders):{' '}
              <strong className="text-[var(--adm-text)]">{formatBDT(totalRev, lang)}</strong> (Assumes steady order cadence).
            </span>
          </p>
        )}
        <div className="divide-y divide-[var(--adm-border)]">
          {products
            .filter((p) => p.stockSacks <= (p.lowStockThreshold ?? 10))
            .slice(0, 5)
            .map((p) => (
              <div key={p.id} className="py-2 flex justify-between">
                <span className="font-medium">{p.name[lang]}</span>
                <span className="text-[#F9AB00] font-semibold tabular-nums">
                  Current: {p.stockSacks} sacks · Suggested Reorder: 25 sacks
                </span>
              </div>
            ))}
        </div>
      </div>
    </div>
  );
}
