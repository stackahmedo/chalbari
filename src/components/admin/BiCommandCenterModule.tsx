import { FormEvent, useMemo, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  BarChart3,
  Calculator,
  CheckCircle2,
  Download,
  FileSpreadsheet,
  Target,
  TrendingUp,
} from 'lucide-react';
import {
  AnomalyAlertRecord,
  AnomalyAlertStatus,
  BreakEvenInput,
  BusinessTargetRecord,
  CustomReportDefinition,
  ExpenseRecord,
  InfrastructureCostItem,
  JournalEntry,
  Lang,
  NotificationJob,
  OrderReceipt,
  PurchaseOrder,
  RiceProduct,
  ScenarioSimulationInput,
} from '../../types';
import {
  auditDataQuality,
  CENTRAL_KPI_REGISTRY,
  computeBreakEvenAnalysis,
  computeDeliveryZoneProfitability,
  computeMovingAverageForecast,
  computeProductBiReport,
  detectOperationalAnomalies,
  runAllowlistedReport,
  runBusinessScenarioSimulation,
} from '../../utils/biCommandEngine';
import { DEFAULT_BREAK_EVEN_INPUT } from '../../data/biDefaults';
import { StatusBadge } from './AdminUi';

interface BiCommandCenterModuleProps {
  lang: Lang;
  initialView?: 'executive' | 'reports';
  products: RiceProduct[];
  orders: OrderReceipt[];
  purchaseOrders: PurchaseOrder[];
  expenses: ExpenseRecord[];
  journalEntries: JournalEntry[];
  notificationJobs: NotificationJob[];
  targets: BusinessTargetRecord[];
  anomalies: AnomalyAlertRecord[];
  customReports: CustomReportDefinition[];
  infraCosts: InfrastructureCostItem[];
  onSaveTarget: (t: BusinessTargetRecord) => void;
  onUpdateAnomalyStatus: (id: string, status: AnomalyAlertStatus) => void;
  onSaveCustomReport: (rep: CustomReportDefinition) => void;
  onSaveInfraCost: (item: InfrastructureCostItem) => void;
}

export function BiCommandCenterModule({
  initialView = 'executive',
  products,
  orders,
  purchaseOrders,
  expenses,
  journalEntries,
  notificationJobs,
  targets,
  anomalies,
  customReports,
  infraCosts,
  onSaveTarget,
  onUpdateAnomalyStatus,
  onSaveCustomReport,
}: BiCommandCenterModuleProps) {
  const [tab, setTab] = useState<
    | 'executive'
    | 'inventory-product'
    | 'delivery-breakeven'
    | 'targets-forecast'
    | 'anomalies-quality'
    | 'reports-infra'
  >(initialView === 'reports' ? 'reports-infra' : 'executive');

  const [breakEvenInput, setBreakEvenInput] = useState<BreakEvenInput>(DEFAULT_BREAK_EVEN_INPUT);
  const [scenario, setScenario] = useState<ScenarioSimulationInput>({
    name: 'Purchase Cost +5% & Volume +20%',
    purchaseCostChangePct: 5,
    deliveryExpenseChangePct: 0,
    orderVolumeChangePct: 20,
    sellingPriceChangePct: 0,
    additionalFixedExpenseBdt: 0,
  });

  // Custom report builder
  const [repTitle, setRepTitle] = useState('');
  const [repSource, setRepSource] = useState<CustomReportDefinition['dataSource']>('orders');

  // Target editor
  const [tgtLabel, setTgtLabel] = useState('');
  const [tgtValue, setTgtValue] = useState(25000);

  const nonCancelled = useMemo(
    () => orders.filter((o) => o.status !== 'cancelled' && o.status !== 'refunded'),
    [orders]
  );
  const completedOrders = useMemo(
    () => nonCancelled.filter((o) => o.status === 'delivered'),
    [nonCancelled]
  );
  const orderValueTotal = nonCancelled.reduce((s, o) => s + o.totalBdt, 0);
  const recognizedRevenue = completedOrders.reduce((s, o) => s + o.totalBdt, 0);
  const cashCollected = nonCancelled
    .filter((o) => o.paymentStatus === 'paid')
    .reduce((s, o) => s + o.totalBdt, 0);
  const receivables = Math.max(0, orderValueTotal - cashCollected);
  const cogsEstimate = Math.round(recognizedRevenue * 0.78);
  const grossProfit = recognizedRevenue - cogsEstimate;
  const opExTotal = expenses
    .filter((e) => e.status === 'approved')
    .reduce((s, e) => s + e.amountBdt, 0);
  const operatingProfit = grossProfit - opExTotal;
  const inventoryValuation = products.reduce(
    (s, p) => s + p.stockSacks * (p.purchasePriceBdt ?? Math.round((p.packs[0]?.priceBdt ?? 0) * 0.78)),
    0
  );

  const productBi = useMemo(
    () => computeProductBiReport({ products, orders, purchaseOrders }),
    [orders, products, purchaseOrders]
  );
  const zoneProfitability = useMemo(() => computeDeliveryZoneProfitability(orders), [orders]);
  const breakEvenResult = useMemo(() => computeBreakEvenAnalysis(breakEvenInput), [breakEvenInput]);
  const scenarioResult = useMemo(
    () =>
      runBusinessScenarioSimulation({
        baselineRevenueBdt: Math.max(recognizedRevenue, 10000),
        baselineCogsBdt: Math.max(cogsEstimate, 7800),
        baselineOpExBdt: Math.max(opExTotal, 5000),
        input: scenario,
      }),
    [cogsEstimate, opExTotal, recognizedRevenue, scenario]
  );

  const dailySalesSeries = useMemo(() => {
    const map = new Map<string, number>();
    for (const o of completedOrders) {
      const d = o.createdAt.slice(0, 10);
      map.set(d, (map.get(d) ?? 0) + o.totalBdt);
    }
    return Array.from(map.entries())
      .sort((a, b) => a[0].localeCompare(b[0]))
      .map(([, v]) => v);
  }, [completedOrders]);
  const forecast = useMemo(() => computeMovingAverageForecast(dailySalesSeries), [dailySalesSeries]);

  const liveAnomalies = useMemo(
    () =>
      detectOperationalAnomalies({
        products,
        journalEntries,
        jobs: notificationJobs,
        existingAlerts: anomalies,
      }),
    [anomalies, journalEntries, notificationJobs, products]
  );
  const allAnomalies = [...liveAnomalies, ...anomalies];
  const dataQualityIssues = useMemo(
    () => auditDataQuality({ products, journalEntries }),
    [journalEntries, products]
  );

  const handleAddReport = (e: FormEvent) => {
    e.preventDefault();
    if (!repTitle.trim()) return;
    onSaveCustomReport({
      id: `creport-${Date.now().toString(36)}`,
      title: repTitle.trim(),
      dataSource: repSource,
      selectedMetrics: ['count', 'totalBdt'],
      datePreset: '30d',
      createdAt: new Date().toISOString(),
    });
    setRepTitle('');
  };

  const handleExportCsv = () => {
    const header = ['Metric', 'Value'];
    const rows = [
      ['Order Value (Non-Cancelled)', orderValueTotal],
      ['Recognized Revenue (Delivered)', recognizedRevenue],
      ['Cash Collected (Paid)', cashCollected],
      ['Outstanding Receivables', receivables],
      ['Estimated Gross Profit', grossProfit],
      ['Operating Expenses (Approved)', opExTotal],
      ['Operating Profit', operatingProfit],
      ['Inventory Valuation', inventoryValuation],
    ];
    const csv = [header, ...rows].map((r) => r.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `chalbari-executive-bi-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-4 text-xs">
      {/* Navigation */}
      <div className="bg-[var(--adm-surface)] border border-[var(--adm-border)] rounded-lg p-2 flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap gap-1">
          {(
            [
              { id: 'executive', label: 'Executive Command & KPI Registry' },
              { id: 'inventory-product', label: 'Product, Units & Reorder Intelligence' },
              { id: 'delivery-breakeven', label: 'Delivery Profitability & Break-Even' },
              { id: 'targets-forecast', label: 'Targets, Forecast & Scenarios' },
              { id: 'anomalies-quality', label: 'Anomalies & Data Quality' },
              { id: 'reports-infra', label: 'Report Builder & Infra Costs' },
            ] as const
          ).map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`px-2.5 py-1.5 rounded-lg font-medium cursor-pointer ${
                tab === t.id
                  ? 'bg-[#E6F4EA] text-[#137333] font-semibold'
                  : 'text-[var(--adm-text-muted)] hover:bg-[var(--adm-surface-alt)]'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
        <button
          type="button"
          onClick={handleExportCsv}
          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded border border-[var(--adm-border)] cursor-pointer"
        >
          <Download className="w-3.5 h-3.5" /> Export BI CSV
        </button>
      </div>

      {/* 1. EXECUTIVE COMMAND & CENTRAL KPI REGISTRY */}
      {tab === 'executive' && (
        <div className="space-y-4">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {[
              { label: 'Order Value (Non-Cancelled)', value: `৳${orderValueTotal.toLocaleString()}` },
              { label: 'Recognized Revenue (Delivered)', value: `৳${recognizedRevenue.toLocaleString()}` },
              { label: 'Cash Collected (Paid)', value: `৳${cashCollected.toLocaleString()}` },
              { label: 'Outstanding Receivables', value: `৳${receivables.toLocaleString()}` },
              { label: 'Gross Profit (Recognized)', value: `৳${grossProfit.toLocaleString()}` },
              { label: 'Operating Profit', value: `৳${operatingProfit.toLocaleString()}` },
              { label: 'Inventory Valuation (Cost)', value: `৳${inventoryValuation.toLocaleString()}` },
              { label: 'Completed / Total Orders', value: `${completedOrders.length} / ${orders.length}` },
            ].map((k) => (
              <div key={k.label} className="bg-[var(--adm-surface)] border border-[var(--adm-border)] rounded-lg p-3">
                <p className="text-[11px] text-[var(--adm-text-muted)]">{k.label}</p>
                <p className="mt-1 text-base font-semibold tabular-nums">{k.value}</p>
              </div>
            ))}
          </div>

          <div className="bg-[var(--adm-surface)] border border-[var(--adm-border)] rounded-lg p-4 space-y-2">
            <h3 className="text-sm font-semibold flex items-center gap-1.5">
              <BarChart3 className="w-4 h-4 text-[#188038]" />
              Central KPI Dictionary (Single Source of Truth)
            </h3>
            <div className="divide-y divide-[var(--adm-border)]">
              {CENTRAL_KPI_REGISTRY.map((kpi) => (
                <div key={kpi.id} className="py-2 flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <span className="font-semibold">{kpi.nameEn} ({kpi.nameBn})</span>
                    <p className="text-[11px] text-[var(--adm-text-muted)]">
                      {kpi.definition} · Formula: <code className="font-mono">{kpi.formula}</code>
                    </p>
                  </div>
                  <StatusBadge tone="green">{kpi.dataQualityStatus}</StatusBadge>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* 2. PRODUCT, UNITS & REORDER INTELLIGENCE */}
      {tab === 'inventory-product' && (
        <div className="bg-[var(--adm-surface)] border border-[var(--adm-border)] rounded-lg overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[var(--adm-border)] bg-[var(--adm-surface-alt)] text-[11px] text-[var(--adm-text-muted)]">
                <th className="py-2 px-3">Product & Unit</th>
                <th className="py-2 px-3">Sold (Qty × Weight)</th>
                <th className="py-2 px-3 text-right">Net Rev</th>
                <th className="py-2 px-3 text-right">Gross Margin</th>
                <th className="py-2 px-3 text-right">Avail Stock</th>
                <th className="py-2 px-3">Suggested Reorder (Advisory)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--adm-border)]">
              {productBi.slice(0, 15).map((r) => (
                <tr key={r.productId}>
                  <td className="py-2 px-3 font-medium">
                    {r.nameEn} <span className="text-[10px] text-[var(--adm-text-muted)]">({r.unitLabel})</span>
                  </td>
                  <td className="py-2 px-3 tabular-nums">{r.formattedQuantityWeight}</td>
                  <td className="py-2 px-3 text-right tabular-nums">৳{r.netRevenueBdt}</td>
                  <td className="py-2 px-3 text-right tabular-nums">{r.grossMarginPct}%</td>
                  <td className="py-2 px-3 text-right tabular-nums">{r.availableUnits}</td>
                  <td className="py-2 px-3">
                    {r.suggestedReorderQty > 0 ? (
                      <span className="text-[#B06000] font-semibold">
                        Order +{r.suggestedReorderQty} ({r.reorderExplanation})
                      </span>
                    ) : (
                      <span className="text-[#188038]">Healthy</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* 3. DELIVERY PROFITABILITY & BREAK-EVEN */}
      {tab === 'delivery-breakeven' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="bg-[var(--adm-surface)] border border-[var(--adm-border)] rounded-lg p-4 space-y-2">
            <h3 className="text-sm font-semibold">Delivery Zone Profitability</h3>
            {zoneProfitability.length === 0 ? (
              <p className="text-[var(--adm-text-muted)] py-4">No completed deliveries yet to measure zone profitability.</p>
            ) : (
              zoneProfitability.map((z) => (
                <div key={z.zone} className="p-2.5 rounded border border-[var(--adm-border)]">
                  <p className="font-semibold">{z.zone}</p>
                  <p className="text-[11px] text-[var(--adm-text-muted)] tabular-nums">
                    Delivered: {z.completedOrders} · Product Rev: ৳{z.productRevenueBdt} · Fees: ৳{z.deliveryFeesCollectedBdt} · Est. Contribution: ৳{z.estimatedContributionBdt}
                  </p>
                </div>
              ))
            )}
          </div>

          <div className="bg-[var(--adm-surface)] border border-[var(--adm-border)] rounded-lg p-4 space-y-3">
            <h3 className="text-sm font-semibold flex items-center gap-1.5">
              <Calculator className="w-4 h-4 text-[#188038]" /> Break-Even Calculator
            </h3>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-[11px] text-[var(--adm-text-muted)]">Avg Net Order (৳)</label>
                <input type="number" value={breakEvenInput.avgNetOrderRevenueBdt} onChange={(e) => setBreakEvenInput({ ...breakEvenInput, avgNetOrderRevenueBdt: Number(e.target.value) })} className="w-full px-2 py-1 rounded border border-[var(--adm-border)] tabular-nums" />
              </div>
              <div>
                <label className="block text-[11px] text-[var(--adm-text-muted)]">Monthly Fixed Exp (৳)</label>
                <input type="number" value={breakEvenInput.monthlyFixedExpensesBdt} onChange={(e) => setBreakEvenInput({ ...breakEvenInput, monthlyFixedExpensesBdt: Number(e.target.value) })} className="w-full px-2 py-1 rounded border border-[var(--adm-border)] tabular-nums" />
              </div>
            </div>
            <div className="p-2.5 rounded bg-[var(--adm-surface-alt)] border border-[var(--adm-border)]">
              <p className="font-semibold tabular-nums">
                Contribution / Order: ৳{breakEvenResult.contributionPerOrderBdt} · Break-Even:{' '}
                {breakEvenResult.breakEvenOrders !== null
                  ? `${breakEvenResult.breakEvenOrders} orders (৳${breakEvenResult.breakEvenRevenueBdt})`
                  : 'Unreachable'}
              </p>
              <p className="text-[11px] text-[var(--adm-text-muted)]">{breakEvenResult.assumptionNote}</p>
            </div>
          </div>
        </div>
      )}

      {/* 4. TARGETS, FORECASTING & SCENARIO PLANNER */}
      {tab === 'targets-forecast' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="bg-[var(--adm-surface)] border border-[var(--adm-border)] rounded-lg p-4 space-y-3">
            <h3 className="text-sm font-semibold flex items-center gap-1.5">
              <Target className="w-4 h-4 text-[#188038]" /> Business Targets ({targets.length})
            </h3>
            <div className="flex gap-2">
              <input value={tgtLabel} onChange={(e) => setTgtLabel(e.target.value)} placeholder="Target name..." className="flex-1 px-2 py-1 rounded border border-[var(--adm-border)]" />
              <input type="number" value={tgtValue} onChange={(e) => setTgtValue(Number(e.target.value))} className="w-24 px-2 py-1 rounded border border-[var(--adm-border)] tabular-nums" />
              <button
                type="button"
                onClick={() => {
                  if (!tgtLabel.trim()) return;
                  onSaveTarget({
                    id: `tgt-${Date.now().toString(36)}`,
                    metricId: 'kpi_recognized_revenue',
                    label: tgtLabel.trim(),
                    periodType: 'monthly',
                    targetValue: tgtValue,
                    unit: 'BDT',
                    updatedAt: new Date().toISOString(),
                  });
                  setTgtLabel('');
                }}
                className="px-2.5 py-1 rounded bg-[#188038] text-white font-semibold cursor-pointer"
              >
                Add
              </button>
            </div>
            {targets.map((t) => (
              <div key={t.id} className="p-2 rounded border border-[var(--adm-border)] flex justify-between">
                <span>{t.label} ({t.periodType})</span>
                <span className="font-semibold tabular-nums">{t.targetValue.toLocaleString()} {t.unit}</span>
              </div>
            ))}
          </div>

          <div className="bg-[var(--adm-surface)] border border-[var(--adm-border)] rounded-lg p-4 space-y-3">
            <h3 className="text-sm font-semibold flex items-center gap-1.5">
              <TrendingUp className="w-4 h-4 text-[#188038]" /> Statistical Forecast & Scenario Simulator
            </h3>
            {forecast.insufficientData ? (
              <p className="text-[11px] text-amber-800 bg-amber-50 p-2 rounded border border-amber-200">
                Insufficient historical sales days (&lt;3) for statistical moving average forecast.
              </p>
            ) : (
              <p className="text-[11px]">
                Moving Avg: ৳{forecast.simpleMovingAvg} · Weighted Avg: ৳{forecast.weightedMovingAvg} (±{forecast.uncertaintyPct}% uncertainty)
              </p>
            )}
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-[11px] text-[var(--adm-text-muted)]">Purchase Cost Δ (%)</label>
                <input type="number" value={scenario.purchaseCostChangePct} onChange={(e) => setScenario({ ...scenario, purchaseCostChangePct: Number(e.target.value) })} className="w-full px-2 py-1 rounded border border-[var(--adm-border)] tabular-nums" />
              </div>
              <div>
                <label className="block text-[11px] text-[var(--adm-text-muted)]">Order Volume Δ (%)</label>
                <input type="number" value={scenario.orderVolumeChangePct} onChange={(e) => setScenario({ ...scenario, orderVolumeChangePct: Number(e.target.value) })} className="w-full px-2 py-1 rounded border border-[var(--adm-border)] tabular-nums" />
              </div>
            </div>
            <p className="p-2 rounded bg-[var(--adm-surface-alt)] border border-[var(--adm-border)] tabular-nums">
              Scenario Operating Profit: <strong>৳{scenarioResult.projectedOperatingProfitBdt.toLocaleString()}</strong> (Δ {scenarioResult.deltaOperatingProfitBdt >= 0 ? '+' : ''}৳{scenarioResult.deltaOperatingProfitBdt.toLocaleString()}) — isolated from accounting ledger.
            </p>
          </div>
        </div>
      )}

      {/* 5. ANOMALY DETECTION & DATA QUALITY */}
      {tab === 'anomalies-quality' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="bg-[var(--adm-surface)] border border-[var(--adm-border)] rounded-lg p-4 space-y-2">
            <h3 className="text-sm font-semibold flex items-center gap-1.5">
              <AlertTriangle className="w-4 h-4 text-[#D93025]" /> Operational Anomaly & Action Center ({allAnomalies.length})
            </h3>
            {allAnomalies.length === 0 ? (
              <p className="text-[var(--adm-text-muted)] py-4 flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-[#188038]" /> No active anomalies detected.
              </p>
            ) : (
              allAnomalies.map((a) => (
                <div key={a.id} className="p-2.5 rounded border border-[var(--adm-border)] space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold">{a.category.toUpperCase()}: {a.description}</span>
                    <StatusBadge tone={a.severity === 'critical' ? 'red' : 'amber'}>{a.status}</StatusBadge>
                  </div>
                  <p className="text-[11px] text-[var(--adm-text-muted)]">Action: {a.recommendedAction}</p>
                  {a.status === 'new' && (
                    <button
                      type="button"
                      onClick={() => onUpdateAnomalyStatus(a.id, 'acknowledged')}
                      className="px-2 py-0.5 rounded border text-[11px] cursor-pointer"
                    >
                      Acknowledge
                    </button>
                  )}
                </div>
              ))
            )}
          </div>

          <div className="bg-[var(--adm-surface)] border border-[var(--adm-border)] rounded-lg p-4 space-y-2">
            <h3 className="text-sm font-semibold flex items-center gap-1.5">
              <Activity className="w-4 h-4 text-[#188038]" /> Data Quality Audit ({dataQualityIssues.length} flagged)
            </h3>
            {dataQualityIssues.slice(0, 8).map((dq) => (
              <div key={dq.id} className="p-2 rounded border border-[var(--adm-border)]">
                <p className="font-medium">{dq.issue}</p>
                <p className="text-[11px] text-[var(--adm-text-muted)]">{dq.recommendedFix}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 6. REPORT BUILDER & INFRASTRUCTURE COSTS */}
      {tab === 'reports-infra' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="bg-[var(--adm-surface)] border border-[var(--adm-border)] rounded-lg p-4 space-y-3">
            <h3 className="text-sm font-semibold flex items-center gap-1.5">
              <FileSpreadsheet className="w-4 h-4 text-[#188038]" /> Allowlisted Report Builder (No Arbitrary SQL)
            </h3>
            <form onSubmit={handleAddReport} className="flex gap-2">
              <input value={repTitle} onChange={(e) => setRepTitle(e.target.value)} placeholder="Report Title..." className="flex-1 px-2 py-1 rounded border border-[var(--adm-border)]" />
              <select value={repSource} onChange={(e) => setRepSource(e.target.value as CustomReportDefinition['dataSource'])} className="px-2 py-1 rounded border border-[var(--adm-border)]">
                <option value="orders">Orders</option>
                <option value="products">Products & Inventory</option>
                <option value="expenses">Expenses</option>
              </select>
              <button type="submit" className="px-2.5 py-1 rounded bg-[#188038] text-white font-semibold cursor-pointer">
                Build
              </button>
            </form>
            {customReports.map((cr) => {
              const run = runAllowlistedReport({ def: cr, orders, products, expenses });
              return (
                <div key={cr.id} className="p-2 rounded border border-[var(--adm-border)] flex justify-between">
                  <span>{run.title} ({cr.dataSource})</span>
                  <span className="font-semibold tabular-nums">{run.rowCount} rows · ৳{run.summaryTotalBdt.toLocaleString()}</span>
                </div>
              );
            })}
          </div>

          <div className="bg-[var(--adm-surface)] border border-[var(--adm-border)] rounded-lg p-4 space-y-2">
            <h3 className="text-sm font-semibold">Infrastructure Cost Monitoring</h3>
            {infraCosts.map((c) => (
              <div key={c.id} className="p-2 rounded border border-[var(--adm-border)] flex justify-between">
                <div>
                  <p className="font-medium">{c.category}</p>
                  <p className="text-[11px] text-[var(--adm-text-muted)]">{c.notes} ({c.costType})</p>
                </div>
                <span className="font-semibold tabular-nums">৳{c.amountBdt}/mo</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
