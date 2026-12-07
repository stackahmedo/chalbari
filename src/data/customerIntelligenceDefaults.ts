import { CustomerPrivacyConfig, RiceReorderReminderRule } from '../types';

export const DEFAULT_CUSTOMER_PRIVACY_CONFIG: CustomerPrivacyConfig = {
  rawAnonymousRetentionDays: 30,
  aggregatedRollupMonths: 12,
  allowAuthenticatedTracking: true,
  requireConsentForMarketingRecovery: true,
  maskPhoneInDirectoryForNonOwners: true,
};

export const DEFAULT_REORDER_REMINDER_RULES: RiceReorderReminderRule[] = [
  {
    id: 'reord-25kg-default',
    productId: 'sherpur-miniket-25kg',
    packWeightKg: 25,
    intervalDays: 28,
    maxRemindersPerCustomer: 2,
    outboundApproved: false,
    requireMarketingConsent: true,
    enabled: false,
  },
];
