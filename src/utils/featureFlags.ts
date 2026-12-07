export interface FeatureFlagsConfig {
  posEnabled: boolean;
  wholesaleEnabled: boolean;
  customerSupportEnabled: boolean;
  liveChatEnabled: boolean;
  whatsappGatewayEnabled: boolean;
  telegramEnabled: boolean;
  emailEnabled: boolean;
  webPushEnabled: boolean;
  marketingAutomationEnabled: boolean;
  referralProgramEnabled: boolean;
  loyaltyProgramEnabled: boolean;
  courierIntegrationsEnabled: boolean;
  onlinePaymentsEnabled: boolean;
  maintenanceMode: boolean;
  // Phase 10 Supply Chain & Multi-Location flags (disabled until verified)
  multiLocationInventoryEnabled: boolean;
  branchManagementEnabled: boolean;
  warehouseManagementEnabled: boolean;
  storageBinTrackingEnabled: boolean;
  stockTransfersEnabled: boolean;
  advancedProcurementEnabled: boolean;
  batchTrackingEnabled: boolean;
  qualityControlEnabled: boolean;
  locationSpecificPricingEnabled: boolean;
  autoFulfillmentRoutingEnabled: boolean;
  splitFulfillmentEnabled: boolean;
  replenishmentRecommendationsEnabled: boolean;
}

export const DEFAULT_FEATURE_FLAGS: FeatureFlagsConfig = {
  posEnabled: false, // Phase 8 POS paused
  wholesaleEnabled: true,
  customerSupportEnabled: true,
  liveChatEnabled: true,
  whatsappGatewayEnabled: false, // Disabled until owner approval
  telegramEnabled: false,
  emailEnabled: false,
  webPushEnabled: false,
  marketingAutomationEnabled: true,
  referralProgramEnabled: true,
  loyaltyProgramEnabled: false, // Reserved for Phase 9
  courierIntegrationsEnabled: true,
  onlinePaymentsEnabled: false,
  maintenanceMode: false,
  multiLocationInventoryEnabled: false,
  branchManagementEnabled: false,
  warehouseManagementEnabled: false,
  storageBinTrackingEnabled: false,
  stockTransfersEnabled: false,
  advancedProcurementEnabled: false,
  batchTrackingEnabled: false,
  qualityControlEnabled: false,
  locationSpecificPricingEnabled: false,
  autoFulfillmentRoutingEnabled: false,
  splitFulfillmentEnabled: false,
  replenishmentRecommendationsEnabled: false,
};

export function isFeatureEnabled(
  flags: FeatureFlagsConfig,
  key: keyof FeatureFlagsConfig
): boolean {
  return Boolean(flags[key]);
}
