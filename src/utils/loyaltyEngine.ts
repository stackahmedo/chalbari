import {
  CustomerRecord,
  LoyaltyAccountRecord,
  LoyaltyFraudAlert,
  LoyaltyPointsTransaction,
  LoyaltyProgramConfig,
  LoyaltyReconciliationSnapshot,
  LoyaltyReferralRecord,
  LoyaltyRewardCatalogItem,
  LoyaltyRewardRedemption,
  LoyaltyTierId,
  LoyaltyTierRule,
  MonthlyRicePlanRecord,
  OrderReceipt,
  ReorderReminderRecord,
} from '../types';
import { DEFAULT_LOYALTY_TIERS } from '../data/loyaltyDefaults';

const TIER_ORDER: LoyaltyTierId[] = ['regular', 'silver', 'gold', 'platinum'];

export function roundBdt(amount: number): number {
  return Math.round((Number(amount) || 0) * 100) / 100;
}

export function pointsToBdt(points: number, pointsPerBdtValue = 100): number {
  const rate = Math.max(1, Math.floor(pointsPerBdtValue));
  return roundBdt(Math.floor(points) / rate);
}

export function bdtToPoints(bdt: number, pointsPerBdtValue = 100): number {
  const rate = Math.max(1, Math.floor(pointsPerBdtValue));
  return Math.max(0, Math.floor((Number(bdt) || 0) * rate));
}

export function generateReferralCode(customerName: string, customerId: string): string {
  const cleanName = (customerName || 'CB')
    .replace(/[^a-zA-Z0-9]/g, '')
    .toUpperCase()
    .slice(0, 4)
    .padEnd(2, 'C');
  const suffix = (customerId || '0000')
    .replace(/[^a-zA-Z0-9]/g, '')
    .toUpperCase()
    .slice(-4)
    .padStart(4, '0');
  return `CB-${cleanName}${suffix}`;
}

export function createDefaultLoyaltyAccount(
  customer: Pick<CustomerRecord, 'id' | 'name' | 'phone'>,
  nowIso = new Date().toISOString()
): LoyaltyAccountRecord {
  return {
    customerId: customer.id,
    customerPhone: customer.phone,
    customerName: customer.name,
    tierId: 'regular',
    availablePoints: 0,
    pendingPoints: 0,
    reservedPoints: 0,
    lifetimeEarnedPoints: 0,
    lifetimeRedeemedPoints: 0,
    lifetimeExpiredPoints: 0,
    lifetimeReversedPoints: 0,
    rolling12MonthSpendBdt: 0,
    rolling12MonthOrders: 0,
    referralCode: generateReferralCode(customer.name, customer.id),
    totalSuccessfulReferrals: 0,
    flaggedForReview: false,
    tierEvaluatedAt: nowIso,
    updatedAt: nowIso,
  };
}

export function resolveTierForMetrics(
  rollingSpendBdt: number,
  completedOrders: number,
  tiers: LoyaltyTierRule[] = DEFAULT_LOYALTY_TIERS
): LoyaltyTierRule {
  const sorted = [...tiers].sort((a, b) => b.minAnnualSpendBdt - a.minAnnualSpendBdt);
  for (const tier of sorted) {
    if (rollingSpendBdt >= tier.minAnnualSpendBdt && completedOrders >= tier.minCompletedOrders) {
      return tier;
    }
  }
  return tiers[0] || DEFAULT_LOYALTY_TIERS[0];
}

export function isTierAtLeast(actual: LoyaltyTierId, required: LoyaltyTierId): boolean {
  return TIER_ORDER.indexOf(actual) >= TIER_ORDER.indexOf(required);
}

export function evaluateCustomerTier(
  account: LoyaltyAccountRecord,
  orders: OrderReceipt[],
  config: LoyaltyProgramConfig,
  tiers: LoyaltyTierRule[] = DEFAULT_LOYALTY_TIERS,
  nowIso = new Date().toISOString()
): {
  updatedAccount: LoyaltyAccountRecord;
  changed: boolean;
  direction: 'upgraded' | 'downgraded' | 'unchanged';
} {
  const cutoffMs =
    new Date(nowIso).getTime() - config.tierEvaluationWindowMonths * 30 * 24 * 60 * 60 * 1000;

  const qualifyingOrders = orders.filter((o) => {
    const matchCustomer = o.phone === account.customerPhone || o.id === account.customerId;
    if (!matchCustomer) return false;
    const isCompleted = o.status === 'delivered';
    const isPaid = o.paymentStatus === 'paid';
    const orderMs = new Date(o.createdAt).getTime();
    return isCompleted && isPaid && orderMs >= cutoffMs;
  });

  const rollingSpend = roundBdt(
    qualifyingOrders.reduce((sum, o) => sum + Math.max(0, (o.subtotalBdt || 0) - (o.discountBdt || 0)), 0)
  );
  const completedCount = qualifyingOrders.length;
  const resolved = config.membershipTiersEnabled
    ? resolveTierForMetrics(rollingSpend, completedCount, tiers)
    : tiers[0] || DEFAULT_LOYALTY_TIERS[0];

  const prevIdx = TIER_ORDER.indexOf(account.tierId);
  const nextIdx = TIER_ORDER.indexOf(resolved.id);
  const direction =
    nextIdx > prevIdx ? 'upgraded' : nextIdx < prevIdx ? 'downgraded' : 'unchanged';

  return {
    updatedAccount: {
      ...account,
      tierId: resolved.id,
      rolling12MonthSpendBdt: rollingSpend,
      rolling12MonthOrders: completedCount,
      tierEvaluatedAt: nowIso,
      updatedAt: nowIso,
    },
    changed: direction !== 'unchanged',
    direction,
  };
}

export function calculateEarnablePointsForOrder(params: {
  orderSubtotalBdt: number;
  discountBdt: number;
  pointsRedeemedBdt?: number;
  isWholesale?: boolean;
  tierRule: LoyaltyTierRule;
  config: LoyaltyProgramConfig;
}): {
  eligibleSpendBdt: number;
  effectiveEarnRatePercent: number;
  points: number;
  bdtEquivalent: number;
} {
  const { orderSubtotalBdt, discountBdt, pointsRedeemedBdt = 0, isWholesale = false, tierRule, config } =
    params;
  if (!config.enabled || !config.pointsEarningEnabled) {
    return { eligibleSpendBdt: 0, effectiveEarnRatePercent: 0, points: 0, bdtEquivalent: 0 };
  }
  if (isWholesale && !tierRule.wholesaleEligible) {
    return { eligibleSpendBdt: 0, effectiveEarnRatePercent: 0, points: 0, bdtEquivalent: 0 };
  }
  const eligibleSpendBdt = Math.max(0, roundBdt(orderSubtotalBdt - discountBdt - pointsRedeemedBdt));
  const multiplier = config.doublePointsPromoActive ? Math.max(1, config.doublePointsMultiplier) : 1;
  const effectiveEarnRatePercent = roundBdt(tierRule.earnRatePercent * multiplier);
  const rawBdtReward = eligibleSpendBdt * (effectiveEarnRatePercent / 100);
  const points = Math.max(0, Math.floor(rawBdtReward * config.pointsPerBdtValue));
  return {
    eligibleSpendBdt,
    effectiveEarnRatePercent,
    points,
    bdtEquivalent: pointsToBdt(points, config.pointsPerBdtValue),
  };
}

export function accruePendingPointsForOrder(params: {
  account: LoyaltyAccountRecord;
  order: OrderReceipt;
  tierRule: LoyaltyTierRule;
  config: LoyaltyProgramConfig;
  existingLedger: LoyaltyPointsTransaction[];
  actor?: string;
}): {
  account: LoyaltyAccountRecord;
  transaction: LoyaltyPointsTransaction | null;
} {
  const { account, order, tierRule, config, existingLedger, actor = 'system' } = params;
  const idempotencyKey = `earn_pending:${order.id}`;
  if (existingLedger.some((tx) => tx.idempotencyKey === idempotencyKey)) {
    return { account, transaction: null };
  }

  const calc = calculateEarnablePointsForOrder({
    orderSubtotalBdt: order.subtotalBdt,
    discountBdt: order.discountBdt || 0,
    isWholesale: order.source === 'wholesale_conversion',
    tierRule,
    config,
  });

  if (calc.points <= 0) {
    return { account, transaction: null };
  }

  const nowIso = new Date().toISOString();
  const tx: LoyaltyPointsTransaction = {
    id: `ltx-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    customerId: account.customerId,
    customerPhone: account.customerPhone,
    orderId: order.id,
    orderNumber: order.invoiceNumber || order.id,
    type: 'pending',
    status: 'pending',
    pointsDelta: calc.points,
    remainingUnspentPoints: 0,
    bdtEquivalent: calc.bdtEquivalent,
    ruleVersion: config.ruleVersion,
    earnRateAppliedPercent: calc.effectiveEarnRatePercent,
    idempotencyKey,
    reason: `Pending points for order ${order.invoiceNumber || order.id} (${calc.effectiveEarnRatePercent}% on ৳${calc.eligibleSpendBdt})`,
    createdBy: actor,
    createdAt: nowIso,
  };

  return {
    account: {
      ...account,
      pendingPoints: account.pendingPoints + calc.points,
      updatedAt: nowIso,
    },
    transaction: tx,
  };
}

export function releasePendingPointsForOrder(params: {
  account: LoyaltyAccountRecord;
  order: OrderReceipt;
  config: LoyaltyProgramConfig;
  existingLedger: LoyaltyPointsTransaction[];
  actor?: string;
  nowIso?: string;
}): {
  account: LoyaltyAccountRecord;
  transaction: LoyaltyPointsTransaction | null;
  updatedLedger: LoyaltyPointsTransaction[];
} {
  const {
    account,
    order,
    config,
    existingLedger,
    actor = 'system',
    nowIso = new Date().toISOString(),
  } = params;

  const isCompleted = order.status === 'delivered';
  const isPaid = order.paymentStatus === 'paid';
  if (!isCompleted || !isPaid) {
    return { account, transaction: null, updatedLedger: existingLedger };
  }

  const idempotencyKey = `earn_release:${order.id}`;
  if (existingLedger.some((tx) => tx.idempotencyKey === idempotencyKey)) {
    return { account, transaction: null, updatedLedger: existingLedger };
  }

  const pendingTx = existingLedger.find(
    (tx) => tx.orderId === order.id && tx.type === 'pending' && tx.status === 'pending'
  );
  if (!pendingTx || pendingTx.pointsDelta <= 0) {
    return { account, transaction: null, updatedLedger: existingLedger };
  }

  const expiresDate = new Date(nowIso);
  expiresDate.setMonth(expiresDate.getMonth() + config.pointsExpiryMonths);

  const releaseTx: LoyaltyPointsTransaction = {
    id: `ltx-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    customerId: account.customerId,
    customerPhone: account.customerPhone,
    orderId: order.id,
    orderNumber: order.invoiceNumber || order.id,
    type: 'released',
    status: 'posted',
    pointsDelta: pendingTx.pointsDelta,
    remainingUnspentPoints: pendingTx.pointsDelta,
    bdtEquivalent: pendingTx.bdtEquivalent,
    ruleVersion: pendingTx.ruleVersion,
    earnRateAppliedPercent: pendingTx.earnRateAppliedPercent,
    idempotencyKey,
    reason: `Released verified points for delivered order ${order.invoiceNumber || order.id}`,
    createdBy: actor,
    expiresAt: expiresDate.toISOString(),
    createdAt: nowIso,
  };

  // Mark pending tx status as posted so it is no longer pending (without altering its amount)
  const updatedLedger = existingLedger.map((tx) =>
    tx.id === pendingTx.id ? { ...tx, status: 'posted' as const } : tx
  );
  updatedLedger.push(releaseTx);

  return {
    account: {
      ...account,
      pendingPoints: Math.max(0, account.pendingPoints - pendingTx.pointsDelta),
      availablePoints: account.availablePoints + pendingTx.pointsDelta,
      lifetimeEarnedPoints: account.lifetimeEarnedPoints + pendingTx.pointsDelta,
      updatedAt: nowIso,
    },
    transaction: releaseTx,
    updatedLedger,
  };
}

export function reversePointsForOrder(params: {
  account: LoyaltyAccountRecord;
  order: OrderReceipt;
  refundRatio?: number; // 1 for full cancellation/refund, 0..1 for partial refund
  config: LoyaltyProgramConfig;
  existingLedger: LoyaltyPointsTransaction[];
  reason: string;
  actor?: string;
  nowIso?: string;
}): {
  account: LoyaltyAccountRecord;
  transactions: LoyaltyPointsTransaction[];
  updatedLedger: LoyaltyPointsTransaction[];
} {
  const {
    account,
    order,
    refundRatio = 1,
    config,
    existingLedger,
    reason,
    actor = 'system',
    nowIso = new Date().toISOString(),
  } = params;

  const ratio = Math.min(1, Math.max(0, refundRatio));
  const idempotencyKey = `reverse:${order.id}:${Math.round(ratio * 100)}`;
  if (existingLedger.some((tx) => tx.idempotencyKey === idempotencyKey)) {
    return { account, transactions: [], updatedLedger: existingLedger };
  }

  let nextAccount = { ...account, updatedAt: nowIso };
  let updatedLedger = [...existingLedger];
  const createdTxs: LoyaltyPointsTransaction[] = [];

  // 1. Cancel pending points if not yet released
  const pendingTx = updatedLedger.find(
    (tx) => tx.orderId === order.id && tx.type === 'pending' && tx.status === 'pending'
  );
  if (pendingTx && pendingTx.pointsDelta > 0) {
    const cancelPts = Math.floor(pendingTx.pointsDelta * ratio);
    if (cancelPts > 0) {
      updatedLedger = updatedLedger.map((tx) =>
        tx.id === pendingTx.id ? { ...tx, status: 'cancelled' as const } : tx
      );
      nextAccount.pendingPoints = Math.max(0, nextAccount.pendingPoints - cancelPts);
    }
  }

  // 2. Reverse already-released points proportionally
  const releasedTx = updatedLedger.find(
    (tx) =>
      tx.orderId === order.id &&
      (tx.type === 'released' || tx.type === 'earned') &&
      tx.status === 'posted'
  );
  if (releasedTx && releasedTx.pointsDelta > 0) {
    const reversePts = Math.min(
      nextAccount.availablePoints,
      Math.floor(releasedTx.pointsDelta * ratio)
    );
    if (reversePts > 0) {
      const revTx: LoyaltyPointsTransaction = {
        id: `ltx-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        customerId: nextAccount.customerId,
        customerPhone: nextAccount.customerPhone,
        orderId: order.id,
        orderNumber: order.invoiceNumber || order.id,
        type: 'reversed',
        status: 'posted',
        pointsDelta: -reversePts,
        remainingUnspentPoints: 0,
        bdtEquivalent: pointsToBdt(reversePts, config.pointsPerBdtValue),
        ruleVersion: config.ruleVersion,
        idempotencyKey,
        reason: `${reason} (${Math.round(ratio * 100)}% reversal)`,
        createdBy: actor,
        createdAt: nowIso,
      };
      updatedLedger = updatedLedger.map((tx) =>
        tx.id === releasedTx.id
          ? { ...tx, remainingUnspentPoints: Math.max(0, tx.remainingUnspentPoints - reversePts) }
          : tx
      );
      updatedLedger.push(revTx);
      createdTxs.push(revTx);
      nextAccount.availablePoints = Math.max(0, nextAccount.availablePoints - reversePts);
      nextAccount.lifetimeReversedPoints += reversePts;
    }
  }

  // 3. Restore points that were redeemed on this order if cancelled/full refund
  if (ratio >= 1) {
    const redeemedTx = updatedLedger.find(
      (tx) => tx.orderId === order.id && tx.type === 'redeemed' && tx.status === 'posted'
    );
    const restoreKey = `restore_redeemed:${order.id}`;
    if (
      redeemedTx &&
      redeemedTx.pointsDelta < 0 &&
      !updatedLedger.some((t) => t.idempotencyKey === restoreKey)
    ) {
      const restorePts = Math.abs(redeemedTx.pointsDelta);
      const restoreTx: LoyaltyPointsTransaction = {
        id: `ltx-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        customerId: nextAccount.customerId,
        customerPhone: nextAccount.customerPhone,
        orderId: order.id,
        orderNumber: order.invoiceNumber || order.id,
        type: 'reservation_released',
        status: 'posted',
        pointsDelta: restorePts,
        remainingUnspentPoints: restorePts,
        bdtEquivalent: pointsToBdt(restorePts, config.pointsPerBdtValue),
        ruleVersion: config.ruleVersion,
        idempotencyKey: restoreKey,
        reason: `Restored redeemed points after cancellation/refund of ${order.invoiceNumber || order.id}`,
        createdBy: actor,
        createdAt: nowIso,
      };
      updatedLedger.push(restoreTx);
      createdTxs.push(restoreTx);
      nextAccount.availablePoints += restorePts;
    }
  }

  return {
    account: nextAccount,
    transactions: createdTxs,
    updatedLedger,
  };
}

export function validatePointsRedemption(params: {
  account: LoyaltyAccountRecord;
  requestedPoints: number;
  orderSubtotalBdt: number;
  estimatedOrderCogsBdt: number;
  existingDiscountBdt: number;
  config: LoyaltyProgramConfig;
}): {
  valid: boolean;
  approvedPoints: number;
  discountBdt: number;
  maxAllowedPoints: number;
  reason?: string;
} {
  const {
    account,
    requestedPoints,
    orderSubtotalBdt,
    estimatedOrderCogsBdt,
    existingDiscountBdt,
    config,
  } = params;

  if (!config.enabled || !config.pointsRedemptionEnabled) {
    return {
      valid: false,
      approvedPoints: 0,
      discountBdt: 0,
      maxAllowedPoints: 0,
      reason: 'Loyalty points redemption is currently disabled.',
    };
  }

  const pts = Math.floor(requestedPoints);
  if (pts < config.minRedeemablePoints) {
    return {
      valid: false,
      approvedPoints: 0,
      discountBdt: 0,
      maxAllowedPoints: 0,
      reason: `Minimum redeemable points is ${config.minRedeemablePoints} pts (৳${pointsToBdt(
        config.minRedeemablePoints,
        config.pointsPerBdtValue
      )}).`,
    };
  }

  if (pts > account.availablePoints) {
    return {
      valid: false,
      approvedPoints: 0,
      discountBdt: 0,
      maxAllowedPoints: account.availablePoints,
      reason: 'Requested points exceed available balance.',
    };
  }

  const maxCapBdt = roundBdt(orderSubtotalBdt * (config.maxOrderRedemptionPercent / 100));
  const maxCapPoints = bdtToPoints(maxCapBdt, config.pointsPerBdtValue);

  // Profit protection: ensure net revenue after existing discounts + loyalty discount retains min margin
  const minRequiredRevenue =
    estimatedOrderCogsBdt > 0
      ? roundBdt(estimatedOrderCogsBdt / (1 - config.minContributionMarginPercent / 100))
      : 0;
  const maxMarginSafeDiscount = Math.max(
    0,
    roundBdt(orderSubtotalBdt - existingDiscountBdt - minRequiredRevenue)
  );
  const maxMarginSafePoints = bdtToPoints(maxMarginSafeDiscount, config.pointsPerBdtValue);

  const maxAllowedPoints = Math.min(account.availablePoints, maxCapPoints, maxMarginSafePoints);
  if (pts > maxAllowedPoints) {
    return {
      valid: false,
      approvedPoints: maxAllowedPoints,
      discountBdt: pointsToBdt(maxAllowedPoints, config.pointsPerBdtValue),
      maxAllowedPoints,
      reason: `Redemption capped at ${maxAllowedPoints} pts (৳${pointsToBdt(
        maxAllowedPoints,
        config.pointsPerBdtValue
      )}) by ${config.maxOrderRedemptionPercent}% order limit & margin protection.`,
    };
  }

  return {
    valid: true,
    approvedPoints: pts,
    discountBdt: pointsToBdt(pts, config.pointsPerBdtValue),
    maxAllowedPoints,
  };
}

export function redeemPointsForOrder(params: {
  account: LoyaltyAccountRecord;
  orderId: string;
  orderNumber: string;
  pointsToRedeem: number;
  config: LoyaltyProgramConfig;
  existingLedger: LoyaltyPointsTransaction[];
  actor?: string;
}): {
  account: LoyaltyAccountRecord;
  transaction: LoyaltyPointsTransaction | null;
  updatedLedger: LoyaltyPointsTransaction[];
} {
  const {
    account,
    orderId,
    orderNumber,
    pointsToRedeem,
    config,
    existingLedger,
    actor = 'customer',
  } = params;

  const pts = Math.floor(pointsToRedeem);
  const idempotencyKey = `redeem:${orderId}`;
  if (pts <= 0 || pts > account.availablePoints || existingLedger.some((t) => t.idempotencyKey === idempotencyKey)) {
    return { account, transaction: null, updatedLedger: existingLedger };
  }

  const nowIso = new Date().toISOString();
  // Consume FIFO from remainingUnspentPoints
  let remainingToConsume = pts;
  const updatedLedger = existingLedger.map((tx) => {
    if (
      remainingToConsume > 0 &&
      tx.customerId === account.customerId &&
      tx.status === 'posted' &&
      tx.pointsDelta > 0 &&
      tx.remainingUnspentPoints > 0
    ) {
      const take = Math.min(remainingToConsume, tx.remainingUnspentPoints);
      remainingToConsume -= take;
      return { ...tx, remainingUnspentPoints: tx.remainingUnspentPoints - take };
    }
    return tx;
  });

  const redeemTx: LoyaltyPointsTransaction = {
    id: `ltx-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    customerId: account.customerId,
    customerPhone: account.customerPhone,
    orderId,
    orderNumber,
    type: 'redeemed',
    status: 'posted',
    pointsDelta: -pts,
    remainingUnspentPoints: 0,
    bdtEquivalent: pointsToBdt(pts, config.pointsPerBdtValue),
    ruleVersion: config.ruleVersion,
    idempotencyKey,
    reason: `Redeemed ${pts} points (৳${pointsToBdt(pts, config.pointsPerBdtValue)}) on ${orderNumber}`,
    createdBy: actor,
    createdAt: nowIso,
  };
  updatedLedger.push(redeemTx);

  return {
    account: {
      ...account,
      availablePoints: account.availablePoints - pts,
      lifetimeRedeemedPoints: account.lifetimeRedeemedPoints + pts,
      updatedAt: nowIso,
    },
    transaction: redeemTx,
    updatedLedger,
  };
}

export function processFifoPointExpirations(params: {
  accounts: LoyaltyAccountRecord[];
  ledger: LoyaltyPointsTransaction[];
  config: LoyaltyProgramConfig;
  nowIso?: string;
}): {
  accounts: LoyaltyAccountRecord[];
  ledger: LoyaltyPointsTransaction[];
  expiredCount: number;
  expiredPointsTotal: number;
} {
  const { accounts, ledger, config, nowIso = new Date().toISOString() } = params;
  const nowMs = new Date(nowIso).getTime();
  let expiredCount = 0;
  let expiredPointsTotal = 0;

  const accountMap = new Map(accounts.map((a) => [a.customerId, { ...a }]));
  const nextLedger: LoyaltyPointsTransaction[] = [];

  for (const tx of ledger) {
    if (
      tx.status === 'posted' &&
      tx.pointsDelta > 0 &&
      tx.remainingUnspentPoints > 0 &&
      tx.expiresAt &&
      new Date(tx.expiresAt).getTime() <= nowMs
    ) {
      const acc = accountMap.get(tx.customerId);
      const expirePts = acc
        ? Math.min(tx.remainingUnspentPoints, acc.availablePoints)
        : tx.remainingUnspentPoints;

      nextLedger.push({ ...tx, remainingUnspentPoints: 0 });
      if (expirePts > 0 && acc) {
        const expTx: LoyaltyPointsTransaction = {
          id: `ltx-exp-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          customerId: acc.customerId,
          customerPhone: acc.customerPhone,
          type: 'expired',
          status: 'posted',
          pointsDelta: -expirePts,
          remainingUnspentPoints: 0,
          bdtEquivalent: pointsToBdt(expirePts, config.pointsPerBdtValue),
          ruleVersion: config.ruleVersion,
          idempotencyKey: `expire:${tx.id}`,
          reason: `FIFO expiry of points credited on ${tx.createdAt.slice(0, 10)}`,
          createdBy: 'system',
          createdAt: nowIso,
        };
        nextLedger.push(expTx);
        acc.availablePoints = Math.max(0, acc.availablePoints - expirePts);
        acc.lifetimeExpiredPoints += expirePts;
        acc.updatedAt = nowIso;
        expiredCount += 1;
        expiredPointsTotal += expirePts;
      }
    } else {
      nextLedger.push(tx);
    }
  }

  return {
    accounts: Array.from(accountMap.values()),
    ledger: nextLedger,
    expiredCount,
    expiredPointsTotal,
  };
}

export function applyManualPointsAdjustment(params: {
  account: LoyaltyAccountRecord;
  pointsDelta: number;
  reason: string;
  actor: string;
  approvedBy?: string;
  config: LoyaltyProgramConfig;
  existingLedger: LoyaltyPointsTransaction[];
}): {
  ok: boolean;
  error?: string;
  account: LoyaltyAccountRecord;
  transaction?: LoyaltyPointsTransaction;
} {
  const { account, pointsDelta, reason, actor, approvedBy, config, existingLedger } = params;
  const delta = Math.trunc(pointsDelta);
  if (!delta) {
    return { ok: false, error: 'Adjustment points cannot be zero.', account };
  }
  if (!reason.trim()) {
    return { ok: false, error: 'Audit reason is required for manual adjustments.', account };
  }
  if (
    Math.abs(delta) > config.manualAdjustmentApprovalThresholdPts &&
    (!approvedBy || !approvedBy.trim())
  ) {
    return {
      ok: false,
      error: `Adjustments above ${config.manualAdjustmentApprovalThresholdPts} pts require owner/manager approval.`,
      account,
    };
  }
  if (delta < 0 && account.availablePoints + delta < 0) {
    return {
      ok: false,
      error: 'Cannot deduct more points than customer available balance.',
      account,
    };
  }

  const nowIso = new Date().toISOString();
  const expiresDate = new Date(nowIso);
  expiresDate.setMonth(expiresDate.getMonth() + config.pointsExpiryMonths);

  const tx: LoyaltyPointsTransaction = {
    id: `ltx-adj-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    customerId: account.customerId,
    customerPhone: account.customerPhone,
    type: 'manual_adjustment',
    status: 'posted',
    pointsDelta: delta,
    remainingUnspentPoints: delta > 0 ? delta : 0,
    bdtEquivalent: pointsToBdt(Math.abs(delta), config.pointsPerBdtValue),
    ruleVersion: config.ruleVersion,
    idempotencyKey: `adj:${account.customerId}:${nowIso}:${existingLedger.length}`,
    reason: reason.trim(),
    createdBy: actor,
    approvedBy: approvedBy?.trim(),
    expiresAt: delta > 0 ? expiresDate.toISOString() : undefined,
    createdAt: nowIso,
  };

  return {
    ok: true,
    account: {
      ...account,
      availablePoints: account.availablePoints + delta,
      lifetimeEarnedPoints: delta > 0 ? account.lifetimeEarnedPoints + delta : account.lifetimeEarnedPoints,
      lifetimeRedeemedPoints:
        delta < 0 ? account.lifetimeRedeemedPoints + Math.abs(delta) : account.lifetimeRedeemedPoints,
      updatedAt: nowIso,
    },
    transaction: tx,
  };
}

export function claimRewardCatalogItem(params: {
  account: LoyaltyAccountRecord;
  reward: LoyaltyRewardCatalogItem;
  deliveryZone: string;
  existingRedemptions: LoyaltyRewardRedemption[];
  config: LoyaltyProgramConfig;
}): {
  ok: boolean;
  error?: string;
  account: LoyaltyAccountRecord;
  redemption?: LoyaltyRewardRedemption;
  transaction?: LoyaltyPointsTransaction;
} {
  const { account, reward, deliveryZone, existingRedemptions, config } = params;
  if (!config.enabled || !config.pointsRedemptionEnabled) {
    return { ok: false, error: 'Reward redemption is currently disabled.', account };
  }
  if (!reward.active) {
    return { ok: false, error: 'This reward is no longer active.', account };
  }
  if (!isTierAtLeast(account.tierId, reward.minTier)) {
    return { ok: false, error: `Requires ${reward.minTier.toUpperCase()} tier or higher.`, account };
  }
  if (reward.eligibleZones.length > 0 && !reward.eligibleZones.includes(deliveryZone)) {
    return {
      ok: false,
      error: `Reward only valid for: ${reward.eligibleZones.join(', ')}.`,
      account,
    };
  }
  const priorClaims = existingRedemptions.filter(
    (r) => r.customerId === account.customerId && r.rewardId === reward.id && r.status !== 'cancelled'
  ).length;
  if (priorClaims >= reward.maxRedemptionsPerCustomer) {
    return { ok: false, error: 'Maximum reward claim limit reached for this customer.', account };
  }
  if (account.availablePoints < reward.pointsCost) {
    return { ok: false, error: 'Insufficient available points.', account };
  }

  const nowIso = new Date().toISOString();
  const expiresDate = new Date(nowIso);
  expiresDate.setDate(expiresDate.getDate() + 30);

  const voucherCode = `CBL-${Math.random().toString(36).slice(2, 8).toUpperCase()}`;
  const redemption: LoyaltyRewardRedemption = {
    id: `lrd-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    customerId: account.customerId,
    rewardId: reward.id,
    rewardTitle: reward.title,
    pointsSpent: reward.pointsCost,
    valueBdt: reward.valueBdt,
    voucherCode,
    status: 'issued',
    createdAt: nowIso,
    expiresAt: expiresDate.toISOString(),
  };

  const tx: LoyaltyPointsTransaction = {
    id: `ltx-rw-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    customerId: account.customerId,
    customerPhone: account.customerPhone,
    type: 'redeemed',
    status: 'posted',
    pointsDelta: -reward.pointsCost,
    remainingUnspentPoints: 0,
    bdtEquivalent: reward.valueBdt,
    ruleVersion: config.ruleVersion,
    idempotencyKey: `reward:${redemption.id}`,
    reason: `Claimed reward: ${reward.title} (${voucherCode})`,
    createdBy: 'customer',
    createdAt: nowIso,
  };

  return {
    ok: true,
    account: {
      ...account,
      availablePoints: account.availablePoints - reward.pointsCost,
      lifetimeRedeemedPoints: account.lifetimeRedeemedPoints + reward.pointsCost,
      updatedAt: nowIso,
    },
    redemption,
    transaction: tx,
  };
}

export function createReferralAttribution(params: {
  referrer: LoyaltyAccountRecord;
  refereeCustomer: Pick<CustomerRecord, 'id' | 'name' | 'phone'>;
  existingReferrals: LoyaltyReferralRecord[];
  config: LoyaltyProgramConfig;
  sharedDeviceSignal?: boolean;
}): {
  ok: boolean;
  error?: string;
  referral?: LoyaltyReferralRecord;
  fraudAlert?: LoyaltyFraudAlert;
} {
  const { referrer, refereeCustomer, existingReferrals, config, sharedDeviceSignal = false } = params;

  if (!config.enabled || !config.referralProgramEnabled) {
    return { ok: false, error: 'Referral program is disabled.' };
  }
  if (
    referrer.customerId === refereeCustomer.id ||
    referrer.customerPhone === refereeCustomer.phone
  ) {
    return { ok: false, error: 'Self-referral is not permitted.' };
  }
  if (existingReferrals.some((r) => r.refereeCustomerId === refereeCustomer.id)) {
    return { ok: false, error: 'Customer already has a referral attribution.' };
  }

  const now = new Date();
  const monthPrefix = now.toISOString().slice(0, 7);
  const monthlyCount = existingReferrals.filter(
    (r) =>
      r.referrerCustomerId === referrer.customerId &&
      r.createdAt.startsWith(monthPrefix) &&
      r.status !== 'rejected'
  ).length;
  if (monthlyCount >= config.referralMonthlyCapPerCustomer) {
    return { ok: false, error: 'Referrer monthly referral limit reached.' };
  }

  const riskFlags: string[] = [];
  if (sharedDeviceSignal) riskFlags.push('shared_device_fingerprint');

  const nowIso = now.toISOString();
  const referral: LoyaltyReferralRecord = {
    id: `ref-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    referralCode: referrer.referralCode,
    referrerCustomerId: referrer.customerId,
    referrerName: referrer.customerName,
    referrerPhone: referrer.customerPhone,
    refereeCustomerId: refereeCustomer.id,
    refereeName: refereeCustomer.name,
    refereePhone: refereeCustomer.phone,
    status: 'pending_order',
    referrerPointsAwarded: 0,
    refereeDiscountBdt: config.referralRefereeDiscountBdt,
    riskFlags,
    createdAt: nowIso,
  };

  // Flag for manual review if multi-signal risk detected (never auto-ban by IP alone)
  const fraudAlert: LoyaltyFraudAlert | undefined =
    riskFlags.length > 0
      ? {
          id: `lfa-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          customerId: referrer.customerId,
          customerName: referrer.customerName,
          referralId: referral.id,
          severity: riskFlags.length > 1 ? 'high' : 'medium',
          signals: riskFlags,
          status: 'open',
          createdAt: nowIso,
        }
      : undefined;

  return { ok: true, referral, fraudAlert };
}

export function estimateRiceReorderDays(packSizeKg: number): number {
  if (packSizeKg <= 5) return 14;
  if (packSizeKg <= 10) return 25;
  if (packSizeKg <= 25) return 45;
  return 75;
}

export function buildReorderReminders(
  orders: OrderReceipt[],
  existingReminders: ReorderReminderRecord[],
  nowIso = new Date().toISOString()
): ReorderReminderRecord[] {
  const latestByCustomerProduct = new Map<string, ReorderReminderRecord>();
  const existingKeys = new Set(
    existingReminders.map((r) => `${r.customerId}:${r.productId}:${r.lastOrderDate.slice(0, 10)}`)
  );

  for (const order of orders) {
    if (order.status !== 'delivered') continue;
    for (const item of order.items || []) {
      const custKey = order.phone || order.id;
      const key = `${custKey}:${item.productId}:${order.createdAt.slice(0, 10)}`;
      if (existingKeys.has(key)) continue;

      const packSizeKg = Number(item.weightKg) || 25;
      const intervalDays = estimateRiceReorderDays(packSizeKg);
      const predicted = new Date(order.createdAt);
      predicted.setDate(predicted.getDate() + intervalDays);

      latestByCustomerProduct.set(`${custKey}:${item.productId}`, {
        id: `rr-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        customerId: custKey,
        customerName: order.customerName,
        customerPhone: order.phone,
        productId: item.productId,
        productName: `${item.productId} (${packSizeKg}kg)`,
        packSizeKg,
        lastOrderDate: order.createdAt,
        estimatedIntervalDays: intervalDays,
        predictedNextOrderDate: predicted.toISOString(),
        status: predicted.getTime() <= new Date(nowIso).getTime() ? 'reminder_sent' : 'scheduled',
        reminderChannel: 'in_app',
        createdAt: nowIso,
      });
    }
  }

  return [...existingReminders, ...Array.from(latestByCustomerProduct.values())];
}

export function createMonthlyRicePlan(params: {
  customer: Pick<CustomerRecord, 'id' | 'name' | 'phone'>;
  deliveryZone: string;
  planName: string;
  items: Array<{ productId: string; productName: string; quantity: number }>;
  intervalDays: number;
  nowIso?: string;
}): MonthlyRicePlanRecord {
  const { customer, deliveryZone, planName, items, intervalDays, nowIso = new Date().toISOString() } =
    params;
  const nextDate = new Date(nowIso);
  nextDate.setDate(nextDate.getDate() + Math.max(7, intervalDays));

  return {
    id: `mrp-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    customerId: customer.id,
    customerName: customer.name,
    customerPhone: customer.phone,
    deliveryZone,
    planName: planName.trim() || 'Monthly Family Rice Plan',
    items,
    intervalDays: Math.max(7, intervalDays),
    nextReminderDate: nextDate.toISOString(),
    reminderOnly: true,
    status: 'active',
    createdAt: nowIso,
    updatedAt: nowIso,
  };
}

export function computeLoyaltyReconciliation(
  accounts: LoyaltyAccountRecord[],
  ledger: LoyaltyPointsTransaction[],
  config: LoyaltyProgramConfig
): LoyaltyReconciliationSnapshot {
  let totalOutstandingAvailablePoints = 0;
  let totalPendingPoints = 0;
  let totalReservedPoints = 0;
  let totalLifetimeIssuedPoints = 0;
  let totalLifetimeRedeemedPoints = 0;
  let totalLifetimeExpiredPoints = 0;
  let totalLifetimeReversedPoints = 0;
  let totalRedemptionDiscountBdt = 0;
  const mismatchCustomerIds: string[] = [];

  for (const acc of accounts) {
    totalOutstandingAvailablePoints += acc.availablePoints;
    totalPendingPoints += acc.pendingPoints;
    totalReservedPoints += acc.reservedPoints;
    totalLifetimeIssuedPoints += acc.lifetimeEarnedPoints;
    totalLifetimeRedeemedPoints += acc.lifetimeRedeemedPoints;
    totalLifetimeExpiredPoints += acc.lifetimeExpiredPoints;
    totalLifetimeReversedPoints += acc.lifetimeReversedPoints;

    const postedSum = ledger
      .filter(
        (tx) =>
          tx.customerId === acc.customerId &&
          tx.status === 'posted' &&
          tx.type !== 'pending'
      )
      .reduce((sum, tx) => sum + tx.pointsDelta, 0);

    if (postedSum !== acc.availablePoints) {
      mismatchCustomerIds.push(acc.customerId);
    }
  }

  for (const tx of ledger) {
    if (tx.type === 'redeemed' && tx.status === 'posted') {
      totalRedemptionDiscountBdt = roundBdt(totalRedemptionDiscountBdt + tx.bdtEquivalent);
    }
  }

  return {
    totalOutstandingAvailablePoints,
    totalPendingPoints,
    totalReservedPoints,
    totalOutstandingLiabilityBdt: pointsToBdt(
      totalOutstandingAvailablePoints + totalPendingPoints + totalReservedPoints,
      config.pointsPerBdtValue
    ),
    totalLifetimeIssuedPoints,
    totalLifetimeRedeemedPoints,
    totalLifetimeExpiredPoints,
    totalLifetimeReversedPoints,
    totalRedemptionDiscountBdt,
    ledgerIntegrityValid: mismatchCustomerIds.length === 0,
    mismatchCustomerIds,
  };
}
