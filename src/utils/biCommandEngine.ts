import {
  AnomalyAlertRecord,
  BreakEvenInput,
  BreakEvenResult,
  CustomReportDefinition,
  DataQualityIssueRecord,
  ExpenseRecord,
  JournalEntry,
  KpiMetricDefinition,
  NotificationJob,
  OrderReceipt,
  PurchaseOrder,
  RiceProduct,
  ScenarioSimulationInput,
  ScenarioSimulationResult,
} from '../types';
import { calculatePricingMetrics } from './pricing';

export const CENTRAL_KPI_REGISTRY: KpiMetricDefinition[] = [
  {
    id: 'kpi_recognized_revenue',
    nameEn: 'Recognized Revenue',
    nameBn: 'স্বীকৃত আয়',
    definition: 'Net sales value of orders that have reached delivered status (excluding cancelled & refunded).',
    formula: 'SUM(order.totalBdt WHERE status = delivered)',
    authoritativeSource: 'orders + journal_entries',
    dimensions: ['date', 'zone', 'category', 'channel'],
    period: 'daily / monthly',
    refreshFrequency: 'realtime',
    requiredRoles: ['owner', 'administrator', 'manager'],
    dataQualityStatus: 'verified',
  },
  {
    id: 'kpi_cash_collected',
    nameEn: 'Cash & Merchant Collected',
    nameBn: 'সংগৃহীত নগদ ও পেমেন্ট',
    definition: 'Verified paid receipts across COD, bKash, and Nagad.',
    formula: 'SUM(order.totalBdt WHERE paymentStatus = paid AND status != cancelled)',
    authoritativeSource: 'orders + payments',
    dimensions: ['paymentMethod', 'date'],
    period: 'daily / monthly',
    refreshFrequency: 'realtime',
    requiredRoles: ['owner', 'administrator'],
    dataQualityStatus: 'verified',
  },
  {
    id: 'kpi_inventory_valuation',
    nameEn: 'Inventory Valuation',
    nameBn: 'ইনভেন্টরি মূল্যায়ন',
    definition: 'Total available + reserved physical inventory valued at purchase cost.',
    formula: 'SUM(stockSacks * purchaseCost)',
    authoritativeSource: 'products + cost_layers',
    dimensions: ['product', 'brand', 'supplier'],
    period: 'snapshot',
    refreshFrequency: 'realtime',
    requiredRoles: ['owner', 'administrator', 'inventory_manager'],
    dataQualityStatus: 'verified',
  },
  {
    id: 'kpi_gross_profit',
    nameEn: 'Gross Profit',
    nameBn: 'মোট লাভ',
    definition: 'Recognized revenue minus Cost of Goods Sold (COGS).',
    formula: 'Recognized Revenue - COGS',
    authoritativeSource: 'journal_entries',
    dimensions: ['product', 'category', 'month'],
    period: 'monthly',
    refreshFrequency: 'realtime',
    requiredRoles: ['owner', 'administrator'],
    dataQualityStatus: 'verified',
  },
];

export function computeProductBiReport(params: {
  products: RiceProduct[];
  orders: OrderReceipt[];
  purchaseOrders: PurchaseOrder[];
}) {
  const validOrders = params.orders.filter((o) => o.status !== 'cancelled' && o.status !== 'refunded');
  const refundedOrders = params.orders.filter((o) => o.status === 'refunded');

  return params.products.map((p) => {
    const packKg = p.packs[0]?.weightKg ?? 25;
    const unitKind = packKg <= 10 ? 'pack' : 'sack';
    let unitsSold = 0;
    let totalWeightKgSold = 0;
    let netRevenueBdt = 0;
    let lastSaleDate: string | undefined;

    for (const o of validOrders) {
      for (const item of o.items) {
        if (item.productId === p.id) {
          unitsSold += item.quantity;
          totalWeightKgSold += item.quantity * item.weightKg;
          netRevenueBdt += item.quantity * item.unitPriceBdt;
          if (!lastSaleDate || o.createdAt > lastSaleDate) lastSaleDate = o.createdAt;
        }
      }
    }

    let refundQty = 0;
    for (const o of refundedOrders) {
      for (const item of o.items) {
        if (item.productId === p.id) refundQty += item.quantity;
      }
    }

    const price = p.packs[0]?.priceBdt ?? 0;
    const purchaseCostBdt = p.purchasePriceBdt ?? Math.round(price * 0.78);
    const pricing = calculatePricingMetrics({
      purchasePriceBdt: purchaseCostBdt,
      regularPriceBdt: price,
      discountPriceBdt: p.discountPriceBdt,
      weightKg: packKg,
    });

    const cogsBdt = unitsSold * purchaseCostBdt;
    const grossProfitBdt = netRevenueBdt - cogsBdt;
    const availableUnits = Math.max(0, p.stockSacks - (p.reservedSacks ?? 0));
    const avgDailyDemand = Math.round((unitsSold / 30) * 100) / 100;
    const leadTimeDays = 4;
    const safetyStock = Math.max(5, Math.ceil(avgDailyDemand * 2));
    const reorderPoint = Math.ceil(avgDailyDemand * leadTimeDays + safetyStock);
    const incomingUnits = params.purchaseOrders
      .filter((po) => po.status !== 'received' && po.status !== 'cancelled')
      .flatMap((po) => po.items)
      .filter((it) => it.productId === p.id)
      .reduce((s, it) => s + it.quantitySacks, 0);
    const suggestedReorderQty = Math.max(0, reorderPoint - (availableUnits + incomingUnits));

    return {
      productId: p.id,
      nameEn: p.name.en,
      unitLabel: `${packKg}kg ${unitKind}`,
      unitsSold,
      totalWeightKgSold,
      formattedQuantityWeight: `${unitsSold} × ${packKg}kg ${unitKind}s = ${totalWeightKgSold}kg`,
      netRevenueBdt,
      cogsBdt,
      grossProfitBdt,
      grossMarginPct: pricing.grossMarginPct,
      refundQty,
      availableUnits,
      avgDailyDemand,
      reorderPoint,
      suggestedReorderQty,
      reorderExplanation: `(${avgDailyDemand}/day × ${leadTimeDays}d lead + ${safetyStock} safety) - (${availableUnits} avail + ${incomingUnits} incoming)`,
      lastSaleDate,
      isSlowMoving: unitsSold === 0,
    };
  });
}

export function computeDeliveryZoneProfitability(orders: OrderReceipt[]) {
  const valid = orders.filter((o) => o.status === 'delivered');
  const zones = new Map<
    string,
    {
      zone: string;
      isLocalHomeDelivery: boolean;
      completedOrders: number;
      productRevenueBdt: number;
      deliveryFeesCollectedBdt: number;
      estimatedCostBdt: number;
      estimatedContributionBdt: number;
    }
  >();

  for (const o of valid) {
    const z = o.zone === 'saidpur' ? 'Saidpur Pourashava (Home Delivery)' : 'Nationwide Courier';
    const cur = zones.get(z) ?? {
      zone: z,
      isLocalHomeDelivery: o.zone === 'saidpur',
      completedOrders: 0,
      productRevenueBdt: 0,
      deliveryFeesCollectedBdt: 0,
      estimatedCostBdt: 0,
      estimatedContributionBdt: 0,
    };
    const productCost = Math.round(o.subtotalBdt * 0.78);
    const actualDelCost = o.zone === 'saidpur' ? 50 : Math.max(120, o.deliveryFeeBdt);
    const packaging = 20;
    const totalCost = productCost + actualDelCost + packaging;
    cur.completedOrders += 1;
    cur.productRevenueBdt += o.subtotalBdt;
    cur.deliveryFeesCollectedBdt += o.deliveryFeeBdt;
    cur.estimatedCostBdt += totalCost;
    cur.estimatedContributionBdt += o.totalBdt - totalCost;
    zones.set(z, cur);
  }

  return Array.from(zones.values());
}

export function computeAgingBuckets(
  items: { amountBdt: number; dueDateIso: string }[],
  now = new Date()
) {
  const buckets = {
    current: 0,
    days1to7: 0,
    days8to30: 0,
    days31to60: 0,
    over60: 0,
  };
  for (const it of items) {
    if (it.amountBdt <= 0) continue;
    const diffDays = Math.floor((now.getTime() - new Date(it.dueDateIso).getTime()) / 86400000);
    if (diffDays <= 0) buckets.current += it.amountBdt;
    else if (diffDays <= 7) buckets.days1to7 += it.amountBdt;
    else if (diffDays <= 30) buckets.days8to30 += it.amountBdt;
    else if (diffDays <= 60) buckets.days31to60 += it.amountBdt;
    else buckets.over60 += it.amountBdt;
  }
  return buckets;
}

export function computeBreakEvenAnalysis(input: BreakEvenInput): BreakEvenResult {
  const paymentFeeBdt = Math.round((input.avgNetOrderRevenueBdt * input.paymentFeePct) / 100);
  const variableCost =
    input.avgProductCostBdt +
    input.avgPackagingCostBdt +
    input.avgDeliverySubsidyBdt +
    paymentFeeBdt +
    input.otherVariableCostBdt;
  const contributionPerOrderBdt = Math.round(input.avgNetOrderRevenueBdt - variableCost);

  if (contributionPerOrderBdt <= 0) {
    return {
      contributionPerOrderBdt,
      breakEvenOrders: null,
      breakEvenRevenueBdt: null,
      dailyOrdersNeeded: null,
      viable: false,
      assumptionNote: 'Contribution per order is zero or negative — break-even is unreachable until margin improves.',
    };
  }

  const breakEvenOrders = Math.ceil(input.monthlyFixedExpensesBdt / contributionPerOrderBdt);
  const breakEvenRevenueBdt = Math.round(breakEvenOrders * input.avgNetOrderRevenueBdt);
  const dailyOrdersNeeded =
    input.operatingDaysPerMonth > 0
      ? Math.round((breakEvenOrders / input.operatingDaysPerMonth) * 10) / 10
      : null;

  return {
    contributionPerOrderBdt,
    breakEvenOrders,
    breakEvenRevenueBdt,
    dailyOrdersNeeded,
    viable: true,
    assumptionNote: 'Assumes constant variable cost ratio and fixed monthly overhead.',
  };
}

export function computeMovingAverageForecast(series: number[], windowSize = 3) {
  if (series.length < 3) {
    return {
      insufficientData: true,
      simpleMovingAvg: null,
      weightedMovingAvg: null,
      uncertaintyPct: null,
    };
  }
  const slice = series.slice(-windowSize);
  const simpleMovingAvg = Math.round(slice.reduce((s, v) => s + v, 0) / slice.length);
  const weights = slice.map((_, idx) => idx + 1);
  const weightSum = weights.reduce((s, w) => s + w, 0);
  const weightedMovingAvg = Math.round(
    slice.reduce((s, v, idx) => s + v * weights[idx], 0) / weightSum
  );
  return {
    insufficientData: false,
    simpleMovingAvg,
    weightedMovingAvg,
    uncertaintyPct: 15,
  };
}

export function runBusinessScenarioSimulation(params: {
  baselineRevenueBdt: number;
  baselineCogsBdt: number;
  baselineOpExBdt: number;
  input: ScenarioSimulationInput;
}): ScenarioSimulationResult {
  const { baselineRevenueBdt, baselineCogsBdt, baselineOpExBdt, input } = params;
  const volFactor = 1 + input.orderVolumeChangePct / 100;
  const priceFactor = 1 + input.sellingPriceChangePct / 100;
  const costFactor = 1 + input.purchaseCostChangePct / 100;
  const delFactor = 1 + input.deliveryExpenseChangePct / 100;

  const projectedRevenueBdt = Math.round(baselineRevenueBdt * volFactor * priceFactor);
  const projectedCogsBdt = Math.round(baselineCogsBdt * volFactor * costFactor);
  const projectedGrossProfitBdt = projectedRevenueBdt - projectedCogsBdt;
  const projectedOperatingExpensesBdt = Math.round(
    baselineOpExBdt * delFactor + input.additionalFixedExpenseBdt
  );
  const projectedOperatingProfitBdt = projectedGrossProfitBdt - projectedOperatingExpensesBdt;
  const baselineOpProfit = baselineRevenueBdt - baselineCogsBdt - baselineOpExBdt;

  return {
    projectedRevenueBdt,
    projectedCogsBdt,
    projectedGrossProfitBdt,
    projectedOperatingExpensesBdt,
    projectedOperatingProfitBdt,
    deltaOperatingProfitBdt: projectedOperatingProfitBdt - baselineOpProfit,
  };
}

export function detectOperationalAnomalies(params: {
  products: RiceProduct[];
  journalEntries: JournalEntry[];
  jobs: NotificationJob[];
  existingAlerts: AnomalyAlertRecord[];
}): AnomalyAlertRecord[] {
  const alerts: AnomalyAlertRecord[] = [];
  const nowIso = new Date().toISOString();

  // 1. Negative inventory or stock below reserved
  for (const p of params.products) {
    const avail = p.stockSacks - (p.reservedSacks ?? 0);
    const dedupeKey = `anom-inv-${p.id}`;
    if (avail < 0 && !params.existingAlerts.some((a) => a.dedupeKey === dedupeKey && a.status !== 'resolved')) {
      alerts.push({
        id: `anom-${Date.now()}-${p.id}`,
        dedupeKey,
        category: 'inventory',
        severity: 'critical',
        description: `Available stock for ${p.name.en} is negative (${avail}).`,
        affectedRecord: p.id,
        detectedValue: String(avail),
        expectedThreshold: '>= 0',
        assignedDepartment: 'Inventory',
        recommendedAction: 'Audit reserved orders and perform physical stock reconciliation.',
        status: 'new',
        detectedAt: nowIso,
      });
    }
  }

  // 2. Notification queue dead-letter backlog
  const dlqCount = params.jobs.filter((j) => j.status === 'dead_letter' || j.status === 'failed').length;
  if (dlqCount >= 5 && !params.existingAlerts.some((a) => a.dedupeKey === 'anom-queue-dlq' && a.status !== 'resolved')) {
    alerts.push({
      id: `anom-${Date.now()}-dlq`,
      dedupeKey: 'anom-queue-dlq',
      category: 'automation',
      severity: 'high',
      description: `${dlqCount} failed/dead-letter notification jobs detected.`,
      affectedRecord: 'notification_jobs',
      detectedValue: String(dlqCount),
      expectedThreshold: '< 5',
      assignedDepartment: 'System Alerts',
      recommendedAction: 'Inspect failed provider credentials in Automation Center -> Queue & Logs.',
      status: 'new',
      detectedAt: nowIso,
    });
  }

  // 3. Unbalanced journal entries
  for (const je of params.journalEntries) {
    const dr = je.lines.reduce((s, l) => s + l.debitBdt, 0);
    const cr = je.lines.reduce((s, l) => s + l.creditBdt, 0);
    if (Math.abs(dr - cr) > 0.01) {
      alerts.push({
        id: `anom-${Date.now()}-${je.id}`,
        dedupeKey: `anom-je-${je.id}`,
        category: 'finance',
        severity: 'critical',
        description: `Journal entry ${je.id} is unbalanced (DR ৳${dr} vs CR ৳${cr}).`,
        affectedRecord: je.id,
        detectedValue: `DR ${dr} / CR ${cr}`,
        expectedThreshold: 'DR == CR',
        assignedDepartment: 'Finance',
        recommendedAction: 'Post reversing entry and correct accounting lines.',
        status: 'new',
        detectedAt: nowIso,
      });
    }
  }

  return alerts;
}

export function auditDataQuality(params: {
  products: RiceProduct[];
  journalEntries: JournalEntry[];
}): DataQualityIssueRecord[] {
  const issues: DataQualityIssueRecord[] = [];
  for (const p of params.products) {
    if (!p.purchasePriceBdt || p.purchasePriceBdt <= 0) {
      issues.push({
        id: `dq-cost-${p.id}`,
        severity: 'warning',
        entityType: 'product',
        entityId: p.id,
        issue: `${p.name.en} is missing an explicit purchase cost (COGS falls back to 78% estimate).`,
        recommendedFix: 'Enter verified mill purchase price in Products editor.',
      });
    }
    if (!p.packs[0] || p.packs[0].weightKg <= 0) {
      issues.push({
        id: `dq-wt-${p.id}`,
        severity: 'critical',
        entityType: 'product',
        entityId: p.id,
        issue: `${p.name.en} has an invalid package weight.`,
        recommendedFix: 'Set valid kg package weight.',
      });
    }
  }
  for (const je of params.journalEntries) {
    const dr = je.lines.reduce((s, l) => s + l.debitBdt, 0);
    const cr = je.lines.reduce((s, l) => s + l.creditBdt, 0);
    if (Math.abs(dr - cr) > 0.01) {
      issues.push({
        id: `dq-je-${je.id}`,
        severity: 'critical',
        entityType: 'journal',
        entityId: je.id,
        issue: `Unbalanced journal ${je.id}: DR ৳${dr} != CR ৳${cr}`,
        recommendedFix: 'Reverse and re-post balanced journal entry.',
      });
    }
  }
  return issues;
}

export function runAllowlistedReport(params: {
  def: CustomReportDefinition;
  orders: OrderReceipt[];
  products: RiceProduct[];
  expenses: ExpenseRecord[];
}) {
  if (params.def.dataSource === 'orders') {
    const valid = params.orders.filter((o) => o.status !== 'cancelled');
    return {
      title: params.def.title,
      rowCount: valid.length,
      summaryTotalBdt: valid.reduce((s, o) => s + o.totalBdt, 0),
    };
  }
  if (params.def.dataSource === 'expenses') {
    const app = params.expenses.filter((e) => e.status === 'approved');
    return {
      title: params.def.title,
      rowCount: app.length,
      summaryTotalBdt: app.reduce((s, e) => s + e.amountBdt, 0),
    };
  }
  return {
    title: params.def.title,
    rowCount: params.products.length,
    summaryTotalBdt: params.products.reduce(
      (s, p) => s + p.stockSacks * (p.packs[0]?.priceBdt ?? 0),
      0
    ),
  };
}
