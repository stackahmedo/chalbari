import {
  CartItem,
  CourierCode,
  CourierProviderConfig,
  DeliveryMethod,
  DeliveryZoneConfig,
  PromoCode,
  RiceProduct,
} from '../types';
import { evaluatePromoCode } from './commerce';

export interface DeliveryCalculationInput {
  items: CartItem[];
  products: RiceProduct[];
  district: string;
  upazila: string;
  pourashava: string;
  ward?: string;
  selectedMethod: DeliveryMethod;
  selectedCourierCode?: CourierCode;
  zones: DeliveryZoneConfig[];
  couriers: CourierProviderConfig[];
  promoCode?: string;
  promos: PromoCode[];
}

export interface DeliveryCalculationResult {
  eligibleForLocalHome: boolean;
  eligibleMethods: DeliveryMethod[];
  matchedZone: DeliveryZoneConfig;
  requiresManualConfirmation: boolean;
  packageWeightKg: number;
  subtotalBdt: number;
  discountBdt: number;
  deliveryFeeBdt: number;
  freeApplied: boolean;
  totalBdt: number;
  minOrderError?: { en: string; bn: string };
  weightLimitError?: { en: string; bn: string };
  estimatedDelivery: { en: string; bn: string };
}

export function isInsideSaidpurPourashava(
  district: string,
  upazila: string,
  pourashava: string
): boolean {
  const d = district.trim().toLowerCase();
  const u = upazila.trim().toLowerCase();
  const p = pourashava.trim().toLowerCase();
  return (
    d === 'nilphamari' &&
    u === 'saidpur' &&
    (p.includes('saidpur') || p.includes('pourashava'))
  );
}

export function calculatePackageWeightKg(items: CartItem[]): number {
  return items.reduce((sum, item) => sum + item.weightKg * item.quantity, 0);
}

export function calculateDeliveryQuote(
  input: DeliveryCalculationInput
): DeliveryCalculationResult {
  const {
    items,
    products,
    district,
    upazila,
    pourashava,
    selectedMethod,
    selectedCourierCode = 'steadfast',
    zones,
    couriers,
    promoCode = '',
    promos,
  } = input;

  const subtotalBdt = items.reduce((s, i) => s + i.unitPriceBdt * i.quantity, 0);
  const packageWeightKg = calculatePackageWeightKg(items);

  const localZone = zones.find((z) => z.isLocalHomeDelivery && z.active);
  const nationwideZone =
    zones.find((z) => !z.isLocalHomeDelivery && z.active) ?? zones[0];

  const insideSaidpur =
    Boolean(localZone) && isInsideSaidpurPourashava(district, upazila, pourashava);

  const matchedZone = insideSaidpur && localZone ? localZone : nationwideZone;

  const eligibleMethods: DeliveryMethod[] = [];
  if (insideSaidpur && localZone) {
    eligibleMethods.push('local_home');
    if (localZone.storePickupEnabled) eligibleMethods.push('store_pickup');
    if (localZone.courierEnabled) eligibleMethods.push('courier');
  } else {
    eligibleMethods.push('courier');
  }

  const effectiveMethod: DeliveryMethod = eligibleMethods.includes(selectedMethod)
    ? selectedMethod
    : eligibleMethods[0];

  const zoneTypeForPromo = insideSaidpur ? 'saidpur' : 'nationwide';
  const promoResult = promoCode
    ? evaluatePromoCode(promoCode, promos, items, products, zoneTypeForPromo)
    : { valid: false, discountBdt: 0, freeShipping: false };
  const discountBdt = promoResult.valid ? promoResult.discountBdt : 0;

  let baseFee = 0;
  let weightFee = 0;
  let freeApplied = false;

  if (items.length === 0 || effectiveMethod === 'store_pickup') {
    baseFee = 0;
    weightFee = 0;
    freeApplied = effectiveMethod === 'store_pickup';
  } else if (effectiveMethod === 'local_home' && localZone) {
    baseFee = localZone.baseFeeBdt;
    weightFee = Math.max(0, packageWeightKg - 25) * localZone.perKgFeeBdt;
    const freeByThreshold =
      localZone.freeThresholdBdt > 0 && subtotalBdt >= localZone.freeThresholdBdt;
    if (freeByThreshold || promoResult.freeShipping) {
      freeApplied = true;
    }
  } else {
    const courier =
      couriers.find((c) => c.code === selectedCourierCode && c.active) ??
      couriers.find((c) => c.active);
    baseFee = courier?.baseFeeBdt ?? matchedZone?.baseFeeBdt ?? 110;
    const perKg = courier?.perKgFeeBdt ?? matchedZone?.perKgFeeBdt ?? 12;
    weightFee = Math.max(0, packageWeightKg - 5) * perKg;
    if (matchedZone?.freeThresholdBdt > 0 && subtotalBdt >= matchedZone.freeThresholdBdt) {
      freeApplied = true;
    }
  }

  const deliveryFeeBdt = freeApplied ? 0 : Math.round(baseFee + weightFee);
  const totalBdt = Math.max(0, subtotalBdt - discountBdt + deliveryFeeBdt);

  const minOrderError =
    items.length > 0 && matchedZone && subtotalBdt < matchedZone.minOrderBdt
      ? {
          en: `Minimum order for this delivery zone is ৳${matchedZone.minOrderBdt}.`,
          bn: `এই ডেলিভারি জোনের জন্য ন্যূনতম অর্ডার ৳${matchedZone.minOrderBdt}।`,
        }
      : undefined;

  const weightLimitError =
    items.length > 0 && matchedZone && packageWeightKg > matchedZone.maxWeightKg
      ? {
          en: `Package weight (${packageWeightKg}kg) exceeds ${matchedZone.maxWeightKg}kg limit; wholesale manual quote required.`,
          bn: `মোট ওজন (${packageWeightKg} কেজি) সীমার বেশি; পাইকারি ম্যানুয়াল কোটেশন প্রয়োজন।`,
        }
      : undefined;

  return {
    eligibleForLocalHome: insideSaidpur,
    eligibleMethods,
    matchedZone,
    requiresManualConfirmation: matchedZone?.requiresManualConfirmation ?? false,
    packageWeightKg,
    subtotalBdt,
    discountBdt,
    deliveryFeeBdt,
    freeApplied,
    totalBdt,
    minOrderError,
    weightLimitError,
    estimatedDelivery:
      effectiveMethod === 'store_pickup'
        ? { en: 'Ready for pickup in 2 hours (Saidpur)', bn: '২ ঘণ্টায় স্টোর পিকআপের জন্য প্রস্তুত' }
        : matchedZone?.estimatedTime ?? { en: '48–72 hours', bn: '৪৮–৭২ ঘণ্টা' },
  };
}
