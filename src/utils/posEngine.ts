import {
  InventoryTransformation,
  LooseRiceStock,
  PosPaymentSplit,
  RiceProduct,
  RiceUnit,
} from '../types';

/**
 * Integer-safe gram conversion to prevent floating-point rounding drift.
 */
export function toGrams(quantity: number, unit: RiceUnit, sackWeightKg = 25): number {
  const safeQty = Math.max(0, quantity);
  switch (unit) {
    case 'g':
      return Math.round(safeQty);
    case 'kg':
      return Math.round(safeQty * 1000);
    case 'bag':
    case 'sack':
      return Math.round(safeQty * sackWeightKg * 1000);
    case 'ton':
      return Math.round(safeQty * 1000 * 1000);
  }
}

export function gramsToKg(grams: number): number {
  return Math.round((grams / 1000) * 1000) / 1000;
}

export function generateInternalBarcode(sku: string): string {
  const clean = sku.replace(/[^A-Za-z0-9]/g, '').toUpperCase().slice(0, 10) || 'RICE';
  return `CB-${clean}`;
}

export function lookupProductByBarcodeOrSku(
  products: RiceProduct[],
  query: string
): RiceProduct | null {
  const clean = query.trim().toLowerCase();
  if (!clean) return null;
  return (
    products.find(
      (p) =>
        (p.barcode && p.barcode.toLowerCase() === clean) ||
        (p.sku && p.sku.toLowerCase() === clean) ||
        generateInternalBarcode(p.sku ?? p.id).toLowerCase() === clean ||
        (p.variants?.some(
          (v) =>
            (v.barcode && v.barcode.toLowerCase() === clean) ||
            v.sku.toLowerCase() === clean
        ) ?? false)
    ) ?? null
  );
}

export function validateCashierDiscount(params: {
  subtotalBdt: number;
  discountBdt: number;
  maxCashierPct?: number;
  managerApproved?: boolean;
}): { valid: boolean; requiresManager: boolean; reason?: string } {
  const maxPct = params.maxCashierPct ?? 10;
  if (params.discountBdt < 0) {
    return { valid: false, requiresManager: false, reason: 'Discount cannot be negative.' };
  }
  if (params.subtotalBdt <= 0) return { valid: true, requiresManager: false };
  const pct = (params.discountBdt * 100) / params.subtotalBdt;
  if (pct > maxPct && !params.managerApproved) {
    return {
      valid: false,
      requiresManager: true,
      reason: `Discount (${pct.toFixed(1)}%) exceeds ${maxPct}% cashier limit. Manager approval required.`,
    };
  }
  return { valid: true, requiresManager: false };
}

export function calculateSplitPayment(params: {
  totalPayableBdt: number;
  splits: PosPaymentSplit[];
  hasRegisteredCustomer: boolean;
  customerCreditLimitBdt?: number;
  customerCurrentDueBdt?: number;
}): {
  valid: boolean;
  totalAllocatedBdt: number;
  cashTenderedBdt: number;
  changeDueBdt: number;
  creditAllocatedBdt: number;
  error?: string;
} {
  const {
    totalPayableBdt,
    splits,
    hasRegisteredCustomer,
    customerCreditLimitBdt = 50000,
    customerCurrentDueBdt = 0,
  } = params;

  let cashTenderedBdt = 0;
  let nonCashBdt = 0;
  let creditAllocatedBdt = 0;

  for (const s of splits) {
    if (s.amountBdt < 0) {
      return {
        valid: false,
        totalAllocatedBdt: 0,
        cashTenderedBdt: 0,
        changeDueBdt: 0,
        creditAllocatedBdt: 0,
        error: 'Payment amounts cannot be negative.',
      };
    }
    if (s.method === 'cash') cashTenderedBdt += Math.round(s.amountBdt);
    else if (s.method === 'credit') creditAllocatedBdt += Math.round(s.amountBdt);
    else nonCashBdt += Math.round(s.amountBdt);
  }

  if (creditAllocatedBdt > 0 && !hasRegisteredCustomer) {
    return {
      valid: false,
      totalAllocatedBdt: cashTenderedBdt + nonCashBdt + creditAllocatedBdt,
      cashTenderedBdt,
      changeDueBdt: 0,
      creditAllocatedBdt,
      error: 'Registered customer is required for credit sales.',
    };
  }

  if (
    creditAllocatedBdt > 0 &&
    customerCurrentDueBdt + creditAllocatedBdt > customerCreditLimitBdt
  ) {
    return {
      valid: false,
      totalAllocatedBdt: cashTenderedBdt + nonCashBdt + creditAllocatedBdt,
      cashTenderedBdt,
      changeDueBdt: 0,
      creditAllocatedBdt,
      error: `Credit sale exceeds customer credit limit (৳${customerCreditLimitBdt}).`,
    };
  }

  const totalAllocatedBdt = cashTenderedBdt + nonCashBdt + creditAllocatedBdt;
  if (totalAllocatedBdt < totalPayableBdt) {
    return {
      valid: false,
      totalAllocatedBdt,
      cashTenderedBdt,
      changeDueBdt: 0,
      creditAllocatedBdt,
      error: `Insufficient payment: short by ৳${totalPayableBdt - totalAllocatedBdt}.`,
    };
  }

  const nonCashPlusCredit = nonCashBdt + creditAllocatedBdt;
  const cashRequired = Math.max(0, totalPayableBdt - nonCashPlusCredit);
  const changeDueBdt = Math.max(0, cashTenderedBdt - cashRequired);

  return {
    valid: true,
    totalAllocatedBdt,
    cashTenderedBdt,
    changeDueBdt,
    creditAllocatedBdt,
  };
}

/**
 * Atomically opens packaged sacks into loose rice inventory (preserving batch & cost).
 */
export function transformPackagedSackToLoose(params: {
  products: RiceProduct[];
  looseStock: LooseRiceStock[];
  productId: string;
  sacksToOpen: number;
  verifiedNetKg: number;
  batchRef: string;
  actor: string;
}): {
  ok: boolean;
  products: RiceProduct[];
  looseStock: LooseRiceStock[];
  transformation?: InventoryTransformation;
  error?: string;
} {
  const prod = params.products.find((p) => p.id === params.productId);
  if (!prod) return { ok: false, products: params.products, looseStock: params.looseStock, error: 'Product not found.' };

  const avail = Math.max(0, prod.stockSacks - (prod.reservedSacks ?? 0));
  if (params.sacksToOpen <= 0 || avail < params.sacksToOpen) {
    return {
      ok: false,
      products: params.products,
      looseStock: params.looseStock,
      error: `Insufficient available sacks (avail: ${avail}).`,
    };
  }

  const sackWeightKg = prod.packs[0]?.weightKg ?? 25;
  const inputWeightKg = params.sacksToOpen * sackWeightKg;
  const wastageKg = Math.max(0, Math.round((inputWeightKg - params.verifiedNetKg) * 100) / 100);

  const nextProducts = params.products.map((p) =>
    p.id === prod.id
      ? {
          ...p,
          stockSacks: p.stockSacks - params.sacksToOpen,
          inStock: p.stockSacks - params.sacksToOpen - (p.reservedSacks ?? 0) > 0,
          updatedAt: new Date().toISOString(),
        }
      : p
  );

  const addedGrams = Math.round(params.verifiedNetKg * 1000);
  const sellingPerKg = Math.round((prod.packs[0]?.priceBdt ?? 450) / sackWeightKg);
  const costPerKg = Math.round((prod.purchasePriceBdt ?? Math.round((prod.packs[0]?.priceBdt ?? 450) * 0.82)) / sackWeightKg);

  const existingLoose = params.looseStock.find((l) => l.productId === prod.id);
  const nextLoose: LooseRiceStock[] = existingLoose
    ? params.looseStock.map((l) =>
        l.productId === prod.id
          ? {
              ...l,
              availableGrams: l.availableGrams + addedGrams,
              batchRef: params.batchRef,
              updatedAt: new Date().toISOString(),
            }
          : l
      )
    : [
        ...params.looseStock,
        {
          productId: prod.id,
          productName: prod.name,
          availableGrams: addedGrams,
          costPerKgBdt: costPerKg,
          sellingPerKgBdt: sellingPerKg,
          batchRef: params.batchRef,
          updatedAt: new Date().toISOString(),
        },
      ];

  return {
    ok: true,
    products: nextProducts,
    looseStock: nextLoose,
    transformation: {
      id: `trf-${Date.now()}`,
      sourceProductId: prod.id,
      sacksOpened: params.sacksToOpen,
      inputWeightKg,
      outputWeightKg: params.verifiedNetKg,
      wastageKg,
      batchRef: params.batchRef,
      actor: params.actor,
      createdAt: new Date().toISOString(),
    },
  };
}
