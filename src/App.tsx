/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import {
  DEFAULT_PRIMARY_LOCATION,
  DEFAULT_PRIMARY_ZONES,
  DEFAULT_SUPPLY_CHAIN_CONFIG,
} from './data/supplyChainDefaults';
import { migrateSingleLocationInventory } from './utils/supplyChainEngine';
import { DEFAULT_FEATURE_FLAGS, FeatureFlagsConfig } from './utils/featureFlags';
import {
  DEFAULT_LOYALTY_CONFIG,
  DEFAULT_LOYALTY_REWARD_CATALOG,
  DEFAULT_LOYALTY_TIERS,
} from './data/loyaltyDefaults';
import {
  accruePendingPointsForOrder,
  buildReorderReminders,
  claimRewardCatalogItem,
  createDefaultLoyaltyAccount,
  evaluateCustomerTier,
  processFifoPointExpirations,
  releasePendingPointsForOrder,
  resolveTierForMetrics,
  reversePointsForOrder,
} from './utils/loyaltyEngine';
import { lazy, Suspense, useCallback, useEffect, useState } from 'react';
import { BlogPage } from './components/BlogPage';
import {
  AccountingPeriod,
  AnomalyAlertRecord,
  AnomalyAlertStatus,
  AppRoute,
  AuditLogEntry,
  AutomationCostConfig,
  AutomationRule,
  AutomationTrigger,
  AutomaticDiscountRule,
  BudgetItem,
  BusinessEventRecord,
  BusinessOperatingMode,
  BusinessSettings,
  BusinessTargetRecord,
  CartItem,
  ChartAccount,
  CodSettlement,
  CourierCode,
  CourierProviderConfig,
  CustomReportDefinition,
  CustomerActivityEvent,
  CustomerFeedbackRecord,
  CustomerPrivacyConfig,
  CustomerRecord,
  CustomerUser,
  DeliveryAssignment,
  DeliveryProof,
  DeliveryStaffMember,
  DeliveryStatus,
  DeliveryZone,
  DeliveryZoneConfig,
  ExpenseRecord,
  FinancialAccount,
  FlashSaleCampaign,
  HubAutomationRule,
  HubEventName,
  HubTemplate,
  InfrastructureCostItem,
  InventoryCostLayer,
  InventoryMovement,
  InventoryMovementType,
  InventoryTransformation,
  JournalEntry,
  KnowledgeBaseArticle,
  Lang,
  LaunchApprovalGate,
  LaunchEmergencyControls,
  LiveChatSession,
  LoyaltyAccountRecord,
  LoyaltyFraudAlert,
  LoyaltyPointsTransaction,
  LoyaltyProgramConfig,
  LoyaltyReferralRecord,
  LoyaltyRewardCatalogItem,
  LoyaltyRewardRedemption,
  LoyaltyTierRule,
  MonthlyRicePlanRecord,
  ReorderReminderRecord,
  BusinessLocation,
  WarehouseStorageZone,
  LocationInventoryBalance,
  InventoryBatchRecord,
  StockTransferRecord,
  PurchaseRequestRecord,
  GoodsReceiptRecord,
  QualityInspectionRecord,
  InventoryQuarantineRecord,
  LocationPriceOverride,
  ReplenishmentRecommendation,
  SupplyChainConfig,
  LooseRiceStock,
  MarketingBudgetConfig,
  MarketingCampaignRecord,
  MarketingConsentRecord,
  MarketingContentTemplate,
  MarketingCopyPrompt,
  NotificationDeadLetter,
  NotificationDestination,
  NotificationEvent,
  NotificationJob,
  NotificationProviderConfig,
  NotificationTemplate,
  NotificationUsageConfig,
  OrderReceipt,
  OrderStatus,
  OutboxEntry,
  PackWeight,
  PackagingQcChecklistRecord,
  PhysicalInventoryCountRecord,
  PosCartLine,
  PosHeldTransaction,
  PosPaymentSplit,
  PosRegister,
  PosShift,
  PriceHistoryEntry,
  ProductAlertSubscription,
  ProductBundle,
  ProductReview,
  PromoCode,
  PurchaseOrder,
  QuotationStatus,
  ReferralCodeRecord,
  ReportExecutionRecord,
  RiceProduct,
  RiceReorderReminderRule,
  SavedAddress,
  ScheduledReportConfig,
  SiteCmsContent,
  SocialContentItem,
  SoftLaunchConfig,
  StudioBlogPost,
  StudioCampaign,
  StudioGlobalBlock,
  StudioMediaAsset,
  StudioPage,
  StudioRedirect,
  StudioRevision,
  StudioThemeSettings,
  Supplier,
  SupportChannel,
  SupportDepartment,
  SupportDepartmentId,
  SupportFeedbackEntry,
  SupportResponseTemplate,
  SupportSlaPolicy,
  SupportTicket,
  SupportTicketCategory,
  SupportTicketPriority,
  SupportTicketStatus,
  SupportWidgetConfig,
  TaxRuleConfig,
  ToastMessage,
  UtmTrackingLink,
  WebsiteSettingsBundle,
  WebsiteSettingsState,
  WhatsAppAccountRecord,
  WhatsAppGatewayConfig,
  WhatsAppGroupRecord,
  WholesaleInquiry,
  WholesaleQuotation,
} from './types';
import {
  DEFAULT_ACCOUNTING_PERIODS,
  DEFAULT_BUDGETS,
  DEFAULT_CHART_OF_ACCOUNTS,
  DEFAULT_FINANCIAL_ACCOUNTS,
  DEFAULT_TAX_CONFIG,
} from './data/accountingDefaults';
import {
  isAccountReferenced,
  postJournalEntry,
  reverseJournalEntry,
  updateWeightedAverageCostLayer,
} from './utils/accountingEngine';
import { DEFAULT_CMS_CONTENT } from './data/cmsDefaults';
import {
  DEFAULT_AUTOMATION_RULES,
  DEFAULT_COURIER_PROVIDERS,
  DEFAULT_DELIVERY_STAFF,
  DEFAULT_DELIVERY_ZONES,
  DEFAULT_NOTIFICATION_TEMPLATES,
  DEFAULT_NOTIFICATION_USAGE,
} from './data/deliveryDefaults';
import {
  applyManualStockAdjustment,
  createMovement,
  fulfillReservedStockForOrder,
  releaseReservedStockForOrder,
  reserveStockForOrder,
  restoreReturnedStockForOrder,
} from './utils/inventorySync';
import { sanitizeCartItemsAgainstCatalog } from './utils/pricing';
import { validateDeliveryTransition } from './utils/deliveryWorkflow';
import { buildNotificationEventsForTrigger } from './utils/notificationEngine';
import { transformPackagedSackToLoose } from './utils/posEngine';
import {
  DEFAULT_AUTOMATION_COST_CONFIG,
  DEFAULT_HUB_DESTINATIONS,
  DEFAULT_HUB_PROVIDERS,
  DEFAULT_HUB_RULES,
  DEFAULT_HUB_TEMPLATES,
  DEFAULT_SCHEDULED_REPORTS,
} from './data/automationHubDefaults';
import {
  createBusinessEventAndOutbox,
  generateScheduledReportExecution,
  processOutboxEventToJobs,
  retryNotificationJob,
} from './utils/automationHubEngine';
import {
  DEFAULT_WEBSITE_SETTINGS_BUNDLE,
  DEFAULT_WEBSITE_SETTINGS_STATE,
} from './data/websiteSettingsDefaults';
import {
  DEFAULT_CUSTOMER_PRIVACY_CONFIG,
  DEFAULT_REORDER_REMINDER_RULES,
} from './data/customerIntelligenceDefaults';
import {
  getPublicWebsiteSettings,
  publishWebsiteSettingsDraft,
  rollbackWebsiteSettingsRevision,
  syncDocumentHeadFromSettings,
} from './utils/websiteSettingsEngine';
import {
  DEFAULT_KB_ARTICLES,
  DEFAULT_SUPPORT_CATEGORIES,
  DEFAULT_SUPPORT_DEPARTMENTS,
  DEFAULT_SUPPORT_SLA_POLICIES,
  DEFAULT_SUPPORT_TEMPLATES,
  DEFAULT_SUPPORT_WIDGET_CONFIG,
} from './data/supportDefaults';
import {
  assignTicketSmart,
  computeSlaDeadlinesDhaka,
  determineAutoPriority,
  generateGuestAccessToken,
  generateTicketNumber,
  validateTicketStatusTransition,
} from './utils/supportEngine';
import {
  DEFAULT_MARKETING_BUDGET_CONFIG,
  DEFAULT_MARKETING_COPY_PROMPTS,
  DEFAULT_MARKETING_TEMPLATES,
  DEFAULT_PRODUCT_BUNDLES,
} from './data/marketingDefaults';
import {
  DEFAULT_WHATSAPP_ACCOUNTS,
  DEFAULT_WHATSAPP_GATEWAY_CONFIG,
  DEFAULT_WHATSAPP_GROUPS,
} from './data/whatsappGatewayDefaults';
import {
  DEFAULT_LAUNCH_EMERGENCY_CONTROLS,
  DEFAULT_LAUNCH_GATES,
  DEFAULT_SOFT_LAUNCH_CONFIG,
} from './data/launchReadinessDefaults';
import {
  approveLaunchGate,
  isCheckoutAllowedInMode,
} from './utils/launchReadinessEngine';
import {
  DEFAULT_BUSINESS_TARGETS,
  DEFAULT_INFRASTRUCTURE_COSTS,
} from './data/biDefaults';
import {
  buildInitialMediaAssets,
  DEFAULT_BUSINESS_SETTINGS,
  DEFAULT_STUDIO_THEME,
  migrateCmsToStudioPages,
} from './utils/studioRegistry';
import {
  INITIAL_PROMO_CODES,
  INITIAL_REVIEWS,
  INITIAL_RICE_PRODUCTS,
  INITIAL_SAMPLE_ORDERS,
  INITIAL_SAVED_ADDRESSES,
  INITIAL_WHOLESALE_INQUIRIES,
} from './data/products';
import { formatWeight, UI_COPY } from './data/translations';
import { Header } from './components/Header';
import { Hero, TrustStrip } from './components/Hero';
import { CatalogSection } from './components/CatalogSection';
import { SourcingSection } from './components/SourcingSection';
import { Footer } from './components/Footer';

const ProductDetailPage = lazy(() =>
  import('./components/ProductDetailPage').then((m) => ({ default: m.ProductDetailPage }))
);
const CheckoutPage = lazy(() =>
  import('./components/CheckoutPage').then((m) => ({ default: m.CheckoutPage }))
);
const TrackOrderPage = lazy(() =>
  import('./components/TrackOrderPage').then((m) => ({ default: m.TrackOrderPage }))
);
const AccountPage = lazy(() =>
  import('./components/AccountPage').then((m) => ({ default: m.AccountPage }))
);
const WholesalePage = lazy(() =>
  import('./components/WholesalePage').then((m) => ({ default: m.WholesalePage }))
);
const HowToOrderPage = lazy(() =>
  import('./components/HowToOrderPage').then((m) => ({ default: m.HowToOrderPage }))
);
const ContactPage = lazy(() =>
  import('./components/ContactPage').then((m) => ({ default: m.ContactPage }))
);
const AuthModal = lazy(() =>
  import('./components/AuthModal').then((m) => ({ default: m.AuthModal }))
);
const LoginPage = lazy(() =>
  import('./components/LoginPage').then((m) => ({ default: m.LoginPage }))
);
const SignUpPage = lazy(() =>
  import('./components/SignUpPage').then((m) => ({ default: m.SignUpPage }))
);
const AdminDashboardPage = lazy(() =>
  import('./components/AdminDashboardPage').then((m) => ({ default: m.AdminDashboardPage }))
);
const DeliveryStaffPortal = lazy(() =>
  import('./components/DeliveryStaffPortal').then((m) => ({ default: m.DeliveryStaffPortal }))
);
const PosTerminalPage = lazy(() =>
  import('./components/PosTerminalPage').then((m) => ({ default: m.PosTerminalPage }))
);
const CustomerSupportPortal = lazy(() =>
  import('./components/CustomerSupportPortal').then((m) => ({ default: m.CustomerSupportPortal }))
);
const SupportWidget = lazy(() =>
  import('./components/SupportWidget').then((m) => ({ default: m.SupportWidget }))
);
const CartCheckoutDrawer = lazy(() =>
  import('./components/CartCheckoutDrawer').then((m) => ({ default: m.CartCheckoutDrawer }))
);

const STORAGE_KEYS = {
  lang: 'chalbari_lang_v3',
  products: 'chalbari_products_v4',
  cart: 'chalbari_cart_v4',
  orders: 'chalbari_orders_v4',
  reviews: 'chalbari_reviews_v4',
  wishlist: 'chalbari_wishlist_v4',
  addresses: 'chalbari_addresses_v4',
  promos: 'chalbari_promos_v4',
  wholesale: 'chalbari_wholesale_v4',
  users: 'chalbari_users_v1',
  currentUser: 'chalbari_current_user_v1',
  cms: 'chalbari_cms_v3',
  movements: 'chalbari_inv_movements_v1',
  priceHistory: 'chalbari_price_history_v1',
  suppliers: 'chalbari_suppliers_v1',
  purchaseOrders: 'chalbari_po_v1',
  customers: 'chalbari_customers_v1',
  quotations: 'chalbari_quotations_v1',
  deliveryZones: 'chalbari_delivery_zones_v1',
  deliveryStaff: 'chalbari_delivery_staff_v1',
  couriers: 'chalbari_couriers_v1',
  assignments: 'chalbari_delivery_assignments_v1',
  settlements: 'chalbari_cod_settlements_v1',
  notifEvents: 'chalbari_notif_events_v1',
  notifRules: 'chalbari_notif_rules_v1',
  notifTemplates: 'chalbari_notif_templates_v1',
  notifUsage: 'chalbari_notif_usage_v1',
  studioPages: 'chalbari_studio_pages_v1',
  studioRevisions: 'chalbari_studio_revisions_v1',
  studioBlocks: 'chalbari_studio_blocks_v1',
  studioTheme: 'chalbari_studio_theme_v1',
  studioMedia: 'chalbari_studio_media_v1',
  studioRedirects: 'chalbari_studio_redirects_v1',
  studioCampaigns: 'chalbari_studio_campaigns_v1',
  studioBlog: 'chalbari_studio_blog_v1',
  businessSettings: 'chalbari_business_settings_v1',
  chartAccounts: 'chalbari_coa_v1',
  accountingPeriods: 'chalbari_acc_periods_v1',
  journalEntries: 'chalbari_journal_v1',
  financialAccounts: 'chalbari_fin_accounts_v1',
  expenses: 'chalbari_expenses_v1',
  budgets: 'chalbari_budgets_v1',
  taxConfig: 'chalbari_tax_v1',
  costLayers: 'chalbari_wac_layers_v1',
  auditLogs: 'chalbari_audit_logs_v1',
  emergencyFlags: 'chalbari_emergency_flags_v1',
  posRegisters: 'chalbari_pos_registers_v1',
  posShifts: 'chalbari_pos_shifts_v1',
  posHeld: 'chalbari_pos_held_v1',
  looseStock: 'chalbari_loose_stock_v1',
  transformations: 'chalbari_inv_transformations_v1',
  hubProviders: 'chalbari_hub_providers_v1',
  hubDestinations: 'chalbari_hub_destinations_v1',
  hubRules: 'chalbari_hub_rules_v1',
  hubTemplates: 'chalbari_hub_templates_v1',
  hubEvents: 'chalbari_hub_events_v1',
  hubOutbox: 'chalbari_hub_outbox_v1',
  hubJobs: 'chalbari_hub_jobs_v1',
  hubDeadLetters: 'chalbari_hub_dlq_v1',
  scheduledReports: 'chalbari_hub_scheduled_reports_v1',
  reportHistory: 'chalbari_hub_report_history_v1',
  customerActivity: 'chalbari_hub_customer_activity_v1',
  automationCostConfig: 'chalbari_hub_cost_config_v1',
  websiteSettings: 'chalbari_website_settings_bundle_v1',
  customerFeedback: 'chalbari_customer_feedback_v1',
  reorderRules: 'chalbari_reorder_rules_v1',
  customerPrivacyConfig: 'chalbari_customer_privacy_v1',
  supportTickets: 'chalbari_support_tickets_v1',
  supportTemplates: 'chalbari_support_templates_v1',
  kbArticles: 'chalbari_kb_articles_v1',
  supportFeedback: 'chalbari_support_feedback_v1',
  liveChats: 'chalbari_live_chats_v1',
  supportWidgetConfig: 'chalbari_support_widget_v1',
  marketingCampaigns: 'chalbari_mkt_campaigns_v1',
  socialPosts: 'chalbari_mkt_social_posts_v1',
  discountRules: 'chalbari_mkt_discounts_v1',
  flashSales: 'chalbari_mkt_flash_sales_v1',
  productBundles: 'chalbari_mkt_bundles_v1',
  referrals: 'chalbari_mkt_referrals_v1',
  productAlerts: 'chalbari_mkt_alerts_v1',
  utmLinks: 'chalbari_mkt_utm_v1',
  marketingConsents: 'chalbari_mkt_consents_v1',
  marketingBudgetConfig: 'chalbari_mkt_budget_v1',
  waGatewayConfig: 'chalbari_wa_gateway_config_v1',
  waAccounts: 'chalbari_wa_accounts_v1',
  operatingMode: 'chalbari_operating_mode_v1',
  softLaunchConfig: 'chalbari_soft_launch_v1',
  launchEmergency: 'chalbari_launch_emergency_v1',
  launchGates: 'chalbari_launch_gates_v1',
  physicalCounts: 'chalbari_physical_counts_v1',
  qcLogs: 'chalbari_packaging_qc_v1',
  businessTargets: 'chalbari_bi_targets_v1',
  anomalyAlerts: 'chalbari_bi_anomalies_v1',
  customReports: 'chalbari_bi_custom_reports_v1',
  infraCosts: 'chalbari_bi_infra_costs_v1',
  loyaltyConfig: 'chalbari_loyalty_config_v1',
  loyaltyTiers: 'chalbari_loyalty_tiers_v1',
  loyaltyAccounts: 'chalbari_loyalty_accounts_v1',
  loyaltyLedger: 'chalbari_loyalty_ledger_v1',
  loyaltyRewards: 'chalbari_loyalty_rewards_v1',
  loyaltyRedemptions: 'chalbari_loyalty_redemptions_v1',
  loyaltyReferrals: 'chalbari_loyalty_referrals_v1',
  loyaltyReminders: 'chalbari_loyalty_reminders_v1',
  loyaltyRicePlans: 'chalbari_loyalty_rice_plans_v1',
  loyaltyFraudAlerts: 'chalbari_loyalty_fraud_alerts_v1',
  supplyChainConfig: 'chalbari_supply_chain_config_v1',
  supplyChainFlags: 'chalbari_feature_flags_v1',
  businessLocations: 'chalbari_business_locations_v1',
  warehouseZones: 'chalbari_warehouse_zones_v1',
  locationBalances: 'chalbari_location_balances_v1',
  inventoryBatches: 'chalbari_inventory_batches_v1',
  stockTransfers: 'chalbari_stock_transfers_v1',
  purchaseRequests: 'chalbari_purchase_requests_v1',
  goodsReceipts: 'chalbari_goods_receipts_v1',
  qualityInspections: 'chalbari_quality_inspections_v1',
  inventoryQuarantines: 'chalbari_inventory_quarantines_v1',
  locationPriceOverrides: 'chalbari_location_price_overrides_v1',
  replenishments: 'chalbari_replenishments_v1',
};

const INITIAL_POS_REGISTERS: PosRegister[] = [
  {
    id: 'reg-main-1',
    name: 'Saidpur Main Counter #1',
    location: 'Saidpur Flagship Store',
    status: 'active',
  },
  {
    id: 'reg-wholesale-2',
    name: 'Wholesale Counter #2',
    location: 'Saidpur Flagship Store',
    status: 'active',
  },
];

const INITIAL_SUPPLIERS: Supplier[] = [
  {
    id: 'sup-dinajpur-1',
    name: 'Hazi Auto Rice Mill',
    millName: 'Hazi Auto Rice Mill, Dinajpur',
    contactPerson: 'Md. Karim',
    phone: '01711-000111',
    address: 'Dinajpur',
    suppliedProducts: [],
    outstandingBalanceBdt: 0,
    notes: 'Primary Miniket & Chinigura supplier',
    createdAt: '2026-01-01T00:00:00.000Z',
  },
  {
    id: 'sup-naogaon-1',
    name: 'Barind Agro Mills',
    millName: 'Barind Agro Mills, Naogaon',
    contactPerson: 'Md. Salam',
    phone: '01712-000222',
    address: 'Naogaon',
    suppliedProducts: [],
    outstandingBalanceBdt: 0,
    notes: 'Amon Red & Nazirshail mill partner',
    createdAt: '2026-01-01T00:00:00.000Z',
  },
];

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeStorage<T>(key: string, value: T) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // ignore storage errors
  }
}

function isAdminHost(): boolean {
  if (typeof window === 'undefined') return false;
  return window.location.hostname.toLowerCase().startsWith('admin.');
}

function isDeliveryHost(): boolean {
  if (typeof window === 'undefined') return false;
  return (
    window.location.hostname.toLowerCase().startsWith('delivery.') ||
    window.location.pathname === '/delivery'
  );
}

function isPosHost(): boolean {
  if (typeof window === 'undefined') return false;
  return (
    window.location.hostname.toLowerCase().startsWith('pos.') ||
    window.location.pathname === '/pos'
  );
}

function parseSegmentToRoute(raw: string): AppRoute | null {
  const clean = raw.replace(/^\/+|\/+$/g, '').trim();
  if (!clean || clean === 'home') return { page: 'home' };
  if (clean === 'shop' || clean === 'products') return { page: 'shop' };
  if (clean.startsWith('product/') || clean.startsWith('products/')) {
    const slug = clean.replace(/^products?\//, '');
    return { page: 'product', slug };
  }
  if (clean.startsWith('categories/')) {
    return { page: 'shop', initialCategory: clean.slice('categories/'.length) as AppRoute extends { initialCategory?: infer C } ? C : never };
  }
  if (clean === 'how-to-order') return { page: 'how-to-order' };
  if (clean === 'blog') return { page: 'blog' };
  if (clean.startsWith('blog/')) return { page: 'blog', slug: clean.slice(5) };
  if (clean === 'contact') return { page: 'contact' };
  if (clean === 'login') return { page: 'login' };
  if (clean === 'signup') return { page: 'signup' };
  if (clean === 'checkout') return { page: 'checkout' };
  if (clean === 'track') return { page: 'track' };
  if (clean.startsWith('track/')) {
    return { page: 'track', orderId: clean.slice('track/'.length) };
  }
  if (clean === 'account') return { page: 'account', tab: 'orders' };
  if (clean === 'wholesale') return { page: 'wholesale' };
  if (clean === 'admin' || clean.startsWith('admin/')) return { page: 'admin' };
  if (clean === 'delivery') return { page: 'delivery' };
  if (clean === 'pos' || clean.startsWith('pos/')) return { page: 'pos' };
  if (clean === 'support' || clean.startsWith('support/')) return { page: 'support', view: 'home' };
  if (clean === 'help') return { page: 'help' };
  if (clean === 'faq') return { page: 'faq' };
  return null;
}

function parseLocationToRoute(pathname: string, hash: string): AppRoute {
  const hashClean = hash.replace(/^#\/?/, '').trim();
  if (hashClean) {
    return parseSegmentToRoute(hashClean) ?? { page: 'not-found' };
  }
  const pathClean = pathname.replace(/^\/+|\/+$/g, '').trim();
  if (!pathClean && isAdminHost()) return { page: 'admin' };
  if (!pathClean && isDeliveryHost()) return { page: 'delivery' };
  if (!pathClean && isPosHost()) return { page: 'pos' };
  if (!pathClean) return { page: 'home' };
  return parseSegmentToRoute(pathClean) ?? { page: 'not-found' };
}

function routeToPath(route: AppRoute): string {
  switch (route.page) {
    case 'home':
      return '/';
    case 'shop':
      return route.initialCategory && route.initialCategory !== 'all'
        ? `/categories/${route.initialCategory}`
        : '/products';
    case 'product':
      return `/products/${route.slug}`;
    case 'how-to-order':
      return '/how-to-order';
    case 'blog':
      return route.slug ? `/blog/${route.slug}` : '/blog';
    case 'contact':
      return '/contact';
    case 'login':
      return '/login';
    case 'signup':
      return '/signup';
    case 'checkout':
      return '/checkout';
    case 'track':
      return route.orderId ? `/track/${route.orderId}` : '/track';
    case 'account':
      return '/account';
    case 'wholesale':
      return '/wholesale';
    case 'admin':
      return '/admin';
    case 'delivery':
      return '/delivery';
    case 'pos':
      return '/pos';
    case 'support':
      return '/support';
    case 'help':
      return '/help';
    case 'faq':
      return '/faq';
    case 'not-found':
      return '/404';
  }
}

export default function App() {
  const [lang, setLang] = useState<Lang>(() => readStorage<Lang>(STORAGE_KEYS.lang, 'bn'));
  const [route, setRoute] = useState<AppRoute>(() =>
    parseLocationToRoute(window.location.pathname, window.location.hash)
  );

  const [products, setProducts] = useState<RiceProduct[]>(() =>
    readStorage<RiceProduct[]>(STORAGE_KEYS.products, INITIAL_RICE_PRODUCTS)
  );
  const [cart, setCart] = useState<CartItem[]>(() => readStorage<CartItem[]>(STORAGE_KEYS.cart, []));
  const [orders, setOrders] = useState<OrderReceipt[]>(() =>
    readStorage<OrderReceipt[]>(STORAGE_KEYS.orders, INITIAL_SAMPLE_ORDERS)
  );
  const [reviews, setReviews] = useState<ProductReview[]>(() =>
    readStorage<ProductReview[]>(STORAGE_KEYS.reviews, INITIAL_REVIEWS)
  );
  const [wishlistIds, setWishlistIds] = useState<string[]>(() =>
    readStorage<string[]>(STORAGE_KEYS.wishlist, [
      'pusti-sugondhi-chinigura-25kg',
      'johura-miniket',
    ])
  );
  const [savedAddresses, setSavedAddresses] = useState<SavedAddress[]>(() =>
    readStorage<SavedAddress[]>(STORAGE_KEYS.addresses, INITIAL_SAVED_ADDRESSES)
  );
  const [promos, setPromos] = useState<PromoCode[]>(() =>
    readStorage<PromoCode[]>(STORAGE_KEYS.promos, INITIAL_PROMO_CODES)
  );
  const [wholesaleInquiries, setWholesaleInquiries] = useState<WholesaleInquiry[]>(() =>
    readStorage<WholesaleInquiry[]>(STORAGE_KEYS.wholesale, INITIAL_WHOLESALE_INQUIRIES)
  );

  const [compareIds, setCompareIds] = useState<string[]>([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [toast, setToast] = useState<ToastMessage | null>(null);
  const [users, setUsers] = useState<CustomerUser[]>(() =>
    readStorage<CustomerUser[]>(STORAGE_KEYS.users, [])
  );
  const [currentUser, setCurrentUser] = useState<CustomerUser | null>(() =>
    readStorage<CustomerUser | null>(STORAGE_KEYS.currentUser, null)
  );
  const [cmsContent, setCmsContent] = useState<SiteCmsContent>(() =>
    readStorage<SiteCmsContent>(STORAGE_KEYS.cms, DEFAULT_CMS_CONTENT)
  );
  const [inventoryMovements, setInventoryMovements] = useState<InventoryMovement[]>(() =>
    readStorage<InventoryMovement[]>(STORAGE_KEYS.movements, [])
  );
  const [priceHistory, setPriceHistory] = useState<PriceHistoryEntry[]>(() =>
    readStorage<PriceHistoryEntry[]>(STORAGE_KEYS.priceHistory, [])
  );
  const [suppliers, setSuppliers] = useState<Supplier[]>(() =>
    readStorage<Supplier[]>(STORAGE_KEYS.suppliers, INITIAL_SUPPLIERS)
  );
  const [purchaseOrders, setPurchaseOrders] = useState<PurchaseOrder[]>(() =>
    readStorage<PurchaseOrder[]>(STORAGE_KEYS.purchaseOrders, [])
  );
  const [customers, setCustomers] = useState<CustomerRecord[]>(() =>
    readStorage<CustomerRecord[]>(STORAGE_KEYS.customers, [])
  );
  const [quotations, setQuotations] = useState<WholesaleQuotation[]>(() =>
    readStorage<WholesaleQuotation[]>(STORAGE_KEYS.quotations, [])
  );
  const [deliveryZones, setDeliveryZones] = useState<DeliveryZoneConfig[]>(() =>
    readStorage<DeliveryZoneConfig[]>(STORAGE_KEYS.deliveryZones, DEFAULT_DELIVERY_ZONES)
  );
  const [deliveryStaff, setDeliveryStaff] = useState<DeliveryStaffMember[]>(() =>
    readStorage<DeliveryStaffMember[]>(STORAGE_KEYS.deliveryStaff, DEFAULT_DELIVERY_STAFF)
  );
  const [couriers, setCouriers] = useState<CourierProviderConfig[]>(() =>
    readStorage<CourierProviderConfig[]>(STORAGE_KEYS.couriers, DEFAULT_COURIER_PROVIDERS)
  );
  const [deliveryAssignments, setDeliveryAssignments] = useState<DeliveryAssignment[]>(() =>
    readStorage<DeliveryAssignment[]>(STORAGE_KEYS.assignments, [])
  );
  const [codSettlements, setCodSettlements] = useState<CodSettlement[]>(() =>
    readStorage<CodSettlement[]>(STORAGE_KEYS.settlements, [])
  );
  const [notificationEvents, setNotificationEvents] = useState<NotificationEvent[]>(() =>
    readStorage<NotificationEvent[]>(STORAGE_KEYS.notifEvents, [])
  );
  const [automationRules, setAutomationRules] = useState<AutomationRule[]>(() =>
    readStorage<AutomationRule[]>(STORAGE_KEYS.notifRules, DEFAULT_AUTOMATION_RULES)
  );
  const [notificationTemplates, setNotificationTemplates] = useState<NotificationTemplate[]>(() =>
    readStorage<NotificationTemplate[]>(STORAGE_KEYS.notifTemplates, DEFAULT_NOTIFICATION_TEMPLATES)
  );
  const [notificationUsage, setNotificationUsage] = useState<NotificationUsageConfig>(() =>
    readStorage<NotificationUsageConfig>(STORAGE_KEYS.notifUsage, DEFAULT_NOTIFICATION_USAGE)
  );
  const [studioPages, setStudioPages] = useState<StudioPage[]>(() =>
    readStorage<StudioPage[]>(STORAGE_KEYS.studioPages, migrateCmsToStudioPages(cmsContent))
  );
  const [studioRevisions, setStudioRevisions] = useState<StudioRevision[]>(() =>
    readStorage<StudioRevision[]>(STORAGE_KEYS.studioRevisions, [])
  );
  const [studioGlobalBlocks, setStudioGlobalBlocks] = useState<StudioGlobalBlock[]>(() =>
    readStorage<StudioGlobalBlock[]>(STORAGE_KEYS.studioBlocks, [])
  );
  const [studioTheme, setStudioTheme] = useState<StudioThemeSettings>(() =>
    readStorage<StudioThemeSettings>(STORAGE_KEYS.studioTheme, DEFAULT_STUDIO_THEME)
  );
  const [studioMedia, setStudioMedia] = useState<StudioMediaAsset[]>(() =>
    readStorage<StudioMediaAsset[]>(
      STORAGE_KEYS.studioMedia,
      buildInitialMediaAssets(cmsContent, products)
    )
  );
  const [studioRedirects, setStudioRedirects] = useState<StudioRedirect[]>(() =>
    readStorage<StudioRedirect[]>(STORAGE_KEYS.studioRedirects, [])
  );
  const [studioCampaigns, setStudioCampaigns] = useState<StudioCampaign[]>(() =>
    readStorage<StudioCampaign[]>(STORAGE_KEYS.studioCampaigns, [])
  );
  const [studioBlog, setStudioBlog] = useState<StudioBlogPost[]>(() =>
    readStorage<StudioBlogPost[]>(STORAGE_KEYS.studioBlog, [])
  );
  const [businessSettings, setBusinessSettings] = useState<BusinessSettings>(() =>
    readStorage<BusinessSettings>(STORAGE_KEYS.businessSettings, DEFAULT_BUSINESS_SETTINGS)
  );
  const [chartAccounts, setChartAccounts] = useState<ChartAccount[]>(() =>
    readStorage<ChartAccount[]>(STORAGE_KEYS.chartAccounts, DEFAULT_CHART_OF_ACCOUNTS)
  );
  const [accountingPeriods, setAccountingPeriods] = useState<AccountingPeriod[]>(() =>
    readStorage<AccountingPeriod[]>(STORAGE_KEYS.accountingPeriods, DEFAULT_ACCOUNTING_PERIODS)
  );
  const [journalEntries, setJournalEntries] = useState<JournalEntry[]>(() =>
    readStorage<JournalEntry[]>(STORAGE_KEYS.journalEntries, [])
  );
  const [financialAccounts] = useState<FinancialAccount[]>(() =>
    readStorage<FinancialAccount[]>(STORAGE_KEYS.financialAccounts, DEFAULT_FINANCIAL_ACCOUNTS)
  );
  const [expenses, setExpenses] = useState<ExpenseRecord[]>(() =>
    readStorage<ExpenseRecord[]>(STORAGE_KEYS.expenses, [])
  );
  const [budgets, setBudgets] = useState<BudgetItem[]>(() =>
    readStorage<BudgetItem[]>(STORAGE_KEYS.budgets, DEFAULT_BUDGETS)
  );
  const [taxConfig, setTaxConfig] = useState<TaxRuleConfig>(() =>
    readStorage<TaxRuleConfig>(STORAGE_KEYS.taxConfig, DEFAULT_TAX_CONFIG)
  );
  const [costLayers, setCostLayers] = useState<InventoryCostLayer[]>(() =>
    readStorage<InventoryCostLayer[]>(STORAGE_KEYS.costLayers, [])
  );
  const [auditLogs, setAuditLogs] = useState<AuditLogEntry[]>(() =>
    readStorage<AuditLogEntry[]>(STORAGE_KEYS.auditLogs, [])
  );
  const [emergencyFlags, setEmergencyFlags] = useState<{
    maintenanceMode: boolean;
    checkoutDisabled: boolean;
  }>(() => readStorage(STORAGE_KEYS.emergencyFlags, { maintenanceMode: false, checkoutDisabled: false }));
  const [posRegisters] = useState<PosRegister[]>(() =>
    readStorage<PosRegister[]>(STORAGE_KEYS.posRegisters, INITIAL_POS_REGISTERS)
  );
  const [posShifts, setPosShifts] = useState<PosShift[]>(() =>
    readStorage<PosShift[]>(STORAGE_KEYS.posShifts, [])
  );
  const [posHeld, setPosHeld] = useState<PosHeldTransaction[]>(() =>
    readStorage<PosHeldTransaction[]>(STORAGE_KEYS.posHeld, [])
  );
  const [looseStock, setLooseStock] = useState<LooseRiceStock[]>(() =>
    readStorage<LooseRiceStock[]>(STORAGE_KEYS.looseStock, [])
  );
  const [transformations, setTransformations] = useState<InventoryTransformation[]>(() =>
    readStorage<InventoryTransformation[]>(STORAGE_KEYS.transformations, [])
  );
  const [hubProviders, setHubProviders] = useState<NotificationProviderConfig[]>(() =>
    readStorage<NotificationProviderConfig[]>(STORAGE_KEYS.hubProviders, DEFAULT_HUB_PROVIDERS)
  );
  const [hubDestinations, setHubDestinations] = useState<NotificationDestination[]>(() =>
    readStorage<NotificationDestination[]>(STORAGE_KEYS.hubDestinations, DEFAULT_HUB_DESTINATIONS)
  );
  const [hubRules, setHubRules] = useState<HubAutomationRule[]>(() =>
    readStorage<HubAutomationRule[]>(STORAGE_KEYS.hubRules, DEFAULT_HUB_RULES)
  );
  const [hubTemplates, setHubTemplates] = useState<HubTemplate[]>(() =>
    readStorage<HubTemplate[]>(STORAGE_KEYS.hubTemplates, DEFAULT_HUB_TEMPLATES)
  );
  const [hubEvents, setHubEvents] = useState<BusinessEventRecord[]>(() =>
    readStorage<BusinessEventRecord[]>(STORAGE_KEYS.hubEvents, [])
  );
  const [hubOutbox, setHubOutbox] = useState<OutboxEntry[]>(() =>
    readStorage<OutboxEntry[]>(STORAGE_KEYS.hubOutbox, [])
  );
  const [hubJobs, setHubJobs] = useState<NotificationJob[]>(() =>
    readStorage<NotificationJob[]>(STORAGE_KEYS.hubJobs, [])
  );
  const [hubDeadLetters, setHubDeadLetters] = useState<NotificationDeadLetter[]>(() =>
    readStorage<NotificationDeadLetter[]>(STORAGE_KEYS.hubDeadLetters, [])
  );
  const [scheduledReports, setScheduledReports] = useState<ScheduledReportConfig[]>(() =>
    readStorage<ScheduledReportConfig[]>(STORAGE_KEYS.scheduledReports, DEFAULT_SCHEDULED_REPORTS)
  );
  const [reportHistory, setReportHistory] = useState<ReportExecutionRecord[]>(() =>
    readStorage<ReportExecutionRecord[]>(STORAGE_KEYS.reportHistory, [])
  );
  const [loyaltyConfig, setLoyaltyConfig] = useState<LoyaltyProgramConfig>(() =>
    readStorage<LoyaltyProgramConfig>(STORAGE_KEYS.loyaltyConfig, DEFAULT_LOYALTY_CONFIG)
  );
  const [loyaltyTiers, setLoyaltyTiers] = useState<LoyaltyTierRule[]>(() =>
    readStorage<LoyaltyTierRule[]>(STORAGE_KEYS.loyaltyTiers, DEFAULT_LOYALTY_TIERS)
  );
  const [loyaltyAccounts, setLoyaltyAccounts] = useState<LoyaltyAccountRecord[]>(() =>
    readStorage<LoyaltyAccountRecord[]>(STORAGE_KEYS.loyaltyAccounts, [])
  );
  const [loyaltyLedger, setLoyaltyLedger] = useState<LoyaltyPointsTransaction[]>(() =>
    readStorage<LoyaltyPointsTransaction[]>(STORAGE_KEYS.loyaltyLedger, [])
  );
  const [loyaltyRewards, setLoyaltyRewards] = useState<LoyaltyRewardCatalogItem[]>(() =>
    readStorage<LoyaltyRewardCatalogItem[]>(STORAGE_KEYS.loyaltyRewards, DEFAULT_LOYALTY_REWARD_CATALOG)
  );
  const [loyaltyRedemptions, setLoyaltyRedemptions] = useState<LoyaltyRewardRedemption[]>(() =>
    readStorage<LoyaltyRewardRedemption[]>(STORAGE_KEYS.loyaltyRedemptions, [])
  );
  const [loyaltyReferrals, setLoyaltyReferrals] = useState<LoyaltyReferralRecord[]>(() =>
    readStorage<LoyaltyReferralRecord[]>(STORAGE_KEYS.loyaltyReferrals, [])
  );
  const [loyaltyReminders, setLoyaltyReminders] = useState<ReorderReminderRecord[]>(() =>
    readStorage<ReorderReminderRecord[]>(STORAGE_KEYS.loyaltyReminders, [])
  );
  const [loyaltyRicePlans, setLoyaltyRicePlans] = useState<MonthlyRicePlanRecord[]>(() =>
    readStorage<MonthlyRicePlanRecord[]>(STORAGE_KEYS.loyaltyRicePlans, [])
  );
  const [loyaltyFraudAlerts, setLoyaltyFraudAlerts] = useState<LoyaltyFraudAlert[]>(() =>
    readStorage<LoyaltyFraudAlert[]>(STORAGE_KEYS.loyaltyFraudAlerts, [])
  );
  const [supplyChainConfig, setSupplyChainConfig] = useState<SupplyChainConfig>(() =>
    readStorage<SupplyChainConfig>(STORAGE_KEYS.supplyChainConfig, DEFAULT_SUPPLY_CHAIN_CONFIG)
  );
  const [featureFlags, setFeatureFlags] = useState<FeatureFlagsConfig>(() =>
    readStorage<FeatureFlagsConfig>(STORAGE_KEYS.supplyChainFlags, DEFAULT_FEATURE_FLAGS)
  );
  const [businessLocations, setBusinessLocations] = useState<BusinessLocation[]>(() =>
    readStorage<BusinessLocation[]>(STORAGE_KEYS.businessLocations, [DEFAULT_PRIMARY_LOCATION])
  );
  const [warehouseZones] = useState<WarehouseStorageZone[]>(() =>
    readStorage<WarehouseStorageZone[]>(STORAGE_KEYS.warehouseZones, DEFAULT_PRIMARY_ZONES)
  );
  const [locationBalances, setLocationBalances] = useState<LocationInventoryBalance[]>(() =>
    migrateSingleLocationInventory({
      products: readStorage<RiceProduct[]>(STORAGE_KEYS.products, INITIAL_RICE_PRODUCTS),
      existingBalances: readStorage<LocationInventoryBalance[]>(STORAGE_KEYS.locationBalances, []),
    })
  );
  const [inventoryBatches] = useState<InventoryBatchRecord[]>(() =>
    readStorage<InventoryBatchRecord[]>(STORAGE_KEYS.inventoryBatches, [])
  );
  const [stockTransfers, setStockTransfers] = useState<StockTransferRecord[]>(() =>
    readStorage<StockTransferRecord[]>(STORAGE_KEYS.stockTransfers, [])
  );
  const [purchaseRequests] = useState<PurchaseRequestRecord[]>(() =>
    readStorage<PurchaseRequestRecord[]>(STORAGE_KEYS.purchaseRequests, [])
  );
  const [goodsReceipts] = useState<GoodsReceiptRecord[]>(() =>
    readStorage<GoodsReceiptRecord[]>(STORAGE_KEYS.goodsReceipts, [])
  );
  const [qualityInspections] = useState<QualityInspectionRecord[]>(() =>
    readStorage<QualityInspectionRecord[]>(STORAGE_KEYS.qualityInspections, [])
  );
  const [inventoryQuarantines] = useState<InventoryQuarantineRecord[]>(() =>
    readStorage<InventoryQuarantineRecord[]>(STORAGE_KEYS.inventoryQuarantines, [])
  );
  const [locationPriceOverrides] = useState<LocationPriceOverride[]>(() =>
    readStorage<LocationPriceOverride[]>(STORAGE_KEYS.locationPriceOverrides, [])
  );
  const [replenishments, setReplenishments] = useState<ReplenishmentRecommendation[]>(() =>
    readStorage<ReplenishmentRecommendation[]>(STORAGE_KEYS.replenishments, [])
  );

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.supplyChainConfig, JSON.stringify(supplyChainConfig));
      localStorage.setItem(STORAGE_KEYS.supplyChainFlags, JSON.stringify(featureFlags));
      localStorage.setItem(STORAGE_KEYS.businessLocations, JSON.stringify(businessLocations));
      localStorage.setItem(STORAGE_KEYS.locationBalances, JSON.stringify(locationBalances));
      localStorage.setItem(STORAGE_KEYS.stockTransfers, JSON.stringify(stockTransfers));
      localStorage.setItem(STORAGE_KEYS.replenishments, JSON.stringify(replenishments));
    } catch {
      // Ignore storage quota errors
    }
  }, [
    supplyChainConfig,
    featureFlags,
    businessLocations,
    locationBalances,
    stockTransfers,
    replenishments,
  ]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.loyaltyConfig, JSON.stringify(loyaltyConfig));
      localStorage.setItem(STORAGE_KEYS.loyaltyTiers, JSON.stringify(loyaltyTiers));
      localStorage.setItem(STORAGE_KEYS.loyaltyAccounts, JSON.stringify(loyaltyAccounts));
      localStorage.setItem(STORAGE_KEYS.loyaltyLedger, JSON.stringify(loyaltyLedger));
      localStorage.setItem(STORAGE_KEYS.loyaltyRewards, JSON.stringify(loyaltyRewards));
      localStorage.setItem(STORAGE_KEYS.loyaltyRedemptions, JSON.stringify(loyaltyRedemptions));
      localStorage.setItem(STORAGE_KEYS.loyaltyReferrals, JSON.stringify(loyaltyReferrals));
      localStorage.setItem(STORAGE_KEYS.loyaltyReminders, JSON.stringify(loyaltyReminders));
      localStorage.setItem(STORAGE_KEYS.loyaltyRicePlans, JSON.stringify(loyaltyRicePlans));
      localStorage.setItem(STORAGE_KEYS.loyaltyFraudAlerts, JSON.stringify(loyaltyFraudAlerts));
    } catch {
      // Ignore storage quota errors
    }
  }, [
    loyaltyConfig,
    loyaltyTiers,
    loyaltyAccounts,
    loyaltyLedger,
    loyaltyRewards,
    loyaltyRedemptions,
    loyaltyReferrals,
    loyaltyReminders,
    loyaltyRicePlans,
    loyaltyFraudAlerts,
  ]);
  const [customerActivity, setCustomerActivity] = useState<CustomerActivityEvent[]>(() =>
    readStorage<CustomerActivityEvent[]>(STORAGE_KEYS.customerActivity, [])
  );
  const [automationCostConfig, setAutomationCostConfig] = useState<AutomationCostConfig>(() =>
    readStorage<AutomationCostConfig>(STORAGE_KEYS.automationCostConfig, DEFAULT_AUTOMATION_COST_CONFIG)
  );
  const [websiteSettingsBundle, setWebsiteSettingsBundle] = useState<WebsiteSettingsBundle>(() =>
    readStorage<WebsiteSettingsBundle>(STORAGE_KEYS.websiteSettings, DEFAULT_WEBSITE_SETTINGS_BUNDLE)
  );
  const [customerFeedback, setCustomerFeedback] = useState<CustomerFeedbackRecord[]>(() =>
    readStorage<CustomerFeedbackRecord[]>(STORAGE_KEYS.customerFeedback, [])
  );
  const [reorderRules, setReorderRules] = useState<RiceReorderReminderRule[]>(() =>
    readStorage<RiceReorderReminderRule[]>(STORAGE_KEYS.reorderRules, DEFAULT_REORDER_REMINDER_RULES)
  );
  const [customerPrivacyConfig, setCustomerPrivacyConfig] = useState<CustomerPrivacyConfig>(() =>
    readStorage<CustomerPrivacyConfig>(STORAGE_KEYS.customerPrivacyConfig, DEFAULT_CUSTOMER_PRIVACY_CONFIG)
  );
  const [supportTickets, setSupportTickets] = useState<SupportTicket[]>(() =>
    readStorage<SupportTicket[]>(STORAGE_KEYS.supportTickets, [])
  );
  const [supportDepartments] = useState<SupportDepartment[]>(DEFAULT_SUPPORT_DEPARTMENTS);
  const [supportCategories] = useState<SupportTicketCategory[]>(DEFAULT_SUPPORT_CATEGORIES);
  const [supportSlaPolicies] = useState<SupportSlaPolicy[]>(DEFAULT_SUPPORT_SLA_POLICIES);
  const [supportTemplates, setSupportTemplates] = useState<SupportResponseTemplate[]>(() =>
    readStorage<SupportResponseTemplate[]>(STORAGE_KEYS.supportTemplates, DEFAULT_SUPPORT_TEMPLATES)
  );
  const [kbArticles, setKbArticles] = useState<KnowledgeBaseArticle[]>(() =>
    readStorage<KnowledgeBaseArticle[]>(STORAGE_KEYS.kbArticles, DEFAULT_KB_ARTICLES)
  );
  const [supportFeedback, setSupportFeedback] = useState<SupportFeedbackEntry[]>(() =>
    readStorage<SupportFeedbackEntry[]>(STORAGE_KEYS.supportFeedback, [])
  );
  const [liveChats, setLiveChats] = useState<LiveChatSession[]>(() =>
    readStorage<LiveChatSession[]>(STORAGE_KEYS.liveChats, [])
  );
  const [supportWidgetConfig, setSupportWidgetConfig] = useState<SupportWidgetConfig>(() =>
    readStorage<SupportWidgetConfig>(STORAGE_KEYS.supportWidgetConfig, DEFAULT_SUPPORT_WIDGET_CONFIG)
  );
  const [marketingCampaigns, setMarketingCampaigns] = useState<MarketingCampaignRecord[]>(() =>
    readStorage<MarketingCampaignRecord[]>(STORAGE_KEYS.marketingCampaigns, [])
  );
  const [socialPosts, setSocialPosts] = useState<SocialContentItem[]>(() =>
    readStorage<SocialContentItem[]>(STORAGE_KEYS.socialPosts, [])
  );
  const [marketingContentTemplates] = useState<MarketingContentTemplate[]>(DEFAULT_MARKETING_TEMPLATES);
  const [marketingCopyPrompts] = useState<MarketingCopyPrompt[]>(DEFAULT_MARKETING_COPY_PROMPTS);
  const [discountRules, setDiscountRules] = useState<AutomaticDiscountRule[]>(() =>
    readStorage<AutomaticDiscountRule[]>(STORAGE_KEYS.discountRules, [])
  );
  const [flashSales, setFlashSales] = useState<FlashSaleCampaign[]>(() =>
    readStorage<FlashSaleCampaign[]>(STORAGE_KEYS.flashSales, [])
  );
  const [productBundles, setProductBundles] = useState<ProductBundle[]>(() =>
    readStorage<ProductBundle[]>(STORAGE_KEYS.productBundles, DEFAULT_PRODUCT_BUNDLES)
  );
  const [referrals, setReferrals] = useState<ReferralCodeRecord[]>(() =>
    readStorage<ReferralCodeRecord[]>(STORAGE_KEYS.referrals, [])
  );
  const [productAlerts] = useState<ProductAlertSubscription[]>(() =>
    readStorage<ProductAlertSubscription[]>(STORAGE_KEYS.productAlerts, [])
  );
  const [utmLinks, setUtmLinks] = useState<UtmTrackingLink[]>(() =>
    readStorage<UtmTrackingLink[]>(STORAGE_KEYS.utmLinks, [])
  );
  const [marketingConsents] = useState<MarketingConsentRecord[]>(() =>
    readStorage<MarketingConsentRecord[]>(STORAGE_KEYS.marketingConsents, [])
  );
  const [marketingBudgetConfig, setMarketingBudgetConfig] = useState<MarketingBudgetConfig>(() =>
    readStorage<MarketingBudgetConfig>(STORAGE_KEYS.marketingBudgetConfig, DEFAULT_MARKETING_BUDGET_CONFIG)
  );
  const [waGatewayConfig, setWaGatewayConfig] = useState<WhatsAppGatewayConfig>(() =>
    readStorage<WhatsAppGatewayConfig>(STORAGE_KEYS.waGatewayConfig, DEFAULT_WHATSAPP_GATEWAY_CONFIG)
  );
  const [waAccounts, setWaAccounts] = useState<WhatsAppAccountRecord[]>(() =>
    readStorage<WhatsAppAccountRecord[]>(STORAGE_KEYS.waAccounts, DEFAULT_WHATSAPP_ACCOUNTS)
  );
  const [waGroups] = useState<WhatsAppGroupRecord[]>(DEFAULT_WHATSAPP_GROUPS);
  const [operatingMode, setOperatingMode] = useState<BusinessOperatingMode>(() =>
    readStorage<BusinessOperatingMode>(STORAGE_KEYS.operatingMode, 'development')
  );
  const [softLaunchConfig, setSoftLaunchConfig] = useState<SoftLaunchConfig>(() =>
    readStorage<SoftLaunchConfig>(STORAGE_KEYS.softLaunchConfig, DEFAULT_SOFT_LAUNCH_CONFIG)
  );
  const [launchEmergency, setLaunchEmergency] = useState<LaunchEmergencyControls>(() =>
    readStorage<LaunchEmergencyControls>(STORAGE_KEYS.launchEmergency, DEFAULT_LAUNCH_EMERGENCY_CONTROLS)
  );
  const [launchGates, setLaunchGates] = useState<LaunchApprovalGate[]>(() =>
    readStorage<LaunchApprovalGate[]>(STORAGE_KEYS.launchGates, DEFAULT_LAUNCH_GATES)
  );
  const [physicalCounts, setPhysicalCounts] = useState<PhysicalInventoryCountRecord[]>(() =>
    readStorage<PhysicalInventoryCountRecord[]>(STORAGE_KEYS.physicalCounts, [])
  );
  const [qcLogs, setQcLogs] = useState<PackagingQcChecklistRecord[]>(() =>
    readStorage<PackagingQcChecklistRecord[]>(STORAGE_KEYS.qcLogs, [])
  );
  const [businessTargets, setBusinessTargets] = useState<BusinessTargetRecord[]>(() =>
    readStorage<BusinessTargetRecord[]>(STORAGE_KEYS.businessTargets, DEFAULT_BUSINESS_TARGETS)
  );
  const [anomalyAlerts, setAnomalyAlerts] = useState<AnomalyAlertRecord[]>(() =>
    readStorage<AnomalyAlertRecord[]>(STORAGE_KEYS.anomalyAlerts, [])
  );
  const [customReports, setCustomReports] = useState<CustomReportDefinition[]>(() =>
    readStorage<CustomReportDefinition[]>(STORAGE_KEYS.customReports, [])
  );
  const [infraCosts, setInfraCosts] = useState<InfrastructureCostItem[]>(() =>
    readStorage<InfrastructureCostItem[]>(STORAGE_KEYS.infraCosts, DEFAULT_INFRASTRUCTURE_COSTS)
  );

  // Sync path-based + legacy hash back/forward navigation
  useEffect(() => {
    const syncFromUrl = () => {
      setRoute(parseLocationToRoute(window.location.pathname, window.location.hash));
      window.scrollTo({ top: 0, behavior: 'auto' });
    };
    // Migrate legacy hash URL on initial load to clean path
    if (window.location.hash) {
      const migrated = parseLocationToRoute(window.location.pathname, window.location.hash);
      const targetPath = routeToPath(migrated);
      window.history.replaceState(null, '', targetPath);
    }
    window.addEventListener('popstate', syncFromUrl);
    window.addEventListener('hashchange', syncFromUrl);
    return () => {
      window.removeEventListener('popstate', syncFromUrl);
      window.removeEventListener('hashchange', syncFromUrl);
    };
  }, []);

  useEffect(() => {
    document.documentElement.lang = lang;
    writeStorage(STORAGE_KEYS.lang, lang);
  }, [lang]);

  useEffect(() => writeStorage(STORAGE_KEYS.products, products), [products]);
  useEffect(() => writeStorage(STORAGE_KEYS.cart, cart), [cart]);
  useEffect(() => writeStorage(STORAGE_KEYS.orders, orders), [orders]);
  useEffect(() => writeStorage(STORAGE_KEYS.reviews, reviews), [reviews]);
  useEffect(() => writeStorage(STORAGE_KEYS.wishlist, wishlistIds), [wishlistIds]);
  useEffect(() => writeStorage(STORAGE_KEYS.addresses, savedAddresses), [savedAddresses]);
  useEffect(() => writeStorage(STORAGE_KEYS.promos, promos), [promos]);
  useEffect(() => writeStorage(STORAGE_KEYS.wholesale, wholesaleInquiries), [wholesaleInquiries]);
  useEffect(() => writeStorage(STORAGE_KEYS.users, users), [users]);
  useEffect(() => writeStorage(STORAGE_KEYS.currentUser, currentUser), [currentUser]);
  useEffect(() => writeStorage(STORAGE_KEYS.cms, cmsContent), [cmsContent]);
  useEffect(() => writeStorage(STORAGE_KEYS.movements, inventoryMovements), [inventoryMovements]);
  useEffect(() => writeStorage(STORAGE_KEYS.priceHistory, priceHistory), [priceHistory]);
  useEffect(() => writeStorage(STORAGE_KEYS.suppliers, suppliers), [suppliers]);
  useEffect(() => writeStorage(STORAGE_KEYS.purchaseOrders, purchaseOrders), [purchaseOrders]);
  useEffect(() => writeStorage(STORAGE_KEYS.customers, customers), [customers]);
  useEffect(() => writeStorage(STORAGE_KEYS.quotations, quotations), [quotations]);
  useEffect(() => writeStorage(STORAGE_KEYS.deliveryZones, deliveryZones), [deliveryZones]);
  useEffect(() => writeStorage(STORAGE_KEYS.deliveryStaff, deliveryStaff), [deliveryStaff]);
  useEffect(() => writeStorage(STORAGE_KEYS.couriers, couriers), [couriers]);
  useEffect(() => writeStorage(STORAGE_KEYS.assignments, deliveryAssignments), [deliveryAssignments]);
  useEffect(() => writeStorage(STORAGE_KEYS.settlements, codSettlements), [codSettlements]);
  useEffect(() => writeStorage(STORAGE_KEYS.notifEvents, notificationEvents), [notificationEvents]);
  useEffect(() => writeStorage(STORAGE_KEYS.notifRules, automationRules), [automationRules]);
  useEffect(() => writeStorage(STORAGE_KEYS.notifTemplates, notificationTemplates), [notificationTemplates]);
  useEffect(() => writeStorage(STORAGE_KEYS.notifUsage, notificationUsage), [notificationUsage]);
  useEffect(() => writeStorage(STORAGE_KEYS.studioPages, studioPages), [studioPages]);
  useEffect(() => writeStorage(STORAGE_KEYS.studioRevisions, studioRevisions), [studioRevisions]);
  useEffect(() => writeStorage(STORAGE_KEYS.studioBlocks, studioGlobalBlocks), [studioGlobalBlocks]);
  useEffect(() => writeStorage(STORAGE_KEYS.studioTheme, studioTheme), [studioTheme]);
  useEffect(() => writeStorage(STORAGE_KEYS.studioMedia, studioMedia), [studioMedia]);
  useEffect(() => writeStorage(STORAGE_KEYS.studioRedirects, studioRedirects), [studioRedirects]);
  useEffect(() => writeStorage(STORAGE_KEYS.studioCampaigns, studioCampaigns), [studioCampaigns]);
  useEffect(() => writeStorage(STORAGE_KEYS.studioBlog, studioBlog), [studioBlog]);
  useEffect(() => writeStorage(STORAGE_KEYS.businessSettings, businessSettings), [businessSettings]);
  useEffect(() => writeStorage(STORAGE_KEYS.chartAccounts, chartAccounts), [chartAccounts]);
  useEffect(() => writeStorage(STORAGE_KEYS.accountingPeriods, accountingPeriods), [accountingPeriods]);
  useEffect(() => writeStorage(STORAGE_KEYS.journalEntries, journalEntries), [journalEntries]);
  useEffect(() => writeStorage(STORAGE_KEYS.expenses, expenses), [expenses]);
  useEffect(() => writeStorage(STORAGE_KEYS.budgets, budgets), [budgets]);
  useEffect(() => writeStorage(STORAGE_KEYS.taxConfig, taxConfig), [taxConfig]);
  useEffect(() => writeStorage(STORAGE_KEYS.costLayers, costLayers), [costLayers]);
  useEffect(() => writeStorage(STORAGE_KEYS.auditLogs, auditLogs), [auditLogs]);
  useEffect(() => writeStorage(STORAGE_KEYS.emergencyFlags, emergencyFlags), [emergencyFlags]);
  useEffect(() => writeStorage(STORAGE_KEYS.posRegisters, posRegisters), [posRegisters]);
  useEffect(() => writeStorage(STORAGE_KEYS.posShifts, posShifts), [posShifts]);
  useEffect(() => writeStorage(STORAGE_KEYS.posHeld, posHeld), [posHeld]);
  useEffect(() => writeStorage(STORAGE_KEYS.looseStock, looseStock), [looseStock]);
  useEffect(() => writeStorage(STORAGE_KEYS.transformations, transformations), [transformations]);
  useEffect(() => writeStorage(STORAGE_KEYS.hubProviders, hubProviders), [hubProviders]);
  useEffect(() => writeStorage(STORAGE_KEYS.hubDestinations, hubDestinations), [hubDestinations]);
  useEffect(() => writeStorage(STORAGE_KEYS.hubRules, hubRules), [hubRules]);
  useEffect(() => writeStorage(STORAGE_KEYS.hubTemplates, hubTemplates), [hubTemplates]);
  useEffect(() => writeStorage(STORAGE_KEYS.hubEvents, hubEvents), [hubEvents]);
  useEffect(() => writeStorage(STORAGE_KEYS.hubOutbox, hubOutbox), [hubOutbox]);
  useEffect(() => writeStorage(STORAGE_KEYS.hubJobs, hubJobs), [hubJobs]);
  useEffect(() => writeStorage(STORAGE_KEYS.hubDeadLetters, hubDeadLetters), [hubDeadLetters]);
  useEffect(() => writeStorage(STORAGE_KEYS.scheduledReports, scheduledReports), [scheduledReports]);
  useEffect(() => writeStorage(STORAGE_KEYS.reportHistory, reportHistory), [reportHistory]);
  useEffect(() => writeStorage(STORAGE_KEYS.customerActivity, customerActivity), [customerActivity]);
  useEffect(() => writeStorage(STORAGE_KEYS.automationCostConfig, automationCostConfig), [automationCostConfig]);
  useEffect(() => writeStorage(STORAGE_KEYS.websiteSettings, websiteSettingsBundle), [websiteSettingsBundle]);
  useEffect(() => writeStorage(STORAGE_KEYS.customerFeedback, customerFeedback), [customerFeedback]);
  useEffect(() => writeStorage(STORAGE_KEYS.reorderRules, reorderRules), [reorderRules]);
  useEffect(() => writeStorage(STORAGE_KEYS.customerPrivacyConfig, customerPrivacyConfig), [customerPrivacyConfig]);
  useEffect(() => writeStorage(STORAGE_KEYS.supportTickets, supportTickets), [supportTickets]);
  useEffect(() => writeStorage(STORAGE_KEYS.supportTemplates, supportTemplates), [supportTemplates]);
  useEffect(() => writeStorage(STORAGE_KEYS.kbArticles, kbArticles), [kbArticles]);
  useEffect(() => writeStorage(STORAGE_KEYS.supportFeedback, supportFeedback), [supportFeedback]);
  useEffect(() => writeStorage(STORAGE_KEYS.liveChats, liveChats), [liveChats]);
  useEffect(() => writeStorage(STORAGE_KEYS.supportWidgetConfig, supportWidgetConfig), [supportWidgetConfig]);
  useEffect(() => writeStorage(STORAGE_KEYS.marketingCampaigns, marketingCampaigns), [marketingCampaigns]);
  useEffect(() => writeStorage(STORAGE_KEYS.socialPosts, socialPosts), [socialPosts]);
  useEffect(() => writeStorage(STORAGE_KEYS.discountRules, discountRules), [discountRules]);
  useEffect(() => writeStorage(STORAGE_KEYS.flashSales, flashSales), [flashSales]);
  useEffect(() => writeStorage(STORAGE_KEYS.productBundles, productBundles), [productBundles]);
  useEffect(() => writeStorage(STORAGE_KEYS.referrals, referrals), [referrals]);
  useEffect(() => writeStorage(STORAGE_KEYS.utmLinks, utmLinks), [utmLinks]);
  useEffect(() => writeStorage(STORAGE_KEYS.marketingBudgetConfig, marketingBudgetConfig), [marketingBudgetConfig]);
  useEffect(() => writeStorage(STORAGE_KEYS.waGatewayConfig, waGatewayConfig), [waGatewayConfig]);
  useEffect(() => writeStorage(STORAGE_KEYS.waAccounts, waAccounts), [waAccounts]);
  useEffect(() => writeStorage(STORAGE_KEYS.operatingMode, operatingMode), [operatingMode]);
  useEffect(() => writeStorage(STORAGE_KEYS.softLaunchConfig, softLaunchConfig), [softLaunchConfig]);
  useEffect(() => writeStorage(STORAGE_KEYS.launchEmergency, launchEmergency), [launchEmergency]);
  useEffect(() => writeStorage(STORAGE_KEYS.launchGates, launchGates), [launchGates]);
  useEffect(() => writeStorage(STORAGE_KEYS.physicalCounts, physicalCounts), [physicalCounts]);
  useEffect(() => writeStorage(STORAGE_KEYS.qcLogs, qcLogs), [qcLogs]);
  useEffect(() => writeStorage(STORAGE_KEYS.businessTargets, businessTargets), [businessTargets]);
  useEffect(() => writeStorage(STORAGE_KEYS.anomalyAlerts, anomalyAlerts), [anomalyAlerts]);
  useEffect(() => writeStorage(STORAGE_KEYS.customReports, customReports), [customReports]);
  useEffect(() => writeStorage(STORAGE_KEYS.infraCosts, infraCosts), [infraCosts]);

  const navigate = useCallback((nextRoute: AppRoute) => {
    setRoute(nextRoute);
    const nextPath = routeToPath(nextRoute);
    if (window.location.pathname !== nextPath || window.location.hash) {
      window.history.pushState(null, '', nextPath);
    }
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  const publicSettings = getPublicWebsiteSettings(websiteSettingsBundle.published);
  const activeProductForSeo =
    route.page === 'product'
      ? products.find((p) => p.slug === route.slug) ?? products[0]
      : null;

  useEffect(() => {
    syncDocumentHeadFromSettings({
      publicSettings,
      route,
      lang,
      productTitle: activeProductForSeo?.name[lang],
      categoryTitle:
        route.page === 'shop' && route.initialCategory && route.initialCategory !== 'all'
          ? UI_COPY.catalog.categories[route.initialCategory]?.[lang] ?? route.initialCategory
          : undefined,
    });
  }, [activeProductForSeo, lang, publicSettings, route]);

  const showToast = useCallback((text: string, actionLabel?: string, onAction?: () => void) => {
    const id = Date.now();
    setToast({ id, text, actionLabel, onAction });
    window.setTimeout(() => {
      setToast((current) => (current?.id === id ? null : current));
    }, 3000);
  }, []);

  const handleAddToCart = useCallback(
    (product: RiceProduct, weightKg: PackWeight, quantity = 1) => {
      const pack = product.packs.find((p) => p.weightKg === weightKg) ?? product.packs[0];
      const key = `${product.id}-${pack.weightKg}-one-time`;

      setCart((prev) => {
        const existing = prev.find((item) => item.key === key);
        if (existing) {
          return prev.map((item) =>
            item.key === key ? { ...item, quantity: item.quantity + quantity } : item
          );
        }
        return [
          ...prev,
          {
            key,
            productId: product.id,
            weightKg: pack.weightKg,
            unitPriceBdt: pack.priceBdt,
            quantity,
            cadence: 'one-time',
          },
        ];
      });

      showToast(
        `${product.name[lang]} (${formatWeight(pack.weightKg, lang)}) — ${UI_COPY.catalog.added[lang]}`,
        lang === 'en' ? 'View Bag' : 'ব্যাগ দেখুন',
        () => setCartOpen(true)
      );
    },
    [lang, showToast]
  );

  const handleBuyNow = useCallback(
    (product: RiceProduct, weightKg: PackWeight, quantity = 1) => {
      handleAddToCart(product, weightKg, quantity);
      setCartOpen(false);
      navigate({ page: 'checkout' });
    },
    [handleAddToCart, navigate]
  );

  const handleUpdateQty = useCallback((key: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) =>
          item.key === key ? { ...item, quantity: item.quantity + delta } : item
        )
        .filter((item) => item.quantity > 0)
    );
  }, []);

  const handleRemoveItem = useCallback((key: string) => {
    setCart((prev) => prev.filter((item) => item.key !== key));
  }, []);

  const handleToggleWishlist = useCallback(
    (productId: string) => {
      setWishlistIds((prev) => {
        const exists = prev.includes(productId);
        if (exists) {
          return prev.filter((id) => id !== productId);
        }
        showToast(
          lang === 'en' ? 'Saved to your wishlist' : 'পছন্দতালিকায় সংরক্ষিত হয়েছে',
          lang === 'en' ? 'View' : 'দেখুন',
          () => navigate({ page: 'account', tab: 'wishlist' })
        );
        return [productId, ...prev];
      });
    },
    [lang, navigate, showToast]
  );

  const handleToggleCompare = useCallback(
    (productId: string) => {
      setCompareIds((prev) => {
        if (prev.includes(productId)) {
          return prev.filter((id) => id !== productId);
        }
        if (prev.length >= 3) {
          showToast(
            lang === 'en'
              ? 'You can compare up to 3 varieties at once.'
              : 'একসাথে সর্বোচ্চ ৩টি চাল তুলনা করা যাবে।'
          );
          return prev;
        }
        return [...prev, productId];
      });
    },
    [lang, showToast]
  );

  const handleOrderConfirmed = useCallback(
    (receipt: OrderReceipt, saveNewAddress?: Omit<SavedAddress, 'id' | 'isDefault'>) => {
      const sanitized = sanitizeCartItemsAgainstCatalog(receipt.items, products, false);
      const authoritativeItems = sanitized.valid ? sanitized.sanitizedItems : receipt.items;
      const authoritativeSubtotal = authoritativeItems.reduce(
        (s, i) => s + i.unitPriceBdt * i.quantity,
        0
      );
      const normalizedReceipt: OrderReceipt = {
        ...receipt,
        items: authoritativeItems,
        subtotalBdt: authoritativeSubtotal,
        totalBdt: Math.max(0, authoritativeSubtotal - receipt.discountBdt + receipt.deliveryFeeBdt),
        paymentStatus: receipt.paymentMethod === 'cod' ? 'unpaid' : 'paid',
        fulfillmentStatus: 'reserved',
        source: receipt.source ?? 'storefront',
        invoiceNumber: receipt.invoiceNumber ?? `INV-${receipt.id}`,
      };

      const reserved = reserveStockForOrder(products, normalizedReceipt, 'storefront');
      if (reserved.ok) {
        setProducts(reserved.products);
        if (reserved.movements.length > 0) {
          setInventoryMovements((prev) => [...reserved.movements, ...prev]);
        }
        setOrders((prev) => [reserved.order, ...prev]);
      } else {
        setOrders((prev) => [normalizedReceipt, ...prev]);
      }
      setCart([]);

      if (saveNewAddress) {
        setSavedAddresses((prev) => [
          ...prev,
          { ...saveNewAddress, id: `addr-${Date.now()}`, isDefault: prev.length === 0 },
        ]);
      }
    },
    [products]
  );

  const handleReorder = useCallback(
    (order: OrderReceipt) => {
      setCart((prev) => {
        const next = [...prev];
        for (const item of order.items) {
          const idx = next.findIndex((existing) => existing.key === item.key);
          if (idx >= 0) {
            next[idx] = { ...next[idx], quantity: next[idx].quantity + item.quantity };
          } else {
            next.push({ ...item });
          }
        }
        return next;
      });
      setCartOpen(true);
      showToast(UI_COPY.ordersDrawer.reordered[lang]);
    },
    [lang, showToast]
  );

  const handleSubmitReview = useCallback(
    (reviewInput: Omit<ProductReview, 'id' | 'createdAt' | 'verified'>) => {
      const created: ProductReview = {
        ...reviewInput,
        id: `rev-${Date.now()}`,
        createdAt: new Date().toISOString(),
        verified: true,
      };
      setReviews((prev) => [created, ...prev]);
    },
    []
  );

  const handleAddAddress = useCallback((addr: Omit<SavedAddress, 'id' | 'isDefault'>) => {
    setSavedAddresses((prev) => [
      ...prev,
      { ...addr, id: `addr-${Date.now()}`, isDefault: prev.length === 0 },
    ]);
  }, []);

  const handleSetDefaultAddress = useCallback((id: string) => {
    setSavedAddresses((prev) => prev.map((a) => ({ ...a, isDefault: a.id === id })));
  }, []);

  const handleDeleteAddress = useCallback((id: string) => {
    setSavedAddresses((prev) => prev.filter((a) => a.id !== id));
  }, []);

  const handleSubmitWholesale = useCallback(
    (inquiryInput: Omit<WholesaleInquiry, 'id' | 'createdAt' | 'status'>): WholesaleInquiry => {
      const created: WholesaleInquiry = {
        ...inquiryInput,
        id: `WH-${Math.floor(400 + Math.random() * 599)}`,
        createdAt: new Date().toISOString(),
        status: 'new',
      };
      setWholesaleInquiries((prev) => [created, ...prev]);
      return created;
    },
    []
  );

  // Admin handlers
  const handleUpdateOrderStatus = useCallback(
    (orderId: string, status: OrderStatus, note?: string) => {
      const target = orders.find((o) => o.id === orderId);
      if (!target) return;

      let nextOrder: OrderReceipt = {
        ...target,
        status,
        statusUpdatedAt: new Date().toISOString(),
        timeline: [
          ...(target.timeline ?? []),
          {
            id: `tl-${Date.now()}`,
            status,
            note: note ?? `Status changed to ${status}`,
            actor: 'tohriyo',
            createdAt: new Date().toISOString(),
          },
        ],
      };

      const isDispatchOrComplete =
        status === 'ready_for_dispatch' ||
        status === 'shipped' ||
        status === 'out_for_delivery' ||
        status === 'delivered';
      const isCancelBeforeDispatch = status === 'cancelled' || status === 'failed_delivery';

      if (status === 'confirmed' && !nextOrder.inventoryReserved && !nextOrder.inventoryDeducted) {
        const res = reserveStockForOrder(products, nextOrder, 'tohriyo');
        if (res.ok) {
          setProducts(res.products);
          if (res.movements.length) setInventoryMovements((m) => [...res.movements, ...m]);
          nextOrder = res.order;
        }
      } else if (isDispatchOrComplete && !nextOrder.inventoryDeducted) {
        const ful = fulfillReservedStockForOrder(products, nextOrder, 'tohriyo');
        setProducts(ful.products);
        if (ful.movements.length) setInventoryMovements((m) => [...ful.movements, ...m]);
        nextOrder = ful.order;
        if (status === 'delivered') {
          nextOrder.fulfillmentStatus = 'delivered';
        }
        // Automated Revenue & COGS Recognition (idempotent via sale-${orderId})
        const cogsTotal = nextOrder.items.reduce((sum, it) => {
          const layer = costLayers.find((l) => l.productId === it.productId);
          const prod = products.find((p) => p.id === it.productId);
          const unitCost =
            layer?.weightedAvgCostBdt ??
            prod?.purchasePriceBdt ??
            Math.round(it.unitPriceBdt * 0.82);
          return sum + unitCost * it.quantity;
        }, 0);
        const salesAcc =
          nextOrder.source === 'wholesale_conversion' ? 'acc-wholesale-sales' : 'acc-retail-sales';
        const jeRes = postJournalEntry({
          entries: journalEntries,
          periods: accountingPeriods,
          date: new Date().toISOString().slice(0, 10),
          referenceType: 'sale_recognition',
          referenceKey: `sale-${nextOrder.id}`,
          description: `Revenue & COGS recognized for #${nextOrder.id}`,
          lines: [
            { accountId: 'acc-ar', debitBdt: nextOrder.totalBdt, creditBdt: 0 },
            { accountId: salesAcc, debitBdt: 0, creditBdt: nextOrder.totalBdt },
            ...(cogsTotal > 0
              ? [
                { accountId: 'acc-cogs', debitBdt: cogsTotal, creditBdt: 0 },
                { accountId: 'acc-inventory', debitBdt: 0, creditBdt: cogsTotal },
              ]
              : []),
          ],
          actor: 'tohriyo',
        });
        if (jeRes.ok && jeRes.created) {
          setJournalEntries(jeRes.entries);
        }
      } else if (isCancelBeforeDispatch && nextOrder.inventoryReserved && !nextOrder.inventoryDeducted) {
        const rel = releaseReservedStockForOrder(products, nextOrder, 'tohriyo');
        setProducts(rel.products);
        if (rel.movements.length) setInventoryMovements((m) => [...rel.movements, ...m]);
        nextOrder = rel.order;
      }

      setOrders((prev) => prev.map((o) => (o.id === orderId ? nextOrder : o)));

      // Phase 9 Loyalty lifecycle hooks (non-blocking)
      if (loyaltyConfig.enabled) {
        const custId = nextOrder.phone || nextOrder.id;
        if (custId) {
          const existingAcc =
            loyaltyAccounts.find(
              (a) => a.customerId === custId || a.customerPhone === nextOrder.phone
            ) ||
            createDefaultLoyaltyAccount({
              id: custId,
              name: nextOrder.customerName,
              phone: nextOrder.phone,
            });
          const tierRule =
            loyaltyTiers.find((t) => t.id === existingAcc.tierId) ||
            resolveTierForMetrics(existingAcc.rolling12MonthSpendBdt, existingAcc.rolling12MonthOrders, loyaltyTiers);

          if (status === 'confirmed' && loyaltyConfig.pointsEarningEnabled) {
            const pendingRes = accruePendingPointsForOrder({
              account: existingAcc,
              order: nextOrder,
              tierRule,
              config: loyaltyConfig,
              existingLedger: loyaltyLedger,
              actor: 'tohriyo',
            });
            if (pendingRes.transaction) {
              setLoyaltyAccounts((prev) =>
                prev.some((a) => a.customerId === pendingRes.account.customerId)
                  ? prev.map((a) => (a.customerId === pendingRes.account.customerId ? pendingRes.account : a))
                  : [pendingRes.account, ...prev]
              );
              setLoyaltyLedger((prev) => [...prev, pendingRes.transaction!]);
            }
          } else if (status === 'delivered') {
            const relRes = releasePendingPointsForOrder({
              account: existingAcc,
              order: nextOrder,
              config: loyaltyConfig,
              existingLedger: loyaltyLedger,
              actor: 'tohriyo',
            });
            if (relRes.transaction) {
              const tierEval = evaluateCustomerTier(
                relRes.account,
                orders.map((o) => (o.id === orderId ? nextOrder : o)),
                loyaltyConfig,
                loyaltyTiers
              );
              setLoyaltyAccounts((prev) =>
                prev.some((a) => a.customerId === tierEval.updatedAccount.customerId)
                  ? prev.map((a) =>
                      a.customerId === tierEval.updatedAccount.customerId ? tierEval.updatedAccount : a
                    )
                  : [tierEval.updatedAccount, ...prev]
              );
              setLoyaltyLedger(relRes.updatedLedger);
            }
          } else if (status === 'cancelled') {
            const revRes = reversePointsForOrder({
              account: existingAcc,
              order: nextOrder,
              refundRatio: 1,
              config: loyaltyConfig,
              existingLedger: loyaltyLedger,
              reason: `Order ${nextOrder.invoiceNumber || nextOrder.id} cancelled`,
              actor: 'tohriyo',
            });
            setLoyaltyAccounts((prev) =>
              prev.map((a) => (a.customerId === revRes.account.customerId ? revRes.account : a))
            );
            setLoyaltyLedger(revRes.updatedLedger);
          }
        }
      }
    },
    [loyaltyAccounts, loyaltyConfig, loyaltyLedger, loyaltyTiers, orders, products]
  );

  const handleUpdateOrderMeta = useCallback(
    (
      orderId: string,
      patch: Partial<Pick<OrderReceipt, 'paymentStatus' | 'assignedStaff' | 'internalNotes'>>
    ) => {
      setOrders((prev) => prev.map((o) => (o.id === orderId ? { ...o, ...patch } : o)));
    },
    []
  );

  const handleApproveReturn = useCallback(
    (orderId: string) => {
      const target = orders.find((o) => o.id === orderId);
      if (!target || target.returnApproved) return;
      const res = restoreReturnedStockForOrder(products, target, 'tohriyo');
      setProducts(res.products);
      if (res.movements.length) setInventoryMovements((m) => [...res.movements, ...m]);
      setOrders((prev) => prev.map((o) => (o.id === orderId ? res.order : o)));
      showToast(lang === 'en' ? 'Return approved and stock restored.' : 'রিটার্ন অনুমোদিত ও স্টক পুনরুদ্ধার হয়েছে।');
    },
    [lang, orders, products, showToast]
  );

  const handleCreateManualOrder = useCallback(
    (order: OrderReceipt): { ok: boolean; error?: string } => {
      const res = reserveStockForOrder(products, order, 'tohriyo');
      if (!res.ok) return { ok: false, error: res.error };
      setProducts(res.products);
      if (res.movements.length) setInventoryMovements((m) => [...res.movements, ...m]);
      setOrders((prev) => [res.order, ...prev]);
      showToast(lang === 'en' ? `Order #${order.id} created.` : `অর্ডার #${order.id} তৈরি হয়েছে।`);
      return { ok: true };
    },
    [lang, products, showToast]
  );

  const handleRecordMovement = useCallback(
    (params: {
      productId: string;
      type: InventoryMovementType;
      quantityDelta: number;
      referenceId: string;
      reason: string;
    }): { ok: boolean; error?: string } => {
      const res = applyManualStockAdjustment({
        products,
        productId: params.productId,
        type: params.type,
        quantityDelta: params.quantityDelta,
        referenceId: params.referenceId,
        reason: params.reason,
        staffMember: 'tohriyo',
      });
      if (!res.ok) return { ok: false, error: res.error };
      setProducts(res.products);
      if (res.movement) setInventoryMovements((m) => [res.movement!, ...m]);
      showToast(lang === 'en' ? 'Inventory updated.' : 'ইনভেন্টরি আপডেট হয়েছে।');
      return { ok: true };
    },
    [lang, products, showToast]
  );

  const handleSaveProductWithHistory = useCallback(
    (product: RiceProduct, changes?: PriceHistoryEntry[]) => {
      setProducts((prev) => prev.map((p) => (p.id === product.id ? product : p)));
      if (changes && changes.length > 0) {
        setPriceHistory((prev) => [...changes, ...prev]);
      }
      showToast(
        lang === 'en' ? `${product.name.en} updated.` : `${product.name.bn} আপডেট হয়েছে।`
      );
    },
    [lang, showToast]
  );

  const handleBulkUpdateProducts = useCallback(
    (nextProducts: RiceProduct[]) => {
      setProducts(nextProducts);
      showToast(lang === 'en' ? 'Products updated.' : 'পণ্য তালিকা আপডেট হয়েছে।');
    },
    [lang, showToast]
  );

  const handleSaveCustomer = useCallback(
    (customer: CustomerRecord) => {
      setCustomers((prev) => {
        const idx = prev.findIndex((c) => c.phone === customer.phone);
        if (idx >= 0) {
          const next = [...prev];
          next[idx] = customer;
          return next;
        }
        return [customer, ...prev];
      });
      showToast(lang === 'en' ? 'Customer profile saved.' : 'গ্রাহক তথ্য সংরক্ষিত।');
    },
    [lang, showToast]
  );

  const handleAddSupplier = useCallback(
    (sup: Supplier) => {
      setSuppliers((prev) => [sup, ...prev]);
      showToast(lang === 'en' ? 'Supplier added.' : 'সরবরাহকারী যুক্ত হয়েছে।');
    },
    [lang, showToast]
  );

  const handleAddPurchaseOrder = useCallback(
    (po: PurchaseOrder) => {
      setPurchaseOrders((prev) => [po, ...prev]);
      showToast(lang === 'en' ? `PO ${po.poNumber} created.` : `PO ${po.poNumber} তৈরি হয়েছে।`);
    },
    [lang, showToast]
  );

  const handleReceivePurchaseOrder = useCallback(
    (poId: string) => {
      const po = purchaseOrders.find((p) => p.id === poId);
      if (!po || po.status === 'received') return;
      let nextProducts = [...products];
      const newMovements: InventoryMovement[] = [];

      for (const item of po.items) {
        const res = applyManualStockAdjustment({
          products: nextProducts,
          productId: item.productId,
          type: 'purchase_in',
          quantityDelta: item.quantitySacks,
          referenceId: po.poNumber,
          reason: `Received PO ${po.poNumber} (${po.batchRef})`,
          staffMember: 'tohriyo',
        });
        if (res.ok) {
          nextProducts = res.products;
          if (res.movement) newMovements.push(res.movement);
        }
      }

      setProducts(nextProducts);
      if (newMovements.length > 0) setInventoryMovements((m) => [...newMovements, ...m]);
      // Update Weighted Average Cost (WAC) layers + post Credit Purchase Journal Entry
      let nextLayers = [...costLayers];
      for (const item of po.items) {
        nextLayers = updateWeightedAverageCostLayer(
          nextLayers,
          item.productId,
          item.quantitySacks,
          item.quantitySacks * item.unitCostBdt + po.transportCostBdt
        );
      }
      setCostLayers(nextLayers);
      const jePo = postJournalEntry({
        entries: journalEntries,
        periods: accountingPeriods,
        date: new Date().toISOString().slice(0, 10),
        referenceType: 'purchase_receipt',
        referenceKey: `po-recv-${po.id}`,
        description: `Credit purchase received ${po.poNumber}`,
        lines: [
          { accountId: 'acc-inventory', debitBdt: po.totalCostBdt, creditBdt: 0 },
          { accountId: 'acc-ap', debitBdt: 0, creditBdt: po.totalCostBdt },
        ],
        actor: 'tohriyo',
      });
      if (jePo.ok && jePo.created) setJournalEntries(jePo.entries);

      setPurchaseOrders((prev) =>
        prev.map((p) =>
          p.id === poId
            ? {
              ...p,
              status: 'received',
              receivedDate: new Date().toISOString(),
              items: p.items.map((it) => ({ ...it, receivedSacks: it.quantitySacks })),
            }
            : p
        )
      );
      showToast(lang === 'en' ? `Received ${po.poNumber} into inventory.` : `${po.poNumber} স্টকে যুক্ত হয়েছে।`);
    },
    [lang, products, purchaseOrders, showToast]
  );

  const handleAddQuotation = useCallback(
    (q: WholesaleQuotation) => {
      setQuotations((prev) => [q, ...prev]);
      showToast(lang === 'en' ? `Quotation ${q.quoteNumber} saved.` : `কোটেশন ${q.quoteNumber} সংরক্ষিত।`);
    },
    [lang, showToast]
  );

  const handleUpdateQuotationStatus = useCallback((id: string, status: QuotationStatus) => {
    setQuotations((prev) => prev.map((q) => (q.id === id ? { ...q, status } : q)));
  }, []);

  const handleConvertQuotationToOrder = useCallback(
    (quote: WholesaleQuotation, order: OrderReceipt): { ok: boolean; error?: string } => {
      const res = handleCreateManualOrder(order);
      if (!res.ok) return res;
      setQuotations((prev) =>
        prev.map((q) =>
          q.id === quote.id ? { ...q, status: 'converted', convertedOrderId: order.id } : q
        )
      );
      return { ok: true };
    },
    [handleCreateManualOrder]
  );

  const handleUpdateProductStock = useCallback((productId: string, delta: number) => {
    setProducts((prev) =>
      prev.map((p) => {
        if (p.id !== productId) return p;
        const nextStock = Math.max(0, p.stockSacks + delta);
        return { ...p, stockSacks: nextStock, inStock: nextStock > 0 };
      })
    );
  }, []);

  const handleToggleProductStockFlag = useCallback((productId: string) => {
    setProducts((prev) =>
      prev.map((p) =>
        p.id === productId
          ? { ...p, inStock: !p.inStock, stockSacks: !p.inStock && p.stockSacks === 0 ? 10 : p.stockSacks }
          : p
      )
    );
  }, []);

  const handleUpdateProductBasePrice = useCallback((productId: string, newBasePrice: number) => {
    if (!Number.isFinite(newBasePrice) || newBasePrice < 50) return;
    setProducts((prev) =>
      prev.map((p) => {
        if (p.id !== productId) return p;
        const firstWeight = p.packs[0]?.weightKg ?? 5;
        if (firstWeight === 1) {
          return {
            ...p,
            packs: [
              { weightKg: 1, priceBdt: Math.round(newBasePrice) },
              { weightKg: 5, priceBdt: Math.round(newBasePrice * 4.8) },
              { weightKg: 10, priceBdt: Math.round(newBasePrice * 9.4) },
            ],
          };
        }
        return {
          ...p,
          packs: [
            { weightKg: 5, priceBdt: Math.round(newBasePrice) },
            { weightKg: 10, priceBdt: Math.round(newBasePrice * 1.94) },
            { weightKg: 25, priceBdt: Math.round(newBasePrice * 4.65) },
          ],
        };
      })
    );
  }, []);

  const handleAddProduct = useCallback(
    (product: RiceProduct) => {
      setProducts((prev) => [product, ...prev]);
      showToast(
        lang === 'en'
          ? `${product.name.en} published to storefront.`
          : `${product.name.bn} স্টোরে যুক্ত হয়েছে।`
      );
    },
    [lang, showToast]
  );

  const handleUpdateProduct = useCallback(
    (product: RiceProduct) => {
      setProducts((prev) => prev.map((p) => (p.id === product.id ? product : p)));
      showToast(
        lang === 'en'
          ? `${product.name.en} updated.`
          : `${product.name.bn} আপডেট হয়েছে।`
      );
    },
    [lang, showToast]
  );

  const handleDeleteProduct = useCallback(
    (productId: string) => {
      setProducts((prev) => prev.filter((p) => p.id !== productId));
      setCart((prev) => prev.filter((item) => item.productId !== productId));
      setWishlistIds((prev) => prev.filter((id) => id !== productId));
      setCompareIds((prev) => prev.filter((id) => id !== productId));
      showToast(lang === 'en' ? 'Product deleted.' : 'পণ্যটি মুছে ফেলা হয়েছে।');
    },
    [lang, showToast]
  );

  const handleAddPromo = useCallback(
    (promo: PromoCode) => {
      setPromos((prev) => {
        const exists = prev.some((p) => p.code.toUpperCase() === promo.code.toUpperCase());
        if (exists) {
          return prev.map((p) => (p.code.toUpperCase() === promo.code.toUpperCase() ? promo : p));
        }
        return [promo, ...prev];
      });
      showToast(
        lang === 'en'
          ? `Promo code ${promo.code} saved.`
          : `প্রোমো কোড ${promo.code} সংরক্ষণ করা হয়েছে।`
      );
    },
    [lang, showToast]
  );

  const handleUpdateCms = useCallback(
    (next: SiteCmsContent) => {
      setCmsContent(next);
      showToast(lang === 'en' ? 'Site content updated.' : 'সাইটের তথ্য আপডেট হয়েছে।');
    },
    [lang, showToast]
  );

  const handleResetCms = useCallback(() => {
    setCmsContent(DEFAULT_CMS_CONTENT);
    showToast(lang === 'en' ? 'Restored default site content.' : 'ডিফল্ট কনটেন্ট ফিরিয়ে আনা হয়েছে।');
  }, [lang, showToast]);

  const handleTogglePromo = useCallback((code: string) => {
    setPromos((prev) =>
      prev.map((p) => (p.code === code ? { ...p, active: !p.active } : p))
    );
  }, []);

  const handleUpdateWholesaleStatus = useCallback(
    (id: string, status: WholesaleInquiry['status']) => {
      setWholesaleInquiries((prev) =>
        prev.map((w) => (w.id === id ? { ...w, status } : w))
      );
    },
    []
  );

  const handleSignUp = useCallback(
    (payload: {
      fullName: string;
      phone: string;
      email: string;
      password: string;
      zone: DeliveryZone;
    }): { ok: boolean; error?: string } => {
      const exists = users.some(
        (u) =>
          u.phone === payload.phone ||
          (payload.email && u.email.toLowerCase() === payload.email.toLowerCase())
      );
      if (exists) {
        return {
          ok: false,
          error:
            lang === 'en'
              ? 'An account with this phone or email already exists.'
              : 'এই মোবাইল নম্বর বা ইমেইল দিয়ে আগেই অ্যাকাউন্ট খোলা হয়েছে।',
        };
      }
      const created: CustomerUser = {
        id: `usr-${Date.now().toString(36)}`,
        fullName: payload.fullName,
        phone: payload.phone,
        email: payload.email,
        password: payload.password,
        zone: payload.zone,
        createdAt: new Date().toISOString(),
      };
      setUsers((prev) => [created, ...prev]);
      setCurrentUser(created);
      showToast(
        lang === 'en'
          ? `Welcome to চালবাড়ি, ${created.fullName}!`
          : `চালবাড়িতে স্বাগতম, ${created.fullName}!`
      );
      return { ok: true };
    },
    [lang, showToast, users]
  );

  const handleLogin = useCallback(
    (identifier: string, password: string): { ok: boolean; error?: string } => {
      const clean = identifier.trim().toLowerCase();
      const found = users.find(
        (u) =>
          (u.phone === identifier.trim() || u.email.toLowerCase() === clean) &&
          u.password === password
      );
      if (!found) {
        return {
          ok: false,
          error:
            lang === 'en'
              ? 'Invalid mobile number/email or password.'
              : 'মোবাইল নম্বর/ইমেইল বা পাসওয়ার্ড সঠিক নয়।',
        };
      }
      setCurrentUser(found);
      showToast(
        lang === 'en'
          ? `Signed in as ${found.fullName}`
          : `${found.fullName} হিসেবে লগ ইন হয়েছে`
      );
      return { ok: true };
    },
    [lang, showToast, users]
  );

  const handleLogout = useCallback(() => {
    setCurrentUser(null);
    showToast(lang === 'en' ? 'Logged out.' : 'লগ আউট হয়েছে।');
  }, [lang, showToast]);

  const emitHubEvent = useCallback(
    (
      eventName: HubEventName,
      payload: Record<string, string | number> = {},
      idempotencyOverride?: string
    ) => {
      try {
        const key = idempotencyOverride ?? `${eventName}:${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
        const created = createBusinessEventAndOutbox({
          eventName,
          idempotencyKey: key,
          actor: currentUser?.fullName ?? 'system',
          sourceModule: 'chalbari-app',
          payload,
          existingEvents: hubEvents,
          existingOutbox: hubOutbox,
        });
        if (created.duplicate || !created.event || !created.outbox) return;

        const processed = processOutboxEventToJobs({
          event: created.event,
          outbox: created.outbox,
          lang,
          rules: hubRules,
          destinations: hubDestinations,
          templates: hubTemplates,
          providers: hubProviders,
          existingJobs: hubJobs,
          existingDeadLetters: hubDeadLetters,
          costConfig: automationCostConfig,
        });

        setHubEvents(created.events);
        setHubOutbox([processed.updatedOutbox, ...created.outboxList.slice(1)]);
        setHubJobs(processed.jobs);
        setHubDeadLetters(processed.deadLetters);
        setHubRules(processed.updatedRules);
      } catch {
        // Notification failures must never block business transactions
      }
    },
    [
      automationCostConfig,
      currentUser?.fullName,
      hubDeadLetters,
      hubDestinations,
      hubEvents,
      hubJobs,
      hubOutbox,
      hubProviders,
      hubRules,
      hubTemplates,
      lang,
    ]
  );

  const handleRetryHubJob = useCallback(
    (jobId: string) => {
      const target = hubJobs.find((j) => j.id === jobId);
      if (!target) return;
      const res = retryNotificationJob({
        job: target,
        destinations: hubDestinations,
        providers: hubProviders,
      });
      setHubJobs((prev) => prev.map((j) => (j.id === jobId ? res.updatedJob : j)));
      if (res.deadLetter) {
        setHubDeadLetters((prev) => [res.deadLetter!, ...prev]);
      }
    },
    [hubDestinations, hubJobs, hubProviders]
  );

  const handleCreateSupportTicket = useCallback(
    (params: {
      subject: string;
      description: string;
      customerName: string;
      customerPhone: string;
      customerEmail?: string;
      channel: SupportChannel;
      categoryId: string;
      relatedOrderId?: string;
      priority?: SupportTicketPriority;
      isGuest: boolean;
    }): SupportTicket => {
      const cat = supportCategories.find((c) => c.id === params.categoryId) ?? supportCategories[0];
      const dept =
        supportDepartments.find((d) => d.id === cat.defaultDepartmentId) ?? supportDepartments[0];
      const priority =
        params.priority ??
        determineAutoPriority({ category: cat, subject: params.subject, description: params.description });
      const nowIso = new Date().toISOString();
      const sla = computeSlaDeadlinesDhaka({
        createdAtIso: nowIso,
        priority,
        policies: supportSlaPolicies,
      });
      const assignedAgent = assignTicketSmart({
        department: dept,
        existingTickets: supportTickets,
        mode: 'workload',
      });
      const ticketNumber = generateTicketNumber(supportTickets.length);
      const id = `tkt-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`;

      const ticket: SupportTicket = {
        id,
        ticketNumber,
        subject: params.subject,
        description: params.description,
        customerId: !params.isGuest ? currentUser?.id : undefined,
        customerName: params.customerName,
        customerPhone: params.customerPhone,
        customerEmail: params.customerEmail,
        isGuest: params.isGuest,
        guestAccessToken: params.isGuest ? generateGuestAccessToken() : undefined,
        guestTokenExpiresAt: params.isGuest
          ? new Date(Date.now() + 14 * 86400000).toISOString()
          : undefined,
        relatedOrderId: params.relatedOrderId,
        channel: params.channel,
        categoryGroup: cat.group,
        categoryId: cat.id,
        priority,
        status: 'new',
        departmentId: dept.id,
        assignedAgent,
        tags: [],
        unreadByStaff: true,
        firstResponseDueAt: sla.firstResponseDueAt,
        resolutionDueAt: sla.resolutionDueAt,
        refundRequested: cat.group === 'payments',
        qualityDetails:
          cat.group === 'product_quality'
            ? {
              qualityCategory: 'general_quality',
              investigationStatus: 'pending',
            }
            : undefined,
        messages: [
          {
            id: `msg-${Date.now()}`,
            ticketId: id,
            authorName: params.customerName,
            authorType: params.isGuest ? 'guest' : 'customer',
            isInternalNote: false,
            body: params.description,
            attachments: [],
            createdAt: nowIso,
          },
        ],
        statusHistory: [
          {
            fromStatus: null,
            toStatus: 'new',
            actor: params.customerName,
            changedAt: nowIso,
          },
        ],
        createdAt: nowIso,
        updatedAt: nowIso,
      };

      setSupportTickets((prev) => [ticket, ...prev]);
      emitHubEvent(
        cat.group === 'product_quality' ? 'support.quality_issue_reported' : 'support.ticket_created',
        {
          'ticket.reference': ticketNumber,
          'order.number': params.relatedOrderId ?? '',
          'dashboard.link': '/admin#support-inbox',
        },
        `hub:${ticketNumber}:created`
      );
      return ticket;
    },
    [currentUser?.id, emitHubEvent, supportCategories, supportDepartments, supportSlaPolicies, supportTickets]
  );

  const handleReplySupportTicket = useCallback(
    (ticketId: string, body: string, isInternalNote: boolean, authorType: 'staff' | 'customer' | 'guest' = 'staff', authorName = 'tohriyo') => {
      const nowIso = new Date().toISOString();
      setSupportTickets((prev) =>
        prev.map((t) =>
          t.id === ticketId
            ? {
              ...t,
              unreadByStaff: authorType !== 'staff',
              firstResponseAt:
                authorType === 'staff' && !isInternalNote && !t.firstResponseAt
                  ? nowIso
                  : t.firstResponseAt,
              updatedAt: nowIso,
              messages: [
                ...t.messages,
                {
                  id: `msg-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
                  ticketId,
                  authorName,
                  authorType,
                  isInternalNote,
                  body,
                  attachments: [],
                  createdAt: nowIso,
                },
              ],
            }
            : t
        )
      );
      if (!isInternalNote) {
        emitHubEvent(
          authorType === 'staff' ? 'support.staff_replied' : 'support.customer_replied',
          { 'ticket.reference': ticketId, 'dashboard.link': '/admin#support-inbox' }
        );
      }
    },
    [emitHubEvent]
  );

  const handleUpdateSupportStatus = useCallback(
    (ticketId: string, nextStatus: SupportTicketStatus, note?: string): { ok: boolean; error?: string } => {
      const target = supportTickets.find((t) => t.id === ticketId);
      if (!target) return { ok: false, error: 'Ticket not found.' };
      const chk = validateTicketStatusTransition(target.status, nextStatus);
      if (!chk.valid) return { ok: false, error: chk.reason };
      const nowIso = new Date().toISOString();
      setSupportTickets((prev) =>
        prev.map((t) =>
          t.id === ticketId
            ? {
              ...t,
              status: nextStatus,
              resolvedAt: nextStatus === 'resolved' ? nowIso : t.resolvedAt,
              closedAt: nextStatus === 'closed' ? nowIso : t.closedAt,
              updatedAt: nowIso,
              statusHistory: [
                ...t.statusHistory,
                { fromStatus: t.status, toStatus: nextStatus, actor: 'tohriyo', note, changedAt: nowIso },
              ],
            }
            : t
        )
      );
      emitHubEvent('support.status_changed', {
        'ticket.reference': target.ticketNumber,
        'dashboard.link': '/admin#support-inbox',
      });
      return { ok: true };
    },
    [emitHubEvent, supportTickets]
  );

  const handleCancelHubJob = useCallback((jobId: string) => {
    setHubJobs((prev) =>
      prev.map((j) =>
        j.id === jobId ? { ...j, status: 'cancelled', updatedAt: new Date().toISOString() } : j
      )
    );
  }, []);

  const handleRunScheduledReportNow = useCallback(
    (reportId: string): { ok: boolean; message: string } => {
      const rep = scheduledReports.find((r) => r.id === reportId);
      if (!rep) return { ok: false, message: 'Report config not found.' };
      const res = generateScheduledReportExecution({
        report: rep,
        orders,
        products,
        expenses,
        customers,
        existingHistory: reportHistory,
      });
      if (res.duplicate || !res.execution) {
        return { ok: false, message: 'Report for this Asia/Dhaka period was already generated (duplicate prevented).' };
      }
      setReportHistory((prev) => [res.execution!, ...prev]);
      setScheduledReports((prev) =>
        prev.map((r) =>
          r.id === reportId
            ? { ...r, lastExecutedAt: res.execution!.executedAt, lastRunKey: res.execution!.runKey }
            : r
        )
      );
      const hubEventName: HubEventName =
        rep.cadence === 'daily' ? 'report.daily' : rep.cadence === 'weekly' ? 'report.weekly' : 'report.monthly';
      emitHubEvent(
        hubEventName,
        {
          'report.net_sales': Number(res.execution.metrics.netSalesBdt),
          'report.gross_profit': Number(res.execution.metrics.grossProfitBdt),
          'report.expenses': Number(res.execution.metrics.operatingExpensesBdt),
          'report.completed_orders': Number(res.execution.metrics.ordersCompleted),
          'report.outstanding_cod': Number(res.execution.metrics.outstandingCodBdt),
          'dashboard.link': res.execution.dashboardLink,
        },
        res.execution.runKey
      );
      return { ok: true, message: `${rep.name} generated & queued.` };
    },
    [customers, emitHubEvent, expenses, orders, products, reportHistory, scheduledReports]
  );

  const triggerNotificationOutbox = useCallback(
    (
      trigger: AutomationTrigger,
      idempotencyBase: string,
      vars: Record<string, string | number>
    ) => {
      const { newEvents, updatedRules } = buildNotificationEventsForTrigger({
        trigger,
        idempotencyBase,
        vars,
        lang,
        rules: automationRules,
        templates: notificationTemplates,
        existingEvents: notificationEvents,
        usageConfig: notificationUsage,
      });
      if (newEvents.length > 0) {
        setNotificationEvents((prev) => [...newEvents, ...prev]);
        setAutomationRules(updatedRules);
      }
      const triggerMap: Partial<Record<AutomationTrigger, HubEventName>> = {
        order_created: 'order.created',
        order_confirmed: 'order.confirmed',
        payment_received: 'payment.received',
        order_packed: 'delivery.packed',
        delivery_assigned: 'delivery.assigned',
        out_for_delivery: 'delivery.out_for_delivery',
        order_delivered: 'delivery.completed',
        delivery_failed: 'delivery.failed',
        order_cancelled: 'order.cancelled',
      };
      const mapped = triggerMap[trigger];
      if (mapped) {
        emitHubEvent(
          mapped,
          {
            'order.number': vars.order_id ?? '',
            'order.total': vars.order_total ?? '',
            'delivery.method': vars.delivery_method ?? '',
            'delivery.zone': vars.delivery_zone ?? '',
            'inventory.product_name': vars.product_name ?? '',
            'inventory.available_quantity': vars.available_quantity ?? '',
            'dashboard.link': '/admin#orders',
          },
          `hub:${idempotencyBase}`
        );
      }
    },
    [automationRules, emitHubEvent, lang, notificationEvents, notificationTemplates, notificationUsage]
  );

  const handleSaveZone = useCallback((zone: DeliveryZoneConfig) => {
    setDeliveryZones((prev) =>
      prev.some((z) => z.id === zone.id) ? prev.map((z) => (z.id === zone.id ? zone : z)) : [...prev, zone]
    );
  }, []);

  const handleSaveStaff = useCallback((member: DeliveryStaffMember) => {
    setDeliveryStaff((prev) =>
      prev.some((s) => s.id === member.id)
        ? prev.map((s) => (s.id === member.id ? member : s))
        : [member, ...prev]
    );
  }, []);

  const handleSaveCourier = useCallback((courier: CourierProviderConfig) => {
    setCouriers((prev) => prev.map((c) => (c.id === courier.id ? courier : c)));
  }, []);

  const handleAssignStaff = useCallback(
    (order: OrderReceipt, member: DeliveryStaffMember) => {
      if (deliveryAssignments.some((a) => a.orderId === order.id && a.status !== 'assignment_rejected')) {
        showToast(lang === 'en' ? 'Order already has an active assignment.' : 'এই অর্ডারে ইতিমধ্যে ডেলিভারি নির্ধারিত আছে।');
        return;
      }
      const now = new Date().toISOString();
      const asg: DeliveryAssignment = {
        id: `asg-${Date.now().toString().slice(-6)}`,
        orderId: order.id,
        method: order.deliveryMethod ?? 'local_home',
        staffId: member.id,
        staffName: member.name,
        status: 'assigned',
        expectedCodBdt: order.paymentMethod === 'cod' ? order.totalBdt : 0,
        collectedCodBdt: 0,
        codSettled: order.paymentMethod !== 'cod',
        events: [
          {
            id: `de-${Date.now()}`,
            status: 'assigned',
            note: `Assigned to ${member.name}`,
            actor: 'tohriyo',
            createdAt: now,
          },
        ],
        createdAt: now,
        updatedAt: now,
      };
      setDeliveryAssignments((prev) => [asg, ...prev]);
      showToast(lang === 'en' ? `Assigned #${order.id} to ${member.name}.` : `#${order.id} ${member.name}-কে নির্ধারিত হয়েছে।`);
    },
    [deliveryAssignments, lang, showToast]
  );

  const handleBookCourier = useCallback(
    (order: OrderReceipt, courierCode: CourierCode, trackingNumber: string, consignmentId: string) => {
      const now = new Date().toISOString();
      const asg: DeliveryAssignment = {
        id: `asg-${Date.now().toString().slice(-6)}`,
        orderId: order.id,
        method: 'courier',
        courierCode,
        consignmentId,
        trackingNumber,
        status: 'courier_booked',
        expectedCodBdt: order.paymentMethod === 'cod' ? order.totalBdt : 0,
        collectedCodBdt: 0,
        codSettled: order.paymentMethod !== 'cod',
        events: [
          {
            id: `de-${Date.now()}`,
            status: 'courier_booked',
            note: `Booked ${courierCode} (#${trackingNumber})`,
            actor: 'tohriyo',
            createdAt: now,
          },
        ],
        createdAt: now,
        updatedAt: now,
      };
      setDeliveryAssignments((prev) => {
        const filtered = prev.filter((a) => a.orderId !== order.id);
        return [asg, ...filtered];
      });
      showToast(lang === 'en' ? `Courier booked (#${trackingNumber}).` : `কুরিয়ার বুক হয়েছে (#${trackingNumber})।`);
    },
    [lang, showToast]
  );

  const handleUpdateDeliveryStatus = useCallback(
    (
      orderId: string,
      nextStatus: DeliveryStatus,
      note?: string,
      proof?: DeliveryProof,
      collectedCodBdt?: number
    ) => {
      const asg = deliveryAssignments.find((a) => a.orderId === orderId);
      if (!asg) return;
      const check = validateDeliveryTransition(asg.status, nextStatus, asg.method);
      if (!check.valid) {
        showToast(check.reason ?? 'Invalid delivery status transition.');
        return;
      }
      const now = new Date().toISOString();
      const nextCollected =
        typeof collectedCodBdt === 'number' ? Math.max(0, collectedCodBdt) : asg.collectedCodBdt;

      setDeliveryAssignments((prev) =>
        prev.map((a) =>
          a.orderId === orderId
            ? {
              ...a,
              status: nextStatus,
              proof: proof ?? a.proof,
              collectedCodBdt: nextCollected,
              updatedAt: now,
              events: [
                ...a.events,
                {
                  id: `de-${Date.now()}`,
                  status: nextStatus,
                  note: note ?? nextStatus,
                  actor: proof?.recordedBy ?? 'admin',
                  createdAt: now,
                },
              ],
            }
            : a
        )
      );

      if (nextStatus === 'out_for_delivery') {
        handleUpdateOrderStatus(orderId, 'out_for_delivery', note);
        triggerNotificationOutbox('out_for_delivery', `out-${orderId}`, {
          order_id: orderId,
          delivery_method: asg.method,
        });
      } else if (nextStatus === 'delivered') {
        handleUpdateOrderStatus(orderId, 'delivered', note);
      } else if (nextStatus === 'failed') {
        handleUpdateOrderStatus(orderId, 'failed_delivery', note);
      }
    },
    [deliveryAssignments, handleUpdateOrderStatus, showToast, triggerNotificationOutbox]
  );

  const handleReconcileCod = useCallback(
    (settlement: CodSettlement) => {
      setCodSettlements((prev) => [settlement, ...prev]);
      setDeliveryAssignments((prev) =>
        prev.map((a) =>
          settlement.orderIds.includes(a.orderId) ? { ...a, codSettled: true } : a
        )
      );
      setOrders((prev) =>
        prev.map((o) =>
          settlement.orderIds.includes(o.id) ? { ...o, paymentStatus: 'paid' } : o
        )
      );
      showToast(lang === 'en' ? 'COD settlement reconciled.' : 'সিওডি হিসাব সমন্বয় সম্পন্ন।');
    },
    [lang, showToast]
  );

  const handleOpenPosShift = useCallback(
    (registerId: string, openingCashBdt: number, cashierName: string) => {
      const reg = posRegisters.find((r) => r.id === registerId);
      const nextShift: PosShift = {
        id: `sh-${Date.now()}`,
        registerId,
        registerName: reg?.name ?? registerId,
        cashierName: cashierName.trim() || 'Counter Staff',
        openedAt: new Date().toISOString(),
        openingCashBdt: Math.max(0, Math.round(openingCashBdt)),
        expectedCashBdt: Math.max(0, Math.round(openingCashBdt)),
        cashSalesBdt: 0,
        digitalSalesBdt: 0,
        creditSalesBdt: 0,
        refundsBdt: 0,
        cashInBdt: 0,
        cashOutBdt: 0,
        status: 'open',
      };
      setPosShifts((prev) => [nextShift, ...prev]);
      setAuditLogs((logs) => [
        {
          id: `aud-${Date.now()}`,
          action: 'POS_OPEN_SHIFT',
          entity: 'pos_shift',
          entityId: nextShift.id,
          summary: `Opened POS shift on ${nextShift.registerName} with ৳${nextShift.openingCashBdt}`,
          actor: nextShift.cashierName,
          createdAt: nextShift.openedAt,
        },
        ...logs,
      ]);
      showToast(lang === 'en' ? 'POS shift opened.' : 'POS শিফট চালু হয়েছে।');
    },
    [lang, posRegisters, showToast]
  );

  const handleClosePosShift = useCallback(
    (shiftId: string, actualCashBdt: number, notes: string) => {
      const closedAt = new Date().toISOString();
      setPosShifts((prev) =>
        prev.map((s) =>
          s.id === shiftId
            ? {
              ...s,
              status: 'closed',
              closedAt,
              actualCashBdt: Math.max(0, Math.round(actualCashBdt)),
              discrepancyBdt: Math.round(actualCashBdt - s.expectedCashBdt),
              notes: notes.trim() || undefined,
            }
            : s
        )
      );
      setAuditLogs((logs) => [
        {
          id: `aud-${Date.now()}`,
          action: 'POS_CLOSE_SHIFT',
          entity: 'pos_shift',
          entityId: shiftId,
          summary: `Closed POS shift ${shiftId} (counted ৳${Math.round(actualCashBdt)})`,
          actor: 'tohriyo',
          createdAt: closedAt,
        },
        ...logs,
      ]);
      showToast(lang === 'en' ? 'POS shift closed & reconciled.' : 'POS শিফট বন্ধ ও হিসাব সম্পন্ন।');
    },
    [lang, showToast]
  );

  const handleTransformSackToLoose = useCallback(
    (params: {
      productId: string;
      sacksToOpen: number;
      verifiedNetKg: number;
      batchRef: string;
    }): { ok: boolean; error?: string } => {
      const res = transformPackagedSackToLoose({
        products,
        looseStock,
        productId: params.productId,
        sacksToOpen: params.sacksToOpen,
        verifiedNetKg: params.verifiedNetKg,
        batchRef: params.batchRef,
        actor: 'tohriyo',
      });
      if (!res.ok) return { ok: false, error: res.error };
      setProducts(res.products);
      setLooseStock(res.looseStock);
      if (res.transformation) {
        const prod = res.products.find((p) => p.id === params.productId);
        const prevSacks = (prod?.stockSacks ?? 0) + params.sacksToOpen;
        setTransformations((prev) => [res.transformation!, ...prev]);
        setInventoryMovements((prev) => [
          createMovement({
            productId: params.productId,
            type: 'manual_adjustment',
            quantity: -params.sacksToOpen,
            previousStock: prevSacks,
            newStock: prod?.stockSacks ?? 0,
            referenceId: res.transformation!.batchRef,
            reason: `Opened ${params.sacksToOpen} sack(s) -> ${params.verifiedNetKg}kg loose`,
            staffMember: 'tohriyo',
          }),
          ...prev,
        ]);
      }
      showToast(
        lang === 'en' ? 'Sack converted to loose rice stock.' : 'বস্তা থেকে খোলা চাল স্টকে যোগ হয়েছে।'
      );
      return { ok: true };
    },
    [lang, looseStock, products, showToast]
  );

  const handleCompletePosSale = useCallback(
    (params: {
      lines: PosCartLine[];
      customer?: CustomerRecord;
      discountBdt: number;
      splits: PosPaymentSplit[];
      changeDueBdt: number;
      isWholesale: boolean;
      notes: string;
    }): { ok: boolean; order?: OrderReceipt; error?: string } => {
      const activeShift = posShifts.find((s) => s.status === 'open');
      if (!activeShift) {
        return { ok: false, error: 'Please open a cashier shift before completing a sale.' };
      }
      if (params.lines.length === 0) {
        return { ok: false, error: 'Cart is empty.' };
      }

      // 1. Validate & prepare loose stock deductions
      const nextLoose = looseStock.map((l) => ({ ...l }));
      for (const line of params.lines) {
        if (line.isLoose) {
          const lineGrams = Math.round(line.weightKgPerUnit * line.quantity * 1000);
          const entry = nextLoose.find((l) => l.productId === line.productId);
          if (!entry || entry.availableGrams < lineGrams) {
            return {
              ok: false,
              error: `Insufficient loose stock for ${line.name.en}. Available: ${entry ? (entry.availableGrams / 1000).toFixed(2) : '0'
                }kg`,
            };
          }
          entry.availableGrams -= lineGrams;
          entry.updatedAt = new Date().toISOString();
        }
      }

      // 2. Build OrderItems and fulfill packaged stock atomically
      const nowIso = new Date().toISOString();
      const orderId = `POS-${Math.floor(100000 + Math.random() * 900000)}`;
      const packagedLines = params.lines.filter((l) => !l.isLoose);
      let nextProducts = products;
      const newMovements: InventoryMovement[] = [];

      const subtotalBdt = Math.round(
        params.lines.reduce((s, l) => s + (l.unitPriceBdt * l.quantity - l.discountBdt), 0)
      );
      const totalBdt = Math.max(0, subtotalBdt - Math.round(params.discountBdt));
      const cashTendered = params.splits
        .filter((s) => s.method === 'cash')
        .reduce((sum, s) => sum + s.amountBdt, 0);
      const netCashBdt = Math.max(0, cashTendered - params.changeDueBdt);
      const bkashBdt = params.splits
        .filter((s) => s.method === 'bkash')
        .reduce((sum, s) => sum + s.amountBdt, 0);
      const nagadBdt = params.splits
        .filter((s) => s.method === 'nagad')
        .reduce((sum, s) => sum + s.amountBdt, 0);
      const bankBdt = params.splits
        .filter((s) => s.method === 'bank')
        .reduce((sum, s) => sum + s.amountBdt, 0);
      const creditBdt = params.splits
        .filter((s) => s.method === 'credit')
        .reduce((sum, s) => sum + s.amountBdt, 0);

      const orderItems: OrderReceipt['items'] = params.lines.map((l) => {
        const p = products.find((x) => x.id === l.productId);
        const pack = p?.packs[0];
        const lineTotal = Math.round(l.unitPriceBdt * l.quantity - l.discountBdt);
        return {
          key: l.key,
          productId: l.productId,
          productName: l.isLoose
            ? `${l.name.en} (${(l.weightKgPerUnit * l.quantity).toFixed(2)}kg loose)`
            : l.name.en,
          weightKg: (l.weightKgPerUnit || pack?.weightKg || 5) as PackWeight,
          quantity: l.isLoose ? 1 : l.quantity,
          unitPriceBdt: l.isLoose ? lineTotal : l.unitPriceBdt,
          subscription: 'one-time',
          cadence: 'one-time',
        };
      });

      const primaryMethod: OrderReceipt['paymentMethod'] =
        netCashBdt >= totalBdt
          ? 'cod'
          : bkashBdt > 0
            ? 'bkash'
            : nagadBdt > 0
              ? 'nagad'
              : 'cod';

      const newOrder: OrderReceipt = {
        id: orderId,
        createdAt: nowIso,
        customerName: params.customer?.name ?? (params.isWholesale ? 'Walk-in Wholesale' : 'Walk-in Customer'),
        phone: params.customer?.phone ?? '01302-059685',
        zone: 'saidpur',
        address: 'Chal Bari Physical Shop Counter',
        paymentMethod: primaryMethod,
        paymentStatus: creditBdt > 0 ? 'partial' : 'paid',
        status: 'delivered',
        statusUpdatedAt: nowIso,
        estimatedDelivery: {
          en: 'Instant Counter Pickup',
          bn: 'কাউন্টার থেকে সরাসরি সংগ্রহ',
        },
        source: params.isWholesale ? 'wholesale_conversion' : 'manual_shop',
        items: orderItems,
        subtotalBdt,
        deliveryFeeBdt: 0,
        discountBdt: Math.round(params.discountBdt),
        totalBdt,
        internalNotes: params.notes || `POS Shift ${activeShift.id}`,
      };

      if (packagedLines.length > 0) {
        const packagedOrder: OrderReceipt = {
          ...newOrder,
          items: packagedLines.map((l) => ({
            key: l.key,
            productId: l.productId,
            productName: l.name.en,
            weightKg: (l.weightKgPerUnit || 25) as PackWeight,
            quantity: l.quantity,
            unitPriceBdt: l.unitPriceBdt,
            subscription: 'one-time',
            cadence: 'one-time',
          })),
        };
        const resv = reserveStockForOrder(nextProducts, packagedOrder, activeShift.cashierName);
        if (!resv.ok) {
          return { ok: false, error: resv.error ?? 'Insufficient packaged stock.' };
        }
        const fulfill = fulfillReservedStockForOrder(
          resv.products,
          resv.order,
          activeShift.cashierName
        );
        nextProducts = fulfill.products;
        newMovements.push(...fulfill.movements);
      }

      // 3. Post balanced double-entry accounting journal
      const journalLines: { accountId: string; debitBdt: number; creditBdt: number; memo?: string }[] = [];
      if (netCashBdt > 0) {
        journalLines.push({ accountId: 'acc-cash', debitBdt: netCashBdt, creditBdt: 0, memo: 'POS Cash' });
      }
      if (bkashBdt > 0) {
        journalLines.push({ accountId: 'acc-bkash', debitBdt: bkashBdt, creditBdt: 0, memo: 'POS bKash' });
      }
      if (nagadBdt > 0) {
        journalLines.push({ accountId: 'acc-nagad', debitBdt: nagadBdt, creditBdt: 0, memo: 'POS Nagad' });
      }
      if (bankBdt > 0) {
        journalLines.push({ accountId: 'acc-bank', debitBdt: bankBdt, creditBdt: 0, memo: 'POS Bank/Card' });
      }
      if (creditBdt > 0) {
        journalLines.push({ accountId: 'acc-ar', debitBdt: creditBdt, creditBdt: 0, memo: 'POS Customer Credit (Due)' });
      }
      if (totalBdt > 0) {
        journalLines.push({
          accountId: params.isWholesale ? 'acc-sales-wholesale' : 'acc-sales-retail',
          debitBdt: 0,
          creditBdt: totalBdt,
          memo: `POS Sale #${orderId}`,
        });
      }

      const estimatedCogs = Math.round(
        params.lines.reduce((sum, l) => {
          const p = products.find((x) => x.id === l.productId);
          const layer = costLayers.find((c) => c.productId === l.productId);
          const pack = p?.packs[0];
          const fallbackPerKg = pack ? (pack.priceBdt / pack.weightKg) * 0.78 : 0;
          const unitCostPerKg = layer ? layer.weightedAvgCostBdt / (pack?.weightKg ?? 25) : fallbackPerKg;
          return sum + unitCostPerKg * l.weightKgPerUnit * l.quantity;
        }, 0)
      );
      if (estimatedCogs > 0) {
        journalLines.push({ accountId: 'acc-cogs', debitBdt: estimatedCogs, creditBdt: 0, memo: 'POS COGS' });
        journalLines.push({ accountId: 'acc-inventory', debitBdt: 0, creditBdt: estimatedCogs, memo: 'Inventory Out' });
      }

      if (journalLines.length >= 2) {
        const jRes = postJournalEntry({
          entries: journalEntries,
          periods: accountingPeriods,
          date: nowIso.slice(0, 10),
          referenceType: 'sale_recognition',
          referenceKey: `pos-sale-${orderId}`,
          description: `POS Sale #${orderId} (${newOrder.customerName})`,
          lines: journalLines,
          actor: activeShift.cashierName,
        });
        if (jRes.ok) {
          setJournalEntries(jRes.entries);
        }
      }

      // 4. Persist all state atomically
      setProducts(nextProducts);
      setLooseStock(nextLoose);
      if (newMovements.length > 0) {
        setInventoryMovements((prev) => [...newMovements, ...prev]);
      }
      setOrders((prev) => [newOrder, ...prev]);
      setPosShifts((prev) =>
        prev.map((s) =>
          s.id === activeShift.id
            ? {
              ...s,
              cashSalesBdt: s.cashSalesBdt + netCashBdt,
              digitalSalesBdt: s.digitalSalesBdt + bkashBdt + nagadBdt + bankBdt,
              creditSalesBdt: s.creditSalesBdt + creditBdt,
              expectedCashBdt: s.expectedCashBdt + netCashBdt,
            }
            : s
        )
      );
      if (params.customer && creditBdt > 0) {
        setCustomers((prev) =>
          prev.map((c) =>
            c.id === params.customer!.id
              ? {
                ...c,
                notes: `${c.notes ? c.notes + ' | ' : ''}POS Due ৳${creditBdt} (#${orderId})`,
              }
              : c
          )
        );
      }
      setAuditLogs((logs) => [
        {
          id: `aud-${Date.now()}`,
          action: 'POS_SALE',
          entity: 'order',
          entityId: orderId,
          summary: `POS sale #${orderId} ৳${totalBdt} (${params.lines.length} items)`,
          actor: activeShift.cashierName,
          createdAt: nowIso,
        },
        ...logs,
      ]);

      return { ok: true, order: newOrder };
    },
    [accountingPeriods, costLayers, journalEntries, looseStock, posShifts, products]
  );

  const totalCartItems = cart.reduce((sum, item) => sum + item.quantity, 0);
  const isAdminRoute =
    route.page === 'admin' || route.page === 'delivery' || route.page === 'pos';
  const activeProduct =
    route.page === 'product'
      ? products.find((p) => p.slug === route.slug) ?? products[0]
      : null;

  return (
    <div
      className={`min-h-screen flex flex-col ${isAdminRoute ? 'bg-[#F5F7F6] text-[#202124]' : 'bg-[#F3FAF5] text-[#12261B]'
        } ${lang === 'bn' ? 'lang-bn' : ''}`}
    >
      {!isAdminRoute && (
        <Header
          lang={lang}
          cms={cmsContent}
          publicSettings={publicSettings}
          route={route}
          cartCount={totalCartItems}
          wishlistCount={wishlistIds.length}
          isSignedIn={Boolean(currentUser)}
          onNavigate={navigate}
          onOpenCart={() => setCartOpen(true)}
          onOpenAccount={() => setAuthModalOpen(true)}
        />
      )}

      {/* Quiet Sub-Bar Language Switcher on non-Home storefront pages */}
      {!isAdminRoute && route.page !== 'home' && (
        <div className="border-b border-[#CCE5D4] bg-[#F3FAF5]">
          <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-2.5 flex items-center justify-between gap-4">
            <p className="text-xs text-[#4A6355]">
              {lang === 'en'
                ? 'Free Saidpur home delivery on orders ৳2,000+ · Nationwide courier · COD · bKash · Nagad'
                : 'সৈয়দপুর পৌরসভায় ৳২,০০০+ অর্ডারে ফ্রি ডেলিভারি · সারাদেশে কুরিয়ার · ক্যাশ · বিকাশ · নগদ'}
            </p>
            <div
              role="group"
              aria-label="Language switcher"
              className="inline-flex items-center p-0.5 rounded-lg bg-[#E6F4EA] border border-[#CCE5D4]"
            >
              <button
                type="button"
                onClick={() => setLang('en')}
                className={`px-2.5 py-1 text-[11px] font-medium rounded-md cursor-pointer ${lang === 'en' ? 'bg-white text-[#12261B] shadow-xs' : 'text-[#4A6355]'
                  }`}
              >
                EN
              </button>
              <button
                type="button"
                onClick={() => setLang('bn')}
                className={`px-2.5 py-1 text-[11px] font-medium rounded-md cursor-pointer ${lang === 'bn' ? 'bg-white text-[#12261B] shadow-xs' : 'text-[#4A6355]'
                  }`}
              >
                বাংলা
              </button>
            </div>
          </div>
        </div>
      )}

      <main className="flex-1">
        <Suspense
          fallback={
            <div className="py-20 text-center text-sm text-[#4A6355]">
              {lang === 'en' ? 'Loading...' : 'লোড হচ্ছে...'}
            </div>
          }
        >
          {!isAdminRoute && (emergencyFlags.maintenanceMode || launchEmergency.maintenanceMode || operatingMode === 'maintenance' || publicSettings.operationMode === 'maintenance') ? (
            <div className="py-20 px-4 text-center max-w-md mx-auto space-y-3">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#257D4C]">
                Scheduled Maintenance
              </p>
              <h1 className="font-serif text-2xl font-semibold text-[#12261B]">
                {lang === 'en'
                  ? 'Chal Bari is undergoing brief maintenance'
                  : 'চালবাড়ি স্টোরে সাময়িক রক্ষণাবেক্ষণ চলছে'}
              </h1>
              <p className="text-sm text-[#4A6355]">
                {lang === 'en'
                  ? 'We will be back shortly. Existing orders remain safe. Call 01302-059685 for urgent help.'
                  : 'শীঘ্রই চালু হবে। জরুরি প্রয়োজনে কল করুন: ০১৩০২-০৫৯৬৮৫।'}
              </p>
            </div>
          ) : (
            <>
              {route.page === 'home' && (
                <>
                  <Hero lang={lang} cms={cmsContent} onChangeLang={setLang} onNavigate={navigate} />
                  <CatalogSection
                    lang={lang}
                    cms={cmsContent}
                    mode="home"
                    products={products}
                    reviews={reviews}
                    wishlistIds={wishlistIds}
                    compareIds={compareIds}
                    onToggleWishlist={handleToggleWishlist}
                    onToggleCompare={handleToggleCompare}
                    onClearCompare={() => setCompareIds([])}
                    onAddToCart={(p, w) => handleAddToCart(p, w, 1)}
                    onNavigate={navigate}
                  />
                  <TrustStrip lang={lang} cms={cmsContent} />
                  <SourcingSection lang={lang} cms={cmsContent} />
                </>
              )}

              {route.page === 'shop' && (
                <CatalogSection
                  key={`${route.initialCategory ?? 'all'}-${route.initialSearch ?? ''}`}
                  lang={lang}
                  cms={cmsContent}
                  mode="shop"
                  initialCategory={route.initialCategory}
                  initialSearch={route.initialSearch}
                  products={products}
                  reviews={reviews}
                  wishlistIds={wishlistIds}
                  compareIds={compareIds}
                  onToggleWishlist={handleToggleWishlist}
                  onToggleCompare={handleToggleCompare}
                  onClearCompare={() => setCompareIds([])}
                  onAddToCart={(p, w) => handleAddToCart(p, w, 1)}
                  onNavigate={navigate}
                />
              )}

              {route.page === 'how-to-order' && (
                <HowToOrderPage lang={lang} cms={cmsContent} onNavigate={navigate} />
              )}

              {route.page === 'blog' && (
                <BlogPage
                  lang={lang}
                  posts={studioBlog}
                  initialSlug={route.slug}
                  onNavigate={navigate}
                />
              )}

              {route.page === 'contact' && <ContactPage lang={lang} cms={cmsContent} onNavigate={navigate} />}

              {route.page === 'login' && (
                <LoginPage lang={lang} onLogin={handleLogin} onNavigate={navigate} />
              )}

              {route.page === 'signup' && (
                <SignUpPage lang={lang} onSignUp={handleSignUp} onNavigate={navigate} />
              )}

              {route.page === 'product' && activeProduct && (
                <ProductDetailPage
                  lang={lang}
                  product={activeProduct}
                  allProducts={products}
                  reviews={reviews}
                  wishlistIds={wishlistIds}
                  compareIds={compareIds}
                  onToggleWishlist={handleToggleWishlist}
                  onToggleCompare={handleToggleCompare}
                  onAddToCart={handleAddToCart}
                  onBuyNow={handleBuyNow}
                  onSubmitReview={handleSubmitReview}
                  onNavigate={navigate}
                />
              )}

              {route.page === 'checkout' && (
                emergencyFlags.checkoutDisabled || !isCheckoutAllowedInMode(operatingMode, launchEmergency).allowed ? (
                  <div className="py-16 px-4 text-center max-w-md mx-auto space-y-3">
                    <h1 className="font-serif text-2xl font-semibold text-[#12261B]">
                      {lang === 'en' ? 'Checkout Temporarily Paused' : 'চেকআউট সাময়িকভাবে বন্ধ আছে'}
                    </h1>
                    <p className="text-sm text-[#4A6355]">
                      {lang === 'en'
                        ? 'Please call 01302-059685 to place your order directly.'
                        : 'অর্ডার করতে দয়া করে ০১৩০২-০৫৯৬৮৫ নম্বরে কল করুন।'}
                    </p>
                  </div>
                ) : (
                  <CheckoutPage
                    lang={lang}
                    items={cart}
                    products={products}
                    promos={promos}
                    savedAddresses={savedAddresses}
                    deliveryZones={deliveryZones}
                    couriers={couriers}
                    onOrderConfirmed={(receipt, saveAddr) => {
                      handleOrderConfirmed(receipt, saveAddr);
                      triggerNotificationOutbox('order_created', `ord-${receipt.id}`, {
                        customer_name: receipt.customerName,
                        order_id: receipt.id,
                        order_total: receipt.totalBdt,
                        tracking_url: `${window.location.origin}/track/${receipt.trackingToken ?? receipt.id}`,
                      });
                    }}
                    onNavigate={navigate}
                  />
                )
              )}

              {route.page === 'track' && (
                <TrackOrderPage
                  lang={lang}
                  initialOrderId={route.orderId}
                  orders={orders}
                  products={products}
                  deliveryAssignments={deliveryAssignments}
                  onReorder={handleReorder}
                  onNavigate={navigate}
                />
              )}

              {route.page === 'account' && (
                <AccountPage
                  lang={lang}
                  initialTab={route.tab}
                  orders={orders}
                  products={products}
                  reviews={reviews}
                  wishlistIds={wishlistIds}
                  compareIds={compareIds}
                  savedAddresses={savedAddresses}
                  loyaltyConfig={loyaltyConfig}
                  loyaltyAccount={
                    currentUser
                      ? loyaltyAccounts.find(
                          (a) =>
                            a.customerId === currentUser.id ||
                            a.customerPhone === currentUser.phone
                        ) || null
                      : null
                  }
                  loyaltyTransactions={
                    currentUser
                      ? loyaltyLedger.filter((tx) => tx.customerId === currentUser.id)
                      : []
                  }
                  loyaltyTiers={loyaltyTiers}
                  loyaltyRewards={loyaltyRewards}
                  customerRicePlans={
                    currentUser
                      ? loyaltyRicePlans.filter((p) => p.customerId === currentUser.id)
                      : []
                  }
                  onClaimReward={(rewardId) => {
                    if (!currentUser) return;
                    const acc = loyaltyAccounts.find((a) => a.customerId === currentUser.id);
                    const rw = loyaltyRewards.find((r) => r.id === rewardId);
                    if (!acc || !rw) return;
                    const res = claimRewardCatalogItem({
                      account: acc,
                      reward: rw,
                      deliveryZone: 'saidpur',
                      existingRedemptions: loyaltyRedemptions,
                      config: loyaltyConfig,
                    });
                    if (!res.ok || !res.redemption || !res.transaction) {
                      showToast(res.error || 'Could not claim reward');
                      return;
                    }
                    setLoyaltyAccounts((prev) =>
                      prev.map((a) => (a.customerId === acc.customerId ? res.account : a))
                    );
                    setLoyaltyRedemptions((prev) => [...prev, res.redemption!]);
                    setLoyaltyLedger((prev) => [...prev, res.transaction!]);
                    showToast(`Reward claimed! Voucher: ${res.redemption.voucherCode}`);
                  }}
                  onToggleWishlist={handleToggleWishlist}
                  onToggleCompare={handleToggleCompare}
                  onAddToCart={(p, w) => handleAddToCart(p, w, 1)}
                  onReorder={handleReorder}
                  onAddAddress={handleAddAddress}
                  onSetDefaultAddress={handleSetDefaultAddress}
                  onDeleteAddress={handleDeleteAddress}
                  onNavigate={navigate}
                />
              )}

              {route.page === 'wholesale' && (
                <WholesalePage
                  lang={lang}
                  cms={cmsContent}
                  products={products}
                  onSubmitInquiry={handleSubmitWholesale}
                />
              )}

              {route.page === 'delivery' && (
                <DeliveryStaffPortal
                  lang={lang}
                  staffList={deliveryStaff}
                  assignments={deliveryAssignments}
                  orders={orders}
                  products={products}
                  onUpdateStatus={handleUpdateDeliveryStatus}
                  onNavigate={navigate}
                />
              )}

              {route.page === 'admin' && (
                <AdminDashboardPage
                  lang={lang}
                  onChangeLang={setLang}
                  cms={cmsContent}
                  products={products}
                  orders={orders}
                  promos={promos}
                  wholesaleInquiries={wholesaleInquiries}
                  inventoryMovements={inventoryMovements}
                  priceHistory={priceHistory}
                  suppliers={suppliers}
                  purchaseOrders={purchaseOrders}
                  customers={customers}
                  quotations={quotations}
                  deliveryZones={deliveryZones}
                  deliveryStaff={deliveryStaff}
                  couriers={couriers}
                  deliveryAssignments={deliveryAssignments}
                  codSettlements={codSettlements}
                  notificationEvents={notificationEvents}
                  automationRules={automationRules}
                  notificationTemplates={notificationTemplates}
                  notificationUsage={notificationUsage}
                  studioPages={studioPages}
                  studioRevisions={studioRevisions}
                  studioGlobalBlocks={studioGlobalBlocks}
                  studioTheme={studioTheme}
                  studioMedia={studioMedia}
                  studioRedirects={studioRedirects}
                  studioCampaigns={studioCampaigns}
                  studioBlog={studioBlog}
                  businessSettings={businessSettings}
                  onSaveStudioDraft={(pg) =>
                    setStudioPages((prev) =>
                      prev.some((x) => x.id === pg.id) ? prev.map((x) => (x.id === pg.id ? pg : x)) : [...prev, pg]
                    )
                  }
                  onPublishStudioPage={(pg, changeNote) => {
                    const currentStored = studioPages.find((x) => x.id === pg.id);
                    if (currentStored && currentStored.version !== pg.version) {
                      return { ok: false, error: 'Version conflict detected. Reload draft before publishing.' };
                    }
                    const nextVersion = pg.version + 1;
                    const now = new Date().toISOString();
                    const rev: StudioRevision = {
                      id: `rev-${Date.now()}`,
                      pageId: pg.id,
                      version: nextVersion,
                      snapshotSections: JSON.parse(JSON.stringify(pg.sections)),
                      schemaVersion: 1,
                      author: 'tohriyo',
                      changeNote,
                      status: 'published',
                      createdAt: now,
                    };
                    setStudioRevisions((prev) => [rev, ...prev.slice(0, 49)]);
                    setStudioPages((prev) =>
                      prev.map((x) =>
                        x.id === pg.id
                          ? {
                            ...pg,
                            status: 'published',
                            version: nextVersion,
                            publishedAt: now,
                            publishedSections: JSON.parse(JSON.stringify(pg.sections)),
                          }
                          : x
                      )
                    );
                    // Sync Hero slogan/image back to storefront CMS if Homepage was published
                    if (pg.id === 'page-home') {
                      const heroSec = pg.sections.find((s) => s.type === 'hero_banner');
                      if (heroSec && typeof heroSec.content.title === 'object') {
                        setCmsContent((prev) => ({
                          ...prev,
                          hero: {
                            ...prev.hero,
                            title: heroSec.content.title as typeof prev.hero.title,
                            subtitle: (heroSec.content.subtitle as typeof prev.hero.subtitle) ?? prev.hero.subtitle,
                            image: typeof heroSec.content.image === 'string' ? heroSec.content.image : prev.hero.image,
                          },
                        }));
                      }
                    }
                    return { ok: true };
                  }}
                  onRollbackStudioRevision={(pageId, rev) => {
                    const now = new Date().toISOString();
                    setStudioPages((prev) =>
                      prev.map((p) =>
                        p.id === pageId
                          ? {
                            ...p,
                            sections: JSON.parse(JSON.stringify(rev.snapshotSections)),
                            publishedSections: JSON.parse(JSON.stringify(rev.snapshotSections)),
                            version: p.version + 1,
                            updatedAt: now,
                          }
                          : p
                      )
                    );
                    showToast(lang === 'en' ? `Rolled back to v${rev.version}.` : `v${rev.version} রোলব্যাক সম্পন্ন।`);
                  }}
                  onDeleteStudioPage={(id) =>
                    setStudioPages((prev) => prev.filter((p) => p.id !== id || p.isSystemProtected))
                  }
                  onSaveGlobalBlock={(blk) => setStudioGlobalBlocks((prev) => [blk, ...prev])}
                  onSaveStudioTheme={setStudioTheme}
                  onSaveBusinessSettings={setBusinessSettings}
                  onAddMediaAsset={(a) => setStudioMedia((prev) => [a, ...prev])}
                  onUpdateMediaAsset={(a) =>
                    setStudioMedia((prev) => prev.map((x) => (x.id === a.id ? a : x)))
                  }
                  onDeleteMediaAsset={(id) => {
                    const asset = studioMedia.find((a) => a.id === id);
                    if (!asset) return { ok: false, error: 'Asset not found.' };
                    const usedByProduct = products.some((p) => p.image === asset.url);
                    const usedByPage = studioPages.some(
                      (pg) =>
                        pg.status === 'published' &&
                        pg.sections.some((sec) => sec.content.image === asset.url)
                    );
                    if (usedByProduct || usedByPage) {
                      return {
                        ok: false,
                        error: 'Cannot delete asset referenced by a published page or active product.',
                      };
                    }
                    setStudioMedia((prev) => prev.filter((a) => a.id !== id));
                    return { ok: true };
                  }}
                  onAddRedirect={(r) => setStudioRedirects((prev) => [r, ...prev])}
                  onDeleteRedirect={(id) => setStudioRedirects((prev) => prev.filter((r) => r.id !== id))}
                  onSaveCampaign={(c) =>
                    setStudioCampaigns((prev) =>
                      prev.some((x) => x.id === c.id) ? prev.map((x) => (x.id === c.id ? c : x)) : [c, ...prev]
                    )
                  }
                  onSaveBlogPost={(post) =>
                    setStudioBlog((prev) =>
                      prev.some((x) => x.id === post.id)
                        ? prev.map((x) => (x.id === post.id ? post : x))
                        : [post, ...prev]
                    )
                  }
                  chartAccounts={chartAccounts}
                  accountingPeriods={accountingPeriods}
                  journalEntries={journalEntries}
                  financialAccounts={financialAccounts}
                  expenses={expenses}
                  budgets={budgets}
                  taxConfig={taxConfig}
                  costLayers={costLayers}
                  auditLogs={auditLogs}
                  onPostJournal={(params) => {
                    const res = postJournalEntry({
                      entries: journalEntries,
                      periods: accountingPeriods,
                      ...params,
                      actor: 'tohriyo',
                    });
                    if (res.ok && res.created) {
                      setJournalEntries(res.entries);
                      setAuditLogs((logs) => [
                        {
                          id: `aud-${Date.now()}`,
                          action: 'POST_JOURNAL',
                          entity: 'journal_entry',
                          entityId: res.created!.id,
                          summary: res.created!.description,
                          actor: 'tohriyo',
                          createdAt: new Date().toISOString(),
                        },
                        ...logs,
                      ]);
                    }
                    return { ok: res.ok, error: res.error };
                  }}
                  onReverseJournal={(entryId, reason) => {
                    const res = reverseJournalEntry({
                      entries: journalEntries,
                      periods: accountingPeriods,
                      entryId,
                      actor: 'tohriyo',
                      reason,
                    });
                    if (res.ok) setJournalEntries(res.entries);
                    return { ok: res.ok, error: res.error };
                  }}
                  onAddChartAccount={(acc) => setChartAccounts((prev) => [...prev, acc])}
                  onDeleteChartAccount={(id) => {
                    if (isAccountReferenced(id, journalEntries)) {
                      return { ok: false, error: 'Cannot delete account referenced by posted transactions.' };
                    }
                    setChartAccounts((prev) => prev.filter((a) => a.id !== id));
                    return { ok: true };
                  }}
                  onTogglePeriod={(id) =>
                    setAccountingPeriods((prev) =>
                      prev.map((p) =>
                        p.id === id ? { ...p, status: p.status === 'open' ? 'closed' : 'open' } : p
                      )
                    )
                  }
                  onAddExpense={(exp) => setExpenses((prev) => [exp, ...prev])}
                  onApproveExpense={(id) => {
                    const exp = expenses.find((e) => e.id === id);
                    if (!exp || exp.status === 'approved') return;
                    const fin = financialAccounts.find((f) => f.id === exp.paidFromAccountId) ?? financialAccounts[0];
                    const res = postJournalEntry({
                      entries: journalEntries,
                      periods: accountingPeriods,
                      date: exp.date,
                      referenceType: 'expense',
                      referenceKey: `exp-${exp.id}`,
                      description: `Expense (${exp.category}): ${exp.payee}`,
                      lines: [
                        { accountId: 'acc-exp-misc', debitBdt: exp.amountBdt, creditBdt: 0 },
                        { accountId: fin.linkedChartAccountId, debitBdt: 0, creditBdt: exp.amountBdt },
                      ],
                      actor: 'tohriyo',
                    });
                    if (res.ok && res.created) {
                      setJournalEntries(res.entries);
                      setExpenses((prev) =>
                        prev.map((e) =>
                          e.id === id ? { ...e, status: 'approved', journalEntryId: res.created!.id } : e
                        )
                      );
                    }
                  }}
                  onRecordCustomerPayment={(orderId, accountId, amountBdt) => {
                    const fin = financialAccounts.find((f) => f.id === accountId) ?? financialAccounts[0];
                    const res = postJournalEntry({
                      entries: journalEntries,
                      periods: accountingPeriods,
                      date: new Date().toISOString().slice(0, 10),
                      referenceType: 'customer_payment',
                      referenceKey: `cust-pay-${orderId}`,
                      description: `Customer payment for #${orderId}`,
                      lines: [
                        { accountId: fin.linkedChartAccountId, debitBdt: amountBdt, creditBdt: 0 },
                        { accountId: 'acc-ar', debitBdt: 0, creditBdt: amountBdt },
                      ],
                      actor: 'tohriyo',
                    });
                    if (res.ok && res.created) setJournalEntries(res.entries);
                    setOrders((prev) =>
                      prev.map((o) => (o.id === orderId ? { ...o, paymentStatus: 'paid' } : o))
                    );
                  }}
                  onRecordSupplierPayment={(poId, accountId, amountBdt) => {
                    const fin = financialAccounts.find((f) => f.id === accountId) ?? financialAccounts[0];
                    const res = postJournalEntry({
                      entries: journalEntries,
                      periods: accountingPeriods,
                      date: new Date().toISOString().slice(0, 10),
                      referenceType: 'supplier_payment',
                      referenceKey: `sup-pay-${poId}`,
                      description: `Supplier payment for ${poId}`,
                      lines: [
                        { accountId: 'acc-ap', debitBdt: amountBdt, creditBdt: 0 },
                        { accountId: fin.linkedChartAccountId, debitBdt: 0, creditBdt: amountBdt },
                      ],
                      actor: 'tohriyo',
                    });
                    if (res.ok && res.created) setJournalEntries(res.entries);
                    setPurchaseOrders((prev) =>
                      prev.map((p) => (p.id === poId ? { ...p, paymentStatus: 'paid' } : p))
                    );
                  }}
                  onSaveBudget={(b) =>
                    setBudgets((prev) => prev.map((x) => (x.id === b.id ? b : x)))
                  }
                  onSaveTaxConfig={setTaxConfig}
                  onSaveZone={handleSaveZone}
                  onSaveStaff={handleSaveStaff}
                  onSaveCourier={handleSaveCourier}
                  onAssignStaff={handleAssignStaff}
                  onBookCourier={handleBookCourier}
                  onUpdateDeliveryStatus={handleUpdateDeliveryStatus}
                  onReconcileCod={handleReconcileCod}
                  onMarkAllNotifsRead={() =>
                    setNotificationEvents((prev) => prev.map((e) => ({ ...e, read: true })))
                  }
                  onRetryNotifEvent={(id) =>
                    setNotificationEvents((prev) =>
                      prev.map((e) =>
                        e.id === id ? { ...e, attempts: e.attempts + 1, status: 'sent', error: undefined } : e
                      )
                    )
                  }
                  onSaveAutomationRule={(r) =>
                    setAutomationRules((prev) =>
                      prev.some((x) => x.id === r.id) ? prev.map((x) => (x.id === r.id ? r : x)) : [r, ...prev]
                    )
                  }
                  onSaveNotificationTemplate={(tpl) =>
                    setNotificationTemplates((prev) => prev.map((t) => (t.id === tpl.id ? tpl : t)))
                  }
                  onSaveNotificationUsage={setNotificationUsage}
                  onTestAutomationTrigger={(trig) =>
                    triggerNotificationOutbox(trig, `test-${Date.now()}`, {
                      customer_name: 'Test Customer',
                      order_id: 'CB-TEST',
                      order_total: '1,930',
                      tracking_url: `${window.location.origin}/track/CB-4821`,
                      delivery_method: 'Saidpur Home Delivery',
                    })
                  }
                  onUpdateOrderStatus={handleUpdateOrderStatus}
                  onUpdateOrderMeta={handleUpdateOrderMeta}
                  onApproveReturn={handleApproveReturn}
                  onCreateManualOrder={handleCreateManualOrder}
                  onRecordMovement={handleRecordMovement}
                  onAddProduct={handleAddProduct}
                  onUpdateProduct={handleSaveProductWithHistory}
                  onBulkUpdateProducts={handleBulkUpdateProducts}
                  onTogglePromo={handleTogglePromo}
                  onAddPromo={handleAddPromo}
                  onUpdateWholesaleStatus={handleUpdateWholesaleStatus}
                  onAddQuotation={handleAddQuotation}
                  onUpdateQuotationStatus={handleUpdateQuotationStatus}
                  onConvertQuotationToOrder={handleConvertQuotationToOrder}
                  onAddSupplier={handleAddSupplier}
                  onAddPurchaseOrder={handleAddPurchaseOrder}
                  onReceivePurchaseOrder={handleReceivePurchaseOrder}
                  onSaveCustomer={handleSaveCustomer}
                  onUpdateCms={handleUpdateCms}
                  onResetCms={handleResetCms}
                  emergencyFlags={emergencyFlags}
                  onSaveEmergencyFlags={setEmergencyFlags}
                  posRegisters={posRegisters}
                  posShifts={posShifts}
                  looseStock={looseStock}
                  transformations={transformations}
                  onTransformSackToLoose={handleTransformSackToLoose}
                  hubProviders={hubProviders}
                  hubDestinations={hubDestinations}
                  hubRules={hubRules}
                  hubTemplates={hubTemplates}
                  hubEvents={hubEvents}
                  hubOutbox={hubOutbox}
                  hubJobs={hubJobs}
                  hubDeadLetters={hubDeadLetters}
                  scheduledReports={scheduledReports}
                  reportHistory={reportHistory}
                  customerActivity={customerActivity}
                  customerFeedback={customerFeedback}
                  reorderRules={reorderRules}
                  customerPrivacyConfig={customerPrivacyConfig}
                  onSaveCustomerFeedback={(fb) =>
                    setCustomerFeedback((prev) =>
                      prev.some((x) => x.id === fb.id) ? prev.map((x) => (x.id === fb.id ? fb : x)) : [fb, ...prev]
                    )
                  }
                  onSaveReorderRule={(rule) =>
                    setReorderRules((prev) =>
                      prev.some((x) => x.id === rule.id) ? prev.map((x) => (x.id === rule.id ? rule : x)) : [rule, ...prev]
                    )
                  }
                  loyaltyProps={{
                    config: loyaltyConfig,
                    tiers: loyaltyTiers,
                    accounts: loyaltyAccounts,
                    ledger: loyaltyLedger,
                    rewards: loyaltyRewards,
                    referrals: loyaltyReferrals,
                    reminders: loyaltyReminders,
                    ricePlans: loyaltyRicePlans,
                    fraudAlerts: loyaltyFraudAlerts,
                    orders,
                    onUpdateConfig: setLoyaltyConfig,
                    onUpdateAccounts: setLoyaltyAccounts,
                    onAppendLedger: (tx) => setLoyaltyLedger((prev) => [...prev, tx]),
                    onRunFifoExpiry: () => {
                      const res = processFifoPointExpirations({
                        accounts: loyaltyAccounts,
                        ledger: loyaltyLedger,
                        config: loyaltyConfig,
                      });
                      setLoyaltyAccounts(res.accounts);
                      setLoyaltyLedger(res.ledger);
                      showToast(`Processed FIFO expiry: ${res.expiredPointsTotal} pts expired.`);
                    },
                    onReevaluateTiers: () => {
                      setLoyaltyAccounts((prev) =>
                        prev.map(
                          (acc) => evaluateCustomerTier(acc, orders, loyaltyConfig, loyaltyTiers).updatedAccount
                        )
                      );
                      showToast('Re-evaluated rolling 12-month membership tiers.');
                    },
                    onGenerateReminders: () => {
                      const next = buildReorderReminders(orders, loyaltyReminders);
                      setLoyaltyReminders(next);
                      showToast(`Refreshed ${next.length} reorder reminders.`);
                    },
                    onResolveFraudAlert: (alertId, decision) => {
                      setLoyaltyFraudAlerts((prev) =>
                        prev.map((a) =>
                          a.id === alertId
                            ? { ...a, status: decision, reviewedAt: new Date().toISOString() }
                            : a
                        )
                      );
                    },
                    onToggleRewardActive: (rewardId) => {
                      setLoyaltyRewards((prev) =>
                        prev.map((r) => (r.id === rewardId ? { ...r, active: !r.active } : r))
                      );
                    },
                  }}
                  supplyChainProps={{
                    config: supplyChainConfig,
                    featureFlags,
                    locations: businessLocations,
                    zones: warehouseZones,
                    balances: locationBalances,
                    batches: inventoryBatches,
                    transfers: stockTransfers,
                    purchaseRequests,
                    goodsReceipts,
                    inspections: qualityInspections,
                    quarantines: inventoryQuarantines,
                    priceOverrides: locationPriceOverrides,
                    replenishments,
                    products,
                    suppliers,
                    purchaseOrders,
                    orders,
                    expenses,
                    onUpdateConfig: setSupplyChainConfig,
                    onUpdateFeatureFlags: setFeatureFlags,
                    onSaveLocations: setBusinessLocations,
                    onSaveBalances: setLocationBalances,
                    onSaveTransfers: setStockTransfers,
                    onSaveReplenishments: setReplenishments,
                  }}
                  onSaveCustomerPrivacyConfig={setCustomerPrivacyConfig}
                  automationCostConfig={automationCostConfig}
                  onSaveHubProvider={(prov) =>
                    setHubProviders((prev) => prev.map((p) => (p.id === prov.id ? prov : p)))
                  }
                  onSaveHubDestination={(dest) =>
                    setHubDestinations((prev) =>
                      prev.some((d) => d.id === dest.id)
                        ? prev.map((d) => (d.id === dest.id ? dest : d))
                        : [dest, ...prev]
                    )
                  }
                  onSaveHubRule={(rule) => {
                    setHubRules((prev) =>
                      prev.some((r) => r.id === rule.id)
                        ? prev.map((r) => (r.id === rule.id ? rule : r))
                        : [rule, ...prev]
                    );
                    setAuditLogs((logs) => [
                      {
                        id: `aud-${Date.now()}`,
                        action: 'SAVE_AUTOMATION_RULE',
                        entity: 'automation_rule',
                        entityId: rule.id,
                        summary: `Saved automation rule "${rule.name}" (${rule.triggerEvent})`,
                        actor: 'tohriyo',
                        createdAt: new Date().toISOString(),
                      },
                      ...logs,
                    ]);
                  }}
                  onDeleteHubRule={(id) =>
                    setHubRules((prev) => prev.filter((r) => r.id !== id))
                  }
                  onSaveHubTemplate={(tpl) =>
                    setHubTemplates((prev) =>
                      prev.some((t) => t.id === tpl.id)
                        ? prev.map((t) => (t.id === tpl.id ? tpl : t))
                        : [tpl, ...prev]
                    )
                  }
                  onEmitHubEvent={(ev, payload) => emitHubEvent(ev, payload)}
                  onRetryHubJob={handleRetryHubJob}
                  onCancelHubJob={handleCancelHubJob}
                  onSaveScheduledReport={(rep) =>
                    setScheduledReports((prev) => prev.map((r) => (r.id === rep.id ? rep : r)))
                  }
                  onRunScheduledReportNow={handleRunScheduledReportNow}
                  onSaveAutomationCostConfig={setAutomationCostConfig}
                  websiteSettingsBundle={websiteSettingsBundle}
                  onUpdateWebsiteSettingsDraft={(nextDraft: WebsiteSettingsState) =>
                    setWebsiteSettingsBundle((prev) => ({ ...prev, draft: nextDraft }))
                  }
                  onPublishWebsiteSettings={(changeNote: string) => {
                    const nextBundle = publishWebsiteSettingsDraft(
                      websiteSettingsBundle,
                      'tohriyo',
                      changeNote
                    );
                    setWebsiteSettingsBundle(nextBundle);
                    setAuditLogs((logs) => [
                      {
                        id: `aud-${Date.now()}`,
                        action: 'PUBLISH_WEBSITE_SETTINGS',
                        entity: 'website_settings',
                        entityId: `v${nextBundle.published.version}`,
                        summary: `Published Global Website Settings v${nextBundle.published.version}`,
                        actor: 'tohriyo',
                        createdAt: new Date().toISOString(),
                      },
                      ...logs,
                    ]);
                  }}
                  onRollbackWebsiteSettings={(revisionId: string) => {
                    const res = rollbackWebsiteSettingsRevision(
                      websiteSettingsBundle,
                      revisionId,
                      'tohriyo'
                    );
                    if (res.ok) {
                      setWebsiteSettingsBundle(res.bundle);
                      setAuditLogs((logs) => [
                        {
                          id: `aud-${Date.now()}`,
                          action: 'ROLLBACK_WEBSITE_SETTINGS',
                          entity: 'website_settings',
                          entityId: revisionId,
                          summary: `Rolled back Website Settings to revision ${revisionId}`,
                          actor: 'tohriyo',
                          createdAt: new Date().toISOString(),
                        },
                        ...logs,
                      ]);
                    }
                  }}
                  onRestoreWebsiteSettingsDefaults={() =>
                    setWebsiteSettingsBundle((prev) => ({
                      ...prev,
                      draft: DEFAULT_WEBSITE_SETTINGS_STATE,
                    }))
                  }
                  supportTickets={supportTickets}
                  supportDepartments={supportDepartments}
                  supportCategories={supportCategories}
                  supportSlaPolicies={supportSlaPolicies}
                  supportTemplates={supportTemplates}
                  kbArticles={kbArticles}
                  supportFeedback={supportFeedback}
                  liveChats={liveChats}
                  supportWidgetConfig={supportWidgetConfig}
                  onCreateManualSupportTicket={(p) =>
                    handleCreateSupportTicket({ ...p, isGuest: false })
                  }
                  onReplySupportTicket={(id, body, isNote) =>
                    handleReplySupportTicket(id, body, isNote, 'staff', 'tohriyo')
                  }
                  onUpdateSupportStatus={handleUpdateSupportStatus}
                  onUpdateSupportPriority={(id, priority) => {
                    setSupportTickets((prev) =>
                      prev.map((t) => (t.id === id ? { ...t, priority, updatedAt: new Date().toISOString() } : t))
                    );
                    setAuditLogs((logs) => [
                      {
                        id: `aud-${Date.now()}`,
                        action: 'SUPPORT_PRIORITY_CHANGE',
                        entity: 'support_ticket',
                        entityId: id,
                        summary: `Changed support ticket priority to ${priority}`,
                        actor: 'tohriyo',
                        createdAt: new Date().toISOString(),
                      },
                      ...logs,
                    ]);
                  }}
                  onAssignSupportTicket={(id, departmentId: SupportDepartmentId, agent) =>
                    setSupportTickets((prev) =>
                      prev.map((t) =>
                        t.id === id ? { ...t, departmentId, assignedAgent: agent, updatedAt: new Date().toISOString() } : t
                      )
                    )
                  }
                  onQuarantineQualityBatch={(id) =>
                    setSupportTickets((prev) =>
                      prev.map((t) =>
                        t.id === id && t.qualityDetails
                          ? {
                            ...t,
                            qualityDetails: { ...t.qualityDetails, investigationStatus: 'batch_quarantined', quarantined: true },
                          }
                          : t
                      )
                    )
                  }
                  onSaveSupportTemplate={(tpl) =>
                    setSupportTemplates((prev) =>
                      prev.some((x) => x.id === tpl.id) ? prev.map((x) => (x.id === tpl.id ? tpl : x)) : [tpl, ...prev]
                    )
                  }
                  onSaveKbArticle={(art) =>
                    setKbArticles((prev) =>
                      prev.some((x) => x.id === art.id) ? prev.map((x) => (x.id === art.id ? art : x)) : [art, ...prev]
                    )
                  }
                  onSaveSupportWidgetConfig={setSupportWidgetConfig}
                  onReplyLiveChat={(chatId, text) =>
                    setLiveChats((prev) =>
                      prev.map((c) =>
                        c.id === chatId
                          ? {
                            ...c,
                            messages: [
                              ...c.messages,
                              { id: `cm-${Date.now()}`, sender: 'staff', author: 'Support Desk', text, createdAt: new Date().toISOString() },
                            ],
                            updatedAt: new Date().toISOString(),
                          }
                          : c
                      )
                    )
                  }
                  onConvertChatToTicket={(chatId) => {
                    const chat = liveChats.find((c) => c.id === chatId);
                    if (!chat) return;
                    const tkt = handleCreateSupportTicket({
                      subject: `Live Chat from ${chat.visitorName}`,
                      description: chat.messages.map((m) => `${m.author}: ${m.text}`).join('\n'),
                      customerName: chat.visitorName,
                      customerPhone: chat.visitorPhone ?? '01302-059685',
                      channel: 'live_chat',
                      categoryId: supportCategories[0].id,
                      isGuest: !chat.customerId,
                    });
                    setLiveChats((prev) =>
                      prev.map((c) =>
                        c.id === chatId ? { ...c, status: 'converted_to_ticket', convertedTicketId: tkt.id } : c
                      )
                    );
                  }}
                  marketingCampaigns={marketingCampaigns}
                  socialPosts={socialPosts}
                  marketingContentTemplates={marketingContentTemplates}
                  marketingCopyPrompts={marketingCopyPrompts}
                  discountRules={discountRules}
                  flashSales={flashSales}
                  productBundles={productBundles}
                  referrals={referrals}
                  productAlerts={productAlerts}
                  utmLinks={utmLinks}
                  marketingConsents={marketingConsents}
                  marketingBudgetConfig={marketingBudgetConfig}
                  onSaveMarketingCampaign={(camp) => {
                    const existed = marketingCampaigns.some((x) => x.id === camp.id);
                    setMarketingCampaigns((prev) =>
                      existed ? prev.map((x) => (x.id === camp.id ? camp : x)) : [camp, ...prev]
                    );
                    emitHubEvent(
                      existed && camp.approvalStatus === 'approved' ? 'campaign.approved' : 'campaign.created',
                      { 'dashboard.link': '/admin#marketing-dashboard' }
                    );
                    setAuditLogs((logs) => [
                      {
                        id: `aud-${Date.now()}`,
                        action: existed ? 'UPDATE_MARKETING_CAMPAIGN' : 'CREATE_MARKETING_CAMPAIGN',
                        entity: 'marketing_campaign',
                        entityId: camp.id,
                        summary: `Campaign "${camp.name}" (${camp.status}, approval: ${camp.approvalStatus})`,
                        actor: 'tohriyo',
                        createdAt: new Date().toISOString(),
                      },
                      ...logs,
                    ]);
                  }}
                  onSaveSocialPost={(post) =>
                    setSocialPosts((prev) =>
                      prev.some((x) => x.id === post.id) ? prev.map((x) => (x.id === post.id ? post : x)) : [post, ...prev]
                    )
                  }
                  onSaveDiscountRule={(rule) =>
                    setDiscountRules((prev) =>
                      prev.some((x) => x.id === rule.id) ? prev.map((x) => (x.id === rule.id ? rule : x)) : [rule, ...prev]
                    )
                  }
                  onSaveFlashSale={(fs) =>
                    setFlashSales((prev) =>
                      prev.some((x) => x.id === fs.id) ? prev.map((x) => (x.id === fs.id ? fs : x)) : [fs, ...prev]
                    )
                  }
                  onSaveProductBundle={(bnd) =>
                    setProductBundles((prev) =>
                      prev.some((x) => x.id === bnd.id) ? prev.map((x) => (x.id === bnd.id ? bnd : x)) : [bnd, ...prev]
                    )
                  }
                  onSaveReferral={(ref) =>
                    setReferrals((prev) =>
                      prev.some((x) => x.id === ref.id) ? prev.map((x) => (x.id === ref.id ? ref : x)) : [ref, ...prev]
                    )
                  }
                  onSaveUtmLink={(link) => setUtmLinks((prev) => [link, ...prev])}
                  onSaveMarketingBudgetConfig={setMarketingBudgetConfig}
                  waGatewayConfig={waGatewayConfig}
                  waAccounts={waAccounts}
                  waGroups={waGroups}
                  onSaveWaGatewayConfig={(cfg) => {
                    setWaGatewayConfig(cfg);
                    setAuditLogs((logs) => [
                      {
                        id: `aud-${Date.now()}`,
                        action: 'UPDATE_WA_GATEWAY_CONFIG',
                        entity: 'whatsapp_gateway',
                        entityId: cfg.provider,
                        summary: `Updated WA gateway (${cfg.provider}, enabled=${cfg.enabled}, paused=${cfg.emergencyPause})`,
                        actor: 'tohriyo',
                        createdAt: new Date().toISOString(),
                      },
                      ...logs,
                    ]);
                  }}
                  onSaveWaAccount={(acc) =>
                    setWaAccounts((prev) =>
                      prev.some((x) => x.id === acc.id) ? prev.map((x) => (x.id === acc.id ? acc : x)) : [acc, ...prev]
                    )
                  }
                  operatingMode={operatingMode}
                  softLaunchConfig={softLaunchConfig}
                  launchEmergency={launchEmergency}
                  launchGates={launchGates}
                  physicalCounts={physicalCounts}
                  qcLogs={qcLogs}
                  onChangeOperatingMode={(mode) => {
                    setOperatingMode(mode);
                    setAuditLogs((logs) => [
                      {
                        id: `aud-${Date.now()}`,
                        action: 'CHANGE_OPERATING_MODE',
                        entity: 'business_operating_mode',
                        entityId: mode,
                        summary: `Changed business operating mode to ${mode}`,
                        actor: 'tohriyo',
                        createdAt: new Date().toISOString(),
                      },
                      ...logs,
                    ]);
                  }}
                  onSaveSoftLaunchConfig={setSoftLaunchConfig}
                  onSaveLaunchEmergency={(next) => {
                    setLaunchEmergency(next);
                    setAuditLogs((logs) => [
                      {
                        id: `aud-${Date.now()}`,
                        action: 'LAUNCH_EMERGENCY_CONTROL',
                        entity: 'launch_emergency',
                        entityId: 'global',
                        summary: `Updated emergency controls (checkoutPaused=${next.checkoutPaused}, maintenance=${next.maintenanceMode})`,
                        actor: 'tohriyo',
                        createdAt: new Date().toISOString(),
                      },
                      ...logs,
                    ]);
                  }}
                  onApproveLaunchGate={(gateId, evidenceNote) => {
                    const res = approveLaunchGate(launchGates, gateId, 'tohriyo', evidenceNote);
                    if (res.ok) {
                      setLaunchGates(res.gates);
                      setAuditLogs((logs) => [
                        {
                          id: `aud-${Date.now()}`,
                          action: 'APPROVE_LAUNCH_GATE',
                          entity: 'launch_gate',
                          entityId: gateId,
                          summary: `Approved ${gateId}: ${evidenceNote}`,
                          actor: 'tohriyo',
                          createdAt: new Date().toISOString(),
                        },
                        ...logs,
                      ]);
                    }
                    return { ok: res.ok, error: res.error };
                  }}
                  onRecordPhysicalCount={(cnt) =>
                    setPhysicalCounts((prev) => [cnt, ...prev.filter((x) => x.productId !== cnt.productId)])
                  }
                  onSaveQcLog={(log) => setQcLogs((prev) => [log, ...prev])}
                  businessTargets={businessTargets}
                  anomalyAlerts={anomalyAlerts}
                  customReports={customReports}
                  infraCosts={infraCosts}
                  onSaveBusinessTarget={(t) =>
                    setBusinessTargets((prev) =>
                      prev.some((x) => x.id === t.id) ? prev.map((x) => (x.id === t.id ? t : x)) : [t, ...prev]
                    )
                  }
                  onUpdateAnomalyStatus={(id, status: AnomalyAlertStatus) =>
                    setAnomalyAlerts((prev) => prev.map((a) => (a.id === id ? { ...a, status } : a)))
                  }
                  onSaveCustomReport={(rep) => setCustomReports((prev) => [rep, ...prev])}
                  onSaveInfraCost={(item) =>
                    setInfraCosts((prev) =>
                      prev.some((x) => x.id === item.id) ? prev.map((x) => (x.id === item.id ? item : x)) : [item, ...prev]
                    )
                  }
                  onNavigate={navigate}
                />
              )}

              {route.page === 'pos' && (
                <PosTerminalPage
                  lang={lang}
                  onChangeLang={setLang}
                  products={products}
                  looseStock={looseStock}
                  customers={customers}
                  registers={posRegisters}
                  activeShift={posShifts.find((s) => s.status === 'open') ?? null}
                  heldTransactions={posHeld}
                  onOpenShift={handleOpenPosShift}
                  onCloseShift={handleClosePosShift}
                  onHoldTransaction={(held) => setPosHeld((prev) => [held, ...prev])}
                  onDeleteHeldTransaction={(id) =>
                    setPosHeld((prev) => prev.filter((h) => h.id !== id))
                  }
                  onCompletePosSale={handleCompletePosSale}
                  onNavigate={navigate}
                />
              )}
            </>
          )}

          {(route.page === 'support' || route.page === 'help' || route.page === 'faq') && (
            <CustomerSupportPortal
              lang={lang}
              mode={route.page === 'faq' ? 'faq' : route.page === 'help' ? 'help' : 'support'}
              currentUser={currentUser}
              orders={orders}
              tickets={supportTickets}
              categories={supportCategories}
              kbArticles={kbArticles}
              onCreateTicket={(p) =>
                handleCreateSupportTicket({
                  ...p,
                  channel: p.isGuest ? 'website_form' : 'customer_portal',
                })
              }
              onCustomerReply={(id, body, authorName) =>
                handleReplySupportTicket(id, body, false, currentUser ? 'customer' : 'guest', authorName)
              }
              onReopenTicket={(id) => handleUpdateSupportStatus(id, 'reopened', 'Customer reopened')}
              onSubmitFeedback={(entry) => setSupportFeedback((prev) => [entry, ...prev])}
              onVoteKbHelpful={(id, helpful) =>
                setKbArticles((prev) =>
                  prev.map((a) =>
                    a.id === id
                      ? {
                        ...a,
                        helpfulCount: helpful ? a.helpfulCount + 1 : a.helpfulCount,
                        notHelpfulCount: !helpful ? a.notHelpfulCount + 1 : a.notHelpfulCount,
                      }
                      : a
                  )
                )
              }
              onNavigate={navigate}
            />
          )}

          {route.page === 'not-found' && (
            <div className="py-20 px-4 text-center max-w-md mx-auto space-y-4">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#257D4C]">404</p>
              <h1 className="font-serif text-3xl font-semibold text-[#12261B]">
                {lang === 'en' ? 'Page not found' : 'পৃষ্ঠাটি পাওয়া যায়নি'}
              </h1>
              <p className="text-sm text-[#4A6355]">
                {lang === 'en'
                  ? 'The page you requested does not exist or has been moved.'
                  : 'আপনার খোঁজা পৃষ্ঠাটি পাওয়া যায়নি।'}
              </p>
              <button
                type="button"
                onClick={() => navigate({ page: 'home' })}
                className="px-5 py-2.5 rounded-lg bg-[#257D4C] text-white text-sm font-medium cursor-pointer"
              >
                {lang === 'en' ? 'Go to Home' : 'হোম পেজে যান'}
              </button>
            </div>
          )}
        </Suspense>
      </main>

      {!isAdminRoute && (
        <Footer
          lang={lang}
          cms={cmsContent}
          publicSettings={publicSettings}
          onChangeLang={setLang}
          onNavigate={navigate}
        />
      )}

      {!isAdminRoute && (
        <Suspense fallback={null}>
          {cartOpen && (
            <CartCheckoutDrawer
              lang={lang}
              isOpen={cartOpen}
              items={cart}
              products={products}
              onClose={() => setCartOpen(false)}
              onUpdateQty={handleUpdateQty}
              onRemoveItem={handleRemoveItem}
              onProceedToCheckout={() => {
                setCartOpen(false);
                navigate({ page: 'checkout' });
              }}
              onNavigate={navigate}
            />
          )}

          {authModalOpen && (
            <AuthModal
              lang={lang}
              isOpen={authModalOpen}
              currentUser={currentUser}
              onClose={() => setAuthModalOpen(false)}
              onNavigate={navigate}
              onLogout={handleLogout}
            />
          )}
        </Suspense>
      )}

      {!isAdminRoute && !cartOpen && route.page !== 'checkout' && (
        <Suspense fallback={null}>
          <SupportWidget
            lang={lang}
            config={supportWidgetConfig}
            publicSettings={publicSettings}
            onStartLiveChat={(visitorName, text) => {
              const nowIso = new Date().toISOString();
              setLiveChats((prev) => [
                {
                  id: `chat-${Date.now()}`,
                  visitorName,
                  customerId: currentUser?.id,
                  status: 'active',
                  unreadCount: 1,
                  messages: [{ id: `cm-${Date.now()}`, sender: 'visitor', author: visitorName, text, createdAt: nowIso }],
                  createdAt: nowIso,
                  updatedAt: nowIso,
                },
                ...prev,
              ]);
            }}
            onNavigate={navigate}
          />
        </Suspense>
      )}

      {/* Quiet Toast Feedback */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-50 flex items-center gap-3 bg-[#12261B] text-white text-xs sm:text-sm px-4 py-3 rounded-lg shadow-lg border border-white/10 max-w-sm"
        >
          <span className="truncate">{toast.text}</span>
          {toast.actionLabel && toast.onAction && (
            <button
              type="button"
              onClick={() => {
                const action = toast.onAction;
                setToast(null);
                action?.();
              }}
              className="text-xs font-semibold text-[#A7D7BE] hover:text-white underline underline-offset-4 whitespace-nowrap shrink-0 cursor-pointer"
            >
              {toast.actionLabel}
            </button>
          )}
        </div>
      )}
    </div>
  );
}
