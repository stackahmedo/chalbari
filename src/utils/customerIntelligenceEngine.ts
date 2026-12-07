import {
  AbandonedCartRecord,
  CustomerActivityEvent,
  CustomerRecord,
  CustomerRfmScore,
  CustomerSegmentId,
  CustomerSegmentationThresholds,
  EnrichedCustomerProfile,
  OrderReceipt,
  RiceProduct,
} from '../types';

export const DEFAULT_SEGMENTATION_THRESHOLDS: CustomerSegmentationThresholds = {
  activeWithinDays: 30,
  inactiveAfterDays: 60,
  frequentMinOrders: 3,
  highValueMinBdt: 10000,
  abandonedCartMinutes: 60,
};

export function computeCustomerRfmScore(params: {
  recencyDays: number;
  frequencyCount: number;
  monetaryBdt: number;
}): CustomerRfmScore {
  const { recencyDays, frequencyCount, monetaryBdt } = params;
  const rScore: 1 | 2 | 3 | 4 | 5 =
    recencyDays <= 7 ? 5 : recencyDays <= 21 ? 4 : recencyDays <= 45 ? 3 : recencyDays <= 90 ? 2 : 1;
  const fScore: 1 | 2 | 3 | 4 | 5 =
    frequencyCount >= 8 ? 5 : frequencyCount >= 5 ? 4 : frequencyCount >= 3 ? 3 : frequencyCount >= 2 ? 2 : 1;
  const mScore: 1 | 2 | 3 | 4 | 5 =
    monetaryBdt >= 25000 ? 5 : monetaryBdt >= 12000 ? 4 : monetaryBdt >= 5000 ? 3 : monetaryBdt >= 2000 ? 2 : 1;

  const totalScore = rScore + fScore + mScore;
  let rfmLabel: CustomerRfmScore['rfmLabel'] = 'Potential Loyalist';
  if (frequencyCount === 0) rfmLabel = 'Inactive';
  else if (rScore >= 4 && fScore >= 4 && mScore >= 4) rfmLabel = 'Champions';
  else if (fScore >= 3 && mScore >= 3) rfmLabel = 'Loyal';
  else if (rScore >= 4 && frequencyCount === 1) rfmLabel = 'New';
  else if (rScore <= 2 && fScore >= 2) rfmLabel = 'At Risk';
  else if (rScore === 1) rfmLabel = 'Inactive';

  const explanation = `R=${rScore} (${recencyDays}d ago), F=${fScore} (${frequencyCount} completed), M=${mScore} (৳${monetaryBdt.toLocaleString()}) → ${rfmLabel}`;
  return {
    recencyDays,
    frequencyCount,
    monetaryBdt,
    rScore,
    fScore,
    mScore,
    totalScore,
    rfmLabel,
    explanation,
  };
}

export function buildEnrichedCustomers(params: {
  customers: CustomerRecord[];
  orders: OrderReceipt[];
  products: RiceProduct[];
  abandonedCarts?: AbandonedCartRecord[];
  thresholds?: CustomerSegmentationThresholds;
  now?: Date;
}): EnrichedCustomerProfile[] {
  const {
    customers,
    orders,
    products,
    abandonedCarts = [],
    thresholds = DEFAULT_SEGMENTATION_THRESHOLDS,
    now = new Date(),
  } = params;

  const byPhone = new Map<string, CustomerRecord>();
  for (const c of customers) {
    byPhone.set(c.phone.trim(), c);
  }

  // Also include order-only buyers without duplicating CRM entries
  const ordersByPhone = new Map<string, OrderReceipt[]>();
  for (const o of orders) {
    const ph = o.phone.trim();
    const list = ordersByPhone.get(ph) ?? [];
    list.push(o);
    ordersByPhone.set(ph, list);
    if (!byPhone.has(ph)) {
      byPhone.set(ph, {
        id: `cust-${ph.replace(/\D/g, '') || o.id}`,
        name: o.customerName,
        phone: ph,
        email: '',
        addresses: o.address ? [o.address] : [],
        classification: o.source === 'wholesale_conversion' ? 'wholesale' : 'new',
        notes: '',
        marketingConsent: false,
        accountStatus: 'active',
        createdAt: o.createdAt,
      });
    }
  }

  const productCatMap = new Map(products.map((p) => [p.id, p.category]));
  const result: EnrichedCustomerProfile[] = [];

  for (const [phone, base] of byPhone.entries()) {
    const custOrders = ordersByPhone.get(phone) ?? [];
    const completed = custOrders.filter((o) => o.status !== 'cancelled' && o.status !== 'refunded');
    const cancelled = custOrders.filter((o) => o.status === 'cancelled');
    const refunded = custOrders.filter((o) => o.status === 'refunded');

    const lifetimeValueBdt = completed.reduce((s, o) => s + o.totalBdt, 0);
    const refundedBdt = refunded.reduce((s, o) => s + o.totalBdt, 0);
    const outstandingBalanceBdt = completed
      .filter((o) => o.paymentStatus !== 'paid')
      .reduce((s, o) => s + o.totalBdt, 0);
    const averageOrderValueBdt =
      completed.length > 0 ? Math.round(lifetimeValueBdt / completed.length) : 0;

    const sortedCompleted = [...completed].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    const lastPurchaseAt = sortedCompleted[0]?.createdAt;
    const recencyDays = lastPurchaseAt
      ? Math.max(0, Math.floor((now.getTime() - new Date(lastPurchaseAt).getTime()) / 86400000))
      : 999;

    const prefMethodCount = new Map<string, number>();
    const cats = new Set<string>();
    for (const o of completed) {
      const m = o.zone === 'saidpur' ? 'Saidpur Home Delivery' : 'Nationwide Courier';
      prefMethodCount.set(m, (prefMethodCount.get(m) ?? 0) + 1);
      for (const item of o.items) {
        const cat = productCatMap.get(item.productId);
        if (cat) cats.add(cat);
      }
    }
    const preferredDeliveryMethod =
      Array.from(prefMethodCount.entries()).sort((a, b) => b[1] - a[1])[0]?.[0] ?? 'Saidpur Home Delivery';

    const rfm = computeCustomerRfmScore({
      recencyDays,
      frequencyCount: completed.length,
      monetaryBdt: lifetimeValueBdt,
    });

    const segments: CustomerSegmentId[] = [];
    if (completed.length <= 1) segments.push('new_customers');
    if (completed.length >= 2) segments.push('returning_customers');
    if (recencyDays <= thresholds.activeWithinDays) segments.push('active_customers');
    if (recencyDays >= thresholds.inactiveAfterDays) segments.push('inactive_customers');
    if (completed.length >= thresholds.frequentMinOrders) segments.push('frequent_buyers');
    if (lifetimeValueBdt >= thresholds.highValueMinBdt) segments.push('high_value_customers');
    if (base.classification === 'wholesale' || custOrders.some((o) => o.source === 'wholesale_conversion')) {
      segments.push('wholesale_customers');
    } else {
      segments.push('retail_customers');
    }
    if (outstandingBalanceBdt > 0) segments.push('outstanding_balance');
    if (abandonedCarts.some((a) => a.customerId === base.id && a.recoveryStatus !== 'recovered')) {
      segments.push('abandoned_carts');
    }
    if (cats.size > 0) segments.push('category_interest');

    const tags = base.notes.match(/#[a-zA-Z0-9_-]+/g) ?? [];

    result.push({
      ...base,
      classification:
        base.classification === 'new' && completed.length > 1 ? 'returning' : base.classification,
      tags,
      totalOrders: custOrders.length,
      completedOrders: completed.length,
      cancelledOrders: cancelled.length,
      lifetimeValueBdt,
      refundedBdt,
      outstandingBalanceBdt,
      averageOrderValueBdt,
      preferredDeliveryMethod,
      lastPurchaseAt,
      lastActivityAt: lastPurchaseAt ?? base.createdAt,
      interestedCategories: Array.from(cats),
      segments,
      rfm,
    });
  }

  return result;
}

export function computeConversionFunnel(params: {
  activityEvents: CustomerActivityEvent[];
  orders: OrderReceipt[];
}) {
  const { activityEvents, orders } = params;
  const sessionSet = (names: CustomerActivityEvent['eventName'][]) => {
    const s = new Set<string>();
    for (const ev of activityEvents) {
      if (names.includes(ev.eventName)) s.add(ev.sessionHash);
    }
    return s.size;
  };

  const validOrders = orders.filter((o) => o.status !== 'cancelled' && o.status !== 'refunded');
  const completedOrders = orders.filter((o) => o.status === 'delivered');

  const sessions = Math.max(sessionSet(['session.started', 'product.viewed', 'product.searched']), 0);
  const productViews = sessionSet(['product.viewed']);
  const addToCarts = sessionSet(['cart.item_added']);
  const checkoutStarts = sessionSet(['checkout.started']);
  const ordersCreated = validOrders.length;
  const ordersCompleted = completedOrders.length;

  const stages = [
    { stage: '1. Website Session (Unique)', count: sessions },
    { stage: '2. Product View (Unique Sessions)', count: productViews },
    { stage: '3. Add to Cart (Unique Sessions)', count: addToCarts },
    { stage: '4. Checkout Started (Unique Sessions)', count: checkoutStarts },
    { stage: '5. Verified Orders Created (Non-Cancelled)', count: ordersCreated },
    { stage: '6. Completed Orders', count: ordersCompleted },
  ].map((s, idx, arr) => {
    const prev = idx === 0 ? s.count : arr[idx - 1].count;
    const convPct = prev > 0 ? Math.round((s.count / prev) * 1000) / 10 : 0;
    const dropPct = prev > 0 ? Math.max(0, Math.round((100 - convPct) * 10) / 10) : 0;
    return { ...s, stageConversionPct: idx === 0 ? 100 : convPct, dropOffPct: idx === 0 ? 0 : dropPct };
  });

  const overallConversionPct =
    sessions > 0 ? Math.round((ordersCompleted / sessions) * 1000) / 10 : 0;

  return { stages, overallConversionPct };
}

export function detectAbandonedCarts(params: {
  activityEvents: CustomerActivityEvent[];
  customers: CustomerRecord[];
  thresholdMinutes?: number;
  now?: Date;
}): AbandonedCartRecord[] {
  const { activityEvents, customers, thresholdMinutes = 60, now = new Date() } = params;
  const bySession = new Map<string, CustomerActivityEvent[]>();

  for (const ev of activityEvents) {
    const list = bySession.get(ev.sessionHash) ?? [];
    list.push(ev);
    bySession.set(ev.sessionHash, list);
  }

  const abandoned: AbandonedCartRecord[] = [];
  for (const [sessionHash, list] of bySession.entries()) {
    const hasCartAdd = list.some((e) => e.eventName === 'cart.item_added');
    const hasCheckoutDone = list.some((e) => e.eventName === 'checkout.completed');
    if (!hasCartAdd || hasCheckoutDone) continue;

    const sorted = [...list].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    const latest = sorted[0];
    const inactiveMinutes = (now.getTime() - new Date(latest.createdAt).getTime()) / 60000;
    if (inactiveMinutes < thresholdMinutes) continue;

    const custId = list.find((e) => e.customerId)?.customerId;
    const cust = custId ? customers.find((c) => c.id === custId) : undefined;
    const consent = Boolean(cust?.marketingConsent);
    const productIds = Array.from(
      new Set(list.filter((e) => e.productId).map((e) => e.productId!))
    );
    const estimatedValueBdt = list.reduce((s, e) => Math.max(s, e.amountBdt ?? 0), 0);

    abandoned.push({
      id: `abc-${sessionHash.slice(0, 10)}`,
      sessionHash,
      customerId: cust?.id,
      customerName: cust?.name ?? 'Anonymous Session',
      productIds,
      estimatedValueBdt,
      lastActivityAt: latest.createdAt,
      abandonedAt: new Date(new Date(latest.createdAt).getTime() + thresholdMinutes * 60000).toISOString(),
      recoveryStatus: consent ? 'eligible_with_consent' : 'suppressed_no_consent',
      marketingConsent: consent,
    });
  }

  return abandoned;
}

export function computeProductInterestAnalytics(params: {
  activityEvents: CustomerActivityEvent[];
  products: RiceProduct[];
  orders: OrderReceipt[];
}) {
  const { activityEvents, products, orders } = params;
  const viewCounts = new Map<string, number>();
  const addCounts = new Map<string, number>();
  const removeCounts = new Map<string, number>();
  const purchaseCounts = new Map<string, number>();
  const searchTerms = new Map<string, { count: number; zeroResults: boolean }>();

  for (const ev of activityEvents) {
    if (ev.eventName === 'product.viewed' && ev.productId) {
      viewCounts.set(ev.productId, (viewCounts.get(ev.productId) ?? 0) + 1);
    }
    if (ev.eventName === 'cart.item_added' && ev.productId) {
      addCounts.set(ev.productId, (addCounts.get(ev.productId) ?? 0) + 1);
    }
    if (ev.eventName === 'cart.item_removed' && ev.productId) {
      removeCounts.set(ev.productId, (removeCounts.get(ev.productId) ?? 0) + 1);
    }
    if (ev.eventName === 'product.searched' && ev.searchTerm) {
      const term = ev.searchTerm.trim().toLowerCase();
      const prev = searchTerms.get(term) ?? { count: 0, zeroResults: false };
      searchTerms.set(term, {
        count: prev.count + 1,
        zeroResults: prev.zeroResults || ev.searchResultCount === 0,
      });
    }
  }

  for (const o of orders.filter((x) => x.status !== 'cancelled' && x.status !== 'refunded')) {
    for (const item of o.items) {
      purchaseCounts.set(item.productId, (purchaseCounts.get(item.productId) ?? 0) + item.quantity);
    }
  }

  const productRows = products.map((p) => {
    const views = viewCounts.get(p.id) ?? 0;
    const adds = addCounts.get(p.id) ?? 0;
    const removes = removeCounts.get(p.id) ?? 0;
    const purchases = purchaseCounts.get(p.id) ?? 0;
    const conversionPct = views > 0 ? Math.round((purchases / views) * 1000) / 10 : 0;
    const avail = Math.max(0, p.stockSacks - (p.reservedSacks ?? 0));
    return {
      productId: p.id,
      name: p.name.en,
      views,
      adds,
      removes,
      purchases,
      conversionPct,
      outOfStockInterest: avail === 0 && (views > 0 || adds > 0),
    };
  });

  const zeroResultSearches = Array.from(searchTerms.entries())
    .filter(([, v]) => v.zeroResults)
    .map(([term, v]) => ({ term, count: v.count }));

  return { productRows, zeroResultSearches };
}

export function computeRetentionAndAttribution(params: {
  enrichedCustomers: EnrichedCustomerProfile[];
  activityEvents: CustomerActivityEvent[];
  orders: OrderReceipt[];
}) {
  const { enrichedCustomers, activityEvents, orders } = params;
  const activeBuyers = enrichedCustomers.filter((c) => c.completedOrders > 0);
  const repeatBuyers = activeBuyers.filter((c) => c.completedOrders >= 2);
  const repeatPurchaseRatePct =
    activeBuyers.length > 0 ? Math.round((repeatBuyers.length / activeBuyers.length) * 1000) / 10 : 0;

  const channelStats = new Map<
    string,
    { sessions: Set<string>; views: number; checkouts: number }
  >();
  for (const ev of activityEvents) {
    const ch = ev.referringChannel ?? 'direct';
    const cur = channelStats.get(ch) ?? { sessions: new Set<string>(), views: 0, checkouts: 0 };
    cur.sessions.add(ev.sessionHash);
    if (ev.eventName === 'product.viewed') cur.views += 1;
    if (ev.eventName === 'checkout.started') cur.checkouts += 1;
    channelStats.set(ch, cur);
  }

  const attribution = Array.from(channelStats.entries()).map(([channel, st]) => ({
    channel,
    sessions: st.sessions.size,
    views: st.views,
    checkouts: st.checkouts,
  }));

  const validOrders = orders.filter((o) => o.status !== 'cancelled' && o.status !== 'refunded');
  const cohortsMap = new Map<string, { customers: number; repeatCustomers: number }>();
  for (const c of enrichedCustomers) {
    const month = c.createdAt.slice(0, 7);
    const cur = cohortsMap.get(month) ?? { customers: 0, repeatCustomers: 0 };
    cur.customers += 1;
    if (c.completedOrders >= 2) cur.repeatCustomers += 1;
    cohortsMap.set(month, cur);
  }

  return {
    totalBuyers: activeBuyers.length,
    repeatBuyers: repeatBuyers.length,
    repeatPurchaseRatePct,
    verifiedCompletedOrders: validOrders.length,
    attribution,
    cohorts: Array.from(cohortsMap.entries()).map(([month, data]) => ({
      month,
      ...data,
      retentionPct: data.customers > 0 ? Math.round((data.repeatCustomers / data.customers) * 100) : 0,
    })),
  };
}
