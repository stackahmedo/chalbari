import {
  ExpenseRecord,
  FlashSaleCampaign,
  MarketingBudgetConfig,
  MarketingCampaignRecord,
  MarketingConsentRecord,
  OrderReceipt,
  ProductBundle,
  ProfitProtectionEstimate,
  ReferralCodeRecord,
  RiceProduct,
} from '../types';
import { isValidSafeUrl } from './websiteSettingsEngine';

/**
 * Profit Protection Engine: estimates contribution profit before activating promotions.
 * Never exposes purchase costs or internal margins to customer storefronts.
 */
export function evaluateProfitProtection(params: {
  sellingPriceBdt: number;
  discountBdt: number;
  inventoryCostBdt: number;
  packagingCostBdt?: number;
  deliverySubsidyBdt?: number;
  paymentFeePct?: number;
  marketingAllocationBdt?: number;
  minContributionMarginPct?: number;
}): ProfitProtectionEstimate {
  const sellingPriceBdt = Math.max(0, Math.round(params.sellingPriceBdt));
  const discountBdt = Math.max(0, Math.round(params.discountBdt));
  const netSellingPriceBdt = Math.max(0, sellingPriceBdt - discountBdt);
  const inventoryCostBdt = Math.max(0, Math.round(params.inventoryCostBdt));
  const packagingCostBdt = Math.max(0, Math.round(params.packagingCostBdt ?? 15));
  const deliverySubsidyBdt = Math.max(0, Math.round(params.deliverySubsidyBdt ?? 0));
  const paymentFeeBdt = Math.round((netSellingPriceBdt * (params.paymentFeePct ?? 1.5)) / 100);
  const marketingAllocationBdt = Math.max(0, Math.round(params.marketingAllocationBdt ?? 0));
  const minMarginPct = params.minContributionMarginPct ?? 5;

  const estimatedContributionProfitBdt =
    netSellingPriceBdt -
    inventoryCostBdt -
    packagingCostBdt -
    deliverySubsidyBdt -
    paymentFeeBdt -
    marketingAllocationBdt;

  const contributionMarginPct =
    netSellingPriceBdt > 0
      ? Math.round((estimatedContributionProfitBdt / netSellingPriceBdt) * 1000) / 10
      : -100;

  const belowCost = estimatedContributionProfitBdt < 0;
  const requiresOwnerApproval = belowCost || contributionMarginPct < minMarginPct;

  return {
    sellingPriceBdt,
    discountBdt,
    netSellingPriceBdt,
    inventoryCostBdt,
    packagingCostBdt,
    deliverySubsidyBdt,
    paymentFeeBdt,
    marketingAllocationBdt,
    estimatedContributionProfitBdt,
    contributionMarginPct,
    belowCost,
    requiresOwnerApproval,
    warning: belowCost
      ? `Below-cost promotion detected (loss of ৳${Math.abs(estimatedContributionProfitBdt)}). Owner approval required.`
      : contributionMarginPct < minMarginPct
      ? `Contribution margin (${contributionMarginPct}%) is below threshold (${minMarginPct}%).`
      : undefined,
  };
}

export function validateFlashSalePurchase(params: {
  flashSale: FlashSaleCampaign;
  requestedQty: number;
  customerPriorQty?: number;
  now?: Date;
}): { ok: boolean; reason?: string; effectivePriceBdt?: number } {
  const { flashSale, requestedQty, customerPriorQty = 0, now = new Date() } = params;
  if (!flashSale.enabled) return { ok: false, reason: 'Flash sale is disabled.' };
  const nowMs = now.getTime();
  if (nowMs < new Date(flashSale.startAt).getTime()) {
    return { ok: false, reason: 'Flash sale has not started yet.' };
  }
  if (nowMs > new Date(flashSale.endAt).getTime()) {
    return { ok: false, reason: 'Flash sale has expired.' };
  }
  const remaining = Math.max(0, flashSale.maxPromoUnits - flashSale.soldPromoUnits);
  if (requestedQty <= 0 || requestedQty > remaining) {
    return { ok: false, reason: `Insufficient flash sale stock (remaining: ${remaining}).` };
  }
  if (customerPriorQty + requestedQty > flashSale.perCustomerLimit) {
    return {
      ok: false,
      reason: `Exceeds per-customer flash sale limit (${flashSale.perCustomerLimit}).`,
    };
  }
  return { ok: true, effectivePriceBdt: flashSale.promotionalPriceBdt };
}

/**
 * Computes bundle availability strictly from underlying physical component stock.
 */
export function computeBundleAvailability(
  bundle: ProductBundle,
  products: RiceProduct[]
): { availableBundles: number; inStock: boolean; savingsBdt: number } {
  if (!bundle.enabled || bundle.items.length === 0) {
    return { availableBundles: 0, inStock: false, savingsBdt: 0 };
  }
  let maxBundles = Infinity;
  for (const item of bundle.items) {
    const prod = products.find((p) => p.id === item.productId);
    if (!prod) {
      maxBundles = 0;
      break;
    }
    const availSacks = Math.max(0, prod.stockSacks - (prod.reservedSacks ?? 0));
    const canMake = Math.floor(availSacks / Math.max(1, item.quantity));
    if (canMake < maxBundles) maxBundles = canMake;
  }
  const availableBundles = maxBundles === Infinity ? 0 : maxBundles;
  const savingsBdt = Math.max(0, bundle.regularTotalBdt - bundle.bundlePriceBdt);
  return { availableBundles, inStock: availableBundles > 0, savingsBdt };
}

export function validateReferralReward(params: {
  referral: ReferralCodeRecord;
  buyerCustomerId: string;
  order: OrderReceipt;
  alreadyRewardedOrderIds: string[];
}): { valid: boolean; reason?: string } {
  const { referral, buyerCustomerId, order, alreadyRewardedOrderIds } = params;
  if (!referral.enabled) return { valid: false, reason: 'Referral code is disabled.' };
  if (referral.referrerCustomerId === buyerCustomerId) {
    return { valid: false, reason: 'Self-referrals are not permitted.' };
  }
  if (alreadyRewardedOrderIds.includes(order.id)) {
    return { valid: false, reason: 'Duplicate referral reward prevented.' };
  }
  if (order.status !== 'delivered') {
    return { valid: false, reason: 'Referral reward requires a completed/delivered order.' };
  }
  if (order.totalBdt < referral.minPurchaseBdt) {
    return { valid: false, reason: `Order total below minimum ৳${referral.minPurchaseBdt}.` };
  }
  if (referral.usedCount >= referral.maxUses) {
    return { valid: false, reason: 'Referral code usage limit reached.' };
  }
  if (Date.now() > new Date(referral.expiresAt).getTime()) {
    return { valid: false, reason: 'Referral code has expired.' };
  }
  return { valid: true };
}

export function buildUtmCampaignUrl(params: {
  destinationUrl: string;
  utmSource: string;
  utmMedium: string;
  utmCampaign: string;
  utmContent?: string;
  utmTerm?: string;
}): { ok: boolean; fullUrl?: string; error?: string } {
  if (!isValidSafeUrl(params.destinationUrl)) {
    return { ok: false, error: 'Invalid destination URL.' };
  }
  const combined = `${params.utmSource} ${params.utmMedium} ${params.utmCampaign} ${params.utmContent ?? ''} ${params.utmTerm ?? ''}`.toLowerCase();
  if (/@gmail|@yahoo|\b01[3-9]\d{8}\b|password|token/.test(combined)) {
    return { ok: false, error: 'Personal information (phone/email/secrets) is forbidden in UTM parameters.' };
  }
  const base = params.destinationUrl.startsWith('/')
    ? `https://chalbari.com${params.destinationUrl}`
    : params.destinationUrl;
  const url = new URL(base);
  if (params.utmSource.trim()) url.searchParams.set('utm_source', params.utmSource.trim());
  if (params.utmMedium.trim()) url.searchParams.set('utm_medium', params.utmMedium.trim());
  if (params.utmCampaign.trim()) url.searchParams.set('utm_campaign', params.utmCampaign.trim());
  if (params.utmContent?.trim()) url.searchParams.set('utm_content', params.utmContent.trim());
  if (params.utmTerm?.trim()) url.searchParams.set('utm_term', params.utmTerm.trim());
  return { ok: true, fullUrl: url.toString() };
}

export function isCustomerPromotionalEligible(
  consent: MarketingConsentRecord | undefined,
  channel: 'email' | 'whatsapp' | 'web_push'
): boolean {
  if (!consent || consent.globalOptOut) return false;
  if (channel === 'email') return consent.emailConsent;
  if (channel === 'whatsapp') return consent.whatsappMarketingConsent;
  return consent.webPushConsent;
}

/**
 * Exact marketing performance metrics with zero-denominator safety (returns null -> "N/A").
 */
export function computeMarketingMetrics(params: {
  campaigns: MarketingCampaignRecord[];
  orders: OrderReceipt[];
  expenses: ExpenseRecord[];
  eligibleSessionsCount: number;
  budgetConfig: MarketingBudgetConfig;
}) {
  const { campaigns, orders, expenses, eligibleSessionsCount } = params;
  const validOrders = orders.filter((o) => o.status !== 'cancelled' && o.status !== 'refunded');
  const couponOrders = validOrders.filter((o) => Boolean(o.promoCode));
  const attributedRevenueBdt = couponOrders.reduce((s, o) => s + o.totalBdt, 0);
  const attributedGrossProfitBdt = Math.round(attributedRevenueBdt * 0.22);

  const marketingExpenses = expenses.filter(
    (e) => e.status === 'approved' && (e.category === 'marketing' || /marketing|ad|campaign/i.test(`${e.description ?? ''} ${e.payee ?? ''}`))
  );
  const totalMarketingSpendBdt = marketingExpenses.reduce((s, e) => s + e.amountBdt, 0);

  const uniqueBuyers = new Set(validOrders.map((o) => o.phone.trim())).size;
  const conversionRatePct =
    eligibleSessionsCount > 0
      ? Math.round((validOrders.length / eligibleSessionsCount) * 1000) / 10
      : null;

  const cacBdt =
    uniqueBuyers > 0 && totalMarketingSpendBdt > 0
      ? Math.round(totalMarketingSpendBdt / uniqueBuyers)
      : null;

  const roas =
    totalMarketingSpendBdt > 0
      ? Math.round((attributedRevenueBdt / totalMarketingSpendBdt) * 100) / 100
      : null;

  const marketingRoiPct =
    totalMarketingSpendBdt > 0
      ? Math.round(((attributedGrossProfitBdt - totalMarketingSpendBdt) / totalMarketingSpendBdt) * 1000) / 10
      : null;

  return {
    activeCampaigns: campaigns.filter((c) => c.status === 'active').length,
    scheduledCampaigns: campaigns.filter((c) => c.status === 'scheduled').length,
    completedCampaigns: campaigns.filter((c) => c.status === 'completed').length,
    totalMarketingSpendBdt,
    attributedRevenueBdt,
    attributedGrossProfitBdt,
    couponRedemptions: couponOrders.length,
    conversionRatePct,
    cacBdt,
    roas,
    marketingRoiPct,
  };
}
