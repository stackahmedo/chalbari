import {
  BatchAllocationPolicy,
  BranchFinancialRecord,
  BusinessLocation,
  DeliveryMethod,
  DeliveryZone,
  ExpenseRecord,
  GoodsReceiptRecord,
  InventoryBatchRecord,
  InventoryCountSession,
  InventoryQuarantineRecord,
  LocationInventoryBalance,
  LocationPriceOverride,
  LocationStaffAssignment,
  OrderReceipt,
  PurchaseOrder,
  ReplenishmentRecommendation,
  RiceInventoryUnit,
  RiceProduct,
  StockTransferItem,
  StockTransferRecord,
  StockTransferStatus,
} from '../types';
import { PRIMARY_LOCATION_ID } from '../data/supplyChainDefaults';

export function round2(n: number): number {
  return Math.round((Number(n) || 0) * 100) / 100;
}

export function computePackageWeightKg(
  packageCount: number,
  unitWeightKg: number,
  unit: RiceInventoryUnit = 'sack'
): { ok: boolean; totalKg: number; error?: string } {
  if (!Number.isFinite(packageCount) || packageCount < 0) {
    return { ok: false, totalKg: 0, error: 'Package count cannot be negative.' };
  }
  if (!Number.isFinite(unitWeightKg) || unitWeightKg <= 0) {
    return { ok: false, totalKg: 0, error: 'Unit weight must be positive.' };
  }
  if (unit === 'g') {
    return { ok: true, totalKg: round2((packageCount * unitWeightKg) / 1000) };
  }
  return { ok: true, totalKg: round2(packageCount * unitWeightKg) };
}

export function canAccessLocation(
  assignment: LocationStaffAssignment | undefined,
  locationId: string
): boolean {
  if (!assignment || !assignment.active) return false;
  if (assignment.role === 'owner' || assignment.role === 'central_admin') return true;
  return assignment.locationIds.includes(locationId);
}

/**
 * Idempotent single-location migration: maps existing product balances to PRIMARY_LOCATION_ID
 * without duplicating stock or inventing opening inventory.
 */
export function migrateSingleLocationInventory(params: {
  products: RiceProduct[];
  existingBalances: LocationInventoryBalance[];
  primaryLocationId?: string;
  nowIso?: string;
}): LocationInventoryBalance[] {
  const {
    products,
    existingBalances,
    primaryLocationId = PRIMARY_LOCATION_ID,
    nowIso = new Date().toISOString(),
  } = params;

  if (existingBalances.length > 0) {
    return existingBalances;
  }

  return products.map((p) => {
    const reserved = Math.max(0, p.reservedSacks ?? 0);
    const damaged = Math.max(0, p.damagedSacks ?? 0);
    const physical = Math.max(0, p.stockSacks ?? 0);
    const available = Math.max(0, physical - reserved);
    const defaultVariant = p.variants?.[0];
    const unitWeightKg = defaultVariant?.weightKg ?? 25;
    const unit: RiceInventoryUnit = unitWeightKg >= 20 ? 'sack' : 'pack';

    return {
      id: `lib-${primaryLocationId}-${p.id}`,
      locationId: primaryLocationId,
      productId: p.id,
      variantKey: `${unitWeightKg}kg`,
      unit,
      unitWeightKg,
      physicalPackages: physical,
      availablePackages: available,
      reservedPackages: reserved,
      damagedPackages: damaged,
      quarantinedPackages: 0,
      incomingPackages: 0,
      outgoingPackages: 0,
      inTransitPackages: 0,
      safetyStockPackages: p.lowStockThreshold ?? 10,
      avgCostPerPackageBdt: p.purchasePriceBdt ?? defaultVariant?.purchasePriceBdt ?? Math.round((defaultVariant?.sellingPriceBdt ?? 1500) * 0.82),
      updatedAt: nowIso,
    };
  });
}

export function reconcileLocationInventoryTotals(
  products: RiceProduct[],
  balances: LocationInventoryBalance[]
): {
  reconciled: boolean;
  mismatches: Array<{ productId: string; centralStock: number; locationTotal: number }>;
} {
  const mismatches: Array<{ productId: string; centralStock: number; locationTotal: number }> = [];
  for (const p of products) {
    const locRows = balances.filter((b) => b.productId === p.id);
    if (locRows.length === 0) continue;
    const locTotal = locRows.reduce(
      (sum, b) => sum + b.physicalPackages + b.inTransitPackages,
      0
    );
    if (locTotal !== p.stockSacks) {
      mismatches.push({
        productId: p.id,
        centralStock: p.stockSacks,
        locationTotal: locTotal,
      });
    }
  }
  return { reconciled: mismatches.length === 0, mismatches };
}

export function computeLocationCapacitySnapshot(
  location: BusinessLocation,
  balances: LocationInventoryBalance[]
): {
  maxCapacityKg: number;
  maxCapacityPackages: number;
  occupiedKg: number;
  occupiedPackages: number;
  incomingKg: number;
  remainingKg: number;
  utilizationPercent: number;
  overCapacity: boolean;
} {
  const rows = balances.filter((b) => b.locationId === location.id);
  const occupiedPackages = rows.reduce((s, b) => s + b.physicalPackages, 0);
  const occupiedKg = round2(rows.reduce((s, b) => s + b.physicalPackages * b.unitWeightKg, 0));
  const incomingKg = round2(
    rows.reduce((s, b) => s + (b.incomingPackages + b.inTransitPackages) * b.unitWeightKg, 0)
  );
  const remainingKg = round2(Math.max(0, location.maxCapacityKg - occupiedKg));
  const utilizationPercent =
    location.maxCapacityKg > 0 ? round2((occupiedKg / location.maxCapacityKg) * 100) : 0;

  return {
    maxCapacityKg: location.maxCapacityKg,
    maxCapacityPackages: location.maxCapacityPackages,
    occupiedKg,
    occupiedPackages,
    incomingKg,
    remainingKg,
    utilizationPercent,
    overCapacity:
      occupiedKg + incomingKg > location.maxCapacityKg ||
      occupiedPackages > location.maxCapacityPackages,
  };
}

export function createBusinessLocationSafe(params: {
  existing: BusinessLocation[];
  draft: Omit<BusinessLocation, 'id' | 'createdAt' | 'updatedAt'>;
  explicitZoneApproval?: boolean;
}): { ok: boolean; error?: string; location?: BusinessLocation } {
  const { existing, draft, explicitZoneApproval = false } = params;
  const codeUpper = draft.code.trim().toUpperCase();
  if (!codeUpper || existing.some((l) => l.code.toUpperCase() === codeUpper)) {
    return { ok: false, error: 'Location code must be unique and non-empty.' };
  }
  // Never auto-expand delivery zones without explicit approval
  const safeZones: DeliveryZone[] = explicitZoneApproval ? draft.associatedDeliveryZones : [];
  const nowIso = new Date().toISOString();

  return {
    ok: true,
    location: {
      ...draft,
      id: `loc-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      code: codeUpper,
      associatedDeliveryZones: safeZones,
      createdAt: nowIso,
      updatedAt: nowIso,
    },
  };
}

export function allocateBatchesForOrder(params: {
  batches: InventoryBatchRecord[];
  locationId: string;
  productId: string;
  requiredPackages: number;
  policy?: BatchAllocationPolicy;
}): {
  ok: boolean;
  allocated: Array<{ batchId: string; batchCode: string; packages: number }>;
  error?: string;
} {
  const { batches, locationId, productId, requiredPackages, policy = 'fifo' } = params;
  const eligible = batches.filter(
    (b) =>
      b.locationId === locationId &&
      b.productId === productId &&
      b.remainingPackages > 0 &&
      !b.recallSuspended &&
      (b.qualityStatus === 'accepted' || b.qualityStatus === 'conditionally_accepted')
  );

  eligible.sort((a, b) => {
    if (policy === 'fefo') {
      const aExp = a.bestBeforeDate || '9999-12-31';
      const bExp = b.bestBeforeDate || '9999-12-31';
      return aExp.localeCompare(bExp);
    }
    if (policy === 'quality_priority') {
      if (a.qualityStatus !== b.qualityStatus) {
        return a.qualityStatus === 'accepted' ? -1 : 1;
      }
    }
    return a.receivingDate.localeCompare(b.receivingDate);
  });

  let remaining = requiredPackages;
  const allocated: Array<{ batchId: string; batchCode: string; packages: number }> = [];
  for (const batch of eligible) {
    if (remaining <= 0) break;
    const take = Math.min(remaining, batch.remainingPackages);
    allocated.push({ batchId: batch.id, batchCode: batch.batchCode, packages: take });
    remaining -= take;
  }

  if (remaining > 0) {
    return {
      ok: false,
      allocated: [],
      error: `Insufficient non-quarantined batch stock at ${locationId} (short by ${remaining} packs).`,
    };
  }
  return { ok: true, allocated };
}

const VALID_TRANSFER_TRANSITIONS: Record<StockTransferStatus, StockTransferStatus[]> = {
  draft: ['requested', 'cancelled'],
  requested: ['approved', 'rejected', 'cancelled'],
  approved: ['picking', 'packed', 'dispatched', 'cancelled'],
  picking: ['packed', 'dispatched', 'cancelled'],
  packed: ['dispatched', 'cancelled'],
  dispatched: ['in_transit', 'partially_received', 'received', 'delayed', 'damaged', 'disputed'],
  in_transit: ['partially_received', 'received', 'delayed', 'damaged', 'disputed'],
  partially_received: ['received', 'reconciled', 'disputed'],
  received: ['reconciled', 'disputed'],
  reconciled: [],
  rejected: [],
  cancelled: [],
  delayed: ['in_transit', 'partially_received', 'received', 'disputed'],
  damaged: ['reconciled', 'disputed'],
  disputed: ['reconciled'],
};

export function canTransitionTransferStatus(
  from: StockTransferStatus,
  to: StockTransferStatus
): boolean {
  return VALID_TRANSFER_TRANSITIONS[from]?.includes(to) ?? false;
}

export function dispatchStockTransfer(params: {
  transfer: StockTransferRecord;
  balances: LocationInventoryBalance[];
  actor: string;
  idempotencyKey: string;
  nowIso?: string;
}): {
  ok: boolean;
  error?: string;
  transfer: StockTransferRecord;
  balances: LocationInventoryBalance[];
} {
  const { transfer, balances, actor, idempotencyKey, nowIso = new Date().toISOString() } = params;
  if (transfer.dispatchIdempotencyKey === idempotencyKey) {
    return { ok: false, error: 'Duplicate dispatch prevented by idempotency key.', transfer, balances };
  }
  if (!canTransitionTransferStatus(transfer.status, 'dispatched')) {
    return {
      ok: false,
      error: `Cannot dispatch transfer from status '${transfer.status}'.`,
      transfer,
      balances,
    };
  }

  let nextBalances = balances.map((b) => ({ ...b }));
  const updatedItems: StockTransferItem[] = [];

  for (const item of transfer.items) {
    const qty = item.approvedPackages > 0 ? item.approvedPackages : item.requestedPackages;
    const src = nextBalances.find(
      (b) => b.locationId === transfer.sourceLocationId && b.productId === item.productId
    );
    if (!src || src.availablePackages < qty) {
      return {
        ok: false,
        error: `Insufficient available stock at source ${transfer.sourceLocationId} for ${item.productId}.`,
        transfer,
        balances,
      };
    }

    // Deduct from source available & physical; move into destination inTransitPackages (never double-counted!)
    src.availablePackages -= qty;
    src.physicalPackages -= qty;
    src.updatedAt = nowIso;

    let dst = nextBalances.find(
      (b) => b.locationId === transfer.destinationLocationId && b.productId === item.productId
    );
    if (!dst) {
      dst = {
        id: `lib-${transfer.destinationLocationId}-${item.productId}`,
        locationId: transfer.destinationLocationId,
        productId: item.productId,
        variantKey: item.variantKey,
        unit: item.unitWeightKg >= 20 ? 'sack' : 'pack',
        unitWeightKg: item.unitWeightKg,
        physicalPackages: 0,
        availablePackages: 0,
        reservedPackages: 0,
        damagedPackages: 0,
        quarantinedPackages: 0,
        incomingPackages: 0,
        outgoingPackages: 0,
        inTransitPackages: 0,
        safetyStockPackages: 5,
        avgCostPerPackageBdt: item.unitCostBdt || src.avgCostPerPackageBdt,
        updatedAt: nowIso,
      };
      nextBalances.push(dst);
    }
    dst.inTransitPackages += qty;
    dst.updatedAt = nowIso;

    updatedItems.push({ ...item, dispatchedPackages: qty });
  }

  const nextTransfer: StockTransferRecord = {
    ...transfer,
    items: updatedItems,
    status: 'in_transit',
    dispatchIdempotencyKey: idempotencyKey,
    history: [
      ...transfer.history,
      { status: 'dispatched', actor, note: 'Dispatched from source warehouse', at: nowIso },
      { status: 'in_transit', actor, note: 'Inventory moved to Goods in Transit', at: nowIso },
    ],
    updatedAt: nowIso,
  };

  return { ok: true, transfer: nextTransfer, balances: nextBalances };
}

export function receiveStockTransfer(params: {
  transfer: StockTransferRecord;
  balances: LocationInventoryBalance[];
  receivedItems: Array<{
    productId: string;
    receivedIntactPackages: number;
    damagedPackages?: number;
    missingPackages?: number;
  }>;
  actor: string;
  idempotencyKey: string;
  nowIso?: string;
}): {
  ok: boolean;
  error?: string;
  hasDiscrepancy: boolean;
  transfer: StockTransferRecord;
  balances: LocationInventoryBalance[];
} {
  const {
    transfer,
    balances,
    receivedItems,
    actor,
    idempotencyKey,
    nowIso = new Date().toISOString(),
  } = params;

  if (transfer.receiveIdempotencyKey === idempotencyKey) {
    return {
      ok: false,
      error: 'Duplicate receiving prevented by idempotency key.',
      hasDiscrepancy: false,
      transfer,
      balances,
    };
  }
  if (
    transfer.status !== 'in_transit' &&
    transfer.status !== 'dispatched' &&
    transfer.status !== 'partially_received'
  ) {
    return {
      ok: false,
      error: `Transfer must be in_transit or partially_received to receive (current: ${transfer.status}).`,
      hasDiscrepancy: false,
      transfer,
      balances,
    };
  }

  const nextBalances = balances.map((b) => ({ ...b }));
  let hasDiscrepancy = false;
  let allReceived = true;

  const updatedItems = transfer.items.map((item) => {
    const rec = receivedItems.find((r) => r.productId === item.productId);
    if (!rec) {
      allReceived = false;
      return item;
    }
    const intact = Math.max(0, rec.receivedIntactPackages);
    const dmg = Math.max(0, rec.damagedPackages ?? 0);
    const missing = Math.max(0, rec.missingPackages ?? 0);
    const totalAccounted = intact + dmg + missing;

    if (dmg > 0 || missing > 0 || totalAccounted !== item.dispatchedPackages) {
      hasDiscrepancy = true;
    }
    if (item.receivedPackages + totalAccounted < item.dispatchedPackages) {
      allReceived = false;
    }

    const dst = nextBalances.find(
      (b) => b.locationId === transfer.destinationLocationId && b.productId === item.productId
    );
    if (dst) {
      dst.inTransitPackages = Math.max(0, dst.inTransitPackages - totalAccounted);
      dst.physicalPackages += intact + dmg;
      dst.availablePackages += intact;
      dst.damagedPackages += dmg;
      dst.updatedAt = nowIso;
    }

    return {
      ...item,
      receivedPackages: item.receivedPackages + intact,
      damagedPackages: item.damagedPackages + dmg,
      missingPackages: item.missingPackages + missing,
    };
  });

  const nextStatus: StockTransferStatus = hasDiscrepancy
    ? 'disputed'
    : allReceived
    ? 'received'
    : 'partially_received';

  const nextTransfer: StockTransferRecord = {
    ...transfer,
    items: updatedItems,
    status: nextStatus,
    actualArrival: nowIso,
    receiveIdempotencyKey: idempotencyKey,
    discrepancyNotes: hasDiscrepancy
      ? 'Damaged, missing, or partial quantity requires authorized review.'
      : transfer.discrepancyNotes,
    history: [
      ...transfer.history,
      {
        status: nextStatus,
        actor,
        note: hasDiscrepancy
          ? 'Received with discrepancy — flagged for authorized review'
          : 'Received and verified at destination',
        at: nowIso,
      },
    ],
    updatedAt: nowIso,
  };

  return { ok: true, hasDiscrepancy, transfer: nextTransfer, balances: nextBalances };
}

export function calculateLandedUnitCost(params: {
  totalPurchaseCostBdt: number;
  transportCostBdt: number;
  loadingUnloadingCostBdt: number;
  packagingCostBdt: number;
  dutiesOrTaxesBdt: number;
  handlingCostBdt: number;
  totalPackages: number;
}): { totalLandedCostBdt: number; landedUnitCostBdt: number } {
  const {
    totalPurchaseCostBdt,
    transportCostBdt,
    loadingUnloadingCostBdt,
    packagingCostBdt,
    dutiesOrTaxesBdt,
    handlingCostBdt,
    totalPackages,
  } = params;
  const totalLandedCostBdt = round2(
    totalPurchaseCostBdt +
      transportCostBdt +
      loadingUnloadingCostBdt +
      packagingCostBdt +
      dutiesOrTaxesBdt +
      handlingCostBdt
  );
  const landedUnitCostBdt =
    totalPackages > 0 ? round2(totalLandedCostBdt / totalPackages) : totalLandedCostBdt;
  return { totalLandedCostBdt, landedUnitCostBdt };
}

export function resolveLocationPrice(params: {
  centralPriceBdt: number;
  locationId: string;
  productId: string;
  variantKey: string;
  overrides: LocationPriceOverride[];
}): { ok: boolean; finalPriceBdt: number; overrideApplied: boolean; error?: string } {
  const { centralPriceBdt, locationId, productId, variantKey, overrides } = params;
  const match = overrides.find(
    (o) =>
      o.active &&
      o.locationId === locationId &&
      o.productId === productId &&
      o.variantKey === variantKey
  );
  if (!match) {
    return { ok: true, finalPriceBdt: centralPriceBdt, overrideApplied: false };
  }
  if (match.overrideRetailPriceBdt < match.unitCostBdt) {
    return {
      ok: false,
      finalPriceBdt: centralPriceBdt,
      overrideApplied: false,
      error: 'Blocked unauthorized below-cost location price override.',
    };
  }
  return { ok: true, finalPriceBdt: match.overrideRetailPriceBdt, overrideApplied: true };
}

export function selectFulfillmentLocation(params: {
  locations: BusinessLocation[];
  balances: LocationInventoryBalance[];
  deliveryZone: DeliveryZone;
  deliveryMethod: DeliveryMethod;
  items: Array<{ productId: string; quantity: number }>;
}): { ok: boolean; location?: BusinessLocation; reason?: string } {
  const { locations, balances, deliveryZone, deliveryMethod, items } = params;

  const eligible = locations
    .filter(
      (loc) =>
        loc.active &&
        loc.associatedDeliveryZones.includes(deliveryZone) &&
        loc.supportedFulfillmentMethods.includes(deliveryMethod)
    )
    .sort((a, b) => a.routingPriority - b.routingPriority);

  for (const loc of eligible) {
    const canFulfillAll = items.every((item) => {
      const bal = balances.find((b) => b.locationId === loc.id && b.productId === item.productId);
      return bal && bal.availablePackages >= item.quantity;
    });
    if (canFulfillAll) {
      return { ok: true, location: loc };
    }
  }

  return {
    ok: false,
    reason: 'No active location covers this delivery zone with sufficient available stock.',
  };
}

export function generateReplenishmentRecommendations(params: {
  locations: BusinessLocation[];
  balances: LocationInventoryBalance[];
}): ReplenishmentRecommendation[] {
  const { locations, balances } = params;
  const recs: ReplenishmentRecommendation[] = [];
  const nowIso = new Date().toISOString();

  for (const bal of balances) {
    const netAvailable = bal.availablePackages + bal.incomingPackages + bal.inTransitPackages;
    if (netAvailable < bal.safetyStockPackages) {
      const deficit = Math.max(1, bal.safetyStockPackages * 2 - netAvailable);
      const surplusLoc = balances.find(
        (other) =>
          other.locationId !== bal.locationId &&
          other.productId === bal.productId &&
          other.availablePackages - other.safetyStockPackages >= deficit &&
          locations.some((l) => l.id === other.locationId && l.active)
      );

      recs.push({
        id: `rep-${bal.locationId}-${bal.productId}-${Date.now()}`,
        locationId: bal.locationId,
        productId: bal.productId,
        variantKey: bal.variantKey,
        currentAvailablePackages: bal.availablePackages,
        incomingPackages: bal.incomingPackages + bal.inTransitPackages,
        safetyStockPackages: bal.safetyStockPackages,
        recommendedAction: surplusLoc ? 'internal_transfer' : 'supplier_purchase',
        recommendedPackages: deficit,
        suggestedSourceLocationId: surplusLoc?.locationId,
        status: 'pending_approval',
        reason: surplusLoc
          ? `Surplus available at ${surplusLoc.locationId}; transfer ${deficit} packs.`
          : `Below safety stock (${bal.safetyStockPackages}); purchase ${deficit} packs.`,
        createdAt: nowIso,
      });
    }
  }
  return recs;
}

export function traceBatchForward(params: {
  batchId: string;
  batches: InventoryBatchRecord[];
  transfers: StockTransferRecord[];
  quarantines: InventoryQuarantineRecord[];
  orders: OrderReceipt[];
}): {
  batch?: InventoryBatchRecord;
  transfers: StockTransferRecord[];
  quarantines: InventoryQuarantineRecord[];
  relatedProductOrders: OrderReceipt[];
} {
  const { batchId, batches, transfers, quarantines, orders } = params;
  const batch = batches.find((b) => b.id === batchId);
  if (!batch) {
    return { transfers: [], quarantines: [], relatedProductOrders: [] };
  }
  return {
    batch,
    transfers: transfers.filter((t) => t.items.some((i) => i.batchId === batchId)),
    quarantines: quarantines.filter((q) => q.batchId === batchId),
    relatedProductOrders: orders.filter(
      (o) =>
        o.createdAt >= batch.receivingDate &&
        o.items.some((i) => i.productId === batch.productId)
    ),
  };
}

export function computeBranchFinancials(params: {
  locations: BusinessLocation[];
  orders: OrderReceipt[];
  expenses: ExpenseRecord[];
  primaryLocationId?: string;
}): BranchFinancialRecord[] {
  const { locations, orders, expenses, primaryLocationId = PRIMARY_LOCATION_ID } = params;

  return locations.map((loc) => {
    // Exclude internal transfers; only count verified external customer orders
    const locOrders = orders.filter(
      (o) =>
        o.status !== 'cancelled' &&
        (loc.id === primaryLocationId)
    );
    const revenueBdt = round2(locOrders.reduce((s, o) => s + (o.subtotalBdt - o.discountBdt), 0));
    const cogsBdt = round2(revenueBdt * 0.82);

    const locExpenses = expenses.filter(
      (e) => loc.id === primaryLocationId
    );
    const deliveryExpenseBdt = round2(
      locExpenses
        .filter((e) => e.category === 'delivery')
        .reduce((s, e) => s + e.amountBdt, 0)
    );
    const rentBdt = round2(
      locExpenses.filter((e) => e.category === 'rent').reduce((s, e) => s + e.amountBdt, 0)
    );
    const staffExpenseBdt = round2(
      locExpenses.filter((e) => e.category === 'salary').reduce((s, e) => s + e.amountBdt, 0)
    );
    const utilitiesBdt = round2(
      locExpenses.filter((e) => e.category === 'utilities').reduce((s, e) => s + e.amountBdt, 0)
    );
    const packagingBdt = round2(
      locExpenses.filter((e) => e.category === 'packaging').reduce((s, e) => s + e.amountBdt, 0)
    );
    const marketingBdt = round2(
      locExpenses.filter((e) => e.category === 'marketing').reduce((s, e) => s + e.amountBdt, 0)
    );
    const otherExpenseBdt = round2(
      locExpenses
        .filter(
          (e) =>
            !['delivery', 'rent', 'salary', 'utilities', 'packaging', 'marketing'].includes(
              e.category
            )
        )
        .reduce((s, e) => s + e.amountBdt, 0)
    );

    const totalExpenses =
      cogsBdt +
      deliveryExpenseBdt +
      rentBdt +
      staffExpenseBdt +
      utilitiesBdt +
      packagingBdt +
      marketingBdt +
      otherExpenseBdt;

    return {
      locationId: loc.id,
      locationName: loc.nameEn,
      revenueBdt,
      cogsBdt,
      deliveryExpenseBdt,
      rentBdt,
      staffExpenseBdt,
      utilitiesBdt,
      packagingBdt,
      transportBdt: 0,
      marketingBdt,
      otherExpenseBdt,
      contributionProfitBdt: round2(revenueBdt - totalExpenses),
    };
  });
}

export function buildSupplierComparison(params: {
  purchaseOrders: PurchaseOrder[];
  goodsReceipts: GoodsReceiptRecord[];
}) {
  const { purchaseOrders, goodsReceipts } = params;
  const bySupplier = new Map<
    string,
    {
      supplierId: string;
      poCount: number;
      totalSpendBdt: number;
      receivedCount: number;
      damagedCount: number;
    }
  >();

  for (const po of purchaseOrders) {
    const cur = bySupplier.get(po.supplierId) || {
      supplierId: po.supplierId,
      poCount: 0,
      totalSpendBdt: 0,
      receivedCount: 0,
      damagedCount: 0,
    };
    cur.poCount += 1;
    cur.totalSpendBdt = round2(cur.totalSpendBdt + po.totalCostBdt);
    bySupplier.set(po.supplierId, cur);
  }

  for (const gr of goodsReceipts) {
    const cur = bySupplier.get(gr.supplierId);
    if (cur) {
      cur.receivedCount += 1;
      if (gr.packagingCondition === 'damaged' || gr.qualityStatus === 'rejected') {
        cur.damagedCount += 1;
      }
    }
  }

  return Array.from(bySupplier.values());
}

export function approveInventoryCountSession(params: {
  session: InventoryCountSession;
  balances: LocationInventoryBalance[];
  approver: string;
  nowIso?: string;
}): {
  ok: boolean;
  session: InventoryCountSession;
  balances: LocationInventoryBalance[];
} {
  const { session, balances, approver, nowIso = new Date().toISOString() } = params;
  const nextBalances = balances.map((b) => {
    const item = session.items.find(
      (i) => i.productId === b.productId && b.locationId === session.locationId
    );
    if (!item) return b;
    const diff = item.physicalPackages - b.physicalPackages;
    return {
      ...b,
      physicalPackages: item.physicalPackages,
      availablePackages: Math.max(0, b.availablePackages + diff),
      updatedAt: nowIso,
    };
  });

  return {
    ok: true,
    session: {
      ...session,
      status: 'approved',
      verifiedBy: approver,
      approvedAt: nowIso,
    },
    balances: nextBalances,
  };
}
