import { FormEvent, useState } from 'react';
import { Eye, EyeOff, Lock, Wrench } from 'lucide-react';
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
  ChartAccount,
  CodSettlement,
  CourierCode,
  CourierProviderConfig,
  CustomReportDefinition,
  CustomerActivityEvent,
  CustomerFeedbackRecord,
  CustomerPrivacyConfig,
  CustomerRecord,
  DeliveryAssignment,
  DeliveryStaffMember,
  DeliveryStatus,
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
  PackagingQcChecklistRecord,
  PhysicalInventoryCountRecord,
  PosRegister,
  PosShift,
  PriceHistoryEntry,
  ProductAlertSubscription,
  ProductBundle,
  PromoCode,
  PurchaseOrder,
  QuotationStatus,
  ReferralCodeRecord,
  ReportExecutionRecord,
  RiceProduct,
  RiceReorderReminderRule,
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
  UtmTrackingLink,
  WebsiteSettingsBundle,
  WebsiteSettingsState,
  WhatsAppAccountRecord,
  WhatsAppGatewayConfig,
  WhatsAppGroupRecord,
  WholesaleInquiry,
  WholesaleQuotation,
} from '../types';
import { CmsControlPanel, CmsSection } from './CmsControlPanel';
import { AdminLayout } from './admin/AdminLayout';
import { AdminModuleId, findNavItem } from './admin/adminNav';
import { DashboardModule } from './admin/DashboardModule';
import { ProductsModule } from './admin/ProductsModule';
import { InventoryModule } from './admin/InventoryModule';
import { OrdersModule } from './admin/OrdersModule';
import { CustomersModule } from './admin/CustomersModule';
import { WholesaleModule } from './admin/WholesaleModule';
import { SuppliersModule } from './admin/SuppliersModule';
import { DeliveryModule } from './admin/DeliveryModule';
import { NotificationsModule } from './admin/NotificationsModule';
import { StudioEditorModule } from './admin/StudioEditorModule';
import { StudioWorkspaceModule } from './admin/StudioWorkspaceModule';
import { StudioMarketingModule } from './admin/StudioMarketingModule';
import { FinanceAccountingModule } from './admin/FinanceAccountingModule';
import { FinanceReportsBiModule } from './admin/FinanceReportsBiModule';
import {
  evaluateFourteenReleaseGates,
  INITIAL_TECHNICAL_DEBT_REGISTER,
  RELEASE_CANDIDATE_VERSION,
  TOTAL_SQL_MIGRATIONS,
  verifyBackupSnapshotIntegrity,
  verifyLedgerAndStockIntegrity,
} from '../utils/releaseAcceptanceEngine';
import { DEFAULT_FEATURE_FLAGS } from '../utils/featureFlags';
import { PosAdminModule } from './admin/PosAdminModule';
import { AutomationCenterModule, AutomationSubTab } from './admin/AutomationCenterModule';
import { WebsiteSettingsModule } from './admin/WebsiteSettingsModule';
import {
  SupportAdminView,
  SupportCenterModule,
  SupportQueueFilter,
} from './admin/SupportCenterModule';
import { MarketingHubModule, MarketingHubTab } from './admin/MarketingHubModule';
import { WhatsAppGatewayModule } from './admin/WhatsAppGatewayModule';
import { LaunchControlModule } from './admin/LaunchControlModule';
import { BiCommandCenterModule } from './admin/BiCommandCenterModule';
import { LoyaltyModule } from './admin/LoyaltyModule';
import { SupplyChainModule } from './admin/SupplyChainModule';
import {
  readAdminSession,
  revokeAdminSession,
  verifyAdminCredentials,
} from '../utils/security';

interface AdminDashboardPageProps {
  lang: Lang;
  onChangeLang: (lang: Lang) => void;
  products: RiceProduct[];
  orders: OrderReceipt[];
  promos: PromoCode[];
  wholesaleInquiries: WholesaleInquiry[];
  inventoryMovements: InventoryMovement[];
  priceHistory: PriceHistoryEntry[];
  suppliers: Supplier[];
  purchaseOrders: PurchaseOrder[];
  customers: CustomerRecord[];
  quotations: WholesaleQuotation[];
  deliveryZones: DeliveryZoneConfig[];
  deliveryStaff: DeliveryStaffMember[];
  couriers: CourierProviderConfig[];
  deliveryAssignments: DeliveryAssignment[];
  codSettlements: CodSettlement[];
  notificationEvents: NotificationEvent[];
  automationRules: AutomationRule[];
  notificationTemplates: NotificationTemplate[];
  notificationUsage: NotificationUsageConfig;
  studioPages: StudioPage[];
  studioRevisions: StudioRevision[];
  studioGlobalBlocks: StudioGlobalBlock[];
  studioTheme: StudioThemeSettings;
  studioMedia: StudioMediaAsset[];
  studioRedirects: StudioRedirect[];
  studioCampaigns: StudioCampaign[];
  studioBlog: StudioBlogPost[];
  businessSettings: BusinessSettings;
  cms: SiteCmsContent;
  onSaveStudioDraft: (page: StudioPage) => void;
  onPublishStudioPage: (page: StudioPage, changeNote: string) => { ok: boolean; error?: string };
  onRollbackStudioRevision: (pageId: string, revision: StudioRevision) => void;
  onDeleteStudioPage: (id: string) => void;
  onSaveGlobalBlock: (block: StudioGlobalBlock) => void;
  onSaveStudioTheme: (theme: StudioThemeSettings) => void;
  onSaveBusinessSettings: (settings: BusinessSettings) => void;
  onAddMediaAsset: (asset: StudioMediaAsset) => void;
  onUpdateMediaAsset: (asset: StudioMediaAsset) => void;
  onDeleteMediaAsset: (id: string) => { ok: boolean; error?: string };
  onAddRedirect: (redirect: StudioRedirect) => void;
  onDeleteRedirect: (id: string) => void;
  onSaveCampaign: (campaign: StudioCampaign) => void;
  onSaveBlogPost: (post: StudioBlogPost) => void;
  chartAccounts: ChartAccount[];
  accountingPeriods: AccountingPeriod[];
  journalEntries: JournalEntry[];
  financialAccounts: FinancialAccount[];
  expenses: ExpenseRecord[];
  budgets: BudgetItem[];
  taxConfig: TaxRuleConfig;
  costLayers: InventoryCostLayer[];
  auditLogs: AuditLogEntry[];
  onPostJournal: (params: {
    date: string;
    referenceType: JournalEntry['referenceType'];
    referenceKey: string;
    description: string;
    lines: { accountId: string; debitBdt: number; creditBdt: number; memo?: string }[];
  }) => { ok: boolean; error?: string };
  onReverseJournal: (entryId: string, reason: string) => { ok: boolean; error?: string };
  onAddChartAccount: (acc: ChartAccount) => void;
  onDeleteChartAccount: (id: string) => { ok: boolean; error?: string };
  onTogglePeriod: (id: string) => void;
  onAddExpense: (exp: ExpenseRecord) => void;
  onApproveExpense: (id: string) => void;
  onRecordCustomerPayment: (orderId: string, accountId: string, amountBdt: number) => void;
  onRecordSupplierPayment: (poId: string, accountId: string, amountBdt: number) => void;
  onSaveBudget: (b: BudgetItem) => void;
  onSaveTaxConfig: (t: TaxRuleConfig) => void;
  onSaveZone: (zone: DeliveryZoneConfig) => void;
  onSaveStaff: (member: DeliveryStaffMember) => void;
  onSaveCourier: (courier: CourierProviderConfig) => void;
  onAssignStaff: (order: OrderReceipt, member: DeliveryStaffMember) => void;
  onBookCourier: (
    order: OrderReceipt,
    courierCode: CourierCode,
    trackingNumber: string,
    consignmentId: string
  ) => void;
  onUpdateDeliveryStatus: (orderId: string, nextStatus: DeliveryStatus, note?: string) => void;
  onReconcileCod: (settlement: CodSettlement) => void;
  onMarkAllNotifsRead: () => void;
  onRetryNotifEvent: (id: string) => void;
  onSaveAutomationRule: (rule: AutomationRule) => void;
  onSaveNotificationTemplate: (tpl: NotificationTemplate) => void;
  onSaveNotificationUsage: (cfg: NotificationUsageConfig) => void;
  onTestAutomationTrigger: (trigger: AutomationTrigger) => void;
  onUpdateOrderStatus: (orderId: string, status: OrderStatus, note?: string) => void;
  onUpdateOrderMeta: (
    orderId: string,
    patch: Partial<Pick<OrderReceipt, 'paymentStatus' | 'assignedStaff' | 'internalNotes'>>
  ) => void;
  onApproveReturn: (orderId: string) => void;
  onCreateManualOrder: (order: OrderReceipt) => { ok: boolean; error?: string };
  onRecordMovement: (params: {
    productId: string;
    type: InventoryMovementType;
    quantityDelta: number;
    referenceId: string;
    reason: string;
  }) => { ok: boolean; error?: string };
  onAddProduct: (product: RiceProduct) => void;
  onUpdateProduct: (product: RiceProduct, priceChanges?: PriceHistoryEntry[]) => void;
  onBulkUpdateProducts: (nextProducts: RiceProduct[]) => void;
  onTogglePromo: (code: string) => void;
  onAddPromo: (promo: PromoCode) => void;
  onUpdateWholesaleStatus: (id: string, status: WholesaleInquiry['status']) => void;
  onAddQuotation: (quote: WholesaleQuotation) => void;
  onUpdateQuotationStatus: (id: string, status: QuotationStatus) => void;
  onConvertQuotationToOrder: (
    quote: WholesaleQuotation,
    order: OrderReceipt
  ) => { ok: boolean; error?: string };
  onAddSupplier: (supplier: Supplier) => void;
  onAddPurchaseOrder: (po: PurchaseOrder) => void;
  onReceivePurchaseOrder: (poId: string) => void;
  onSaveCustomer: (customer: CustomerRecord) => void;
  onUpdateCms: (nextCms: SiteCmsContent) => void;
  onResetCms: () => void;
  emergencyFlags: { maintenanceMode: boolean; checkoutDisabled: boolean };
  onSaveEmergencyFlags: (flags: { maintenanceMode: boolean; checkoutDisabled: boolean }) => void;
  posRegisters: PosRegister[];
  posShifts: PosShift[];
  looseStock: LooseRiceStock[];
  transformations: InventoryTransformation[];
  onTransformSackToLoose: (params: {
    productId: string;
    sacksToOpen: number;
    verifiedNetKg: number;
    batchRef: string;
  }) => { ok: boolean; error?: string };
  hubProviders: NotificationProviderConfig[];
  hubDestinations: NotificationDestination[];
  hubRules: HubAutomationRule[];
  hubTemplates: HubTemplate[];
  hubEvents: BusinessEventRecord[];
  hubOutbox: OutboxEntry[];
  hubJobs: NotificationJob[];
  hubDeadLetters: NotificationDeadLetter[];
  scheduledReports: ScheduledReportConfig[];
  reportHistory: ReportExecutionRecord[];
  customerActivity: CustomerActivityEvent[];
  customerFeedback: CustomerFeedbackRecord[];
  reorderRules: RiceReorderReminderRule[];
  customerPrivacyConfig: CustomerPrivacyConfig;
  onSaveCustomerFeedback: (fb: CustomerFeedbackRecord) => void;
  onSaveReorderRule: (rule: RiceReorderReminderRule) => void;
  loyaltyProps?: Omit<React.ComponentProps<typeof LoyaltyModule>, 'currentActor'>;
  supplyChainProps?: Omit<React.ComponentProps<typeof SupplyChainModule>, 'currentActor' | 'lang'>;
  onSaveCustomerPrivacyConfig: (cfg: CustomerPrivacyConfig) => void;
  automationCostConfig: AutomationCostConfig;
  onSaveHubProvider: (provider: NotificationProviderConfig) => void;
  onSaveHubDestination: (dest: NotificationDestination) => void;
  onSaveHubRule: (rule: HubAutomationRule) => void;
  onDeleteHubRule: (ruleId: string) => void;
  onSaveHubTemplate: (tpl: HubTemplate) => void;
  onEmitHubEvent: (eventName: HubEventName, payload?: Record<string, string | number>) => void;
  onRetryHubJob: (jobId: string) => void;
  onCancelHubJob: (jobId: string) => void;
  onSaveScheduledReport: (report: ScheduledReportConfig) => void;
  onRunScheduledReportNow: (reportId: string) => { ok: boolean; message: string };
  onSaveAutomationCostConfig: (cfg: AutomationCostConfig) => void;
  websiteSettingsBundle: WebsiteSettingsBundle;
  onUpdateWebsiteSettingsDraft: (nextDraft: WebsiteSettingsState) => void;
  onPublishWebsiteSettings: (changeNote: string) => void;
  onRollbackWebsiteSettings: (revisionId: string) => void;
  onRestoreWebsiteSettingsDefaults: () => void;
  supportTickets: SupportTicket[];
  supportDepartments: SupportDepartment[];
  supportCategories: SupportTicketCategory[];
  supportSlaPolicies: SupportSlaPolicy[];
  supportTemplates: SupportResponseTemplate[];
  kbArticles: KnowledgeBaseArticle[];
  supportFeedback: SupportFeedbackEntry[];
  liveChats: LiveChatSession[];
  supportWidgetConfig: SupportWidgetConfig;
  onCreateManualSupportTicket: (params: {
    subject: string;
    description: string;
    customerName: string;
    customerPhone: string;
    channel: SupportChannel;
    categoryId: string;
    relatedOrderId?: string;
    priority?: SupportTicketPriority;
  }) => SupportTicket;
  onReplySupportTicket: (ticketId: string, body: string, isInternalNote: boolean) => void;
  onUpdateSupportStatus: (ticketId: string, nextStatus: SupportTicketStatus, note?: string) => { ok: boolean; error?: string };
  onUpdateSupportPriority: (ticketId: string, priority: SupportTicketPriority) => void;
  onAssignSupportTicket: (ticketId: string, departmentId: SupportDepartmentId, agent?: string) => void;
  onQuarantineQualityBatch: (ticketId: string) => void;
  onSaveSupportTemplate: (tpl: SupportResponseTemplate) => void;
  onSaveKbArticle: (article: KnowledgeBaseArticle) => void;
  onSaveSupportWidgetConfig: (cfg: SupportWidgetConfig) => void;
  onReplyLiveChat: (chatId: string, text: string) => void;
  onConvertChatToTicket: (chatId: string) => void;
  marketingCampaigns: MarketingCampaignRecord[];
  socialPosts: SocialContentItem[];
  marketingContentTemplates: MarketingContentTemplate[];
  marketingCopyPrompts: MarketingCopyPrompt[];
  discountRules: AutomaticDiscountRule[];
  flashSales: FlashSaleCampaign[];
  productBundles: ProductBundle[];
  referrals: ReferralCodeRecord[];
  productAlerts: ProductAlertSubscription[];
  utmLinks: UtmTrackingLink[];
  marketingConsents: MarketingConsentRecord[];
  marketingBudgetConfig: MarketingBudgetConfig;
  onSaveMarketingCampaign: (camp: MarketingCampaignRecord) => void;
  onSaveSocialPost: (post: SocialContentItem) => void;
  onSaveDiscountRule: (rule: AutomaticDiscountRule) => void;
  onSaveFlashSale: (fs: FlashSaleCampaign) => void;
  onSaveProductBundle: (bundle: ProductBundle) => void;
  onSaveReferral: (ref: ReferralCodeRecord) => void;
  onSaveUtmLink: (link: UtmTrackingLink) => void;
  onSaveMarketingBudgetConfig: (cfg: MarketingBudgetConfig) => void;
  waGatewayConfig: WhatsAppGatewayConfig;
  waAccounts: WhatsAppAccountRecord[];
  waGroups: WhatsAppGroupRecord[];
  onSaveWaGatewayConfig: (cfg: WhatsAppGatewayConfig) => void;
  onSaveWaAccount: (acc: WhatsAppAccountRecord) => void;
  operatingMode: BusinessOperatingMode;
  softLaunchConfig: SoftLaunchConfig;
  launchEmergency: LaunchEmergencyControls;
  launchGates: LaunchApprovalGate[];
  physicalCounts: PhysicalInventoryCountRecord[];
  qcLogs: PackagingQcChecklistRecord[];
  onChangeOperatingMode: (mode: BusinessOperatingMode) => void;
  onSaveSoftLaunchConfig: (cfg: SoftLaunchConfig) => void;
  onSaveLaunchEmergency: (next: LaunchEmergencyControls) => void;
  onApproveLaunchGate: (gateId: LaunchApprovalGate['id'], evidenceNote: string) => { ok: boolean; error?: string };
  onRecordPhysicalCount: (count: PhysicalInventoryCountRecord) => void;
  onSaveQcLog: (log: PackagingQcChecklistRecord) => void;
  businessTargets: BusinessTargetRecord[];
  anomalyAlerts: AnomalyAlertRecord[];
  customReports: CustomReportDefinition[];
  infraCosts: InfrastructureCostItem[];
  onSaveBusinessTarget: (t: BusinessTargetRecord) => void;
  onUpdateAnomalyStatus: (id: string, status: AnomalyAlertStatus) => void;
  onSaveCustomReport: (rep: CustomReportDefinition) => void;
  onSaveInfraCost: (item: InfrastructureCostItem) => void;
  onNavigate: (route: AppRoute) => void;
}

export function AdminDashboardPage({
  lang,
  onChangeLang,
  products,
  orders,
  promos,
  wholesaleInquiries,
  inventoryMovements,
  priceHistory,
  suppliers,
  purchaseOrders,
  customers,
  quotations,
  deliveryZones,
  deliveryStaff,
  couriers,
  deliveryAssignments,
  codSettlements,
  notificationEvents,
  automationRules,
  notificationTemplates,
  notificationUsage,
  studioPages,
  studioRevisions,
  studioGlobalBlocks,
  studioTheme,
  studioMedia,
  studioRedirects,
  studioCampaigns,
  studioBlog,
  businessSettings,
  cms,
  onSaveStudioDraft,
  onPublishStudioPage,
  onRollbackStudioRevision,
  onDeleteStudioPage,
  onSaveGlobalBlock,
  onSaveStudioTheme,
  onSaveBusinessSettings,
  onAddMediaAsset,
  onUpdateMediaAsset,
  onDeleteMediaAsset,
  onAddRedirect,
  onDeleteRedirect,
  onSaveCampaign,
  onSaveBlogPost,
  chartAccounts,
  accountingPeriods,
  journalEntries,
  financialAccounts,
  expenses,
  budgets,
  taxConfig,
  costLayers,
  auditLogs,
  onPostJournal,
  onReverseJournal,
  onAddChartAccount,
  onDeleteChartAccount,
  onTogglePeriod,
  onAddExpense,
  onApproveExpense,
  onRecordCustomerPayment,
  onRecordSupplierPayment,
  onSaveBudget,
  onSaveTaxConfig,
  onSaveZone,
  onSaveStaff,
  onSaveCourier,
  onAssignStaff,
  onBookCourier,
  onUpdateDeliveryStatus,
  onReconcileCod,
  onMarkAllNotifsRead,
  onRetryNotifEvent,
  onSaveAutomationRule,
  onSaveNotificationTemplate,
  onSaveNotificationUsage,
  onTestAutomationTrigger,
  onUpdateOrderStatus,
  onUpdateOrderMeta,
  onApproveReturn,
  onCreateManualOrder,
  onRecordMovement,
  onAddProduct,
  onUpdateProduct,
  onBulkUpdateProducts,
  onTogglePromo,
  onAddPromo,
  onUpdateWholesaleStatus,
  onAddQuotation,
  onUpdateQuotationStatus,
  onConvertQuotationToOrder,
  onAddSupplier,
  onAddPurchaseOrder,
  onReceivePurchaseOrder,
  onSaveCustomer,
  onUpdateCms,
  onResetCms,
  emergencyFlags,
  onSaveEmergencyFlags,
  posRegisters,
  posShifts,
  looseStock,
  transformations,
  onTransformSackToLoose,
  hubProviders,
  hubDestinations,
  hubRules,
  hubTemplates,
  hubEvents,
  hubOutbox,
  hubJobs,
  hubDeadLetters,
  scheduledReports,
  reportHistory,
  customerActivity,
  customerFeedback,
  reorderRules,
  customerPrivacyConfig,
  onSaveCustomerFeedback,
  onSaveReorderRule,
  loyaltyProps,
  supplyChainProps,
  onSaveCustomerPrivacyConfig,
  automationCostConfig,
  onSaveHubProvider,
  onSaveHubDestination,
  onSaveHubRule,
  onDeleteHubRule,
  onSaveHubTemplate,
  onEmitHubEvent,
  onRetryHubJob,
  onCancelHubJob,
  onSaveScheduledReport,
  onRunScheduledReportNow,
  onSaveAutomationCostConfig,
  websiteSettingsBundle,
  onUpdateWebsiteSettingsDraft,
  onPublishWebsiteSettings,
  onRollbackWebsiteSettings,
  onRestoreWebsiteSettingsDefaults,
  supportTickets,
  supportDepartments,
  supportCategories,
  supportSlaPolicies,
  supportTemplates,
  kbArticles,
  supportFeedback,
  liveChats,
  supportWidgetConfig,
  onCreateManualSupportTicket,
  onReplySupportTicket,
  onUpdateSupportStatus,
  onUpdateSupportPriority,
  onAssignSupportTicket,
  onQuarantineQualityBatch,
  onSaveSupportTemplate,
  onSaveKbArticle,
  onSaveSupportWidgetConfig,
  onReplyLiveChat,
  onConvertChatToTicket,
  marketingCampaigns,
  socialPosts,
  marketingContentTemplates,
  marketingCopyPrompts,
  discountRules,
  flashSales,
  productBundles,
  referrals,
  productAlerts,
  utmLinks,
  marketingConsents,
  marketingBudgetConfig,
  onSaveMarketingCampaign,
  onSaveSocialPost,
  onSaveDiscountRule,
  onSaveFlashSale,
  onSaveProductBundle,
  onSaveReferral,
  onSaveUtmLink,
  onSaveMarketingBudgetConfig,
  waGatewayConfig,
  waAccounts,
  waGroups,
  onSaveWaGatewayConfig,
  onSaveWaAccount,
  operatingMode,
  softLaunchConfig,
  launchEmergency,
  launchGates,
  physicalCounts,
  qcLogs,
  onChangeOperatingMode,
  onSaveSoftLaunchConfig,
  onSaveLaunchEmergency,
  onApproveLaunchGate,
  onRecordPhysicalCount,
  onSaveQcLog,
  businessTargets,
  anomalyAlerts,
  customReports,
  infraCosts,
  onSaveBusinessTarget,
  onUpdateAnomalyStatus,
  onSaveCustomReport,
  onSaveInfraCost,
  onNavigate,
}: AdminDashboardPageProps) {
  const [session, setSession] = useState(() => readAdminSession());
  const isAuthenticated = Boolean(session);
  const [loginUser, setLoginUser] = useState('');
  const [loginPass, setLoginPass] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [loginError, setLoginError] = useState<string | null>(null);

  const [activeModule, setActiveModule] = useState<AdminModuleId>('dashboard');

  // New Promo form state
  const [promoCodeInput, setPromoCodeInput] = useState('');
  const [promoType, setPromoType] = useState<PromoCode['type']>('percent');
  const [promoValue, setPromoValue] = useState(10);
  const [promoMinSubtotal, setPromoMinSubtotal] = useState(1000);

  const uniqueCustomerPhones = new Set([
    ...customers.map((c) => c.phone.trim()),
    ...orders.map((o) => o.phone.trim()),
  ]);

  const handleCmsLogin = async (e: FormEvent) => {
    e.preventDefault();
    setLoginError(null);
    const res = await verifyAdminCredentials(loginUser, loginPass);
    if (res.ok && res.session) {
      setSession(res.session);
      setLoginPass('');
      onEmitHubEvent('auth.admin_login', {
        'security.actor': res.session.username,
        'security.device_masked':
          typeof navigator !== 'undefined' ? navigator.userAgent.slice(0, 40) : 'Browser',
        'dashboard.link': '/admin#activity-logs',
      });
      return;
    }
    onEmitHubEvent('auth.login_failed', {
      'security.actor': loginUser.trim() || 'unknown',
      'security.device_masked':
        typeof navigator !== 'undefined' ? navigator.userAgent.slice(0, 40) : 'Browser',
      'dashboard.link': '/admin#activity-logs',
    });
    setLoginError(
      res.error ?? (lang === 'en' ? 'Invalid username or password.' : 'ইউজারনেম বা পাসওয়ার্ড সঠিক নয়।')
    );
  };

  const handleCmsLogout = () => {
    revokeAdminSession();
    setSession(null);
    setLoginUser('');
    setLoginPass('');
  };

  const handleCreatePromo = (e: FormEvent) => {
    e.preventDefault();
    const cleanCode = promoCodeInput.trim().toUpperCase().replace(/\s+/g, '');
    if (!cleanCode) return;
    const val = Math.max(1, Number(promoValue) || 10);
    const minSub = Math.max(0, Number(promoMinSubtotal) || 0);
    onAddPromo({
      code: cleanCode,
      type: promoType,
      value: promoType === 'free-shipping' ? 0 : val,
      minSubtotalBdt: minSub,
      active: true,
      description: {
        en:
          promoType === 'percent'
            ? `${val}% off orders ৳${minSub}+`
            : promoType === 'fixed'
              ? `৳${val} off orders ৳${minSub}+`
              : `Free delivery on orders ৳${minSub}+`,
        bn:
          promoType === 'percent'
            ? `৳${minSub}+ অর্ডারে ${val}% ছাড়`
            : promoType === 'fixed'
              ? `৳${minSub}+ অর্ডারে ৳${val} ছাড়`
              : `৳${minSub}+ অর্ডারে ফ্রি ডেলিভারি`,
      },
    });
    setPromoCodeInput('');
  };

  if (!isAuthenticated) {
    return (
      <div className="admin-shell min-h-screen flex items-center justify-center p-4 bg-[var(--adm-bg)] text-[var(--adm-text)]">
        <form
          onSubmit={handleCmsLogin}
          className="w-full max-w-sm bg-[var(--adm-surface)] rounded-lg border border-[var(--adm-border)] p-6 space-y-5 shadow-xs"
        >
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-[var(--adm-primary-soft)] text-[var(--adm-primary)] flex items-center justify-center shrink-0">
              <Lock className="w-4 h-4" aria-hidden="true" />
            </div>
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wider text-[var(--adm-primary)]">
                admin.chalbari.com
              </p>
              <h1 className="text-lg font-semibold text-[var(--adm-text)]">
                {lang === 'en' ? 'Chal Bari Admin Sign In' : 'চালবাড়ি অ্যাডমিন লগইন'}
              </h1>
            </div>
          </div>

          <div className="space-y-3.5">
            <div>
              <label
                htmlFor="cms-username"
                className="block text-xs font-medium text-[var(--adm-text-muted)] mb-1"
              >
                {lang === 'en' ? 'Username' : 'ইউজারনেম'}
              </label>
              <input
                id="cms-username"
                type="text"
                required
                autoComplete="username"
                value={loginUser}
                onChange={(e) => setLoginUser(e.target.value)}
                placeholder="tohriyo"
                className="w-full px-3 py-2 text-sm bg-[var(--adm-surface-alt)] border border-[var(--adm-border)] rounded-lg text-[var(--adm-text)] focus:outline-none focus:border-[var(--adm-primary)]"
              />
            </div>

            <div>
              <label
                htmlFor="cms-password"
                className="block text-xs font-medium text-[var(--adm-text-muted)] mb-1"
              >
                {lang === 'en' ? 'Password' : 'পাসওয়ার্ড'}
              </label>
              <div className="relative">
                <input
                  id="cms-password"
                  type={showPass ? 'text' : 'password'}
                  required
                  autoComplete="current-password"
                  value={loginPass}
                  onChange={(e) => setLoginPass(e.target.value)}
                  placeholder="••••"
                  className="w-full px-3 py-2 pr-10 text-sm bg-[var(--adm-surface-alt)] border border-[var(--adm-border)] rounded-lg text-[var(--adm-text)] focus:outline-none focus:border-[var(--adm-primary)]"
                />
                <button
                  type="button"
                  onClick={() => setShowPass((s) => !s)}
                  aria-label={showPass ? 'Hide password' : 'Show password'}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[var(--adm-text-muted)] hover:text-[var(--adm-text)] cursor-pointer"
                >
                  {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>
          </div>

          {loginError && (
            <p className="text-xs font-medium text-[#D93025] bg-red-50 border border-red-200 rounded-lg px-3 py-2">
              {loginError}
            </p>
          )}

          <button
            type="submit"
            className="w-full py-2.5 rounded-lg bg-[#188038] hover:bg-[#137333] text-white text-sm font-semibold transition-colors cursor-pointer"
          >
            {lang === 'en' ? 'Sign In to Admin' : 'অ্যাডমিন প্যানেলে প্রবেশ করুন'}
          </button>

          <button
            type="button"
            onClick={() => onNavigate({ page: 'home' })}
            className="w-full py-1.5 text-xs font-medium text-[var(--adm-text-muted)] hover:text-[var(--adm-text)] cursor-pointer"
          >
            {lang === 'en' ? '← Return to Storefront' : '← স্টোরে ফিরে যান'}
          </button>
        </form>
      </div>
    );
  }

  const activeNavInfo = findNavItem(activeModule);

  const getCmsSectionForModule = (mod: AdminModuleId): CmsSection => {
    if (mod === 'cms-pages') return 'pages';
    if (mod === 'cms-footer') return 'footer';
    if (mod === 'backup-restore') return 'backup';
    return 'hero';
  };

  const isCmsModule =
    activeModule === 'cms-menus' ||
    activeModule === 'cms-header' ||
    activeModule === 'cms-footer' ||
    activeModule === 'cms-banners' ||
    activeModule === 'backup-restore';

  return (
    <AdminLayout
      lang={lang}
      onChangeLang={onChangeLang}
      activeModule={activeModule}
      onSelectModule={setActiveModule}
      currentRole="owner"
      username={session?.username ?? 'tohriyo'}
      products={products}
      orders={orders}
      wholesaleInquiries={wholesaleInquiries}
      onNavigateStorefront={onNavigate}
      onLogout={handleCmsLogout}
    >
      {activeModule === 'dashboard' && (
        <DashboardModule
          lang={lang}
          products={products}
          orders={orders}
          wholesaleInquiries={wholesaleInquiries}
          totalCustomers={uniqueCustomerPhones.size}
          onNavigateModule={setActiveModule}
        />
      )}

      {activeModule === 'products' && (
        <ProductsModule
          lang={lang}
          products={products}
          suppliers={suppliers}
          priceHistory={priceHistory}
          onSaveProduct={onUpdateProduct}
          onAddProduct={onAddProduct}
          onBulkUpdateProducts={onBulkUpdateProducts}
        />
      )}

      {activeModule === 'inventory' && (
        <InventoryModule
          lang={lang}
          products={products}
          movements={inventoryMovements}
          onRecordMovement={onRecordMovement}
        />
      )}

      {activeModule === 'suppliers' && (
        <SuppliersModule
          lang={lang}
          products={products}
          suppliers={suppliers}
          purchaseOrders={purchaseOrders}
          onAddSupplier={onAddSupplier}
          onAddPurchaseOrder={onAddPurchaseOrder}
          onReceivePurchaseOrder={onReceivePurchaseOrder}
        />
      )}

      {activeModule === 'orders' && (
        <OrdersModule
          lang={lang}
          orders={orders}
          products={products}
          onUpdateOrderStatus={onUpdateOrderStatus}
          onUpdateOrderMeta={onUpdateOrderMeta}
          onApproveReturn={onApproveReturn}
          onCreateManualOrder={onCreateManualOrder}
        />
      )}

      {(activeModule === 'customers' || activeModule === 'abandoned-carts') && (
        <CustomersModule
          key={activeModule}
          lang={lang}
          initialTab={activeModule === 'abandoned-carts' ? 'abandoned-reorder' : 'directory'}
          orders={orders}
          products={products}
          customers={customers}
          activityEvents={customerActivity}
          feedbackList={customerFeedback}
          reorderRules={reorderRules}
          privacyConfig={customerPrivacyConfig}
          canViewUnmaskedContact={session?.role === 'owner' || session?.role === 'administrator'}
          onSaveCustomer={onSaveCustomer}
          onSaveFeedback={onSaveCustomerFeedback}
          onSaveReorderRule={onSaveReorderRule}
          onSavePrivacyConfig={onSaveCustomerPrivacyConfig}
        />
      )}

      {activeModule === 'wholesale' && (
        <WholesaleModule
          lang={lang}
          products={products}
          inquiries={wholesaleInquiries}
          quotations={quotations}
          onUpdateInquiryStatus={onUpdateWholesaleStatus}
          onAddQuotation={onAddQuotation}
          onUpdateQuotationStatus={onUpdateQuotationStatus}
          onConvertQuotationToOrder={onConvertQuotationToOrder}
        />
      )}

      {(activeModule === 'delivery-dashboard' ||
        activeModule === 'pending-deliveries' ||
        activeModule === 'delivery-assignments' ||
        activeModule === 'delivery-staff' ||
        activeModule === 'delivery-zones' ||
        activeModule === 'couriers' ||
        activeModule === 'delivery-charges') && (
          <DeliveryModule
            lang={lang}
            subModule={activeModule}
            orders={orders}
            zones={deliveryZones}
            staff={deliveryStaff}
            couriers={couriers}
            assignments={deliveryAssignments}
            settlements={codSettlements}
            onSaveZone={onSaveZone}
            onSaveStaff={onSaveStaff}
            onSaveCourier={onSaveCourier}
            onAssignStaff={onAssignStaff}
            onBookCourier={onBookCourier}
            onUpdateDeliveryStatus={onUpdateDeliveryStatus}
            onReconcileCod={onReconcileCod}
          />
        )}

      {(activeModule === 'customer-notifications' || activeModule === 'settings-integrations') && (
        <NotificationsModule
          lang={lang}
          events={notificationEvents}
          rules={automationRules}
          templates={notificationTemplates}
          usageConfig={notificationUsage}
          onMarkAllRead={onMarkAllNotifsRead}
          onRetryEvent={onRetryNotifEvent}
          onSaveRule={onSaveAutomationRule}
          onSaveTemplate={onSaveNotificationTemplate}
          onSaveUsageConfig={onSaveNotificationUsage}
          onTestTrigger={onTestAutomationTrigger}
        />
      )}

      {(activeModule === 'transactions' ||
        activeModule === 'accounting-coa' ||
        activeModule === 'accounting-journal' ||
        activeModule === 'accounting-periods' ||
        activeModule === 'payments' ||
        activeModule === 'expenses' ||
        activeModule === 'supplier-payments') && (
          <FinanceAccountingModule
            lang={lang}
            subModule={activeModule}
            accounts={chartAccounts}
            periods={accountingPeriods}
            entries={journalEntries}
            financialAccounts={financialAccounts}
            expenses={expenses}
            orders={orders}
            products={products}
            suppliers={suppliers}
            purchaseOrders={purchaseOrders}
            assignments={deliveryAssignments}
            onPostJournal={onPostJournal}
            onReverseJournal={onReverseJournal}
            onAddChartAccount={onAddChartAccount}
            onDeleteChartAccount={onDeleteChartAccount}
            onTogglePeriod={onTogglePeriod}
            onAddExpense={onAddExpense}
            onApproveExpense={onApproveExpense}
            onRecordCustomerPayment={onRecordCustomerPayment}
            onRecordSupplierPayment={onRecordSupplierPayment}
          />
        )}

      {(activeModule === 'analytics' || activeModule === 'reports') && (
        <BiCommandCenterModule
          key={activeModule}
          lang={lang}
          initialView={activeModule === 'reports' ? 'reports' : 'executive'}
          products={products}
          orders={orders}
          purchaseOrders={purchaseOrders}
          expenses={expenses}
          journalEntries={journalEntries}
          notificationJobs={hubJobs}
          targets={businessTargets}
          anomalies={anomalyAlerts}
          customReports={customReports}
          infraCosts={infraCosts}
          onSaveTarget={onSaveBusinessTarget}
          onUpdateAnomalyStatus={onUpdateAnomalyStatus}
          onSaveCustomReport={onSaveCustomReport}
          onSaveInfraCost={onSaveInfraCost}
        />
      )}

      {(activeModule === 'profit-loss' ||
        activeModule === 'invoices' ||
        activeModule === 'roles' ||
        activeModule === 'staff' ||
        activeModule === 'activity-logs') && (
          <FinanceReportsBiModule
            lang={lang}
            subModule={activeModule}
            accounts={chartAccounts}
            entries={journalEntries}
            expenses={expenses}
            orders={orders}
            products={products}
            assignments={deliveryAssignments}
            budgets={budgets}
            taxConfig={taxConfig}
            costLayers={costLayers}
            auditLogs={auditLogs}
            onSaveBudget={onSaveBudget}
            onSaveTaxConfig={onSaveTaxConfig}
          />
        )}

      {activeModule === 'cms-homepage' && (
        <StudioEditorModule
          lang={lang}
          pages={studioPages}
          revisions={studioRevisions}
          globalBlocks={studioGlobalBlocks}
          products={products}
          theme={studioTheme}
          userRole="owner"
          onSaveDraft={onSaveStudioDraft}
          onPublishPage={onPublishStudioPage}
          onRollbackRevision={onRollbackStudioRevision}
          onSaveGlobalBlock={onSaveGlobalBlock}
        />
      )}

      {activeModule === 'cms-pages' && (
        <StudioWorkspaceModule
          mode="pages"
          lang={lang}
          pages={studioPages}
          products={products}
          cms={cms}
          theme={studioTheme}
          businessSettings={businessSettings}
          mediaAssets={studioMedia}
          onSavePage={onSaveStudioDraft}
          onDeletePage={onDeleteStudioPage}
          onOpenPageInStudio={() => setActiveModule('cms-homepage')}
          onSaveTheme={onSaveStudioTheme}
          onSaveBusinessSettings={onSaveBusinessSettings}
          onAddMediaAsset={onAddMediaAsset}
          onUpdateMediaAsset={onUpdateMediaAsset}
          onDeleteMediaAsset={onDeleteMediaAsset}
          onSaveCms={onUpdateCms}
        />
      )}

      {activeModule === 'settings-store' && (
        <StudioWorkspaceModule
          mode="theme"
          lang={lang}
          pages={studioPages}
          products={products}
          cms={cms}
          theme={studioTheme}
          businessSettings={businessSettings}
          mediaAssets={studioMedia}
          onSavePage={onSaveStudioDraft}
          onDeletePage={onDeleteStudioPage}
          onOpenPageInStudio={() => setActiveModule('cms-homepage')}
          onSaveTheme={onSaveStudioTheme}
          onSaveBusinessSettings={onSaveBusinessSettings}
          onAddMediaAsset={onAddMediaAsset}
          onUpdateMediaAsset={onUpdateMediaAsset}
          onDeleteMediaAsset={onDeleteMediaAsset}
          onSaveCms={onUpdateCms}
        />
      )}

      {activeModule === 'media-library' && (
        <StudioWorkspaceModule
          mode="media"
          lang={lang}
          pages={studioPages}
          products={products}
          cms={cms}
          theme={studioTheme}
          businessSettings={businessSettings}
          mediaAssets={studioMedia}
          onSavePage={onSaveStudioDraft}
          onDeletePage={onDeleteStudioPage}
          onOpenPageInStudio={() => setActiveModule('cms-homepage')}
          onSaveTheme={onSaveStudioTheme}
          onSaveBusinessSettings={onSaveBusinessSettings}
          onAddMediaAsset={onAddMediaAsset}
          onUpdateMediaAsset={onUpdateMediaAsset}
          onDeleteMediaAsset={onDeleteMediaAsset}
          onSaveCms={onUpdateCms}
        />
      )}

      {activeModule === 'cms-translations' && (
        <StudioWorkspaceModule
          mode="translations"
          lang={lang}
          pages={studioPages}
          products={products}
          cms={cms}
          theme={studioTheme}
          businessSettings={businessSettings}
          mediaAssets={studioMedia}
          onSavePage={onSaveStudioDraft}
          onDeletePage={onDeleteStudioPage}
          onOpenPageInStudio={() => setActiveModule('cms-homepage')}
          onSaveTheme={onSaveStudioTheme}
          onSaveBusinessSettings={onSaveBusinessSettings}
          onAddMediaAsset={onAddMediaAsset}
          onUpdateMediaAsset={onUpdateMediaAsset}
          onDeleteMediaAsset={onDeleteMediaAsset}
          onSaveCms={onUpdateCms}
        />
      )}

      {activeModule === 'cms-seo' && (
        <StudioMarketingModule
          mode="seo"
          lang={lang}
          pages={studioPages}
          products={products}
          redirects={studioRedirects}
          campaigns={studioCampaigns}
          blogPosts={studioBlog}
          onSavePageSeo={onSaveStudioDraft}
          onAddRedirect={onAddRedirect}
          onDeleteRedirect={onDeleteRedirect}
          onSaveCampaign={onSaveCampaign}
          onSaveBlogPost={onSaveBlogPost}
        />
      )}

      {activeModule === 'campaigns' && (
        <StudioMarketingModule
          mode="campaigns"
          lang={lang}
          pages={studioPages}
          products={products}
          redirects={studioRedirects}
          campaigns={studioCampaigns}
          blogPosts={studioBlog}
          onSavePageSeo={onSaveStudioDraft}
          onAddRedirect={onAddRedirect}
          onDeleteRedirect={onDeleteRedirect}
          onSaveCampaign={onSaveCampaign}
          onSaveBlogPost={onSaveBlogPost}
        />
      )}

      {activeModule === 'cms-blog' && (
        <StudioMarketingModule
          mode="blog"
          lang={lang}
          pages={studioPages}
          products={products}
          redirects={studioRedirects}
          campaigns={studioCampaigns}
          blogPosts={studioBlog}
          onSavePageSeo={onSaveStudioDraft}
          onAddRedirect={onAddRedirect}
          onDeleteRedirect={onDeleteRedirect}
          onSaveCampaign={onSaveCampaign}
          onSaveBlogPost={onSaveBlogPost}
        />
      )}

      {isCmsModule && (
        <CmsControlPanel
          lang={lang}
          cms={cms}
          initialSection={getCmsSectionForModule(activeModule)}
          onSaveCms={onUpdateCms}
          onResetCms={onResetCms}
        />
      )}

      {activeModule === 'coupons' && (
        <div className="bg-[var(--adm-surface)] rounded-lg border border-[var(--adm-border)] p-5 space-y-4 max-w-3xl">
          <h2 className="text-sm font-semibold text-[var(--adm-text)]">
            {lang === 'en' ? 'Active Coupon Codes' : 'সক্রিয় প্রোমো কোড'}
          </h2>
          <form
            onSubmit={handleCreatePromo}
            className="grid grid-cols-2 sm:grid-cols-5 gap-2 p-3 rounded-lg bg-[var(--adm-surface-alt)] border border-[var(--adm-border)] items-end"
          >
            <div className="col-span-2 sm:col-span-1">
              <label className="block text-[11px] text-[var(--adm-text-muted)] mb-1">Code</label>
              <input
                type="text"
                required
                value={promoCodeInput}
                onChange={(e) => setPromoCodeInput(e.target.value)}
                placeholder="EID15"
                className="w-full px-2.5 py-1.5 text-xs bg-[var(--adm-surface)] border border-[var(--adm-border)] rounded-lg uppercase"
              />
            </div>
            <div>
              <label className="block text-[11px] text-[var(--adm-text-muted)] mb-1">Type</label>
              <select
                value={promoType}
                onChange={(e) => setPromoType(e.target.value as PromoCode['type'])}
                className="w-full px-2 py-1.5 text-xs bg-[var(--adm-surface)] border border-[var(--adm-border)] rounded-lg"
              >
                <option value="percent">% Off</option>
                <option value="fixed">৳ Off</option>
                <option value="free-shipping">Free Ship</option>
              </select>
            </div>
            <div>
              <label className="block text-[11px] text-[var(--adm-text-muted)] mb-1">Value</label>
              <input
                type="number"
                min={1}
                disabled={promoType === 'free-shipping'}
                value={promoValue}
                onChange={(e) => setPromoValue(Number(e.target.value))}
                className="w-full px-2 py-1.5 text-xs tabular-nums bg-[var(--adm-surface)] border border-[var(--adm-border)] rounded-lg disabled:opacity-50"
              />
            </div>
            <div>
              <label className="block text-[11px] text-[var(--adm-text-muted)] mb-1">Min ৳</label>
              <input
                type="number"
                min={0}
                value={promoMinSubtotal}
                onChange={(e) => setPromoMinSubtotal(Number(e.target.value))}
                className="w-full px-2 py-1.5 text-xs tabular-nums bg-[var(--adm-surface)] border border-[var(--adm-border)] rounded-lg"
              />
            </div>
            <button
              type="submit"
              className="col-span-2 sm:col-span-1 py-1.5 px-3 rounded-lg bg-[var(--adm-primary)] hover:bg-[var(--adm-primary-hover)] text-white text-xs font-semibold cursor-pointer"
            >
              {lang === 'en' ? 'Add' : 'যোগ'}
            </button>
          </form>
          <div className="divide-y divide-[var(--adm-border)]">
            {promos.map((promo) => (
              <div key={promo.code} className="py-3 flex items-center justify-between gap-4">
                <div>
                  <p className="text-sm font-semibold">{promo.code}</p>
                  <p className="text-xs text-[var(--adm-text-muted)]">{promo.description[lang]}</p>
                </div>
                <button
                  type="button"
                  onClick={() => onTogglePromo(promo.code)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium border cursor-pointer ${promo.active
                    ? 'bg-[var(--adm-primary-soft)] text-[var(--adm-primary)] border-[var(--adm-primary)]/30'
                    : 'bg-[var(--adm-surface-alt)] text-[var(--adm-text-muted)] border-[var(--adm-border)]'
                    }`}
                >
                  {promo.active ? 'Active' : 'Paused'}
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeModule === 'loyalty-dashboard' && loyaltyProps && (
        <LoyaltyModule
          {...loyaltyProps}
          currentActor={session?.username || session?.role || 'admin'}
        />
      )}

      {activeModule === 'supply-chain' && supplyChainProps && (
        <SupplyChainModule
          {...supplyChainProps}
          lang={lang}
          currentActor={session?.username || session?.role || 'admin'}
        />
      )}

      {activeModule === 'launch-control' && (
        <LaunchControlModule
          lang={lang}
          isOwnerOrAdmin={session?.role === 'owner' || session?.role === 'administrator'}
          operatingMode={operatingMode}
          softLaunch={softLaunchConfig}
          emergency={launchEmergency}
          gates={launchGates}
          physicalCounts={physicalCounts}
          qcLogs={qcLogs}
          products={products}
          orders={orders}
          customers={customers}
          expenses={expenses}
          journalEntries={journalEntries}
          onChangeOperatingMode={onChangeOperatingMode}
          onSaveSoftLaunch={onSaveSoftLaunchConfig}
          onSaveEmergency={onSaveLaunchEmergency}
          onApproveGate={onApproveLaunchGate}
          onRecordPhysicalCount={onRecordPhysicalCount}
          onApproveInventoryAdjustment={onRecordMovement}
          onSaveQcLog={onSaveQcLog}
        />
      )}

      {activeModule === 'automation-whatsapp' && (
        <WhatsAppGatewayModule
          lang={lang}
          config={waGatewayConfig}
          accounts={waAccounts}
          groups={waGroups}
          destinations={hubDestinations}
          onSaveConfig={onSaveWaGatewayConfig}
          onSaveAccount={onSaveWaAccount}
        />
      )}

      {activeModule.startsWith('automation-') && activeModule !== 'automation-whatsapp' && (
        <AutomationCenterModule
          key={activeModule}
          lang={lang}
          initialTab={
            (
              {
                'automation-overview': 'overview',
                'automation-events': 'events',
                'automation-rules': 'rules',
                'automation-destinations': 'destinations',
                'automation-integrations': 'integrations',
                'automation-templates': 'templates',
                'automation-reports': 'reports',
                'automation-customer-activity': 'customer-activity',
                'automation-security': 'security',
                'automation-queue': 'queue',
                'automation-settings': 'costs-settings',
              } as Record<string, AutomationSubTab>
            )[activeModule] ?? 'overview'
          }
          providers={hubProviders}
          destinations={hubDestinations}
          rules={hubRules}
          templates={hubTemplates}
          businessEvents={hubEvents}
          outbox={hubOutbox}
          jobs={hubJobs}
          deadLetters={hubDeadLetters}
          scheduledReports={scheduledReports}
          reportHistory={reportHistory}
          customerActivity={customerActivity}
          costConfig={automationCostConfig}
          onSaveProvider={onSaveHubProvider}
          onSaveDestination={onSaveHubDestination}
          onSaveRule={onSaveHubRule}
          onDeleteRule={onDeleteHubRule}
          onSaveTemplate={onSaveHubTemplate}
          onEmitTestEvent={onEmitHubEvent}
          onRetryJob={onRetryHubJob}
          onCancelJob={onCancelHubJob}
          onSaveScheduledReport={onSaveScheduledReport}
          onRunScheduledReportNow={onRunScheduledReportNow}
          onSaveCostConfig={onSaveAutomationCostConfig}
        />
      )}

      {(activeModule === 'marketing-dashboard' ||
        activeModule === 'marketing-calendar' ||
        activeModule === 'marketing-bundles' ||
        activeModule === 'discounts') && (
          <MarketingHubModule
            key={activeModule}
            lang={lang}
            initialTab={
              (
                {
                  'marketing-dashboard': 'dashboard',
                  'marketing-calendar': 'calendar',
                  'marketing-bundles': 'bundles',
                  discounts: 'discounts-profit',
                } as Record<string, MarketingHubTab>
              )[activeModule] ?? 'dashboard'
            }
            canApproveBudgetOrBelowCost={session?.role === 'owner' || session?.role === 'administrator'}
            products={products}
            orders={orders}
            expenses={expenses}
            promos={promos}
            activityEvents={customerActivity}
            campaigns={marketingCampaigns}
            socialPosts={socialPosts}
            contentTemplates={marketingContentTemplates}
            copyPrompts={marketingCopyPrompts}
            discountRules={discountRules}
            flashSales={flashSales}
            bundles={productBundles}
            referrals={referrals}
            productAlerts={productAlerts}
            utmLinks={utmLinks}
            consents={marketingConsents}
            budgetConfig={marketingBudgetConfig}
            onSaveCampaign={onSaveMarketingCampaign}
            onSaveSocialPost={onSaveSocialPost}
            onSaveDiscountRule={onSaveDiscountRule}
            onSaveFlashSale={onSaveFlashSale}
            onSaveBundle={onSaveProductBundle}
            onSaveReferral={onSaveReferral}
            onSaveUtmLink={onSaveUtmLink}
            onSaveBudgetConfig={onSaveMarketingBudgetConfig}
          />
        )}

      {activeModule.startsWith('support-') && (
        <SupportCenterModule
          key={activeModule}
          lang={lang}
          initialView={
            (
              {
                'support-dashboard': 'dashboard',
                'support-inbox': 'inbox',
                'support-my': 'inbox',
                'support-unassigned': 'inbox',
                'support-delivery': 'inbox',
                'support-quality': 'inbox',
                'support-live-chat': 'live-chat',
                'support-templates': 'templates',
                'support-kb': 'kb',
                'support-feedback': 'feedback',
                'support-reports': 'reports',
                'support-settings': 'settings',
              } as Record<string, SupportAdminView>
            )[activeModule] ?? 'inbox'
          }
          initialFilter={
            (
              {
                'support-my': 'my',
                'support-unassigned': 'unassigned',
                'support-delivery': 'delivery',
                'support-quality': 'quality',
              } as Record<string, SupportQueueFilter>
            )[activeModule] ?? 'all'
          }
          currentStaffUsername={session?.username ?? 'tohriyo'}
          tickets={supportTickets}
          orders={orders}
          products={products}
          departments={supportDepartments}
          categories={supportCategories}
          slaPolicies={supportSlaPolicies}
          templates={supportTemplates}
          kbArticles={kbArticles}
          feedbackList={supportFeedback}
          liveChats={liveChats}
          widgetConfig={supportWidgetConfig}
          onCreateManualTicket={onCreateManualSupportTicket}
          onReplyToTicket={onReplySupportTicket}
          onUpdateTicketStatus={onUpdateSupportStatus}
          onUpdateTicketPriority={onUpdateSupportPriority}
          onAssignTicket={onAssignSupportTicket}
          onQuarantineQualityBatch={onQuarantineQualityBatch}
          onSaveTemplate={onSaveSupportTemplate}
          onSaveKbArticle={onSaveKbArticle}
          onSaveWidgetConfig={onSaveSupportWidgetConfig}
          onReplyLiveChat={onReplyLiveChat}
          onConvertChatToTicket={onConvertChatToTicket}
        />
      )}

      {activeModule === 'settings-general' && (
        <WebsiteSettingsModule
          lang={lang}
          bundle={websiteSettingsBundle}
          mediaAssets={studioMedia}
          providers={hubProviders}
          onUpdateDraft={onUpdateWebsiteSettingsDraft}
          onPublishDraft={onPublishWebsiteSettings}
          onRollbackRevision={onRollbackWebsiteSettings}
          onRestoreDefaults={onRestoreWebsiteSettingsDefaults}
        />
      )}

      {activeModule === 'pos-dashboard' && (
        <PosAdminModule
          lang={lang}
          products={products}
          orders={orders}
          registers={posRegisters}
          shifts={posShifts}
          looseStock={looseStock}
          transformations={transformations}
          onTransformSackToLoose={onTransformSackToLoose}
          onOpenPosTerminal={() => onNavigate({ page: 'pos' })}
        />
      )}

      {activeModule === 'system-health' && (
        <div className="bg-[var(--adm-surface)] rounded-lg border border-[var(--adm-border)] p-5 space-y-4 max-w-3xl text-xs">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-sm font-semibold text-[var(--adm-text)]">
              {lang === 'en' ? 'System Health & Operational Diagnostics' : 'সিস্টেম হেলথ ও ডায়াগনস্টিকস'}
            </h2>
            <button
              type="button"
              onClick={() => {
                const payload = {
                  exportedAt: new Date().toISOString(),
                  version: '1.0.0',
                  products,
                  orders,
                  customers,
                  suppliers,
                  purchaseOrders,
                  journalEntries,
                  expenses,
                  cms,
                };
                const blob = new Blob([JSON.stringify(payload, null, 2)], {
                  type: 'application/json',
                });
                const url = URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = `chalbari-full-backup-${new Date().toISOString().slice(0, 10)}.json`;
                a.click();
                URL.revokeObjectURL(url);
                const verifyRes = verifyBackupSnapshotIntegrity(JSON.stringify(payload));
                window.alert(verifyRes.ok ? verifyRes.summary : verifyRes.error);
              }}
              className="px-3 py-1.5 rounded-lg bg-[var(--adm-primary)] text-white font-semibold cursor-pointer"
            >
              Export & Verify Backup
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            <div className="p-3 rounded-lg border border-[var(--adm-border)] bg-[var(--adm-surface-alt)]">
              <p className="text-[var(--adm-text-muted)]">Release Candidate & Build</p>
              <p className="mt-1 font-semibold text-[var(--adm-primary)]">
                Operational ({RELEASE_CANDIDATE_VERSION} · Feature Freeze)
              </p>
            </div>
            <div className="p-3 rounded-lg border border-[var(--adm-border)] bg-[var(--adm-surface-alt)]">
              <p className="text-[var(--adm-text-muted)]">Database & Migrations</p>
              <p className="mt-1 font-semibold text-[#F9AB00]">
                LocalStorage · {TOTAL_SQL_MIGRATIONS} SQL migrations (001–014) ready
              </p>
            </div>
            <div className="p-3 rounded-lg border border-[var(--adm-border)] bg-[var(--adm-surface-alt)]">
              <p className="text-[var(--adm-text-muted)]">Accounting & Stock Integrity</p>
              <p className="mt-1 font-semibold tabular-nums">
                {verifyLedgerAndStockIntegrity({ products, orders, journalEntries }).ledgerBalanced
                  ? 'Ledger Balanced (DR == CR)'
                  : 'Unbalanced Ledger Detected'}
              </p>
            </div>
            <div className="p-3 rounded-lg border border-[var(--adm-border)] bg-[var(--adm-surface-alt)]">
              <p className="text-[var(--adm-text-muted)]">Feature Flags</p>
              <p className="mt-1 font-semibold">
                POS: {DEFAULT_FEATURE_FLAGS.posEnabled ? 'ON' : 'Paused'} · WhatsApp: {DEFAULT_FEATURE_FLAGS.whatsappGatewayEnabled ? 'ON' : 'Disabled'}
              </p>
            </div>
            <div className="p-3 rounded-lg border border-[var(--adm-border)] bg-[var(--adm-surface-alt)]">
              <p className="text-[var(--adm-text-muted)]">Notification Outbox</p>
              <p className="mt-1 font-semibold tabular-nums">
                {notificationEvents.filter((e) => e.status === 'failed').length} failed ·{' '}
                {notificationEvents.length} total
              </p>
            </div>
            <div className="p-3 rounded-lg border border-[var(--adm-border)] bg-[var(--adm-surface-alt)]">
              <p className="text-[var(--adm-text-muted)]">Stored Records</p>
              <p className="mt-1 font-semibold tabular-nums">
                {products.length} products · {orders.length} orders · {journalEntries.length} journals
              </p>
            </div>
          </div>

          <div className="pt-3 border-t border-[var(--adm-border)] space-y-2">
            <p className="font-semibold text-[var(--adm-text)]">Release Acceptance Gates (1–14) & Technical Debt Register</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
              {evaluateFourteenReleaseGates({ products, orders, journalEntries }).map((g) => (
                <div key={g.gateNumber} className="p-2 rounded border border-[var(--adm-border)] bg-[var(--adm-surface-alt)] flex justify-between gap-2">
                  <span className="truncate">G{g.gateNumber}: {g.name}</span>
                  <span className={`font-semibold shrink-0 ${g.status === 'PASS' ? 'text-[#188038]' : 'text-[#B06000]'}`}>
                    {g.status}
                  </span>
                </div>
              ))}
            </div>
            <div className="space-y-1 pt-1">
              {INITIAL_TECHNICAL_DEBT_REGISTER.map((td) => (
                <p key={td.id} className="text-[11px] text-[var(--adm-text-muted)]">
                  <strong>[{td.severity}] {td.affectedModule}:</strong> {td.description}
                </p>
              ))}
            </div>
          </div>

          <div className="pt-3 border-t border-[var(--adm-border)] space-y-2">
            <p className="font-semibold text-[var(--adm-text)]">Emergency Launch Controls</p>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() =>
                  onSaveEmergencyFlags({
                    ...emergencyFlags,
                    maintenanceMode: !emergencyFlags.maintenanceMode,
                  })
                }
                className={`px-3 py-1.5 rounded-lg border font-medium cursor-pointer ${emergencyFlags.maintenanceMode
                  ? 'bg-red-50 text-[#D93025] border-red-200'
                  : 'bg-[var(--adm-surface-alt)] border-[var(--adm-border)]'
                  }`}
              >
                {emergencyFlags.maintenanceMode ? 'Maintenance Mode: ON' : 'Maintenance Mode: OFF'}
              </button>
              <button
                type="button"
                onClick={() =>
                  onSaveEmergencyFlags({
                    ...emergencyFlags,
                    checkoutDisabled: !emergencyFlags.checkoutDisabled,
                  })
                }
                className={`px-3 py-1.5 rounded-lg border font-medium cursor-pointer ${emergencyFlags.checkoutDisabled
                  ? 'bg-red-50 text-[#D93025] border-red-200'
                  : 'bg-[var(--adm-surface-alt)] border-[var(--adm-border)]'
                  }`}
              >
                {emergencyFlags.checkoutDisabled ? 'Checkout: PAUSED' : 'Checkout: ACTIVE'}
              </button>
              <button
                type="button"
                onClick={handleCmsLogout}
                className="px-3 py-1.5 rounded-lg border border-red-200 text-[#D93025] font-medium cursor-pointer"
              >
                Revoke Current Admin Session
              </button>
            </div>
          </div>
        </div>
      )}

      {activeNavInfo && activeNavInfo.item.status === 'planned' && (
        <div className="bg-[var(--adm-surface)] rounded-lg border border-[var(--adm-border)] p-6 max-w-xl space-y-3">
          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-[var(--adm-primary-soft)] text-[var(--adm-primary)] text-[11px] font-semibold">
            <Wrench className="w-3.5 h-3.5" />
            <span>{activeNavInfo.item.phase ?? 'Scheduled'}</span>
          </div>
          <h2 className="text-base font-semibold text-[var(--adm-text)]">
            {lang === 'en' ? activeNavInfo.item.labelEn : activeNavInfo.item.labelBn}
          </h2>
          <p className="text-xs text-[var(--adm-text-muted)] leading-relaxed">
            {lang === 'en'
              ? `This module is scheduled for ${activeNavInfo.item.phase ?? 'an upcoming phase'} of the Chal Bari upgrade. Rather than showing nonfunctional controls, it will be enabled once its backend schema and business rules are implemented.`
              : `এই মডিউলটি ${activeNavInfo.item.phase ?? 'পরবর্তী ধাপে'} যুক্ত করা হবে।`}
          </p>
          <button
            type="button"
            onClick={() => setActiveModule('dashboard')}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[var(--adm-border)] bg-[var(--adm-surface-alt)] hover:border-[var(--adm-primary)] text-xs font-medium cursor-pointer"
          >
            <span>{lang === 'en' ? 'Back to Dashboard' : 'ড্যাশবোর্ডে ফিরুন'}</span>
          </button>
        </div>
      )}
    </AdminLayout>
  );
}
