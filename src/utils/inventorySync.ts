import { InventoryMovement, InventoryMovementType, OrderReceipt, RiceProduct } from '../types';

export function getAvailableStock(product: RiceProduct): number {
  return Math.max(0, product.stockSacks - (product.reservedSacks ?? 0));
}

export function createMovement(params: {
  productId: string;
  variantId?: string;
  type: InventoryMovementType;
  quantity: number;
  previousStock: number;
  newStock: number;
  referenceId: string;
  reason: string;
  staffMember: string;
}): InventoryMovement {
  return {
    id: `mov-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    productId: params.productId,
    variantId: params.variantId,
    type: params.type,
    quantity: params.quantity,
    previousStock: params.previousStock,
    newStock: params.newStock,
    referenceId: params.referenceId,
    reason: params.reason,
    staffMember: params.staffMember,
    createdAt: new Date().toISOString(),
  };
}

export function applyManualStockAdjustment(params: {
  products: RiceProduct[];
  productId: string;
  type: InventoryMovementType;
  quantityDelta: number;
  referenceId: string;
  reason: string;
  staffMember: string;
}): { ok: boolean; products: RiceProduct[]; movement?: InventoryMovement; error?: string } {
  const target = params.products.find((p) => p.id === params.productId);
  if (!target) {
    return { ok: false, products: params.products, error: 'Product not found.' };
  }

  const prev = target.stockSacks;
  const next = prev + params.quantityDelta;
  if (next < 0) {
    return {
      ok: false,
      products: params.products,
      error: `Cannot reduce stock below 0 (current: ${prev}).`,
    };
  }
  const reserved = target.reservedSacks ?? 0;
  if (next < reserved) {
    return {
      ok: false,
      products: params.products,
      error: `Cannot reduce stock below reserved sacks (${reserved}).`,
    };
  }

  const damagedDelta = params.type === 'damaged' ? Math.abs(params.quantityDelta) : 0;

  const updatedProducts = params.products.map((p) =>
    p.id === params.productId
      ? {
          ...p,
          stockSacks: next,
          inStock: next - (p.reservedSacks ?? 0) > 0,
          damagedSacks: (p.damagedSacks ?? 0) + damagedDelta,
          updatedAt: new Date().toISOString(),
        }
      : p
  );

  const movement = createMovement({
    productId: params.productId,
    type: params.type,
    quantity: params.quantityDelta,
    previousStock: prev,
    newStock: next,
    referenceId: params.referenceId,
    reason: params.reason,
    staffMember: params.staffMember,
  });

  return { ok: true, products: updatedProducts, movement };
}

/**
 * Atomically reserves stock for an order. Idempotent via order.inventoryReserved.
 */
export function reserveStockForOrder(
  products: RiceProduct[],
  order: OrderReceipt,
  actor = 'system'
): {
  ok: boolean;
  products: RiceProduct[];
  movements: InventoryMovement[];
  order: OrderReceipt;
  error?: string;
} {
  if (order.inventoryReserved || order.inventoryDeducted) {
    return { ok: true, products, movements: [], order };
  }

  // Pre-validate all items (all-or-nothing transaction)
  for (const item of order.items) {
    const prod = products.find((p) => p.id === item.productId);
    if (!prod) {
      return { ok: false, products, movements: [], order, error: `Missing product ${item.productId}` };
    }
    const available = getAvailableStock(prod);
    if (available < item.quantity) {
      return {
        ok: false,
        products,
        movements: [],
        order,
        error: `Insufficient available stock for ${prod.name.en} (need ${item.quantity}, available ${available}).`,
      };
    }
  }

  const movements: InventoryMovement[] = [];
  const nextProducts = products.map((p) => {
    const orderedQty = order.items
      .filter((i) => i.productId === p.id)
      .reduce((s, i) => s + i.quantity, 0);
    if (orderedQty === 0) return p;

    const prevAvailable = getAvailableStock(p);
    const nextReserved = (p.reservedSacks ?? 0) + orderedQty;
    const nextAvailable = Math.max(0, p.stockSacks - nextReserved);

    movements.push(
      createMovement({
        productId: p.id,
        type: 'reservation',
        quantity: -orderedQty,
        previousStock: prevAvailable,
        newStock: nextAvailable,
        referenceId: order.id,
        reason: `Reserved for order #${order.id}`,
        staffMember: actor,
      })
    );

    return {
      ...p,
      reservedSacks: nextReserved,
      inStock: nextAvailable > 0,
    };
  });

  return {
    ok: true,
    products: nextProducts,
    movements,
    order: {
      ...order,
      inventoryReserved: true,
      fulfillmentStatus: order.fulfillmentStatus ?? 'reserved',
    },
  };
}

/**
 * Converts reserved inventory into fulfilled sales stock-out upon dispatch/delivery.
 */
export function fulfillReservedStockForOrder(
  products: RiceProduct[],
  order: OrderReceipt,
  actor = 'admin'
): {
  products: RiceProduct[];
  movements: InventoryMovement[];
  order: OrderReceipt;
} {
  if (order.inventoryDeducted) {
    return { products, movements: [], order };
  }

  const movements: InventoryMovement[] = [];
  const nextProducts = products.map((p) => {
    const orderedQty = order.items
      .filter((i) => i.productId === p.id)
      .reduce((s, i) => s + i.quantity, 0);
    if (orderedQty === 0) return p;

    const prevStock = p.stockSacks;
    const nextStock = Math.max(0, prevStock - orderedQty);
    const prevReserved = p.reservedSacks ?? 0;
    const nextReserved = order.inventoryReserved
      ? Math.max(0, prevReserved - orderedQty)
      : prevReserved;

    movements.push(
      createMovement({
        productId: p.id,
        type: 'sales_out',
        quantity: -orderedQty,
        previousStock: prevStock,
        newStock: nextStock,
        referenceId: order.id,
        reason: `Dispatched order #${order.id}`,
        staffMember: actor,
      })
    );

    return {
      ...p,
      stockSacks: nextStock,
      reservedSacks: nextReserved,
      inStock: nextStock - nextReserved > 0,
      updatedAt: new Date().toISOString(),
    };
  });

  return {
    products: nextProducts,
    movements,
    order: {
      ...order,
      inventoryReserved: false,
      inventoryDeducted: true,
      fulfillmentStatus: 'dispatched',
    },
  };
}

/**
 * Releases reserved stock when an order is cancelled or fails before dispatch.
 */
export function releaseReservedStockForOrder(
  products: RiceProduct[],
  order: OrderReceipt,
  actor = 'admin'
): {
  products: RiceProduct[];
  movements: InventoryMovement[];
  order: OrderReceipt;
} {
  if (!order.inventoryReserved || order.inventoryDeducted) {
    return { products, movements: [], order };
  }

  const movements: InventoryMovement[] = [];
  const nextProducts = products.map((p) => {
    const orderedQty = order.items
      .filter((i) => i.productId === p.id)
      .reduce((s, i) => s + i.quantity, 0);
    if (orderedQty === 0) return p;

    const prevAvailable = getAvailableStock(p);
    const nextReserved = Math.max(0, (p.reservedSacks ?? 0) - orderedQty);
    const nextAvailable = Math.max(0, p.stockSacks - nextReserved);

    movements.push(
      createMovement({
        productId: p.id,
        type: 'reservation_release',
        quantity: orderedQty,
        previousStock: prevAvailable,
        newStock: nextAvailable,
        referenceId: order.id,
        reason: `Released reservation for #${order.id}`,
        staffMember: actor,
      })
    );

    return {
      ...p,
      reservedSacks: nextReserved,
      inStock: nextAvailable > 0,
    };
  });

  return {
    products: nextProducts,
    movements,
    order: {
      ...order,
      inventoryReserved: false,
    },
  };
}

/**
 * Restores stock only after return inspection & approval.
 */
export function restoreReturnedStockForOrder(
  products: RiceProduct[],
  order: OrderReceipt,
  actor = 'admin'
): {
  products: RiceProduct[];
  movements: InventoryMovement[];
  order: OrderReceipt;
} {
  if (order.returnApproved || !order.inventoryDeducted) {
    return { products, movements: [], order };
  }

  const movements: InventoryMovement[] = [];
  const nextProducts = products.map((p) => {
    const orderedQty = order.items
      .filter((i) => i.productId === p.id)
      .reduce((s, i) => s + i.quantity, 0);
    if (orderedQty === 0) return p;

    const prevStock = p.stockSacks;
    const nextStock = prevStock + orderedQty;

    movements.push(
      createMovement({
        productId: p.id,
        type: 'customer_return',
        quantity: orderedQty,
        previousStock: prevStock,
        newStock: nextStock,
        referenceId: order.id,
        reason: `Approved return for #${order.id}`,
        staffMember: actor,
      })
    );

    return {
      ...p,
      stockSacks: nextStock,
      inStock: nextStock - (p.reservedSacks ?? 0) > 0,
      updatedAt: new Date().toISOString(),
    };
  });

  return {
    products: nextProducts,
    movements,
    order: {
      ...order,
      returnApproved: true,
      fulfillmentStatus: 'returned',
    },
  };
}
