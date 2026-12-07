import {
  CustomerRecord,
  DeliveryZone,
  ExpenseRecord,
  JournalEntry,
  LaunchApprovalGate,
  LaunchEmergencyControls,
  OrderReceipt,
  PaymentMethod,
  PhysicalInventoryCountRecord,
  RiceProduct,
  SoftLaunchConfig,
} from '../types';
import { getDhakaDateParts } from './automationHubEngine';
import { calculatePricingMetrics } from './pricing';

export function isCheckoutAllowedInMode(
  mode: string,
  emergency: LaunchEmergencyControls
): { allowed: boolean; reasonEn: string; reasonBn: string } {
  if (emergency.maintenanceMode || mode === 'maintenance') {
    return {
      allowed: false,
      reasonEn: 'Storefront is currently in Maintenance Mode.',
      reasonBn: 'স্টোরফ্রন্ট বর্তমানে রক্ষণাবেক্ষণের জন্য বন্ধ আছে।',
    };
  }
  if (emergency.checkoutPaused || mode === 'checkout_suspended') {
    return {
      allowed: false,
      reasonEn: 'Checkout is temporarily suspended by store administration.',
      reasonBn: 'চেকআউট সাময়িকভাবে স্থগিত করা হয়েছে।',
    };
  }
  if (mode === 'coming_soon') {
    return {
      allowed: false,
      reasonEn: 'Store is launching soon. Ordering opens at soft launch.',
      reasonBn: 'স্টোরটি শীঘ্রই চালু হবে।',
    };
  }
  if (mode === 'catalog_only') {
    return {
      allowed: false,
      reasonEn: 'Catalog-only preview mode is active.',
      reasonBn: 'বর্তমানে শুধুমাত্র ক্যাটালগ প্রদর্শনী চালু আছে।',
    };
  }
  return { allowed: true, reasonEn: 'OK', reasonBn: 'OK' };
}

export function evaluateSoftLaunchOrderEligibility(params: {
  mode: string;
  softLaunch: SoftLaunchConfig;
  emergency: LaunchEmergencyControls;
  zone: DeliveryZone;
  paymentMethod: PaymentMethod;
  orderWeightKg: number;
  ordersTodayCount: number;
}): { ok: boolean; reason?: string } {
  const { mode, softLaunch, emergency, zone, paymentMethod, orderWeightKg, ordersTodayCount } = params;

  const modeCheck = isCheckoutAllowedInMode(mode, emergency);
  if (!modeCheck.allowed) {
    return { ok: false, reason: modeCheck.reasonEn };
  }

  if (zone === 'saidpur' && emergency.localDeliveryPaused) {
    return { ok: false, reason: 'Saidpur local home delivery is temporarily paused.' };
  }
  if (zone !== 'saidpur' && (emergency.nationwideCourierPaused || softLaunch.courierPaused)) {
    return { ok: false, reason: 'Nationwide courier delivery is currently paused.' };
  }

  if (mode === 'soft_launch' || softLaunch.enabled) {
    if (softLaunch.localDeliveryOnly && zone !== 'saidpur') {
      return {
        ok: false,
        reason: 'Soft launch is currently limited to Saidpur Pourashava home delivery only.',
      };
    }
    if (ordersTodayCount >= softLaunch.maxDailyOrders) {
      return {
        ok: false,
        reason: `Daily soft-launch capacity (${softLaunch.maxDailyOrders} orders/day) reached. Next window opens tomorrow.`,
      };
    }
    if (orderWeightKg > softLaunch.maxOrderWeightKg) {
      return {
        ok: false,
        reason: `Order weight (${orderWeightKg}kg) exceeds soft-launch limit (${softLaunch.maxOrderWeightKg}kg).`,
      };
    }
    if (!softLaunch.enabledPaymentMethods.includes(paymentMethod)) {
      return {
        ok: false,
        reason: `Payment method "${paymentMethod}" is disabled during soft launch.`,
      };
    }
  }

  return { ok: true };
}

export function verifyProductLaunchReadiness(products: RiceProduct[]) {
  return products.map((p) => {
    const pack = p.packs[0];
    const unitWeightKg = pack?.weightKg ?? 25;
    const price = pack?.priceBdt ?? 0;
    const cost = p.purchasePriceBdt ?? Math.round(price * 0.78);
    const pricing = calculatePricingMetrics({
      purchasePriceBdt: cost,
      regularPriceBdt: price,
      discountPriceBdt: p.discountPriceBdt,
      weightKg: unitWeightKg,
    });

    const missing: string[] = [];
    if (!p.name.bn.trim()) missing.push('Bengali name');
    if (!p.name.en.trim()) missing.push('English name');
    if (!p.brand?.trim()) missing.push('Brand');
    if (!p.sku?.trim()) missing.push('SKU');
    if (!pack || pack.weightKg <= 0) missing.push('Package weight');
    if (price <= 0) missing.push('Retail price');
    if (!p.image?.trim()) missing.push('Product photo');
    if (!p.description?.en?.trim()) missing.push('Description');

    const negativeMargin = pricing.profitPerUnitBdt < 0;
    return {
      productId: p.id,
      sku: p.sku ?? p.id,
      nameEn: p.name.en,
      unitLabel: unitWeightKg === 1 || unitWeightKg === 5 || unitWeightKg === 10 ? `${unitWeightKg}kg pack` : `${unitWeightKg}kg sack`,
      retailPriceBdt: price,
      purchaseCostBdt: cost,
      estimatedProfitBdt: pricing.profitPerUnitBdt,
      marginPct: pricing.grossMarginPct,
      negativeMargin,
      missingFields: missing,
      ready: missing.length === 0 && !negativeMargin,
    };
  });
}

export function computeInventoryReconciliation(params: {
  products: RiceProduct[];
  physicalCounts: PhysicalInventoryCountRecord[];
}) {
  const { products, physicalCounts } = params;
  return products.map((p) => {
    const count = physicalCounts.find((c) => c.productId === p.id);
    const packKg = p.packs[0]?.weightKg ?? 25;
    const unit: PhysicalInventoryCountRecord['unit'] =
      packKg <= 10 ? 'pack' : 'sack';
    const systemQty = p.stockSacks;
    const reservedQty = p.reservedSacks ?? 0;
    const damagedQty = count?.damagedQty ?? p.damagedSacks ?? 0;
    const physicalQty = count ? count.physicalQty : systemQty;
    const availableQty = Math.max(0, physicalQty - reservedQty - damagedQty);
    const discrepancyQty = physicalQty - systemQty;
    const unitCostBdt = p.purchasePriceBdt ?? Math.round((p.packs[0]?.priceBdt ?? 0) * 0.78);
    const valuationDiffBdt = discrepancyQty * unitCostBdt;

    return {
      productId: p.id,
      sku: p.sku ?? p.id,
      productName: p.name.en,
      unit,
      packWeightKg: packKg,
      systemQty,
      physicalQty,
      reservedQty,
      damagedQty,
      availableQty,
      discrepancyQty,
      unitCostBdt,
      valuationDiffBdt,
      status: count?.status ?? (discrepancyQty === 0 ? 'approved' : 'pending_review'),
    };
  });
}

export function classifyOperationalRecords(params: {
  orders: OrderReceipt[];
  customers: CustomerRecord[];
  products: RiceProduct[];
  expenses: ExpenseRecord[];
  journalEntries: JournalEntry[];
}) {
  const isTestTag = (txt: string) => /\b(test|demo|sample|cb-4821|cb-test|synthetic)\b/i.test(txt);

  const testOrders = params.orders.filter((o) => isTestTag(`${o.id} ${o.customerName}`));
  const verifiedOrders = params.orders.filter((o) => !isTestTag(`${o.id} ${o.customerName}`));
  const testCustomers = params.customers.filter((c) => isTestTag(`${c.id} ${c.name} ${c.notes}`));

  return {
    orders: {
      total: params.orders.length,
      testDemo: testOrders.length,
      verifiedOrUnknown: verifiedOrders.length,
    },
    customers: {
      total: params.customers.length,
      testDemo: testCustomers.length,
      verifiedOrUnknown: params.customers.length - testCustomers.length,
    },
    products: {
      total: params.products.length,
      verifiedCatalog: params.products.length,
    },
    expenses: {
      total: params.expenses.length,
    },
    journalEntries: {
      total: params.journalEntries.length,
    },
  };
}

export function approveLaunchGate(
  gates: LaunchApprovalGate[],
  gateId: LaunchApprovalGate['id'],
  actor: string,
  evidenceNote: string
): { ok: boolean; gates: LaunchApprovalGate[]; error?: string } {
  if (!actor.trim() || !evidenceNote.trim()) {
    return {
      ok: false,
      gates,
      error: 'Authorized actor and documented verification evidence are required to approve a launch gate.',
    };
  }
  const nowIso = new Date().toISOString();
  return {
    ok: true,
    gates: gates.map((g) =>
      g.id === gateId
        ? { ...g, status: 'approved', approvedBy: actor, approvedAt: nowIso, evidenceNote: evidenceNote.trim() }
        : g
    ),
  };
}

export function computeDailyClosingSummaryDhaka(params: {
  orders: OrderReceipt[];
  expenses: ExpenseRecord[];
  products: RiceProduct[];
  now?: Date;
}) {
  const dhaka = getDhakaDateParts(params.now);
  const todayOrders = params.orders.filter((o) => o.createdAt.startsWith(dhaka.dateStr));
  const nonCancelled = todayOrders.filter((o) => o.status !== 'cancelled' && o.status !== 'refunded');
  const completed = nonCancelled.filter((o) => o.status === 'delivered');
  const cancelled = todayOrders.filter((o) => o.status === 'cancelled');

  const recognizedRevenueBdt = completed.reduce((s, o) => s + o.totalBdt, 0);
  const orderValueTotalBdt = nonCancelled.reduce((s, o) => s + o.totalBdt, 0);
  const cashCollectedBdt = nonCancelled
    .filter((o) => o.paymentMethod === 'cod' && o.paymentStatus === 'paid')
    .reduce((s, o) => s + o.totalBdt, 0);
  const merchantCollectedBdt = nonCancelled
    .filter((o) => (o.paymentMethod === 'bkash' || o.paymentMethod === 'nagad') && o.paymentStatus === 'paid')
    .reduce((s, o) => s + o.totalBdt, 0);
  const codOutstandingBdt = nonCancelled
    .filter((o) => o.paymentMethod === 'cod' && o.paymentStatus !== 'paid')
    .reduce((s, o) => s + o.totalBdt, 0);
  const estimatedCogsBdt = Math.round(recognizedRevenueBdt * 0.78);
  const grossProfitBdt = recognizedRevenueBdt - estimatedCogsBdt;
  const approvedExpensesTodayBdt = params.expenses
    .filter((e) => e.status === 'approved' && e.date.startsWith(dhaka.dateStr))
    .reduce((s, e) => s + e.amountBdt, 0);

  return {
    dateDhaka: dhaka.dateStr,
    ordersTodayCount: todayOrders.length,
    awaitingConfirmation: nonCancelled.filter((o) => o.status === 'pending').length,
    completedCount: completed.length,
    cancelledCount: cancelled.length,
    orderValueTotalBdt,
    recognizedRevenueBdt,
    cashCollectedBdt,
    merchantCollectedBdt,
    codOutstandingBdt,
    estimatedCogsBdt,
    grossProfitBdt,
    approvedExpensesTodayBdt,
    lowStockCount: params.products.filter(
      (p) => Math.max(0, p.stockSacks - (p.reservedSacks ?? 0)) <= (p.lowStockThreshold ?? 10)
    ).length,
  };
}
