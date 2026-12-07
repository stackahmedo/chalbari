export type Lang = 'en' | 'bn';

export interface LocalizedText {
  en: string;
  bn: string;
}

export type AppRoute =
  | { page: 'home' }
  | { page: 'shop'; initialCategory?: RiceCategory; initialSearch?: string }
  | { page: 'product'; slug: string }
  | { page: 'how-to-order' }
  | { page: 'contact' }
  | { page: 'blog'; slug?: string }
  | { page: 'login' }
  | { page: 'signup' }
  | { page: 'checkout' }
  | { page: 'track'; orderId?: string }
  | { page: 'account'; tab?: 'orders' | 'wishlist' | 'addresses' }
  | { page: 'wholesale' }
  | { page: 'admin' }
  | { page: 'delivery' }
  | { page: 'pos' }
  | { page: 'support'; view?: 'home' | 'new' | 'tickets' | 'detail'; reference?: string }
  | { page: 'help' }
  | { page: 'faq' }
  | { page: 'not-found' };

export type RiceCategory =
  | 'all'
  | 'miniket'
  | 'nazirshail'
  | 'basmati'
  | 'fiber'
  | 'black'
  | 'aromatic'
  | 'katari'
  | 'chinigura'
  | 'specialty'
  | 'khud';

export type PackWeight = number;

export type SortOption = 'featured' | 'price-asc' | 'price-desc' | 'fiber-desc' | 'rating-desc';

export type RefillCadence = 'one-time' | 'monthly' | '45-days';

export type PaymentMethod = 'cod' | 'bkash' | 'nagad';

export type DeliveryZone = 'saidpur' | 'nationwide' | 'dhaka';

export type DeliveryMethod = 'local_home' | 'store_pickup' | 'courier';

export type DeliveryStatus =
  | 'pending'
  | 'assigned'
  | 'accepted'
  | 'picked_up'
  | 'out_for_delivery'
  | 'ready_for_dispatch'
  | 'courier_booked'
  | 'handed_over'
  | 'in_transit'
  | 'delivered'
  | 'assignment_rejected'
  | 'delayed'
  | 'customer_unavailable'
  | 'address_incorrect'
  | 'failed'
  | 'returned'
  | 'cancelled';

export type OrderStatus =
  | 'pending'
  | 'confirmed'
  | 'processing'
  | 'packed'
  | 'ready_for_dispatch'
  | 'shipped'
  | 'out_for_delivery'
  | 'delivered'
  | 'cancelled'
  | 'failed_delivery'
  | 'returned'
  | 'refunded';

export type PaymentStatus = 'unpaid' | 'partial' | 'paid' | 'refunded';
export type FulfillmentStatus =
  | 'unfulfilled'
  | 'reserved'
  | 'packed'
  | 'dispatched'
  | 'delivered'
  | 'returned';

export interface PackOption {
  weightKg: PackWeight;
  priceBdt: number;
}

export interface ProductVariant {
  id: string;
  weightKg: number;
  label: string;
  sku: string;
  barcode?: string;
  purchasePriceBdt: number;
  sellingPriceBdt: number;
  wholesalePriceBdt: number;
  discountPriceBdt?: number;
  stockQty: number;
  reservedQty: number;
  lowStockThreshold: number;
}

export type ProductStatus = 'draft' | 'active' | 'archived';

export interface RiceProduct {
  id: string;
  slug: string;
  category: Exclude<RiceCategory, 'all'>;
  secondaryCategories?: Exclude<RiceCategory, 'all'>[];
  featuredRank: number;
  fiberScore: number;
  name: LocalizedText;
  tagline: LocalizedText;
  origin: LocalizedText;
  harvestSeason: LocalizedText;
  dietNote: LocalizedText;
  description: LocalizedText;
  grainType: LocalizedText;
  fiberLevel: LocalizedText;
  waterRatio: LocalizedText;
  soakTime: LocalizedText;
  cookTime: LocalizedText;
  bestFor: LocalizedText;
  cookingTip: LocalizedText;
  image: string;
  imagePositionClass?: string;
  defaultWeight: PackWeight;
  packs: PackOption[];
  inStock: boolean;
  stockSacks: number;
  // Phase 2 Core Commerce optional extensions (backward-compatible)
  sku?: string;
  barcode?: string;
  brand?: string;
  variety?: string;
  processingMethod?: string;
  packagingType?: string;
  qualityGrade?: string;
  supplierId?: string;
  millName?: string;
  status?: ProductStatus;
  purchasePriceBdt?: number;
  wholesalePriceBdt?: number;
  discountPriceBdt?: number;
  minWholesaleQty?: number;
  reservedSacks?: number;
  damagedSacks?: number;
  lowStockThreshold?: number;
  variants?: ProductVariant[];
  gallery?: string[];
  seoTitle?: string;
  seoDescription?: string;
  updatedAt?: string;
}

export interface ProductReview {
  id: string;
  productId: string;
  author: string;
  location: string;
  rating: number;
  comment: string;
  createdAt: string;
  verified: boolean;
}

export interface PromoCode {
  code: string;
  description: LocalizedText;
  type: 'percent' | 'fixed' | 'free-shipping';
  value: number;
  maxDiscountBdt?: number;
  minSubtotalBdt: number;
  categoryFilter?: Exclude<RiceCategory, 'all'>;
  active: boolean;
}

export interface SavedAddress {
  id: string;
  label: string;
  fullName: string;
  phone: string;
  zone: DeliveryZone;
  address: string;
  isDefault: boolean;
}

export interface CartItem {
  key: string;
  productId: string;
  weightKg: PackWeight;
  unitPriceBdt: number;
  quantity: number;
  cadence: RefillCadence;
}

export interface OrderTimelineEvent {
  id: string;
  status: OrderStatus;
  note: string;
  actor: string;
  createdAt: string;
}

export interface OrderReceipt {
  id: string;
  createdAt: string;
  status: OrderStatus;
  statusUpdatedAt: string;
  customerName: string;
  phone: string;
  zone: DeliveryZone;
  address: string;
  paymentMethod: PaymentMethod;
  walletNumber?: string;
  transactionId?: string;
  items: CartItem[];
  subtotalBdt: number;
  discountBdt: number;
  promoCode?: string;
  deliveryFeeBdt: number;
  totalBdt: number;
  estimatedDelivery: LocalizedText;
  // Phase 2 Core Commerce optional extensions
  paymentStatus?: PaymentStatus;
  fulfillmentStatus?: FulfillmentStatus;
  assignedStaff?: string;
  internalNotes?: string;
  source?: 'storefront' | 'manual_phone' | 'manual_whatsapp' | 'manual_shop' | 'wholesale_conversion';
  timeline?: OrderTimelineEvent[];
  inventoryReserved?: boolean;
  inventoryDeducted?: boolean;
  returnApproved?: boolean;
  idempotencyKey?: string;
  invoiceNumber?: string;
  // Phase 3 Delivery & Tracking extensions
  division?: string;
  district?: string;
  upazila?: string;
  ward?: string;
  landmark?: string;
  deliveryInstructions?: string;
  deliveryMethod?: DeliveryMethod;
  packageWeightKg?: number;
  trackingToken?: string;
  deliveryRuleSnapshot?: {
    zoneId: string;
    zoneName: string;
    courierCode?: string;
    baseFeeBdt: number;
    weightFeeBdt: number;
    finalFeeBdt: number;
    freeApplied: boolean;
  };
}

export interface WholesaleInquiry {
  id: string;
  createdAt: string;
  businessName: string;
  contactName: string;
  phone: string;
  city: string;
  productId: string;
  quantityKg: number;
  perKgQuoteBdt: number;
  estimatedTotalBdt: number;
  notes: string;
  status: 'new' | 'quoted' | 'approved';
}

export type InventoryMovementType =
  | 'purchase_in'
  | 'sales_out'
  | 'manual_adjustment'
  | 'reservation'
  | 'reservation_release'
  | 'customer_return'
  | 'supplier_return'
  | 'damaged'
  | 'warehouse_transfer';

export interface InventoryMovement {
  id: string;
  productId: string;
  variantId?: string;
  type: InventoryMovementType;
  quantity: number;
  previousStock: number;
  newStock: number;
  referenceId: string;
  reason: string;
  staffMember: string;
  createdAt: string;
}

export interface PriceHistoryEntry {
  id: string;
  productId: string;
  variantSku: string;
  field: 'purchase' | 'selling' | 'wholesale' | 'discount';
  oldPriceBdt: number;
  newPriceBdt: number;
  changedBy: string;
  createdAt: string;
}

export interface Supplier {
  id: string;
  name: string;
  millName: string;
  contactPerson: string;
  phone: string;
  address: string;
  suppliedProducts: string[];
  outstandingBalanceBdt: number;
  notes: string;
  createdAt: string;
}

export interface PurchaseOrderItem {
  productId: string;
  productName: string;
  quantitySacks: number;
  unitCostBdt: number;
  receivedSacks: number;
}

export interface PurchaseOrder {
  id: string;
  poNumber: string;
  supplierId: string;
  supplierName: string;
  items: PurchaseOrderItem[];
  transportCostBdt: number;
  totalCostBdt: number;
  paymentStatus: 'unpaid' | 'partial' | 'paid';
  batchRef: string;
  status: 'draft' | 'ordered' | 'received' | 'cancelled';
  receivedDate?: string;
  createdAt: string;
}

export type CustomerClassification =
  | 'new'
  | 'returning'
  | 'regular'
  | 'wholesale'
  | 'business'
  | 'inactive';

export interface CustomerRecord {
  id: string;
  name: string;
  phone: string;
  email: string;
  addresses: string[];
  classification: CustomerClassification;
  notes: string;
  marketingConsent: boolean;
  accountStatus: 'active' | 'blocked';
  createdAt: string;
}

export type QuotationStatus =
  | 'new'
  | 'reviewing'
  | 'quoted'
  | 'accepted'
  | 'converted'
  | 'rejected'
  | 'expired';

export interface WholesaleQuotation {
  id: string;
  quoteNumber: string;
  inquiryId?: string;
  businessName: string;
  contactName: string;
  phone: string;
  city: string;
  items: {
    productId: string;
    productName: string;
    weightKg: number;
    quantity: number;
    unitPriceBdt: number;
  }[];
  subtotalBdt: number;
  discountBdt: number;
  totalBdt: number;
  paymentTerms: string;
  validUntil: string;
  status: QuotationStatus;
  notes: string;
  convertedOrderId?: string;
  createdAt: string;
}

export interface AuditLogEntry {
  id: string;
  action: string;
  entity: string;
  entityId: string;
  summary: string;
  actor: string;
  createdAt: string;
}

// Phase 3: Delivery, Courier & Automation Types
export interface DeliveryZoneConfig {
  id: string;
  name: LocalizedText;
  division: string;
  district: string;
  upazila: string;
  pourashava: string;
  wards: string[];
  postalCodes: string[];
  isLocalHomeDelivery: boolean;
  storePickupEnabled: boolean;
  courierEnabled: boolean;
  active: boolean;
  baseFeeBdt: number;
  perKgFeeBdt: number;
  freeThresholdBdt: number;
  minOrderBdt: number;
  maxWeightKg: number;
  estimatedTime: LocalizedText;
  operatingHours: string;
  requiresManualConfirmation: boolean;
}

export interface DeliveryStaffMember {
  id: string;
  name: string;
  phone: string;
  pin: string;
  status: 'active' | 'inactive';
  assignedZoneIds: string[];
  vehicleType: 'bicycle' | 'motorbike' | 'van' | 'pickup';
  available: boolean;
  maxCapacity: number;
  completedCount: number;
  failedCount: number;
  outstandingCodBdt: number;
}

export type CourierCode = 'manual' | 'steadfast' | 'pathao' | 'redx' | 'paperfly' | 'sundarban';

export interface CourierProviderConfig {
  id: string;
  code: CourierCode;
  name: string;
  active: boolean;
  mode: 'manual' | 'api';
  baseFeeBdt: number;
  perKgFeeBdt: number;
  maxWeightKg: number;
  coverageNote: string;
}

export interface DeliveryEvent {
  id: string;
  status: DeliveryStatus;
  note: string;
  actor: string;
  createdAt: string;
}

export interface DeliveryProof {
  method: 'confirmation' | 'otp' | 'photo' | 'signature';
  recipientName: string;
  otpVerified?: boolean;
  photoUrl?: string;
  notes: string;
  recordedAt: string;
  recordedBy: string;
}

export interface DeliveryAssignment {
  id: string;
  orderId: string;
  method: DeliveryMethod;
  staffId?: string;
  staffName?: string;
  courierCode?: CourierCode;
  consignmentId?: string;
  trackingNumber?: string;
  trackingUrl?: string;
  status: DeliveryStatus;
  expectedCodBdt: number;
  collectedCodBdt: number;
  codSettled: boolean;
  proof?: DeliveryProof;
  events: DeliveryEvent[];
  createdAt: string;
  updatedAt: string;
}







export interface CodSettlement {
  id: string;
  staffId?: string;
  courierCode?: CourierCode;
  orderIds: string[];
  expectedBdt: number;
  collectedBdt: number;
  discrepancyBdt: number;
  reference: string;
  status: 'pending' | 'partial' | 'reconciled';
  recordedAt: string;
}

export type NotificationChannel = 'in_app' | 'telegram' | 'browser_push' | 'email' | 'whatsapp';

export type AutomationTrigger =
  | 'order_created'
  | 'order_confirmed'
  | 'payment_received'
  | 'order_packed'
  | 'delivery_assigned'
  | 'delivery_accepted'
  | 'out_for_delivery'
  | 'order_delivered'
  | 'delivery_failed'
  | 'order_cancelled'
  | 'low_inventory'
  | 'wholesale_inquiry'
  | 'cod_overdue';

export interface NotificationEvent {
  id: string;
  idempotencyKey: string;
  trigger: AutomationTrigger;
  channel: NotificationChannel;
  recipient: string;
  title: string;
  body: string;
  priority: 'low' | 'normal' | 'high';
  read: boolean;
  status: 'pending' | 'sent' | 'failed' | 'suppressed';
  attempts: number;
  error?: string;
  linkModule?: string;
  createdAt: string;
}

export interface NotificationTemplate {
  id: string;
  trigger: AutomationTrigger;
  name: string;
  titleEn: string;
  titleBn: string;
  bodyEn: string;
  bodyBn: string;
  active: boolean;
}

export interface AutomationRule {
  id: string;
  name: string;
  trigger: AutomationTrigger;
  conditionSummary: string;
  channel: NotificationChannel;
  templateId: string;
  delayMinutes: number;
  priority: 'low' | 'normal' | 'high';
  active: boolean;
  executionCount: number;
  lastRunAt?: string;
}

export interface NotificationUsageConfig {
  dailyLimit: number;
  monthlyLimit: number;
  paidChannelsEnabled: boolean;
  quietHoursEnabled: boolean;
  telegramChatId: string;
  telegramEnabled: boolean;
  browserPushEnabled: boolean;
  whatsappEnabled: boolean;
}

// Phase 4: Chal Bari Studio (Visual CMS, Pages, Theme, Media, SEO, Blog)
export type StudioSectionType =
  | 'announcement_bar'
  | 'hero_banner'
  | 'featured_products'
  | 'product_grid'
  | 'mill_rates'
  | 'trust_strip'
  | 'sourcing_story'
  | 'testimonials'
  | 'faq_accordion'
  | 'campaign_banner'
  | 'rich_text'
  | 'cta_banner'
  | 'contact_info';

export interface StudioSectionConfig {
  id: string;
  type: StudioSectionType;
  schemaVersion: number;
  name: string;
  locked: boolean;
  visible: { desktop: boolean; tablet: boolean; mobile: boolean };
  layout: {
    container: 'contained' | 'full';
    columns: 1 | 2 | 3 | 4;
    paddingY: 'sm' | 'md' | 'lg';
    align: 'left' | 'center';
  };
  design: {
    bgToken: 'canvas' | 'surface' | 'soft_green' | 'deep_green';
    textToken: 'ink' | 'white';
    radius: 'none' | 'sm' | 'md' | 'lg';
  };
  content: Record<string, string | boolean | number | LocalizedText>;
  globalBlockId?: string;
}

export type StudioPageStatus = 'draft' | 'in_review' | 'approved' | 'published' | 'archived';

export interface StudioSeoMeta {
  title: string;
  description: string;
  canonicalUrl: string;
  ogTitle: string;
  ogDescription: string;
  ogImage: string;
  noIndex: boolean;
}

export interface StudioPage {
  id: string;
  name: string;
  slug: string;
  pageType: 'system' | 'landing' | 'campaign' | 'policy' | 'blog_index';
  template: 'default' | 'full-width' | 'policy';
  status: StudioPageStatus;
  version: number;
  isSystemProtected: boolean;
  scheduledPublishAt?: string;
  author: string;
  createdAt: string;
  updatedAt: string;
  publishedAt?: string;
  seo: StudioSeoMeta;
  sections: StudioSectionConfig[];
  publishedSections?: StudioSectionConfig[];
}

export interface StudioRevision {
  id: string;
  pageId: string;
  version: number;
  snapshotSections: StudioSectionConfig[];
  schemaVersion: number;
  author: string;
  changeNote: string;
  status: StudioPageStatus;
  createdAt: string;
}

export interface StudioGlobalBlock {
  id: string;
  name: string;
  section: StudioSectionConfig;
  updatedAt: string;
}

export interface StudioThemeSettings {
  primaryColor: string;
  primaryHover: string;
  backgroundColor: string;
  surfaceColor: string;
  textColor: string;
  accentColor: string;
  borderRadiusPx: number;
  containerMaxWidthPx: number;
  headingFont: string;
  bodyFont: string;
}

export interface StudioMediaAsset {
  id: string;
  filename: string;
  url: string;
  mimeType: string;
  sizeBytes: number;
  width?: number;
  height?: number;
  folder: string;
  tags: string[];
  altEn: string;
  altBn: string;
  uploadedBy: string;
  createdAt: string;
}

export interface StudioRedirect {
  id: string;
  fromPath: string;
  toPath: string;
  permanent: boolean;
  active: boolean;
  createdAt: string;
}

export interface StudioCampaign {
  id: string;
  name: string;
  bannerText: LocalizedText;
  ctaLabel: LocalizedText;
  targetPath: string;
  couponCode?: string;
  startAt: string;
  endAt: string;
  active: boolean;
}

export interface StudioBlogPost {
  id: string;
  title: LocalizedText;
  slug: string;
  category: string;
  tags: string[];
  excerpt: LocalizedText;
  body: LocalizedText;
  featuredImage: string;
  author: string;
  status: 'draft' | 'published';
  readingTimeMin: number;
  publishedAt?: string;
  createdAt: string;
}

export interface BusinessSettings {
  businessName: LocalizedText;
  phone: string;
  whatsapp: string;
  email: string;
  address: LocalizedText;
  operatingHours: LocalizedText;
  currency: 'BDT';
  timezone: 'Asia/Dhaka';
  facebookUrl: string;
  instagramUrl: string;
}

// Phase 5: Finance, Double-Entry Accounting & Business Intelligence
export type AccountType = 'asset' | 'liability' | 'equity' | 'revenue' | 'cogs' | 'expense';

export interface ChartAccount {
  id: string;
  code: string;
  name: string;
  type: AccountType;
  isSystem: boolean;
  active: boolean;
}

export interface JournalLine {
  accountId: string;
  debitBdt: number;
  creditBdt: number;
  memo?: string;
}

export type JournalStatus = 'draft' | 'pending_approval' | 'posted' | 'reversed';

export interface JournalEntry {
  id: string;
  journalNumber: string;
  date: string; // YYYY-MM-DD (Asia/Dhaka)
  periodId: string;
  referenceType:
    | 'opening_balance'
    | 'sale_recognition'
    | 'customer_payment'
    | 'customer_advance'
    | 'purchase_receipt'
    | 'supplier_payment'
    | 'expense'
    | 'cod_collection'
    | 'cod_settlement'
    | 'account_transfer'
    | 'refund'
    | 'manual'
    | 'reversal';
  referenceKey: string; // unique idempotency key
  description: string;
  lines: JournalLine[];
  status: JournalStatus;
  createdBy: string;
  approvedBy?: string;
  reversedByEntryId?: string;
  createdAt: string;
}

export interface AccountingPeriod {
  id: string;
  name: string; // e.g. '2026-12'
  startDate: string;
  endDate: string;
  status: 'open' | 'closed';
  closedBy?: string;
  closedAt?: string;
}

export interface FinancialAccount {
  id: string;
  name: string;
  kind: 'cash' | 'petty_cash' | 'bank' | 'bkash' | 'nagad' | 'courier_settlement';
  linkedChartAccountId: string;
  openingBalanceBdt: number;
  reconciledBalanceBdt: number;
  lastReconciledAt?: string;
}

export interface ExpenseRecord {
  id: string;
  category: string;
  amountBdt: number;
  date: string;
  paidFromAccountId: string;
  payee: string;
  description: string;
  recurring: boolean;
  status: 'pending' | 'approved' | 'rejected';
  journalEntryId?: string;
  createdBy: string;
  createdAt: string;
}

export interface BudgetItem {
  id: string;
  category: string;
  period: string; // YYYY-MM
  plannedBdt: number;
  alertThresholdPct: number;
}

export interface TaxRuleConfig {
  id: string;
  name: string;
  tinNumber: string;
  binNumber: string;
  tradeLicense: string;
  ratePct: number;
  inclusive: boolean;
  exemptBasicRice: boolean;
  active: boolean;
}

export interface InventoryCostLayer {
  productId: string;
  totalUnits: number;
  totalCostBdt: number;
  weightedAvgCostBdt: number;
  updatedAt: string;
}

// Phase 8: Point of Sale (POS) & Physical Shop Management
export type RiceUnit = 'g' | 'kg' | 'bag' | 'sack' | 'ton';

export interface PosRegister {
  id: string;
  name: string;
  location: string;
  status: 'active' | 'inactive';
  currentShiftId?: string;
}

export interface PosDevice {
  id: string;
  name: string;
  registerId: string;
  status: 'authorized' | 'revoked';
  lastActiveAt: string;
}

export interface PosShift {
  id: string;
  registerId: string;
  registerName: string;
  cashierName: string;
  status: 'open' | 'closed' | 'reconciled';
  openingCashBdt: number;
  cashSalesBdt: number;
  digitalSalesBdt: number;
  creditSalesBdt: number;
  refundsBdt: number;
  cashInBdt: number;
  cashOutBdt: number;
  expectedCashBdt: number;
  actualCashBdt?: number;
  discrepancyBdt?: number;
  notes?: string;
  openedAt: string;
  closedAt?: string;
}

export interface PosCashMovement {
  id: string;
  shiftId: string;
  registerId: string;
  type: 'deposit' | 'withdrawal' | 'petty_cash' | 'treasury_transfer';
  amountBdt: number;
  reason: string;
  actor: string;
  createdAt: string;
}

export interface PosCartLine {
  key: string;
  productId: string;
  name: LocalizedText;
  sku: string;
  unit: RiceUnit;
  weightKgPerUnit: number;
  quantity: number;
  unitPriceBdt: number;
  discountBdt: number;
  isLoose?: boolean;
}

export interface PosHeldTransaction {
  id: string;
  reference: string;
  customerName: string;
  lines: PosCartLine[];
  notes: string;
  cashierName: string;
  heldAt: string;
}

export interface PosPaymentSplit {
  method: 'cash' | 'bkash' | 'nagad' | 'bank' | 'credit';
  amountBdt: number;
  reference?: string;
}

export interface LooseRiceStock {
  productId: string;
  productName: LocalizedText;
  availableGrams: number;
  costPerKgBdt: number;
  sellingPerKgBdt: number;
  batchRef: string;
  updatedAt: string;
}

export interface InventoryTransformation {
  id: string;
  sourceProductId: string;
  sacksOpened: number;
  inputWeightKg: number;
  outputWeightKg: number;
  wastageKg: number;
  batchRef: string;
  actor: string;
  createdAt: string;
}

export interface ToastMessage {
  id: number;
  text: string;
  actionLabel?: string;
  onAction?: () => void;
}

export interface CustomerUser {
  id: string;
  fullName: string;
  phone: string;
  email: string;
  password: string;
  zone: DeliveryZone;
  createdAt: string;
}

export interface CmsFeaturedPick {
  category: RiceCategory;
  name: LocalizedText;
  sackPriceBdt: number;
}

export interface CmsTrustItem {
  label: LocalizedText;
  detail: LocalizedText;
}

export interface CmsSourcingStep {
  index: string;
  title: LocalizedText;
  desc: LocalizedText;
}

export interface CmsTestimonial {
  quote: LocalizedText;
  author: LocalizedText;
  meta: LocalizedText;
}

export interface CmsHowToStep {
  title: LocalizedText;
  desc: LocalizedText;
}

export interface SiteCmsContent {
  brand: LocalizedText;
  announcement: {
    enabled: boolean;
    text: LocalizedText;
  };
  nav: {
    home: LocalizedText;
    allProducts: LocalizedText;
    wholesale: LocalizedText;
    howToOrder: LocalizedText;
    contact: LocalizedText;
  };
  hero: {
    kicker: LocalizedText;
    title: LocalizedText;
    subtitle: LocalizedText;
    primaryCta: LocalizedText;
    secondaryCta: LocalizedText;
    image: string;
    millRatesTitle: LocalizedText;
    featuredPicks: CmsFeaturedPick[];
    trustStrip: CmsTrustItem[];
  };
  catalog: {
    heading: LocalizedText;
    subline: LocalizedText;
    searchPlaceholder: LocalizedText;
  };
  sourcing: {
    eyebrow: LocalizedText;
    heading: LocalizedText;
    steps: CmsSourcingStep[];
    testimonials: CmsTestimonial[];
  };
  wholesale: {
    eyebrow: LocalizedText;
    heading: LocalizedText;
    subtitle: LocalizedText;
  };
  howToOrder: {
    eyebrow: LocalizedText;
    heading: LocalizedText;
    subtitle: LocalizedText;
    steps: CmsHowToStep[];
  };
  contact: {
    eyebrow: LocalizedText;
    heading: LocalizedText;
    phone: LocalizedText;
    hours: LocalizedText;
    coverage: LocalizedText;
    email: string;
  };
  footer: {
    tagline: LocalizedText;
    hours: LocalizedText;
    support: LocalizedText;
    copyright: LocalizedText;
    promoHint: LocalizedText;
  };
}

// Phase 7.1: Centralized Notification & WhatsApp Automation Hub
export type HubEventCategory =
  | 'orders'
  | 'delivery'
  | 'finance'
  | 'auth_security'
  | 'customer_activity'
  | 'inventory'
  | 'wholesale'
  | 'system'
  | 'reports'
  | 'support'
  | 'marketing'
  | 'loyalty'
  | 'supply_chain';

export type HubEventName =
  // Orders
  | 'order.created'
  | 'order.confirmed'
  | 'order.cancelled'
  | 'order.updated'
  | 'order.completed'
  | 'order.refunded'
  // Delivery
  | 'delivery.assigned'
  | 'delivery.packed'
  | 'delivery.dispatched'
  | 'delivery.out_for_delivery'
  | 'delivery.completed'
  | 'delivery.failed'
  | 'delivery.returned'
  | 'courier.tracking_updated'
  // Finance
  | 'payment.received'
  | 'payment.failed'
  | 'expense.recorded'
  | 'expense.approved'
  | 'supplier.payment_completed'
  | 'cod.collected'
  | 'cod.settled'
  | 'cod.discrepancy_detected'
  // Authentication & Security
  | 'auth.admin_login'
  | 'auth.staff_login'
  | 'auth.customer_login'
  | 'auth.login_failed'
  | 'auth.suspicious_login'
  | 'auth.password_changed'
  | 'auth.session_revoked'
  | 'security.permission_changed'
  // Customer Activity
  | 'customer.registered'
  | 'customer.login_succeeded'
  | 'customer.logout'
  | 'customer.profile_updated'
  | 'customer.returned'
  | 'customer.feedback_submitted'
  | 'session.started'
  | 'product.viewed'
  | 'category.viewed'
  | 'product.searched'
  | 'cart.item_added'
  | 'cart.item_removed'
  | 'cart.updated'
  | 'cart.abandoned'
  | 'checkout.started'
  | 'checkout.completed'
  // Inventory
  | 'inventory.low_stock'
  | 'inventory.out_of_stock'
  | 'inventory.stock_received'
  | 'inventory.adjusted'
  | 'inventory.damaged'
  // Wholesale
  | 'wholesale.request_created'
  | 'wholesale.quote_created'
  | 'wholesale.quote_accepted'
  | 'wholesale.order_confirmed'
  // System
  | 'system.error'
  | 'system.service_unavailable'
  | 'backup.completed'
  | 'backup.failed'
  | 'integration.failed'
  | 'automation.failed'
  // Reports
  | 'report.daily'
  | 'report.weekly'
  | 'report.monthly'
  // Support (Phase 7.3)
  | 'support.ticket_created'
  | 'support.ticket_assigned'
  | 'support.ticket_reassigned'
  | 'support.customer_replied'
  | 'support.staff_replied'
  | 'support.priority_changed'
  | 'support.status_changed'
  | 'support.response_overdue'
  | 'support.resolution_overdue'
  | 'support.ticket_escalated'
  | 'support.ticket_resolved'
  | 'support.ticket_closed'
  | 'support.ticket_reopened'
  | 'support.feedback_received'
  | 'support.quality_issue_reported'
  | 'support.refund_requested'
  // Marketing (Phase 7.4)
  | 'campaign.created'
  | 'campaign.approved'
  | 'campaign.scheduled'
  | 'campaign.started'
  | 'campaign.paused'
  | 'campaign.completed'
  | 'campaign.budget_threshold_reached'
  | 'coupon.created'
  | 'coupon.redeemed'
  | 'coupon.expired'
  | 'discount.activated'
  | 'discount.expired'
  | 'cart.recovered'
  | 'customer.segment_entered'
  | 'customer.repeat_purchase_due'
  | 'product.restocked'
  | 'product.price_dropped'
  | 'referral.completed'
  | 'marketing.report_generated'
  // Loyalty & Retention (Phase 9)
  | 'loyalty.points_pending'
  | 'loyalty.points_earned'
  | 'loyalty.points_redeemed'
  | 'loyalty.points_reversed'
  | 'loyalty.points_expired'
  | 'loyalty.tier_upgraded'
  | 'loyalty.tier_downgraded'
  | 'loyalty.reward_claimed'
  | 'loyalty.manual_adjusted'
  | 'referral.created'
  | 'referral.rejected'
  | 'reorder.reminder_due'
  | 'rice_plan.subscribed'
  | 'rice_plan.reminder_sent'
  // Supply Chain & Multi-Location (Phase 10)
  | 'location.created'
  | 'location.disabled'
  | 'inventory.discrepancy_detected'
  | 'transfer.requested'
  | 'transfer.approved'
  | 'transfer.dispatched'
  | 'transfer.received'
  | 'transfer.delayed'
  | 'transfer.discrepancy_detected'
  | 'purchase.requested'
  | 'purchase.approved'
  | 'purchase.received'
  | 'supplier.delivery_delayed'
  | 'quality.inspection_failed'
  | 'quality.batch_quarantined'
  | 'replenishment.recommended';

export type HubEventSeverity = 'info' | 'low' | 'medium' | 'high' | 'critical';
export type DataSensitivity = 'public' | 'internal' | 'confidential' | 'restricted';

export type ProviderType =
  | 'in_app'
  | 'telegram'
  | 'email'
  | 'web_push'
  | 'whatsapp_cloud'
  | 'whatsapp_groups'
  | 'external_gateway';

export interface ProviderCapability {
  supportsText: boolean;
  supportsAttachments: boolean;
  supportsGroupRouting: boolean;
  supportsDeliveryReceipts: boolean;
  requiresTemplateApproval: boolean;
  isPaid: boolean;
  estimatedCostPerMsgBdt: number;
}

export interface NotificationProviderConfig {
  id: ProviderType;
  displayName: string;
  enabled: boolean;
  configured: boolean;
  serverSecretConfigured: boolean;
  approvalVerified: boolean;
  status: 'connected' | 'disabled' | 'misconfigured' | 'error';
  lastTestedAt?: string;
  lastError?: string;
  dailyLimit: number;
  monthlyLimit: number;
  notes: string;
  capabilities: ProviderCapability;
}

export type DestinationType =
  | 'in_app_feed'
  | 'telegram_chat'
  | 'telegram_group'
  | 'email_list'
  | 'web_push_topic'
  | 'whatsapp_recipient'
  | 'whatsapp_group'
  | 'webhook';

export interface NotificationDestination {
  id: string;
  displayName: string;
  description: string;
  segment:
    | 'Orders'
    | 'Delivery'
    | 'Finance'
    | 'Daily Reports'
    | 'Security'
    | 'Customer Activity'
    | 'Inventory'
    | 'Wholesale'
    | 'System Alerts'
    | 'Management';
  provider: ProviderType;
  destinationType: DestinationType;
  externalIdentifier: string;
  authorizedRoles: string[];
  sensitivity: DataSensitivity;
  enabled: boolean;
  priority: 'low' | 'normal' | 'high' | 'critical';
  quietHoursStart?: string; // e.g. '23:00'
  quietHoursEnd?: string;   // e.g. '07:00'
  rateLimitPerHour: number;
  fallbackDestinationId?: string;
  connectionStatus: 'ready' | 'unconfigured' | 'disabled' | 'error';
  lastSuccessfulDeliveryAt?: string;
  lastError?: string;
}

export type RuleConditionField =
  | 'order.total'
  | 'order.status'
  | 'delivery.method'
  | 'delivery.zone'
  | 'payment.method'
  | 'payment.status'
  | 'customer.type'
  | 'user.role'
  | 'inventory.available_quantity'
  | 'event.severity'
  | 'event.hour_dhaka'
  | 'sales.channel';

export type RuleConditionOperator =
  | 'eq'
  | 'neq'
  | 'gt'
  | 'gte'
  | 'lt'
  | 'lte'
  | 'contains'
  | 'in';

export interface RuleCondition {
  id: string;
  field: RuleConditionField;
  operator: RuleConditionOperator;
  value: string;
}

export type RuleDeliveryMode =
  | 'instant'
  | 'delayed'
  | 'hourly_digest'
  | 'daily_digest'
  | 'weekly_digest'
  | 'monthly_digest'
  | 'threshold_based';

export interface HubAutomationRule {
  id: string;
  name: string;
  description: string;
  triggerEvent: HubEventName;
  conditionLogic: 'AND' | 'OR';
  conditions: RuleCondition[];
  destinationIds: string[];
  templateId: string;
  priority: 'low' | 'normal' | 'high' | 'critical';
  deliveryMode: RuleDeliveryMode;
  delayMinutes: number;
  scheduleCron?: string;
  maxRetries: number;
  cooldownMinutes: number;
  enabled: boolean;
  executionCount: number;
  lastRunAt?: string;
  createdAt: string;
  updatedAt: string;
}







export interface HubTemplateVersion {
  version: number;
  bodyEn: string;
  bodyBn: string;
  updatedBy: string;
  updatedAt: string;
  changeNote: string;
}

export interface HubTemplate {
  id: string;
  name: string;
  eventCategory: HubEventCategory;
  format: 'plain_text' | 'markdown_telegram' | 'html_email' | 'whatsapp_approved';
  titleEn: string;
  titleBn: string;
  bodyEn: string;
  bodyBn: string;
  approvedForWhatsApp: boolean;
  whatsappTemplateName?: string;
  active: boolean;
  version: number;
  versions: HubTemplateVersion[];
}

export interface BusinessEventRecord {
  id: string;
  eventVersion: string;
  eventName: HubEventName;
  category: HubEventCategory;
  severity: HubEventSeverity;
  sensitivity: DataSensitivity;
  idempotencyKey: string;
  actor: string;
  actorRole?: string;
  sourceModule: string;
  payload: Record<string, string | number | boolean | undefined>;
  createdAt: string;
}

export interface OutboxEntry {
  id: string;
  eventId: string;
  eventName: HubEventName;
  status: 'pending' | 'processed' | 'skipped' | 'failed';
  createdAt: string;
  processedAt?: string;
  error?: string;
}

export type NotificationJobStatus =
  | 'pending'
  | 'processing'
  | 'submitted'
  | 'delivered'
  | 'failed'
  | 'retry_scheduled'
  | 'cancelled'
  | 'skipped'
  | 'dead_letter';

export interface NotificationAttempt {
  attemptNumber: number;
  provider: ProviderType;
  status: NotificationJobStatus;
  providerMessageId?: string;
  error?: string;
  attemptedAt: string;
}

export interface NotificationJob {
  id: string;
  outboxId: string;
  eventId: string;
  eventName: HubEventName;
  ruleId: string;
  destinationId: string;
  provider: ProviderType;
  idempotencyKey: string;
  priority: 'low' | 'normal' | 'high' | 'critical';
  status: NotificationJobStatus;
  title: string;
  body: string;
  dashboardLink: string;
  attempts: number;
  maxRetries: number;
  nextRetryAt?: string;
  lockedUntil?: string;
  providerMessageId?: string;
  estimatedCostBdt: number;
  lastError?: string;
  attemptHistory: NotificationAttempt[];
  createdAt: string;
  updatedAt: string;
}







export interface NotificationDeadLetter {
  id: string;
  jobId: string;
  eventName: HubEventName;
  destinationId: string;
  provider: ProviderType;
  payloadSummary: string;
  finalError: string;
  attempts: number;
  failedAt: string;
  replayedAt?: string;
}

export interface ScheduledReportConfig {
  id: string;
  name: string;
  cadence: 'daily' | 'weekly' | 'monthly';
  timeDhaka: string; // e.g. '22:00'
  dayOfWeek?: number; // 0-6
  dayOfMonth?: number; // 1-28
  destinationId: string;
  enabled: boolean;
  lastExecutedAt?: string;
  lastRunKey?: string;
}

export interface ReportExecutionRecord {
  id: string;
  reportId: string;
  cadence: 'daily' | 'weekly' | 'monthly';
  runKey: string;
  periodLabel: string;
  metrics: Record<string, number | string>;
  dashboardLink: string;
  status: 'completed' | 'failed';
  executedAt: string;
}

export interface CustomerActivityEvent {
  id: string;
  eventName:
    | 'customer.registered'
    | 'customer.login_succeeded'
    | 'customer.logout'
    | 'customer.profile_updated'
    | 'customer.returned'
    | 'customer.feedback_submitted'
    | 'session.started'
    | 'product.viewed'
    | 'category.viewed'
    | 'product.searched'
    | 'cart.item_added'
    | 'cart.item_removed'
    | 'cart.updated'
    | 'cart.abandoned'
    | 'checkout.started'
    | 'checkout.completed';
  sessionHash: string;
  customerId?: string;
  pagePath?: string;
  productId?: string;
  categoryId?: string;
  searchTerm?: string;
  searchResultCount?: number;
  amountBdt?: number;
  deviceCategory?: 'mobile' | 'desktop' | 'tablet';
  referringChannel?: 'direct' | 'facebook' | 'instagram' | 'google' | 'whatsapp' | 'referral' | 'email' | 'campaign';
  utmSource?: string;
  utmMedium?: string;
  utmCampaign?: string;
  language?: Lang;
  sessionDurationSec?: number;
  consentGranted: boolean;
  createdAt: string;
}

export interface AutomationCostConfig {
  dailyMessageLimit: number;
  monthlyMessageLimit: number;
  monthlyBudgetBdt: number;
  paidProvidersApproved: boolean;
  quietHoursEnabled: boolean;
  quietHoursStart: string;
  quietHoursEnd: string;
  retentionDays: number;
  aggregateCustomerActivity: boolean;
}

// Global Website Settings, Branding & Social Media Management
export type WebsiteOperationMode =
  | 'public'
  | 'coming_soon'
  | 'maintenance'
  | 'checkout_disabled'
  | 'catalog_only';

export type BrandAssetSlot =
  | 'primary_logo'
  | 'bengali_logo'
  | 'english_logo'
  | 'header_logo'
  | 'footer_logo'
  | 'light_mode_logo'
  | 'dark_mode_logo'
  | 'mobile_logo'
  | 'icon_only_logo'
  | 'admin_logo'
  | 'invoice_logo'
  | 'email_logo'
  | 'favicon'
  | 'apple_touch_icon'
  | 'pwa_icon_192'
  | 'pwa_icon_512'
  | 'og_default_image';

export interface BrandAssetRecord {
  slot: BrandAssetSlot;
  url: string;
  mimeType: 'image/png' | 'image/webp' | 'image/x-icon' | 'image/svg+xml' | 'image/jpeg';
  widthPx?: number;
  heightPx?: number;
  transparentBg: boolean;
  version: number;
  updatedAt: string;
}

export type SocialPlatform =
  | 'facebook'
  | 'instagram'
  | 'whatsapp'
  | 'messenger'
  | 'youtube'
  | 'tiktok'
  | 'twitter'
  | 'linkedin'
  | 'threads'
  | 'telegram'
  | 'pinterest'
  | 'google_business'
  | 'custom';

export interface SocialLinkRecord {
  id: string;
  platform: SocialPlatform;
  displayName: string;
  profileUrl: string;
  username: string;
  displayOrder: number;
  enabled: boolean;
  openInNewTab: boolean;
  showInHeader: boolean;
  showInFooter: boolean;
  showInContact: boolean;
  showInMobile: boolean;
  showFloatingButton: boolean;
}

export interface WhatsAppContactConfig {
  businessNumber: string;
  countryCode: string;
  defaultMessageBn: string;
  defaultMessageEn: string;
  supportAvailability: LocalizedText;
  showFloatingButton: boolean;
  showOnProductPage: boolean;
  showOnWholesalePage: boolean;
  showOnContactPage: boolean;
  showOnOrderPage: boolean;
}

export interface DailyBusinessHours {
  dayIndex: 0 | 1 | 2 | 3 | 4 | 5 | 6; // 0=Sunday .. 6=Saturday
  dayName: string;
  closed: boolean;
  openTime: string; // HH:mm
  closeTime: string; // HH:mm
  secondOpenTime?: string;
  secondCloseTime?: string;
}

export interface SpecialBusinessHours {
  id: string;
  dateStr: string; // YYYY-MM-DD
  label: string;
  closed: boolean;
  openTime?: string;
  closeTime?: string;
}

export interface WebsiteContactSettings {
  primaryPhone: string;
  secondaryPhone: string;
  supportPhone: string;
  wholesalePhone: string;
  whatsappPhone: string;
  businessEmail: string;
  supportEmail: string;
  salesEmail: string;
  wholesaleEmail: string;
  accountsEmail: string;
  addressBn: string;
  addressEn: string;
  googleMapsUrl: string;
  mapCoordinates: string;
  supportInstructions: LocalizedText;
}

export interface GlobalSeoSettings {
  defaultTitle: LocalizedText;
  titleSuffix: string;
  titleSeparator: string;
  defaultDescription: LocalizedText;
  canonicalUrl: string;
  ogTitle: LocalizedText;
  ogDescription: LocalizedText;
  ogImageUrl: string;
  twitterCard: 'summary' | 'summary_large_image';
  googleVerificationToken: string;
  bingVerificationToken: string;
  allowIndexing: boolean;
  sitemapEnabled: boolean;
  robotsTxtCustom: string;
}

export interface AnalyticsIntegrationConfig {
  ga4MeasurementId: string;
  ga4Enabled: boolean;
  gtmContainerId: string;
  gtmEnabled: boolean;
  metaPixelId: string;
  metaPixelEnabled: boolean;
  cloudflareToken: string;
  cloudflareEnabled: boolean;
  clarityProjectId: string;
  clarityEnabled: boolean;
  consentRequired: boolean;
  lastVerifiedAt?: string;
}

export interface BrandIdentitySettings {
  primaryColor: string;
  secondaryColor: string;
  accentColor: string;
  backgroundColor: string;
  surfaceColor: string;
  primaryTextColor: string;
  secondaryTextColor: string;
  linkColor: string;
  buttonBgColor: string;
  buttonTextColor: string;
  borderColor: string;
  borderRadiusPx: number;
  bengaliFont: string;
  englishFont: string;
}

export interface HeaderConfigSettings {
  logoWidthPx: number;
  logoHeightPx: number;
  showAnnouncementBar: boolean;
  showSearchButton: boolean;
  showCartButton: boolean;
  showAccountButton: boolean;
  showLanguageSelector: boolean;
  showThemeSelector: boolean;
  showContactButton: boolean;
  showSocialIcons: boolean;
  stickyHeader: boolean;
  showMobileNav: boolean;
}

export interface FooterConfigSettings {
  brandDescription: LocalizedText;
  showQuickLinks: boolean;
  showCategories: boolean;
  showContactInfo: boolean;
  showBusinessHours: boolean;
  showSocialIcons: boolean;
  supportedPaymentMethods: ('cod' | 'bkash' | 'nagad')[];
  deliverySummary: LocalizedText;
  showLegalLinks: boolean;
  copyrightText: LocalizedText;
  autoCopyrightYear: boolean;
  developerCredit: string;
  showNewsletter: boolean;
}

export interface WebsiteAnnouncementConfig {
  enabled: boolean;
  text: LocalizedText;
  bgColor: string;
  textColor: string;
  actionUrl: string;
  startDate: string;
  endDate: string;
  location: 'top_bar' | 'hero_banner' | 'checkout';
  dismissible: boolean;
}

export interface WebsiteSettingsState {
  version: number;
  general: {
    websiteNameBn: string;
    websiteNameEn: string;
    browserTabTitle: string;
    titleSuffix: string;
    slogan: LocalizedText;
    tagline: LocalizedText;
    description: LocalizedText;
    primaryUrl: string;
    businessName: LocalizedText;
    defaultLanguage: Lang;
    defaultCurrency: 'BDT';
    timezone: 'Asia/Dhaka';
    dateFormat: 'DD/MM/YYYY' | 'YYYY-MM-DD' | 'DD MMM YYYY';
    timeFormat: '12h' | '24h';
    defaultTheme: 'light' | 'dark' | 'system';
    operationMode: WebsiteOperationMode;
  };
  branding: BrandIdentitySettings;
  assets: Partial<Record<BrandAssetSlot, BrandAssetRecord>>;
  seo: GlobalSeoSettings;
  socialLinks: SocialLinkRecord[];
  whatsappContact: WhatsAppContactConfig;
  contact: WebsiteContactSettings;
  businessHours: {
    weekly: DailyBusinessHours[];
    special: SpecialBusinessHours[];
    deliveryHours: LocalizedText;
    supportHours: LocalizedText;
    orderCutoffTime: string; // HH:mm
  };
  deliveryPolicy: {
    localDeliveryEnabled: boolean;
    localAreaLabel: LocalizedText;
    nationwideCourierEnabled: boolean;
    minOrderBdt: number;
    freeDeliveryThresholdBdt: number;
    maxPackageWeightKg: number;
    estimatedDeliveryText: LocalizedText;
    deliveryContactPhone: string;
  };
  header: HeaderConfigSettings;
  footer: FooterConfigSettings;
  announcement: WebsiteAnnouncementConfig;
  analytics: AnalyticsIntegrationConfig;
  maintenance: {
    title: LocalizedText;
    description: LocalizedText;
    imageUrl: string;
    estimatedReopenTime: string;
  };
  legal: {
    privacyPolicySummary: LocalizedText;
    termsSummary: LocalizedText;
    returnPolicySummary: LocalizedText;
  };
  updatedAt: string;
  updatedBy: string;
}

export interface SettingsRevisionRecord {
  id: string;
  version: number;
  snapshot: WebsiteSettingsState;
  changeNote: string;
  publishedBy: string;
  publishedAt: string;
}

export interface WebsiteSettingsBundle {
  draft: WebsiteSettingsState;
  published: WebsiteSettingsState;
  revisions: SettingsRevisionRecord[];
}

export interface PublicWebsiteSettings {
  websiteNameBn: string;
  websiteNameEn: string;
  titleSuffix: string;
  primaryUrl: string;
  operationMode: WebsiteOperationMode;
  branding: BrandIdentitySettings;
  assets: Partial<Record<BrandAssetSlot, BrandAssetRecord>>;
  seo: Omit<GlobalSeoSettings, 'googleVerificationToken' | 'bingVerificationToken' | 'robotsTxtCustom'>;
  socialLinks: SocialLinkRecord[];
  whatsappContact: WhatsAppContactConfig;
  contact: WebsiteContactSettings;
  businessHours: WebsiteSettingsState['businessHours'];
  deliveryPolicy: WebsiteSettingsState['deliveryPolicy'];
  header: HeaderConfigSettings;
  footer: FooterConfigSettings;
  announcement: WebsiteAnnouncementConfig;
  maintenance: WebsiteSettingsState['maintenance'];
  legal: WebsiteSettingsState['legal'];
}

// Phase 7.2: Customer Intelligence, CRM & Activity Analytics
export type CustomerSegmentId =
  | 'new_customers'
  | 'returning_customers'
  | 'active_customers'
  | 'inactive_customers'
  | 'frequent_buyers'
  | 'high_value_customers'
  | 'wholesale_customers'
  | 'retail_customers'
  | 'outstanding_balance'
  | 'abandoned_carts'
  | 'category_interest';

export interface CustomerRfmScore {
  recencyDays: number;
  frequencyCount: number;
  monetaryBdt: number;
  rScore: 1 | 2 | 3 | 4 | 5;
  fScore: 1 | 2 | 3 | 4 | 5;
  mScore: 1 | 2 | 3 | 4 | 5;
  totalScore: number;
  rfmLabel: 'Champions' | 'Loyal' | 'Potential Loyalist' | 'At Risk' | 'New' | 'Inactive';
  explanation: string;
}

export interface CustomerSegmentationThresholds {
  activeWithinDays: number;
  inactiveAfterDays: number;
  frequentMinOrders: number;
  highValueMinBdt: number;
  abandonedCartMinutes: number;
}

export interface EnrichedCustomerProfile extends CustomerRecord {
  tags: string[];
  totalOrders: number;
  completedOrders: number;
  cancelledOrders: number;
  lifetimeValueBdt: number;
  refundedBdt: number;
  outstandingBalanceBdt: number;
  averageOrderValueBdt: number;
  preferredDeliveryMethod: string;
  lastPurchaseAt?: string;
  lastActivityAt?: string;
  interestedCategories: string[];
  segments: CustomerSegmentId[];
  rfm: CustomerRfmScore;
}

export interface AbandonedCartRecord {
  id: string;
  sessionHash: string;
  customerId?: string;
  customerName?: string;
  productIds: string[];
  estimatedValueBdt: number;
  lastActivityAt: string;
  abandonedAt: string;
  recoveryStatus: 'detected' | 'eligible_with_consent' | 'recovered' | 'suppressed_no_consent';
  marketingConsent: boolean;
}

export interface CustomerFeedbackRecord {
  id: string;
  orderId?: string;
  customerName: string;
  category: 'product' | 'delivery' | 'service';
  rating: 1 | 2 | 3 | 4 | 5;
  complaintCategory?: string;
  comment: string;
  internalResolutionNotes: string;
  resolutionStatus: 'open' | 'in_review' | 'resolved';
  moderationStatus: 'pending' | 'approved' | 'rejected';
  createdAt: string;
}

export interface RiceReorderReminderRule {
  id: string;
  productId: string;
  packWeightKg: number;
  intervalDays: number;
  maxRemindersPerCustomer: number;
  outboundApproved: boolean;
  requireMarketingConsent: boolean;
  enabled: boolean;
}

export interface CustomerPrivacyConfig {
  rawAnonymousRetentionDays: number;
  aggregatedRollupMonths: number;
  allowAuthenticatedTracking: boolean;
  requireConsentForMarketingRecovery: boolean;
  maskPhoneInDirectoryForNonOwners: boolean;
}

// Phase 7.3: Customer Support, Unified Inbox & Ticket Management
export type SupportChannel =
  | 'website_form'
  | 'customer_portal'
  | 'live_chat'
  | 'email'
  | 'whatsapp_business'
  | 'messenger'
  | 'instagram'
  | 'telephone'
  | 'manual_ticket';

export type SupportDepartmentId =
  | 'customer_service'
  | 'sales'
  | 'delivery'
  | 'finance'
  | 'product_quality'
  | 'wholesale'
  | 'technical_support'
  | 'management';

export interface SupportDepartment {
  id: SupportDepartmentId;
  name: string;
  description: string;
  assignedStaff: string[];
  supportedCategoryGroups: SupportTicketCategoryGroup[];
  firstResponseTargetMin: number;
  escalationDepartmentId: SupportDepartmentId;
  enabled: boolean;
}

export type SupportTicketCategoryGroup =
  | 'orders'
  | 'delivery'
  | 'product_quality'
  | 'payments'
  | 'wholesale'
  | 'general';

export interface SupportTicketCategory {
  id: string;
  group: SupportTicketCategoryGroup;
  nameEn: string;
  nameBn: string;
  defaultDepartmentId: SupportDepartmentId;
  defaultPriority: SupportTicketPriority;
  enabled: boolean;
}

export type SupportTicketStatus =
  | 'new'
  | 'open'
  | 'in_progress'
  | 'awaiting_customer'
  | 'awaiting_internal'
  | 'awaiting_delivery'
  | 'awaiting_finance'
  | 'escalated'
  | 'resolved'
  | 'closed'
  | 'reopened'
  | 'cancelled';

export type SupportTicketPriority = 'low' | 'normal' | 'high' | 'urgent' | 'critical';

export interface SupportSlaPolicy {
  priority: SupportTicketPriority;
  firstResponseMinutes: number;
  resolutionMinutes: number;
  pauseWhenAwaitingCustomer: boolean;
}

export interface SupportAttachment {
  id: string;
  filename: string;
  mimeType: string;
  sizeBytes: number;
  privateStorageKey: string;
  uploadedBy: string;
  uploadedAt: string;
}

export interface SupportMessage {
  id: string;
  ticketId: string;
  authorName: string;
  authorType: 'customer' | 'guest' | 'staff' | 'system';
  isInternalNote: boolean;
  body: string;
  attachments: SupportAttachment[];
  createdAt: string;
}

export interface SupportStatusHistoryEntry {
  fromStatus: SupportTicketStatus | null;
  toStatus: SupportTicketStatus;
  actor: string;
  note?: string;
  changedAt: string;
}

export interface SupportQualityDetails {
  productId?: string;
  brand?: string;
  packWeightKg?: number;
  batchRef?: string;
  qualityCategory:
    | 'weight_discrepancy'
    | 'incorrect_variety'
    | 'damaged_packaging'
    | 'unusual_odor'
    | 'foreign_material'
    | 'suspected_contamination'
    | 'general_quality';
  investigationStatus: 'pending' | 'investigating' | 'batch_quarantined' | 'cleared' | 'confirmed';
  quarantined?: boolean;
}

export interface SupportTicket {
  id: string;
  ticketNumber: string; // e.g. CB-T000125
  subject: string;
  description: string;
  customerId?: string;
  customerName: string;
  customerPhone: string;
  customerEmail?: string;
  isGuest: boolean;
  guestAccessToken?: string;
  guestTokenExpiresAt?: string;
  relatedOrderId?: string;
  relatedDeliveryId?: string;
  relatedProductId?: string;
  channel: SupportChannel;
  categoryGroup: SupportTicketCategoryGroup;
  categoryId: string;
  priority: SupportTicketPriority;
  status: SupportTicketStatus;
  departmentId: SupportDepartmentId;
  assignedAgent?: string;
  tags: string[];
  unreadByStaff: boolean;
  firstResponseAt?: string;
  firstResponseDueAt: string;
  resolutionDueAt: string;
  resolvedAt?: string;
  closedAt?: string;
  reopenEligibleUntil?: string;
  resolutionSummary?: string;
  refundRequested?: boolean;
  qualityDetails?: SupportQualityDetails;
  messages: SupportMessage[];
  statusHistory: SupportStatusHistoryEntry[];
  createdAt: string;
  updatedAt: string;
}







export interface SupportResponseTemplate {
  id: string;
  name: string;
  categoryGroup: SupportTicketCategoryGroup;
  bodyEn: string;
  bodyBn: string;
  active: boolean;
}

export interface KnowledgeBaseArticle {
  id: string;
  slug: string;
  category:
    | 'how_to_order'
    | 'payment_methods'
    | 'delivery_info'
    | 'saidpur_delivery'
    | 'nationwide_courier'
    | 'order_tracking'
    | 'rice_products'
    | 'wholesale'
    | 'returns_refunds'
    | 'account'
    | 'faq';
  titleEn: string;
  titleBn: string;
  bodyEn: string;
  bodyBn: string;
  status: 'draft' | 'published';
  helpfulCount: number;
  notHelpfulCount: number;
  seoDescriptionEn: string;
  seoDescriptionBn: string;
  version: number;
  updatedAt: string;
}

export interface SupportFeedbackEntry {
  id: string;
  ticketId: string;
  ticketNumber: string;
  rating: 1 | 2 | 3 | 4 | 5;
  resolvedConfirmed: boolean;
  category: SupportTicketCategoryGroup;
  comment: string;
  createdAt: string;
}

export interface SupportWidgetConfig {
  enabled: boolean;
  position: 'bottom-right' | 'bottom-left';
  brandColor: string;
  welcomeEn: string;
  welcomeBn: string;
  offlineEn: string;
  offlineBn: string;
  showWhatsAppButton: boolean;
  showCallButton: boolean;
  showFaqShortcut: boolean;
  showTrackShortcut: boolean;
}

export interface LiveChatSession {
  id: string;
  visitorName: string;
  visitorPhone?: string;
  customerId?: string;
  assignedAgent?: string;
  status: 'active' | 'offline_request' | 'converted_to_ticket' | 'closed';
  convertedTicketId?: string;
  unreadCount: number;
  messages: { id: string; sender: 'visitor' | 'staff'; author: string; text: string; createdAt: string }[];
  createdAt: string;
  updatedAt: string;
}

// Phase 7.4: Advanced Marketing, Campaign Management & Growth Automation
export type MarketingObjective =
  | 'brand_awareness'
  | 'website_traffic'
  | 'customer_acquisition'
  | 'product_promotion'
  | 'sales_growth'
  | 'repeat_purchases'
  | 'abandoned_cart_recovery'
  | 'wholesale_leads'
  | 'inventory_clearance'
  | 'customer_retention'
  | 'new_product_launch'
  | 'seasonal_promotion';

export type MarketingCampaignStatus =
  | 'draft'
  | 'review'
  | 'approved'
  | 'scheduled'
  | 'active'
  | 'completed'
  | 'archived'
  | 'paused'
  | 'cancelled'
  | 'failed';

export type MarketingSocialPlatform =
  | 'facebook'
  | 'instagram'
  | 'whatsapp'
  | 'messenger'
  | 'tiktok'
  | 'youtube'
  | 'threads'
  | 'telegram'
  | 'twitter'
  | 'google_business';

export interface MarketingCampaignRecord {
  id: string;
  name: string;
  titleBn: string;
  titleEn: string;
  description: string;
  objective: MarketingObjective;
  targetSegments: CustomerSegmentId[];
  channels: (MarketingSocialPlatform | 'email' | 'web_push' | 'website_banner')[];
  productIds: string[];
  couponCodes: string[];
  landingPageSlug?: string;
  creativeAssetIds: string[];
  startDate: string;
  endDate: string;
  budgetBdt: number;
  expectedRevenueBdt: number;
  actualExpenseBdt: number;
  responsibleStaff: string;
  approvalStatus: 'pending' | 'approved' | 'rejected';
  approvedBy?: string;
  status: MarketingCampaignStatus;
  createdAt: string;
  updatedAt: string;
}

export interface SocialContentItem {
  id: string;
  title: string;
  captionBn: string;
  captionEn: string;
  objective: MarketingObjective;
  platform: MarketingSocialPlatform;
  creativeUrl?: string;
  hashtags: string[];
  ctaText: string;
  destinationUrl: string;
  campaignId?: string;
  scheduledAt: string;
  assignedStaff: string;
  approvalStatus: 'pending' | 'approved';
  publicationStatus: 'planned' | 'ready' | 'manually_published' | 'cancelled';
  publishedPostUrl?: string;
}

export interface MarketingContentTemplate {
  id: string;
  name: string;
  category: string;
  titleBn: string;
  titleEn: string;
  captionBn: string;
  captionEn: string;
}

export interface MarketingCopyPrompt {
  id: string;
  type: 'facebook_caption' | 'instagram_caption' | 'headline' | 'cta' | 'hashtags' | 'poster_prompt' | 'video_prompt' | 'brief';
  title: string;
  textBn: string;
  textEn: string;
  tags: string[];
  favorite: boolean;
}

export interface AutomaticDiscountRule {
  id: string;
  name: string;
  type: 'quantity' | 'order_value' | 'product' | 'category' | 'buy_x_get_y' | 'bundle' | 'first_order' | 'returning_customer';
  minOrderBdt?: number;
  minQty?: number;
  discountPercent?: number;
  discountFixedBdt?: number;
  productId?: string;
  stackable: boolean;
  requiresOwnerApproval: boolean;
  ownerApproved: boolean;
  startAt: string;
  endAt: string;
  enabled: boolean;
}

export interface ProfitProtectionEstimate {
  sellingPriceBdt: number;
  discountBdt: number;
  netSellingPriceBdt: number;
  inventoryCostBdt: number;
  packagingCostBdt: number;
  deliverySubsidyBdt: number;
  paymentFeeBdt: number;
  marketingAllocationBdt: number;
  estimatedContributionProfitBdt: number;
  contributionMarginPct: number;
  belowCost: boolean;
  requiresOwnerApproval: boolean;
  warning?: string;
}

export interface FlashSaleCampaign {
  id: string;
  name: string;
  productId: string;
  packWeightKg: number;
  promotionalPriceBdt: number;
  startAt: string;
  endAt: string;
  maxPromoUnits: number;
  soldPromoUnits: number;
  perCustomerLimit: number;
  enabled: boolean;
}

export interface ProductBundleItem {
  productId: string;
  packWeightKg: number;
  quantity: number;
}

export interface ProductBundle {
  id: string;
  nameEn: string;
  nameBn: string;
  items: ProductBundleItem[];
  regularTotalBdt: number;
  bundlePriceBdt: number;
  campaignId?: string;
  enabled: boolean;
}

export interface ReferralCodeRecord {
  id: string;
  code: string;
  referrerCustomerId: string;
  referrerRewardBdt: number;
  newCustomerRewardBdt: number;
  minPurchaseBdt: number;
  maxUses: number;
  usedCount: number;
  expiresAt: string;
  enabled: boolean;
}

export interface ProductAlertSubscription {
  id: string;
  productId: string;
  alertType: 'restock' | 'price_drop';
  channel: 'email' | 'web_push';
  contactOrToken: string;
  consentGranted: boolean;
  triggeredAt?: string;
  active: boolean;
  createdAt: string;
}

export interface UtmTrackingLink {
  id: string;
  campaignId?: string;
  destinationUrl: string;
  utmSource: string;
  utmMedium: string;
  utmCampaign: string;
  utmContent?: string;
  utmTerm?: string;
  fullUrl: string;
  createdAt: string;
}

export interface MarketingConsentRecord {
  id: string;
  customerPhone: string;
  emailConsent: boolean;
  whatsappMarketingConsent: boolean;
  webPushConsent: boolean;
  productAlertsConsent: boolean;
  newsletterConsent: boolean;
  repeatPurchaseReminders: boolean;
  globalOptOut: boolean;
  consentSource: string;
  policyVersion: string;
  recordedAt: string;
  withdrawnAt?: string;
}

export interface MarketingBudgetConfig {
  monthlyBudgetBdt: number;
  alertThresholdPct: number;
  minContributionMarginPct: number;
  attributionModel: 'first_touch' | 'last_non_direct' | 'coupon_associated';
  attributionWindowDays: number;
  allowStackablePromotions: boolean;
}

// Phase 7.5: WhatsApp Gateway, Group Routing & Business Notification Automation
export type WhatsAppGatewayProviderType =
  | 'meta_cloud_api'
  | 'meta_groups_api'
  | 'waha_self_hosted'
  | 'baileys_custom'
  | 'whatsapp_web_js'
  | 'external_gateway'
  | 'local_dev_test';

export interface WhatsAppGatewayCapabilities {
  provider: WhatsAppGatewayProviderType;
  displayName: string;
  individualMessaging: boolean;
  existingGroupMessaging: boolean;
  apiCreatedGroupMessaging: boolean;
  groupDiscovery: boolean;
  qrPairing: boolean;
  textMessaging: boolean;
  mediaMessaging: boolean;
  templateMessaging: boolean;
  deliveryStatus: boolean;
  connectionStatus: boolean;
  webhookSupport: boolean;
  isUnofficial: boolean;
  requiresSeparateApproval: boolean;
  operationalRiskNote: string;
}

export type WhatsAppConnectionState =
  | 'not_configured'
  | 'disconnected'
  | 'connecting'
  | 'awaiting_qr_pairing'
  | 'authenticating'
  | 'connected'
  | 'degraded'
  | 'session_expired'
  | 'reconnection_required'
  | 'disabled'
  | 'error';

export interface WhatsAppAccountRecord {
  id: string;
  displayName: string;
  provider: WhatsAppGatewayProviderType;
  maskedPhone: string;
  sessionRef: string;
  purpose: 'internal_notifications' | 'customer_support' | 'customer_transactional' | 'approved_marketing';
  connectionStatus: WhatsAppConnectionState;
  allowedDestinationIds: string[];
  dailyMessageLimit: number;
  monthlyMessageLimit: number;
  sentTodayCount: number;
  lastSuccessfulOperationAt?: string;
  lastError?: string;
  enabled: boolean;
}

export interface WhatsAppGroupRecord {
  groupId: string;
  groupName: string;
  accountId: string;
  participantCount?: number;
  membershipStatus: 'member' | 'admin' | 'read_only';
  canSend: boolean;
  lastSyncedAt: string;
  mappedDestinationIds: string[];
  enabled: boolean;
}

export interface WhatsAppGatewayConfig {
  provider: WhatsAppGatewayProviderType;
  enabled: boolean;
  unofficialApprovalConfirmed: boolean;
  gatewayBaseUrl: string;
  sessionId: string;
  requestTimeoutMs: number;
  healthCheckIntervalSec: number;
  webhookEndpointPath: string;
  connectionState: WhatsAppConnectionState;
  lastHealthCheckAt?: string;
  responseTimeMs?: number;
  dailyBudgetBdt: number;
  monthlyBudgetBdt: number;
  gatewayHostingMonthlyBdt: number;
  emergencyPause: boolean;
  fallbackDestinationId: string;
}

export type GatewayErrorClass =
  | 'temporary_network'
  | 'provider_unavailable'
  | 'rate_limited'
  | 'invalid_destination'
  | 'expired_session'
  | 'auth_failure'
  | 'unsupported_message_type'
  | 'rejected_template'
  | 'account_restriction'
  | 'unknown_outcome';

export interface WhatsAppWebhookEventRecord {
  id: string;
  webhookEventId: string;
  eventType: 'connection_status' | 'message_submitted' | 'message_delivered' | 'message_failed' | 'group_lifecycle';
  signatureValid: boolean;
  timestampMs: number;
  receivedAt: string;
}

// Phase 7.7: Controlled Business Launch & Operational Readiness
export type BusinessOperatingMode =
  | 'development'
  | 'staging'
  | 'coming_soon'
  | 'catalog_only'
  | 'internal_testing'
  | 'soft_launch'
  | 'public_launch'
  | 'maintenance'
  | 'checkout_suspended';

export type LaunchGateId =
  | 'gate_a_security_db'
  | 'gate_b_inventory_pricing'
  | 'gate_c_payment_delivery'
  | 'gate_d_staff_sops'
  | 'gate_e_internal_e2e'
  | 'gate_f_production_deploy'
  | 'gate_g_soft_launch'
  | 'gate_h_public_launch'
  | 'gate_i_nationwide_courier'
  | 'gate_j_external_messaging';

export interface LaunchApprovalGate {
  id: LaunchGateId;
  code: string;
  title: string;
  description: string;
  status: 'pending' | 'approved' | 'rejected';
  approvedBy?: string;
  approvedAt?: string;
  evidenceNote?: string;
}

export interface PhysicalInventoryCountRecord {
  id: string;
  productId: string;
  sku: string;
  productName: string;
  unit: 'kg' | 'pack' | 'sack';
  packWeightKg: number;
  systemQty: number;
  physicalQty: number;
  reservedQty: number;
  damagedQty: number;
  availableQty: number;
  discrepancyQty: number;
  unitCostBdt: number;
  valuationDiffBdt: number;
  batchRef?: string;
  storageLocation: string;
  countedBy: string;
  verifiedBy?: string;
  status: 'pending_review' | 'approved' | 'adjusted';
  countedAt: string;
}

export interface SoftLaunchConfig {
  enabled: boolean;
  maxDailyOrders: number;
  maxOrderWeightKg: number;
  localDeliveryOnly: boolean;
  enabledPaymentMethods: PaymentMethod[];
  manualConfirmationRequired: boolean;
  courierPaused: boolean;
  externalMessagingPaused: boolean;
}

export interface PackagingQcChecklistRecord {
  id: string;
  orderId: string;
  productVerified: boolean;
  brandVerified: boolean;
  weightVerified: boolean;
  packagingIntact: boolean;
  labelAttached: boolean;
  qualityConcernFlagged: boolean;
  packageCount: number;
  checkedBy: string;
  checkedAt: string;
}

export interface LaunchEmergencyControls {
  checkoutPaused: boolean;
  localDeliveryPaused: boolean;
  nationwideCourierPaused: boolean;
  promotionalDiscountsPaused: boolean;
  externalMessagingPaused: boolean;
  backgroundWorkersPaused: boolean;
  maintenanceMode: boolean;
}

// Phase 7.8: Operational Monitoring, Business Intelligence & Automated Management Reports
export interface KpiMetricDefinition {
  id: string;
  nameEn: string;
  nameBn: string;
  definition: string;
  formula: string;
  authoritativeSource: string;
  dimensions: string[];
  period: string;
  refreshFrequency: string;
  requiredRoles: string[];
  dataQualityStatus: 'verified' | 'provisional' | 'incomplete';
}

export interface BusinessTargetRecord {
  id: string;
  metricId: string;
  label: string;
  periodType: 'daily' | 'weekly' | 'monthly' | 'annual';
  targetValue: number;
  unit: 'BDT' | 'orders' | 'pct' | 'minutes';
  updatedAt: string;
}

export interface BreakEvenInput {
  avgNetOrderRevenueBdt: number;
  avgProductCostBdt: number;
  avgPackagingCostBdt: number;
  avgDeliverySubsidyBdt: number;
  paymentFeePct: number;
  otherVariableCostBdt: number;
  monthlyFixedExpensesBdt: number;
  operatingDaysPerMonth: number;
}

export interface BreakEvenResult {
  contributionPerOrderBdt: number;
  breakEvenOrders: number | null;
  breakEvenRevenueBdt: number | null;
  dailyOrdersNeeded: number | null;
  viable: boolean;
  assumptionNote: string;
}

export interface ScenarioSimulationInput {
  name: string;
  purchaseCostChangePct: number;
  deliveryExpenseChangePct: number;
  orderVolumeChangePct: number;
  sellingPriceChangePct: number;
  additionalFixedExpenseBdt: number;
}

export interface ScenarioSimulationResult {
  projectedRevenueBdt: number;
  projectedCogsBdt: number;
  projectedGrossProfitBdt: number;
  projectedOperatingExpensesBdt: number;
  projectedOperatingProfitBdt: number;
  deltaOperatingProfitBdt: number;
}

export type AnomalyAlertStatus = 'new' | 'acknowledged' | 'investigating' | 'resolved' | 'dismissed';

export interface AnomalyAlertRecord {
  id: string;
  dedupeKey: string;
  category: 'finance' | 'inventory' | 'delivery' | 'security' | 'automation';
  severity: 'info' | 'warning' | 'high' | 'critical';
  description: string;
  affectedRecord: string;
  detectedValue: string;
  expectedThreshold: string;
  assignedDepartment: string;
  recommendedAction: string;
  status: AnomalyAlertStatus;
  dismissReason?: string;
  detectedAt: string;
}

export interface DataQualityIssueRecord {
  id: string;
  severity: 'warning' | 'critical';
  entityType: 'product' | 'journal' | 'order' | 'inventory';
  entityId: string;
  issue: string;
  recommendedFix: string;
}

export interface CustomReportDefinition {
  id: string;
  title: string;
  dataSource: 'orders' | 'products' | 'expenses' | 'support_tickets';
  selectedMetrics: string[];
  datePreset: 'today' | '7d' | '30d' | 'month' | 'all';
  createdAt: string;
}

export interface InfrastructureCostItem {
  id: string;
  category: string;
  amountBdt: number;
  costType: 'actual_invoice' | 'estimated';
  month: string;
  notes: string;
}

// ---------------------------------------------------------------------------
// Phase 9: Customer Loyalty, Membership, Referral & Retention Management
// ---------------------------------------------------------------------------

export type LoyaltyTierId = 'regular' | 'silver' | 'gold' | 'platinum';

export interface LoyaltyTierRule {
  id: LoyaltyTierId;
  name: string;
  nameBn: string;
  minAnnualSpendBdt: number;
  minCompletedOrders: number;
  earnRatePercent: number; // e.g. 0.25, 0.5, 0.75, 1.0
  badgeColor: string;
  benefits: string[];
  benefitsBn: string[];
  wholesaleEligible: boolean;
}

export interface LoyaltyProgramConfig {
  enabled: boolean;
  pointsEarningEnabled: boolean;
  pointsRedemptionEnabled: boolean;
  membershipTiersEnabled: boolean;
  referralProgramEnabled: boolean;
  reorderRemindersEnabled: boolean;
  monthlyRicePlansEnabled: boolean;
  loyaltyCampaignsEnabled: boolean;
  externalLoyaltyNotificationsEnabled: boolean;
  ruleVersion: string;
  pointsPerBdtValue: number; // 100 points = 1 BDT
  minRedeemablePoints: number; // e.g., 500 points = 5 BDT
  maxOrderRedemptionPercent: number; // e.g., 5% cap
  minContributionMarginPercent: number; // e.g., 12% profit guard
  pointsExpiryMonths: number; // e.g., 12 months FIFO
  expiryGraceDays: number;
  referralReferrerBonusPoints: number; // e.g., 2500 pts = 25 BDT
  referralRefereeDiscountBdt: number; // e.g., 25 BDT
  referralMinOrderBdt: number; // e.g., 1000 BDT
  referralMonthlyCapPerCustomer: number; // e.g., 5
  referralHoldingDays: number; // e.g., 7 days after delivery
  manualAdjustmentApprovalThresholdPts: number; // e.g., 5000 pts
  tierEvaluationWindowMonths: number; // e.g., 12 months rolling
  doublePointsPromoActive: boolean;
  doublePointsMultiplier: number; // e.g., 2
  updatedAt: string;
}

export type LoyaltyTransactionType =
  | 'earned'
  | 'pending'
  | 'released'
  | 'redeemed'
  | 'reserved'
  | 'reservation_released'
  | 'expired'
  | 'reversed'
  | 'manual_adjustment'
  | 'promotional_bonus'
  | 'referral_reward';

export type LoyaltyTransactionStatus = 'pending' | 'posted' | 'cancelled' | 'expired';

export interface LoyaltyPointsTransaction {
  id: string;
  customerId: string;
  customerPhone: string;
  orderId?: string;
  orderNumber?: string;
  referralId?: string;
  type: LoyaltyTransactionType;
  status: LoyaltyTransactionStatus;
  pointsDelta: number; // Positive for credit/release, negative for debit/expiry/reversal
  remainingUnspentPoints: number; // For FIFO expiry tracking on positive posted credits
  bdtEquivalent: number;
  ruleVersion: string;
  earnRateAppliedPercent?: number;
  idempotencyKey: string;
  reason: string;
  createdBy: string;
  approvedBy?: string;
  expiresAt?: string;
  createdAt: string;
}

export interface LoyaltyAccountRecord {
  customerId: string;
  customerPhone: string;
  customerName: string;
  tierId: LoyaltyTierId;
  availablePoints: number;
  pendingPoints: number;
  reservedPoints: number;
  lifetimeEarnedPoints: number;
  lifetimeRedeemedPoints: number;
  lifetimeExpiredPoints: number;
  lifetimeReversedPoints: number;
  rolling12MonthSpendBdt: number;
  rolling12MonthOrders: number;
  referralCode: string;
  referredByCustomerId?: string;
  totalSuccessfulReferrals: number;
  flaggedForReview: boolean;
  flagReason?: string;
  tierEvaluatedAt: string;
  updatedAt: string;
}

export type LoyaltyRewardType = 'discount_voucher' | 'free_delivery_saidpur' | 'product_perk';

export interface LoyaltyRewardCatalogItem {
  id: string;
  title: string;
  titleBn: string;
  description: string;
  rewardType: LoyaltyRewardType;
  pointsCost: number;
  valueBdt: number;
  minOrderBdt: number;
  minTier: LoyaltyTierId;
  eligibleZones: string[]; // e.g., ['saidpur'] for local free delivery
  maxRedemptionsPerCustomer: number;
  active: boolean;
}

export interface LoyaltyRewardRedemption {
  id: string;
  customerId: string;
  rewardId: string;
  rewardTitle: string;
  pointsSpent: number;
  valueBdt: number;
  voucherCode: string;
  status: 'issued' | 'used' | 'cancelled' | 'expired';
  orderId?: string;
  createdAt: string;
  expiresAt: string;
}

export type LoyaltyReferralStatus =
  | 'pending_order'
  | 'holding_review'
  | 'qualified'
  | 'rewarded'
  | 'rejected'
  | 'cancelled';

export interface LoyaltyReferralRecord {
  id: string;
  referralCode: string;
  referrerCustomerId: string;
  referrerName: string;
  referrerPhone: string;
  refereeCustomerId: string;
  refereeName: string;
  refereePhone: string;
  orderId?: string;
  orderNumber?: string;
  orderTotalBdt?: number;
  status: LoyaltyReferralStatus;
  referrerPointsAwarded: number;
  refereeDiscountBdt: number;
  riskFlags: string[]; // e.g., ['shared_device', 'shared_address'] - never auto-banned by IP alone
  reviewedBy?: string;
  createdAt: string;
  qualifiedAt?: string;
  rewardedAt?: string;
}

export interface ReorderReminderRecord {
  id: string;
  customerId: string;
  customerName: string;
  customerPhone: string;
  productId: string;
  productName: string;
  packSizeKg: number;
  lastOrderDate: string;
  estimatedIntervalDays: number;
  predictedNextOrderDate: string;
  status: 'scheduled' | 'reminder_sent' | 'converted' | 'dismissed';
  reminderChannel: 'in_app' | 'email' | 'sms' | 'whatsapp_disabled';
  createdAt: string;
}

export interface MonthlyRicePlanRecord {
  id: string;
  customerId: string;
  customerName: string;
  customerPhone: string;
  deliveryZone: string;
  planName: string;
  items: Array<{ productId: string; productName: string; quantity: number }>;
  intervalDays: number; // e.g., 15, 30
  nextReminderDate: string;
  reminderOnly: true; // Explicit safeguard: never auto-orders or auto-charges
  status: 'active' | 'paused' | 'cancelled';
  lastConfirmedOrderId?: string;
  createdAt: string;
  updatedAt: string;
}

export interface LoyaltyFraudAlert {
  id: string;
  customerId: string;
  customerName: string;
  referralId?: string;
  severity: 'low' | 'medium' | 'high';
  signals: string[];
  status: 'open' | 'approved_valid' | 'rejected_abuse';
  notes?: string;
  createdAt: string;
  reviewedAt?: string;
}

export interface LoyaltyReconciliationSnapshot {
  totalOutstandingAvailablePoints: number;
  totalPendingPoints: number;
  totalReservedPoints: number;
  totalOutstandingLiabilityBdt: number;
  totalLifetimeIssuedPoints: number;
  totalLifetimeRedeemedPoints: number;
  totalLifetimeExpiredPoints: number;
  totalLifetimeReversedPoints: number;
  totalRedemptionDiscountBdt: number;
  ledgerIntegrityValid: boolean;
  mismatchCustomerIds: string[];
}

// ---------------------------------------------------------------------------
// Phase 10: Multi-Warehouse, Branch Management & Supply Chain Management
// ---------------------------------------------------------------------------

export type BusinessLocationType =
  | 'headquarters'
  | 'retail_branch'
  | 'main_warehouse'
  | 'regional_warehouse'
  | 'distribution_center'
  | 'fulfillment_center'
  | 'temporary_storage'
  | 'pickup_location';

export type RiceInventoryUnit = 'g' | 'kg' | 'pack' | 'sack' | 'carton' | 'bundle' | 'wholesale_lot';

export type BatchAllocationPolicy = 'fifo' | 'fefo' | 'manual' | 'quality_priority';

export type BatchQualityStatus =
  | 'pending_inspection'
  | 'accepted'
  | 'conditionally_accepted'
  | 'quarantined'
  | 'rejected';

export type StockTransferStatus =
  | 'draft'
  | 'requested'
  | 'approved'
  | 'picking'
  | 'packed'
  | 'dispatched'
  | 'in_transit'
  | 'partially_received'
  | 'received'
  | 'reconciled'
  | 'rejected'
  | 'cancelled'
  | 'delayed'
  | 'damaged'
  | 'disputed';

export type SupplyChainStaffRole =
  | 'owner'
  | 'central_admin'
  | 'supply_chain_manager'
  | 'procurement_manager'
  | 'warehouse_manager'
  | 'warehouse_staff'
  | 'branch_manager'
  | 'branch_sales_staff'
  | 'inventory_controller'
  | 'quality_control_staff'
  | 'accountant'
  | 'delivery_coordinator';

export interface BusinessLocation {
  id: string;
  code: string;
  nameEn: string;
  nameBn: string;
  type: BusinessLocationType;
  legalEntityId: string; // Same legal entity unless explicitly configured
  isPrimaryDefault?: boolean;
  address: string;
  contactPhone: string;
  managerName: string;
  operatingHours: string;
  maxCapacityKg: number;
  maxCapacityPackages: number;
  storageAreaSqFt?: number;
  supportedFulfillmentMethods: DeliveryMethod[];
  associatedDeliveryZones: DeliveryZone[]; // Never auto-expands home delivery coverage
  routingPriority: number;
  rackTrackingEnabled: boolean;
  active: boolean;
  openingDate: string;
  closingDate?: string;
  createdAt: string;
  updatedAt: string;
}

export interface LocationStaffAssignment {
  id: string;
  staffId: string;
  staffName: string;
  role: SupplyChainStaffRole;
  locationIds: string[];
  canViewFinancials: boolean;
  active: boolean;
}

export interface WarehouseStorageZone {
  id: string;
  locationId: string;
  code: string;
  name: string;
  zoneType: 'receiving' | 'dispatch' | 'quarantine' | 'damaged' | 'rack_storage' | 'bulk_floor';
  maxCapacityKg: number;
  rackOrBinCodes: string[];
}

export interface LocationInventoryBalance {
  id: string;
  locationId: string;
  productId: string;
  variantKey: string; // e.g. '25kg', '10kg', '5kg'
  unit: RiceInventoryUnit;
  unitWeightKg: number; // e.g. 25 for 25kg sack, 1 for 1kg pack
  physicalPackages: number;
  availablePackages: number;
  reservedPackages: number;
  damagedPackages: number;
  quarantinedPackages: number;
  incomingPackages: number;
  outgoingPackages: number;
  inTransitPackages: number;
  safetyStockPackages: number;
  avgCostPerPackageBdt: number;
  updatedAt: string;
}

export interface InventoryBatchRecord {
  id: string;
  batchCode: string;
  productId: string;
  variantKey: string;
  locationId: string;
  supplierId: string;
  riceMillName?: string;
  purchaseOrderId?: string;
  receivingDate: string;
  millingDate?: string;
  bestBeforeDate?: string;
  unitCostBdt: number;
  initialPackages: number;
  remainingPackages: number;
  unitWeightKg: number;
  qualityStatus: BatchQualityStatus;
  recallSuspended?: boolean;
  createdAt: string;
}

export interface StockTransferItem {
  productId: string;
  variantKey: string;
  batchId?: string;
  unitWeightKg: number;
  unitCostBdt: number;
  requestedPackages: number;
  approvedPackages: number;
  dispatchedPackages: number;
  receivedPackages: number;
  damagedPackages: number;
  missingPackages: number;
}

export interface StockTransferRecord {
  id: string;
  transferRef: string;
  sourceLocationId: string;
  destinationLocationId: string;
  items: StockTransferItem[];
  transportMethod: string;
  transferCostBdt: number;
  responsibleStaff: string;
  approvedBy?: string;
  expectedArrival?: string;
  actualArrival?: string;
  status: StockTransferStatus;
  dispatchIdempotencyKey?: string;
  receiveIdempotencyKey?: string;
  discrepancyNotes?: string;
  discrepancyApprovedBy?: string;
  history: Array<{
    status: StockTransferStatus;
    actor: string;
    note: string;
    at: string;
  }>;
  createdAt: string;
  updatedAt: string;
}

export interface PurchaseRequestRecord {
  id: string;
  requestNumber: string;
  locationId: string;
  supplierId?: string;
  productId: string;
  variantKey: string;
  requestedPackages: number;
  estimatedTotalBdt: number;
  urgency: 'normal' | 'urgent';
  status: 'draft' | 'pending_approval' | 'approved' | 'rejected' | 'converted_to_po';
  requestedBy: string;
  approvedBy?: string;
  linkedPoId?: string;
  notes?: string;
  createdAt: string;
}

export interface SupplierQuotationRecord {
  id: string;
  supplierId: string;
  supplierName: string;
  productId: string;
  variantKey: string;
  packSizeKg: number;
  quotedPricePerPackBdt: number;
  moqPackages: number;
  transportCostBdt: number;
  expectedLeadDays: number;
  paymentTerms: string;
  qualityScorePercent: number;
  onTimeRatePercent: number;
  estimatedLandedCostPerPackBdt: number;
  createdAt: string;
}

export interface GoodsReceiptRecord {
  id: string;
  receiptNumber: string;
  purchaseOrderId: string;
  supplierId: string;
  locationId: string;
  productId: string;
  variantKey: string;
  receivedPackages: number;
  totalWeightKg: number;
  batchCode: string;
  unitPurchaseCostBdt: number;
  landedUnitCostBdt: number;
  packagingCondition: 'intact' | 'minor_wear' | 'damaged';
  qualityStatus: BatchQualityStatus;
  receivedBy: string;
  verifiedBy: string;
  idempotencyKey: string;
  createdAt: string;
}

export interface QualityInspectionRecord {
  id: string;
  batchId: string;
  locationId: string;
  productId: string;
  inspectorName: string;
  packageConditionOk: boolean;
  weightAccuracyOk: boolean;
  visibleContaminationFree: boolean;
  insectFree: boolean;
  odorNormal: boolean;
  moisturePercent?: number;
  brokenGrainPercent?: number;
  decision: BatchQualityStatus;
  notes: string;
  regulatoryReviewRequired: boolean;
  inspectedAt: string;
}

export interface InventoryQuarantineRecord {
  id: string;
  batchId: string;
  locationId: string;
  productId: string;
  packages: number;
  reason: string;
  relatedInspectionId?: string;
  responsibleStaff: string;
  status: 'active' | 'released' | 'returned_to_supplier' | 'disposed';
  resolutionNotes?: string;
  quarantinedAt: string;
  resolvedAt?: string;
}

export interface InventoryCountSession {
  id: string;
  locationId: string;
  countType: 'full' | 'cycle' | 'product' | 'batch';
  status: 'in_progress' | 'pending_approval' | 'approved' | 'rejected';
  countedBy: string;
  verifiedBy?: string;
  items: Array<{
    productId: string;
    variantKey: string;
    batchId?: string;
    systemPackages: number;
    physicalPackages: number;
    differencePackages: number;
    valuationImpactBdt: number;
  }>;
  createdAt: string;
  approvedAt?: string;
}

export interface LocationPriceOverride {
  id: string;
  locationId: string;
  productId: string;
  variantKey: string;
  overrideRetailPriceBdt: number;
  unitCostBdt: number;
  approvedBy: string;
  reason: string;
  active: boolean;
  updatedAt: string;
}

export interface ReplenishmentRecommendation {
  id: string;
  locationId: string;
  productId: string;
  variantKey: string;
  currentAvailablePackages: number;
  incomingPackages: number;
  safetyStockPackages: number;
  recommendedAction: 'internal_transfer' | 'supplier_purchase' | 'redistribute' | 'reduce_purchasing';
  recommendedPackages: number;
  suggestedSourceLocationId?: string;
  status: 'pending_approval' | 'approved' | 'dismissed';
  reason: string;
  createdAt: string;
}

export interface BranchFinancialRecord {
  locationId: string;
  locationName: string;
  revenueBdt: number;
  cogsBdt: number;
  deliveryExpenseBdt: number;
  rentBdt: number;
  staffExpenseBdt: number;
  utilitiesBdt: number;
  packagingBdt: number;
  transportBdt: number;
  marketingBdt: number;
  otherExpenseBdt: number;
  contributionProfitBdt: number;
}

export interface SupplyChainConfig {
  singleLocationReconciled: boolean;
  primaryLocationId: string;
  defaultAllocationPolicy: BatchAllocationPolicy;
  autoRoutingEnabled: boolean;
  splitFulfillmentEnabled: boolean;
  externalWhatsAppAlertsEnabled: false;
  updatedAt: string;
}








