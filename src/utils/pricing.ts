import { CartItem, RiceProduct } from '../types';

export interface PricingMetrics {
  effectivePriceBdt: number;
  profitPerUnitBdt: number;
  grossMarginPct: number;
  pricePerKgBdt: number;
  discountPct: number;
}

/**
 * Computes integer-safe pricing metrics in BDT (no floating-point currency drift).
 */
export function calculatePricingMetrics(params: {
  purchasePriceBdt: number;
  regularPriceBdt: number;
  discountPriceBdt?: number;
  weightKg: number;
}): PricingMetrics {
  const purchase = Math.max(0, Math.round(params.purchasePriceBdt));
  const regular = Math.max(0, Math.round(params.regularPriceBdt));
  const hasDiscount =
    typeof params.discountPriceBdt === 'number' &&
    params.discountPriceBdt > 0 &&
    params.discountPriceBdt < regular;
  const effectivePriceBdt = hasDiscount ? Math.round(params.discountPriceBdt!) : regular;
  const profitPerUnitBdt = effectivePriceBdt - purchase;
  const grossMarginPct =
    effectivePriceBdt > 0 ? Math.round((profitPerUnitBdt * 1000) / effectivePriceBdt) / 10 : 0;
  const safeWeight = Math.max(1, params.weightKg);
  const pricePerKgBdt = Math.round(effectivePriceBdt / safeWeight);
  const discountPct =
    hasDiscount && regular > 0 ? Math.round(((regular - effectivePriceBdt) * 100) / regular) : 0;

  return {
    effectivePriceBdt,
    profitPerUnitBdt,
    grossMarginPct,
    pricePerKgBdt,
    discountPct,
  };
}

/**
 * Authoritative catalog price lookup for a product + pack weight + quantity.
 * Never trusts client-submitted unit prices.
 */
export function resolveCatalogUnitPrice(
  product: RiceProduct,
  weightKg: number,
  quantity: number,
  isWholesale = false
): number {
  const variant = product.variants?.find((v) => v.weightKg === weightKg);
  if (variant) {
    const minWholesale = product.minWholesaleQty ?? 10;
    if (isWholesale || quantity >= minWholesale) {
      return Math.round(variant.wholesalePriceBdt || variant.sellingPriceBdt);
    }
    if (
      typeof variant.discountPriceBdt === 'number' &&
      variant.discountPriceBdt > 0 &&
      variant.discountPriceBdt < variant.sellingPriceBdt
    ) {
      return Math.round(variant.discountPriceBdt);
    }
    return Math.round(variant.sellingPriceBdt);
  }

  const pack = product.packs.find((p) => p.weightKg === weightKg) ?? product.packs[0];
  const basePrice = Math.round(pack?.priceBdt ?? 0);
  if (isWholesale && product.wholesalePriceBdt && product.wholesalePriceBdt > 0) {
    return Math.round(product.wholesalePriceBdt);
  }
  if (
    !isWholesale &&
    product.discountPriceBdt &&
    product.discountPriceBdt > 0 &&
    product.discountPriceBdt < basePrice
  ) {
    return Math.round(product.discountPriceBdt);
  }
  return basePrice;
}

/**
 * Recomputes cart item prices directly from the authoritative product catalog.
 */
export function sanitizeCartItemsAgainstCatalog(
  items: CartItem[],
  products: RiceProduct[],
  isWholesale = false
): { valid: boolean; sanitizedItems: CartItem[]; error?: string } {
  const sanitizedItems: CartItem[] = [];

  for (const item of items) {
    const product = products.find((p) => p.id === item.productId);
    if (!product || product.status === 'archived' || product.status === 'draft') {
      return {
        valid: false,
        sanitizedItems: [],
        error: `Product ${item.productId} is unavailable.`,
      };
    }
    const available = Math.max(0, product.stockSacks - (product.reservedSacks ?? 0));
    if (!product.inStock || available < item.quantity) {
      return {
        valid: false,
        sanitizedItems: [],
        error: `Insufficient stock for ${product.name.en} (available: ${available}).`,
      };
    }

    const authoritativePrice = resolveCatalogUnitPrice(
      product,
      item.weightKg,
      item.quantity,
      isWholesale
    );

    sanitizedItems.push({
      ...item,
      unitPriceBdt: authoritativePrice,
    });
  }

  return { valid: true, sanitizedItems };
}

export function getEstimatedPurchasePrice(product: RiceProduct, weightKg: number): number {
  const variant = product.variants?.find((v) => v.weightKg === weightKg);
  if (variant && variant.purchasePriceBdt > 0) return Math.round(variant.purchasePriceBdt);
  const pack = product.packs.find((p) => p.weightKg === weightKg) ?? product.packs[0];
  if (product.purchasePriceBdt && product.purchasePriceBdt > 0) {
    return Math.round(product.purchasePriceBdt);
  }
  return Math.round((pack?.priceBdt ?? 0) * 0.82);
}
