export type Lang = 'en' | 'bn';

export interface LocalizedText {
  en: string;
  bn: string;
}

export type AppRoute =
  | { page: 'home' }
  | { page: 'shop'; initialCategory?: RiceCategory; initialSearch?: string }
  | { page: 'product'; slug: string }
  | { page: 'offers' }
  | { page: 'why-chalbari' }
  | { page: 'contact' }
  | { page: 'delivery-info' }
  | { page: 'return-policy' }
  | { page: 'privacy' }
  | { page: 'terms' }
  | { page: 'checkout' }
  | { page: 'track'; orderId?: string }
  | { page: 'account'; tab?: 'profile' | 'orders' | 'wishlist' | 'addresses' }
  | { page: 'wholesale' }
  | { page: 'admin' };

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

export type DeliveryZone = 'dhaka' | 'nationwide';

export type OrderStatus = 'pending' | 'packed' | 'shipped' | 'delivered' | 'cancelled';

export interface PackOption {
  weightKg: PackWeight;
  priceBdt: number;
}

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

export interface CustomerAccount {
  isSignedIn: boolean;
  fullName: string;
  phone: string;
  email: string;
  defaultZone: DeliveryZone;
  preferredPayment: PaymentMethod;
  joinedAt: string;
}

export interface CartItem {
  key: string;
  productId: string;
  weightKg: PackWeight;
  unitPriceBdt: number;
  quantity: number;
  cadence: RefillCadence;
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

export interface ToastMessage {
  id: number;
  text: string;
  actionLabel?: string;
  onAction?: () => void;
}

export interface CmsFeaturedPick {
  category: RiceCategory;
  name: LocalizedText;
  rateBdt: number;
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

export interface SiteCmsContent {
  brand: LocalizedText;
  announcement: {
    enabled: boolean;
    text: LocalizedText;
  };
  subBarText: LocalizedText;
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
  sourcing: {
    eyebrow: LocalizedText;
    heading: LocalizedText;
    steps: CmsSourcingStep[];
    testimonials: CmsTestimonial[];
  };
  footer: {
    tagline: LocalizedText;
    hours: LocalizedText;
    support: LocalizedText;
    copyright: LocalizedText;
    promoHint: LocalizedText;
  };
}
