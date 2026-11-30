import {
  CartItem,
  DeliveryZone,
  Lang,
  OrderStatus,
  ProductReview,
  PromoCode,
  RiceProduct,
} from '../types';
import {
  DHAKA_DELIVERY_FEE_BDT,
  FREE_DELIVERY_THRESHOLD_BDT,
  NATIONWIDE_DELIVERY_FEE_BDT,
} from '../data/products';

export function getReviewSummary(
  productId: string,
  reviews: ProductReview[]
): { average: number; count: number } {
  const matched = reviews.filter((r) => r.productId === productId);
  if (matched.length === 0) return { average: 4.9, count: 0 };
  const sum = matched.reduce((acc, r) => acc + r.rating, 0);
  return {
    average: Number((sum / matched.length).toFixed(1)),
    count: matched.length,
  };
}

export interface PromoEvalResult {
  valid: boolean;
  discountBdt: number;
  freeShipping: boolean;
  reason?: { en: string; bn: string };
}

export function evaluatePromoCode(
  codeInput: string,
  promos: PromoCode[],
  items: CartItem[],
  products: RiceProduct[],
  zone: DeliveryZone
): PromoEvalResult {
  const normalized = codeInput.trim().toUpperCase();
  if (!normalized) {
    return { valid: false, discountBdt: 0, freeShipping: false };
  }

  const promo = promos.find((p) => p.code.toUpperCase() === normalized);
  if (!promo || !promo.active) {
    return {
      valid: false,
      discountBdt: 0,
      freeShipping: false,
      reason: {
        en: 'Invalid or expired promo code.',
        bn: 'প্রোমো কোডটি সঠিক নয় বা মেয়াদ শেষ হয়েছে।',
      },
    };
  }

  const subtotal = items.reduce((s, i) => s + i.unitPriceBdt * i.quantity, 0);
  if (subtotal < promo.minSubtotalBdt) {
    return {
      valid: false,
      discountBdt: 0,
      freeShipping: false,
      reason: {
        en: `Requires minimum order of ৳${promo.minSubtotalBdt.toLocaleString('en-IN')}.`,
        bn: `ন্যূনতম ৳${promo.minSubtotalBdt} অর্ডারের জন্য প্রযোজ্য।`,
      },
    };
  }

  if (promo.categoryFilter) {
    const hasCategory = items.some((item) => {
      const prod = products.find((p) => p.id === item.productId);
      return (
        prod?.category === promo.categoryFilter ||
        (prod?.secondaryCategories?.includes(promo.categoryFilter!) ?? false)
      );
    });
    if (!hasCategory) {
      return {
        valid: false,
        discountBdt: 0,
        freeShipping: false,
        reason: {
          en: 'Add at least one Fiber Red Rice sack to use this code.',
          bn: 'এই কোড ব্যবহার করতে অন্তত একটি লাল ফাইবার চাল যোগ করুন।',
        },
      };
    }
  }

  if (promo.type === 'free-shipping') {
    if (zone !== 'dhaka') {
      return {
        valid: false,
        discountBdt: 0,
        freeShipping: false,
        reason: {
          en: 'FREEDHAKA applies to Inside Dhaka deliveries.',
          bn: 'FREEDHAKA শুধুমাত্র ঢাকার ভেতরে ডেলিভারির জন্য প্রযোজ্য।',
        },
      };
    }
    return { valid: true, discountBdt: 0, freeShipping: true };
  }

  if (promo.type === 'percent') {
    const rawDiscount = Math.round((subtotal * promo.value) / 100);
    const capped = promo.maxDiscountBdt
      ? Math.min(rawDiscount, promo.maxDiscountBdt)
      : rawDiscount;
    return { valid: true, discountBdt: capped, freeShipping: false };
  }

  return {
    valid: true,
    discountBdt: Math.min(promo.value, subtotal),
    freeShipping: false,
  };
}

export function computeCartTotals(
  items: CartItem[],
  products: RiceProduct[],
  zone: DeliveryZone,
  promoCodeInput: string,
  promos: PromoCode[]
) {
  const subtotalBdt = items.reduce((sum, item) => sum + item.unitPriceBdt * item.quantity, 0);
  const promoResult = promoCodeInput
    ? evaluatePromoCode(promoCodeInput, promos, items, products, zone)
    : { valid: false, discountBdt: 0, freeShipping: false };

  const discountBdt = promoResult.valid ? promoResult.discountBdt : 0;
  const freeByThreshold = zone === 'dhaka' && subtotalBdt >= FREE_DELIVERY_THRESHOLD_BDT;
  const deliveryFeeBdt =
    items.length === 0
      ? 0
      : zone === 'dhaka'
      ? freeByThreshold || promoResult.freeShipping
        ? 0
        : DHAKA_DELIVERY_FEE_BDT
      : NATIONWIDE_DELIVERY_FEE_BDT;

  const totalBdt = Math.max(0, subtotalBdt - discountBdt + deliveryFeeBdt);

  return {
    subtotalBdt,
    discountBdt,
    deliveryFeeBdt,
    totalBdt,
    promoResult,
    freeByThreshold,
  };
}

export function getWholesaleDiscountPercent(quantityKg: number): number {
  if (quantityKg >= 500) return 14;
  if (quantityKg >= 250) return 11;
  if (quantityKg >= 100) return 8;
  return 5;
}

export function getOrderStatusLabel(status: OrderStatus, lang: Lang): string {
  const map: Record<OrderStatus, { en: string; bn: string }> = {
    pending: { en: 'Order Placed', bn: 'অর্ডার গৃহীত' },
    packed: { en: 'Milled & Packed', bn: 'প্যাকিং সম্পন্ন' },
    shipped: { en: 'Out for Delivery', bn: 'ডেলিভারির পথে' },
    delivered: { en: 'Delivered', bn: 'ডেলিভারি সম্পন্ন' },
    cancelled: { en: 'Cancelled', bn: 'বাতিল' },
  };
  return map[status][lang];
}

export function getOrderStatusStepIndex(status: OrderStatus): number {
  switch (status) {
    case 'pending':
      return 0;
    case 'packed':
      return 1;
    case 'shipped':
      return 2;
    case 'delivered':
      return 3;
    case 'cancelled':
      return -1;
  }
}
