import {
  LoyaltyProgramConfig,
  LoyaltyRewardCatalogItem,
  LoyaltyTierRule,
} from '../types';

export const DEFAULT_LOYALTY_TIERS: LoyaltyTierRule[] = [
  {
    id: 'regular',
    name: 'Regular',
    nameBn: 'সাধারণ',
    minAnnualSpendBdt: 0,
    minCompletedOrders: 0,
    earnRatePercent: 0.25,
    badgeColor: '#64748b',
    benefits: ['Earn 0.25% back in points on verified rice orders'],
    benefitsBn: ['প্রতিটি যাচাইকৃত চাল অর্ডারে ০.২৫% পয়েন্ট'],
    wholesaleEligible: false,
  },
  {
    id: 'silver',
    name: 'Silver',
    nameBn: 'সিলভার',
    minAnnualSpendBdt: 10000,
    minCompletedOrders: 2,
    earnRatePercent: 0.5,
    badgeColor: '#0284c7',
    benefits: [
      'Earn 0.50% back in points',
      'Access to Saidpur local free-delivery point perks',
    ],
    benefitsBn: ['০.৫০% পয়েন্ট আয়', 'সৈয়দপুর ফ্রি ডেলিভারি রিওয়ার্ড সুবিধা'],
    wholesaleEligible: false,
  },
  {
    id: 'gold',
    name: 'Gold',
    nameBn: 'গোল্ড',
    minAnnualSpendBdt: 30000,
    minCompletedOrders: 5,
    earnRatePercent: 0.75,
    badgeColor: '#d97706',
    benefits: [
      'Earn 0.75% back in points',
      'Priority support & early harvest alerts',
    ],
    benefitsBn: ['০.৭৫% পয়েন্ট আয়', 'অগ্রাধিকার সাপোর্ট ও নতুন ধানের আগাম তথ্য'],
    wholesaleEligible: false,
  },
  {
    id: 'platinum',
    name: 'Platinum',
    nameBn: 'প্ল্যাটিনাম',
    minAnnualSpendBdt: 60000,
    minCompletedOrders: 10,
    earnRatePercent: 1.0,
    badgeColor: '#7c3aed',
    benefits: [
      'Earn 1.00% back in points',
      'Dedicated monthly rice plan reminders & VIP support',
    ],
    benefitsBn: ['১.০০% পয়েন্ট আয়', 'মাসিক রাইস প্ল্যান ও ভিআইপি সাপোর্ট'],
    wholesaleEligible: false,
  },
];

export const DEFAULT_LOYALTY_CONFIG: LoyaltyProgramConfig = {
  enabled: false, // Controlled launch: owner enables when ready
  pointsEarningEnabled: false,
  pointsRedemptionEnabled: false,
  membershipTiersEnabled: false,
  referralProgramEnabled: false,
  reorderRemindersEnabled: false,
  monthlyRicePlansEnabled: false,
  loyaltyCampaignsEnabled: false,
  externalLoyaltyNotificationsEnabled: false, // Disabled until approved
  ruleVersion: 'v1.0-2026',
  pointsPerBdtValue: 100, // 100 points = 1 BDT
  minRedeemablePoints: 500, // 5 BDT minimum
  maxOrderRedemptionPercent: 5, // Max 5% of order subtotal
  minContributionMarginPercent: 12, // Margin protection floor
  pointsExpiryMonths: 12,
  expiryGraceDays: 7,
  referralReferrerBonusPoints: 2500, // 25 BDT equivalent
  referralRefereeDiscountBdt: 25,
  referralMinOrderBdt: 1000,
  referralMonthlyCapPerCustomer: 5,
  referralHoldingDays: 7,
  manualAdjustmentApprovalThresholdPts: 5000, // 50 BDT requires owner/admin approval
  tierEvaluationWindowMonths: 12,
  doublePointsPromoActive: false,
  doublePointsMultiplier: 2,
  updatedAt: new Date().toISOString(),
};

export const DEFAULT_LOYALTY_REWARD_CATALOG: LoyaltyRewardCatalogItem[] = [
  {
    id: 'rw-voucher-25',
    title: '৳25 Rice Order Voucher',
    titleBn: '৳২৫ চালের অর্ডার ভাউচার',
    description: 'Redeemable on any rice order over ৳1,000.',
    rewardType: 'discount_voucher',
    pointsCost: 2500,
    valueBdt: 25,
    minOrderBdt: 1000,
    minTier: 'regular',
    eligibleZones: ['saidpur', 'nationwide'],
    maxRedemptionsPerCustomer: 10,
    active: true,
  },
  {
    id: 'rw-voucher-50',
    title: '৳50 Rice Order Voucher',
    titleBn: '৳৫০ চালের অর্ডার ভাউচার',
    description: 'Redeemable on any rice order over ৳2,000.',
    rewardType: 'discount_voucher',
    pointsCost: 5000,
    valueBdt: 50,
    minOrderBdt: 2000,
    minTier: 'silver',
    eligibleZones: ['saidpur', 'nationwide'],
    maxRedemptionsPerCustomer: 6,
    active: true,
  },
  {
    id: 'rw-saidpur-free-del',
    title: 'Free Saidpur Pourashava Delivery',
    titleBn: 'সৈয়দপুর পৌরসভায় ফ্রি ডেলিভারি',
    description: 'Waives local Saidpur home delivery charge (up to ৳40).',
    rewardType: 'free_delivery_saidpur',
    pointsCost: 3000,
    valueBdt: 40,
    minOrderBdt: 800,
    minTier: 'silver',
    eligibleZones: ['saidpur'],
    maxRedemptionsPerCustomer: 12,
    active: true,
  },
];
