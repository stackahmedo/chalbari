import {
  Activity,
  Archive,
  Award,
  BarChart3,
  Bell,
  Boxes,
  Building2,
  ClipboardList,
  Coins,
  CreditCard,
  DatabaseBackup,
  FileText,
  FolderTree,
  Globe,
  HardDrive,
  HeartPulse,
  Image as ImageIcon,
  Languages,
  LayoutDashboard,
  LayoutTemplate,
  MapPin,
  Megaphone,
  Menu,
  MessageSquare,
  Navigation,
  Package,
  PanelBottom,
  PanelTop,
  Percent,
  Plug,
  Receipt,
  RotateCcw,
  Search,
  Settings,
  Shield,
  ShoppingBag,
  ShoppingCart,
  Sliders,
  Store,
  Tag,
  TrendingUp,
  Truck,
  UserCheck,
  Users,
  Wallet,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

export type AdminRole =
  | 'owner'
  | 'administrator'
  | 'manager'
  | 'content_editor'
  | 'inventory_manager'
  | 'sales_staff'
  | 'delivery_staff';

export type AdminModuleId =
  | 'dashboard'
  | 'analytics'
  | 'reports'
  | 'orders'
  | 'products'
  | 'categories'
  | 'brands'
  | 'inventory'
  | 'suppliers'
  | 'customers'
  | 'wholesale'
  | 'returns'
  | 'delivery-dashboard'
  | 'pending-deliveries'
  | 'delivery-assignments'
  | 'delivery-staff'
  | 'delivery-zones'
  | 'couriers'
  | 'delivery-charges'
  | 'cms-homepage'
  | 'cms-pages'
  | 'cms-menus'
  | 'cms-header'
  | 'cms-footer'
  | 'cms-banners'
  | 'media-library'
  | 'cms-seo'
  | 'cms-translations'
  | 'cms-blog'
  | 'coupons'
  | 'discounts'
  | 'campaigns'
  | 'customer-notifications'
  | 'abandoned-carts'
  | 'transactions'
  | 'accounting-coa'
  | 'accounting-journal'
  | 'accounting-periods'
  | 'payments'
  | 'expenses'
  | 'invoices'
  | 'profit-loss'
  | 'supplier-payments'
  | 'settings-general'
  | 'settings-store'
  | 'settings-payment'
  | 'settings-integrations'
  | 'staff'
  | 'roles'
  | 'activity-logs'
  | 'backup-restore'
  | 'system-health'
  | 'pos-dashboard'
  | 'automation-overview'
  | 'automation-events'
  | 'automation-rules'
  | 'automation-destinations'
  | 'automation-integrations'
  | 'automation-templates'
  | 'automation-reports'
  | 'automation-customer-activity'
  | 'automation-security'
  | 'automation-queue'
  | 'automation-settings'
  | 'support-dashboard'
  | 'support-inbox'
  | 'support-my'
  | 'support-unassigned'
  | 'support-delivery'
  | 'support-quality'
  | 'support-live-chat'
  | 'support-templates'
  | 'support-kb'
  | 'support-feedback'
  | 'support-reports'
  | 'support-settings'
  | 'marketing-dashboard'
  | 'marketing-calendar'
  | 'marketing-bundles'
  | 'automation-whatsapp'
  | 'launch-control'
  | 'loyalty-dashboard'
  | 'supply-chain';

export interface AdminNavItem {
  id: AdminModuleId;
  labelEn: string;
  labelBn: string;
  icon: LucideIcon;
  status: 'live' | 'planned';
  phase?: string;
  roles: AdminRole[];
  keywords: string[];
}

export interface AdminNavGroup {
  id: string;
  labelEn: string;
  labelBn: string;
  items: AdminNavItem[];
}

const ALL_ADMIN_ROLES: AdminRole[] = ['owner', 'administrator', 'manager'];

export const ADMIN_NAV_GROUPS: AdminNavGroup[] = [
  {
    id: 'overview',
    labelEn: 'Overview',
    labelBn: 'ওভারভিউ',
    items: [
      {
        id: 'dashboard',
        labelEn: 'Dashboard',
        labelBn: 'ড্যাশবোর্ড',
        icon: LayoutDashboard,
        status: 'live',
        roles: ['owner', 'administrator', 'manager', 'sales_staff', 'inventory_manager', 'content_editor'],
        keywords: ['overview', 'kpi', 'revenue', 'summary', 'home'],
      },
      {
        id: 'analytics',
        labelEn: 'Analytics & BI',
        labelBn: 'অ্যানালিটিক্স ও বিআই',
        icon: TrendingUp,
        status: 'live',
        roles: ALL_ADMIN_ROLES,
        keywords: ['charts', 'conversion', 'forecasting', 'budgets'],
      },
      {
        id: 'reports',
        labelEn: 'Reports',
        labelBn: 'রিপোর্ট',
        icon: BarChart3,
        status: 'live',
        roles: ALL_ADMIN_ROLES,
        keywords: ['export', 'csv', 'summary'],
      },
    ],
  },
  {
    id: 'pos',
    labelEn: 'Point of Sale',
    labelBn: 'পয়েন্ট অব সেল (POS)',
    items: [
      {
        id: 'pos-dashboard',
        labelEn: 'POS & Shop Terminal',
        labelBn: 'POS ও দোকান টার্মিনাল',
        icon: Store,
        status: 'live',
        roles: ['owner', 'administrator', 'manager', 'sales_staff', 'inventory_manager'],
        keywords: ['pos', 'register', 'cashier', 'barcode', 'loose', 'rice', 'shift', 'receipt'],
      },
    ],
  },
  {
    id: 'commerce',
    labelEn: 'Commerce',
    labelBn: 'কমার্স',
    items: [
      {
        id: 'orders',
        labelEn: 'Orders',
        labelBn: 'অর্ডারসমূহ',
        icon: ShoppingCart,
        status: 'live',
        roles: ['owner', 'administrator', 'manager', 'sales_staff', 'delivery_staff'],
        keywords: ['fulfillment', 'cod', 'bkash', 'nagad', 'status'],
      },
      {
        id: 'products',
        labelEn: 'Products',
        labelBn: 'পণ্যসমূহ',
        icon: Package,
        status: 'live',
        roles: ['owner', 'administrator', 'manager', 'inventory_manager', 'content_editor'],
        keywords: ['rice', 'catalog', 'sku', 'price', 'variants'],
      },
      {
        id: 'categories',
        labelEn: 'Categories',
        labelBn: 'ক্যাটাগরি',
        icon: FolderTree,
        status: 'planned',
        phase: 'Phase 2',
        roles: ['owner', 'administrator', 'manager', 'content_editor'],
        keywords: ['miniket', 'nazirshail', 'chinigura', 'variety'],
      },
      {
        id: 'brands',
        labelEn: 'Brands',
        labelBn: 'ব্র্যান্ড',
        icon: Award,
        status: 'planned',
        phase: 'Phase 2',
        roles: ['owner', 'administrator', 'manager'],
        keywords: ['mills', 'labels'],
      },
      {
        id: 'inventory',
        labelEn: 'Inventory',
        labelBn: 'ইনভেন্টরি ও স্টক',
        icon: Boxes,
        status: 'live',
        roles: ['owner', 'administrator', 'manager', 'inventory_manager'],
        keywords: ['stock', 'sacks', 'warehouse', 'price'],
      },
      {
        id: 'suppliers',
        labelEn: 'Suppliers & POs',
        labelBn: 'সরবরাহকারী ও ক্রয়',
        icon: Building2,
        status: 'live',
        roles: ['owner', 'administrator', 'manager', 'inventory_manager'],
        keywords: ['mills', 'purchase order', 'restock'],
      },
      {
        id: 'customers',
        labelEn: 'Customers',
        labelBn: 'গ্রাহক তালিকা',
        icon: Users,
        status: 'live',
        roles: ['owner', 'administrator', 'manager', 'sales_staff'],
        keywords: ['crm', 'buyers', 'addresses'],
      },
      {
        id: 'wholesale',
        labelEn: 'Wholesale requests',
        labelBn: 'পাইকারি অনুরোধ',
        icon: Building2,
        status: 'live',
        roles: ['owner', 'administrator', 'manager', 'sales_staff'],
        keywords: ['b2b', 'bulk', 'quotes'],
      },
      {
        id: 'returns',
        labelEn: 'Returns and refunds',
        labelBn: 'রিটার্ন ও রিফান্ড',
        icon: RotateCcw,
        status: 'planned',
        phase: 'Phase 2',
        roles: ['owner', 'administrator', 'manager'],
        keywords: ['refund', 'cancel', 'return'],
      },
    ],
  },
  {
    id: 'delivery',
    labelEn: 'Delivery',
    labelBn: 'ডেলিভারি',
    items: [
      {
        id: 'delivery-dashboard',
        labelEn: 'Delivery dashboard',
        labelBn: 'ডেলিভারি ড্যাশবোর্ড',
        icon: Truck,
        status: 'live',
        roles: ['owner', 'administrator', 'manager', 'delivery_staff'],
        keywords: ['saidpur', 'courier', 'dispatch'],
      },
      {
        id: 'pending-deliveries',
        labelEn: 'Pending deliveries',
        labelBn: 'অপেক্ষমাণ ডেলিভারি',
        icon: ClipboardList,
        status: 'live',
        roles: ['owner', 'administrator', 'manager', 'delivery_staff'],
        keywords: ['queue', 'out for delivery'],
      },
      {
        id: 'delivery-assignments',
        labelEn: 'Delivery assignments',
        labelBn: 'ডেলিভারি অ্যাসাইনমেন্ট',
        icon: Navigation,
        status: 'live',
        roles: ['owner', 'administrator', 'manager'],
        keywords: ['assign', 'rider', 'route'],
      },
      {
        id: 'delivery-staff',
        labelEn: 'Delivery staff',
        labelBn: 'ডেলিভারি স্টাফ',
        icon: UserCheck,
        status: 'live',
        roles: ['owner', 'administrator', 'manager'],
        keywords: ['riders', 'drivers'],
      },
      {
        id: 'delivery-zones',
        labelEn: 'Delivery zones',
        labelBn: 'ডেলিভারি জোন',
        icon: MapPin,
        status: 'live',
        roles: ['owner', 'administrator', 'manager'],
        keywords: ['saidpur', 'pourashava', 'ward', 'bangladesh'],
      },
      {
        id: 'couriers',
        labelEn: 'Courier management',
        labelBn: 'কুরিয়ার ব্যবস্থাপনা',
        icon: ShoppingBag,
        status: 'live',
        roles: ['owner', 'administrator', 'manager'],
        keywords: ['steadfast', 'pathao', 'redx', 'sundarban'],
      },
      {
        id: 'delivery-charges',
        labelEn: 'Delivery charges',
        labelBn: 'ডেলিভারি চার্জ',
        icon: Coins,
        status: 'live',
        roles: ['owner', 'administrator', 'manager'],
        keywords: ['fee', 'weight', 'threshold'],
      },
    ],
  },
  {
    id: 'cms',
    labelEn: 'Website CMS',
    labelBn: 'ওয়েবসাইট সিএমএস',
    items: [
      {
        id: 'cms-homepage',
        labelEn: 'Homepage builder',
        labelBn: 'হোমপেজ বিল্ডার',
        icon: LayoutTemplate,
        status: 'live',
        roles: ['owner', 'administrator', 'manager', 'content_editor'],
        keywords: ['hero', 'slogan', 'sourcing', 'mill rates', 'trust'],
      },
      {
        id: 'cms-pages',
        labelEn: 'All pages',
        labelBn: 'সব পেজ',
        icon: FileText,
        status: 'live',
        roles: ['owner', 'administrator', 'manager', 'content_editor'],
        keywords: ['wholesale', 'how to order', 'contact', 'catalog'],
      },
      {
        id: 'cms-menus',
        labelEn: 'Navigation menus',
        labelBn: 'নেভিগেশন মেনু',
        icon: Menu,
        status: 'live',
        roles: ['owner', 'administrator', 'manager', 'content_editor'],
        keywords: ['nav', 'links', 'menu'],
      },
      {
        id: 'cms-header',
        labelEn: 'Header management',
        labelBn: 'হেডার ব্যবস্থাপনা',
        icon: PanelTop,
        status: 'live',
        roles: ['owner', 'administrator', 'manager', 'content_editor'],
        keywords: ['brand', 'logo', 'topbar'],
      },
      {
        id: 'cms-footer',
        labelEn: 'Footer management',
        labelBn: 'ফুটার ব্যবস্থাপনা',
        icon: PanelBottom,
        status: 'live',
        roles: ['owner', 'administrator', 'manager', 'content_editor'],
        keywords: ['footer', 'support', 'hours', 'phone'],
      },
      {
        id: 'cms-banners',
        labelEn: 'Banners and announcements',
        labelBn: 'ব্যানার ও ঘোষণা',
        icon: Megaphone,
        status: 'live',
        roles: ['owner', 'administrator', 'manager', 'content_editor'],
        keywords: ['announcement', 'promo bar', 'hero'],
      },
      {
        id: 'media-library',
        labelEn: 'Media library',
        labelBn: 'মিডিয়া লাইব্রেরি',
        icon: ImageIcon,
        status: 'live',
        roles: ['owner', 'administrator', 'manager', 'content_editor'],
        keywords: ['images', 'photos', 'upload', 'gallery'],
      },
      {
        id: 'cms-seo',
        labelEn: 'SEO management',
        labelBn: 'এসইও ব্যবস্থাপনা',
        icon: Search,
        status: 'live',
        roles: ['owner', 'administrator', 'manager', 'content_editor'],
        keywords: ['meta', 'og', 'sitemap', 'redirects'],
      },
      {
        id: 'cms-translations',
        labelEn: 'Translation management',
        labelBn: 'অনুবাদ ব্যবস্থাপনা',
        icon: Languages,
        status: 'live',
        roles: ['owner', 'administrator', 'manager', 'content_editor'],
        keywords: ['bengali', 'english', 'i18n'],
      },
      {
        id: 'cms-blog',
        labelEn: 'Blog & guides',
        labelBn: 'ব্লগ ও নির্দেশিকা',
        icon: FileText,
        status: 'live',
        roles: ['owner', 'administrator', 'manager', 'content_editor'],
        keywords: ['articles', 'recipes', 'guides'],
      },
    ],
  },
  {
    id: 'marketing',
    labelEn: 'Marketing',
    labelBn: 'মার্কেটিং',
    items: [
      {
        id: 'marketing-dashboard',
        labelEn: 'Marketing Dashboard',
        labelBn: 'মার্কেটিং ড্যাশবোর্ড',
        icon: TrendingUp,
        status: 'live',
        roles: ['owner', 'administrator', 'manager'],
        keywords: ['roas', 'roi', 'cac', 'growth', 'utm'],
      },
      {
        id: 'marketing-calendar',
        labelEn: 'Content Calendar & Social',
        labelBn: 'কনটেন্ট ক্যালেন্ডার ও সোশ্যাল',
        icon: Megaphone,
        status: 'live',
        roles: ['owner', 'administrator', 'manager', 'content_editor'],
        keywords: ['facebook', 'instagram', 'calendar', 'prompts'],
      },
      {
        id: 'coupons',
        labelEn: 'Coupons',
        labelBn: 'কুপন কোড',
        icon: Tag,
        status: 'live',
        roles: ['owner', 'administrator', 'manager', 'sales_staff'],
        keywords: ['promo', 'discount', 'code'],
      },
      {
        id: 'discounts',
        labelEn: 'Discounts & Profit Guard',
        labelBn: 'ছাড় ও প্রফিট গার্ড',
        icon: Percent,
        status: 'live',
        roles: ['owner', 'administrator', 'manager'],
        keywords: ['flash sale', 'profit', 'discount', 'stacking'],
      },
      {
        id: 'marketing-bundles',
        labelEn: 'Product Bundles',
        labelBn: 'পণ্য বান্ডেল',
        icon: Boxes,
        status: 'live',
        roles: ['owner', 'administrator', 'manager'],
        keywords: ['bundle', 'combo', 'package'],
      },
      {
        id: 'campaigns',
        labelEn: 'Campaigns',
        labelBn: 'ক্যাম্পেইন',
        icon: Globe,
        status: 'live',
        roles: ['owner', 'administrator', 'manager'],
        keywords: ['eid', 'harvest', 'festival'],
      },
      {
        id: 'customer-notifications',
        labelEn: 'Customer notifications',
        labelBn: 'গ্রাহক নোটিফিকেশন',
        icon: Bell,
        status: 'live',
        roles: ['owner', 'administrator', 'manager'],
        keywords: ['telegram', 'whatsapp', 'sms', 'email'],
      },
      {
        id: 'abandoned-carts',
        labelEn: 'Abandoned carts',
        labelBn: 'অসম্পূর্ণ কার্ট',
        icon: Archive,
        status: 'live',
        roles: ['owner', 'administrator', 'manager'],
        keywords: ['cart', 'recovery', 'abandoned'],
      },
    ],
  },
  {
    id: 'automation-center',
    labelEn: 'Automation Center',
    labelBn: 'অটোমেশন সেন্টার',
    items: [
      {
        id: 'automation-overview',
        labelEn: 'Automation Overview',
        labelBn: 'অটোমেশন ওভারভিউ',
        icon: Activity,
        status: 'live',
        roles: ALL_ADMIN_ROLES,
        keywords: ['automation', 'hub', 'whatsapp', 'telegram', 'alerts'],
      },
      {
        id: 'automation-events',
        labelEn: 'Event Manager & Outbox',
        labelBn: 'ইভেন্ট ম্যানেজার',
        icon: ClipboardList,
        status: 'live',
        roles: ['owner', 'administrator'],
        keywords: ['outbox', 'event', 'registry'],
      },
      {
        id: 'automation-rules',
        labelEn: 'Automation Rules',
        labelBn: 'অটোমেশন নিয়ম',
        icon: Sliders,
        status: 'live',
        roles: ['owner', 'administrator', 'manager'],
        keywords: ['rule', 'builder', 'conditions', 'trigger'],
      },
      {
        id: 'automation-destinations',
        labelEn: 'Destinations',
        labelBn: 'ডেস্টিনেশনসমূহ',
        icon: Navigation,
        status: 'live',
        roles: ['owner', 'administrator'],
        keywords: ['groups', 'segments', 'orders', 'finance', 'security'],
      },
      {
        id: 'automation-integrations',
        labelEn: 'WhatsApp / TG / Email / Push',
        labelBn: 'হোয়াটসঅ্যাপ ও চ্যানেল',
        icon: Plug,
        status: 'live',
        roles: ['owner', 'administrator'],
        keywords: ['whatsapp', 'telegram', 'email', 'web push', 'gateway'],
      },
      {
        id: 'automation-whatsapp',
        labelEn: 'WhatsApp Gateway & Groups',
        labelBn: 'হোয়াটসঅ্যাপ গেটওয়ে',
        icon: MessageSquare,
        status: 'live',
        roles: ['owner', 'administrator'],
        keywords: ['whatsapp', 'gateway', 'groups', 'qr', 'waha', 'meta'],
      },
      {
        id: 'automation-templates',
        labelEn: 'Message Templates',
        labelBn: 'মেসেজ টেমপ্লেট',
        icon: FileText,
        status: 'live',
        roles: ['owner', 'administrator', 'manager'],
        keywords: ['template', 'bengali', 'english', 'variables'],
      },
      {
        id: 'automation-reports',
        labelEn: 'Scheduled Reports',
        labelBn: 'শিডিউলড রিপোর্ট',
        icon: BarChart3,
        status: 'live',
        roles: ['owner', 'administrator', 'manager'],
        keywords: ['daily', 'weekly', 'monthly', '10pm', 'dhaka'],
      },
      {
        id: 'automation-customer-activity',
        labelEn: 'Customer Activity',
        labelBn: 'গ্রাহক অ্যাক্টিভিটি',
        icon: Users,
        status: 'live',
        roles: ['owner', 'administrator', 'manager'],
        keywords: ['activity', 'views', 'searches', 'abandoned'],
      },
      {
        id: 'automation-security',
        labelEn: 'Security Alerts',
        labelBn: 'সিকিউরিটি অ্যালার্ট',
        icon: Shield,
        status: 'live',
        roles: ['owner', 'administrator'],
        keywords: ['login', 'failed', 'password', 'permission'],
      },
      {
        id: 'automation-queue',
        labelEn: 'Queue, Logs & DLQ',
        labelBn: 'কিউ ও ডেলিভারি লগ',
        icon: Bell,
        status: 'live',
        roles: ['owner', 'administrator', 'manager'],
        keywords: ['queue', 'logs', 'failed', 'retry', 'dead letter'],
      },
      {
        id: 'automation-settings',
        labelEn: 'Usage, Costs & Settings',
        labelBn: 'খরচ ও সেটিংস',
        icon: Coins,
        status: 'live',
        roles: ['owner', 'administrator'],
        keywords: ['budget', 'limits', 'quiet hours', 'retention'],
      },
    ],
  },
  {
    id: 'support-center',
    labelEn: 'Support Center',
    labelBn: 'সাপোর্ট সেন্টার',
    items: [
      {
        id: 'support-dashboard',
        labelEn: 'Support Dashboard',
        labelBn: 'সাপোর্ট ড্যাশবোর্ড',
        icon: LayoutDashboard,
        status: 'live',
        roles: ['owner', 'administrator', 'manager', 'sales_staff', 'delivery_staff', 'inventory_manager'],
        keywords: ['support', 'sla', 'csat', 'kpi'],
      },
      {
        id: 'support-inbox',
        labelEn: 'Unified Inbox & All Tickets',
        labelBn: 'ইউনিফাইড ইনবক্স',
        icon: MessageSquare,
        status: 'live',
        roles: ['owner', 'administrator', 'manager', 'sales_staff', 'delivery_staff', 'inventory_manager'],
        keywords: ['tickets', 'inbox', 'complaints', 'replies'],
      },
      {
        id: 'support-my',
        labelEn: 'My Tickets',
        labelBn: 'আমার টিকিট',
        icon: UserCheck,
        status: 'live',
        roles: ['owner', 'administrator', 'manager', 'sales_staff', 'delivery_staff', 'inventory_manager'],
        keywords: ['assigned', 'agent'],
      },
      {
        id: 'support-unassigned',
        labelEn: 'Unassigned Queue',
        labelBn: 'অনির্ধারিত টিকিট',
        icon: ClipboardList,
        status: 'live',
        roles: ['owner', 'administrator', 'manager'],
        keywords: ['unassigned', 'triage'],
      },
      {
        id: 'support-delivery',
        labelEn: 'Delivery Issues',
        labelBn: 'ডেলিভারি অভিযোগ',
        icon: Truck,
        status: 'live',
        roles: ['owner', 'administrator', 'manager', 'delivery_staff'],
        keywords: ['delay', 'courier', 'missing', 'damaged'],
      },
      {
        id: 'support-quality',
        labelEn: 'Product Quality Issues',
        labelBn: 'চালের মান অভিযোগ',
        icon: Shield,
        status: 'live',
        roles: ['owner', 'administrator', 'manager', 'inventory_manager'],
        keywords: ['quality', 'weight', 'batch', 'quarantine'],
      },
      {
        id: 'support-live-chat',
        labelEn: 'Live Chat',
        labelBn: 'লাইভ চ্যাট',
        icon: Bell,
        status: 'live',
        roles: ['owner', 'administrator', 'manager', 'sales_staff'],
        keywords: ['chat', 'visitor', 'widget'],
      },
      {
        id: 'support-templates',
        labelEn: 'Response Templates',
        labelBn: 'উত্তর টেমপ্লেট',
        icon: FileText,
        status: 'live',
        roles: ['owner', 'administrator', 'manager', 'sales_staff'],
        keywords: ['canned', 'macros', 'replies'],
      },
      {
        id: 'support-kb',
        labelEn: 'Knowledge Base',
        labelBn: 'নলেজ বেস ও FAQ',
        icon: Globe,
        status: 'live',
        roles: ['owner', 'administrator', 'manager', 'content_editor'],
        keywords: ['faq', 'help', 'articles'],
      },
      {
        id: 'support-feedback',
        labelEn: 'CSAT Feedback',
        labelBn: 'গ্রাহক সন্তুষ্টি',
        icon: Award,
        status: 'live',
        roles: ['owner', 'administrator', 'manager'],
        keywords: ['rating', 'csat', 'feedback'],
      },
      {
        id: 'support-reports',
        labelEn: 'Support Reports',
        labelBn: 'সাপোর্ট রিপোর্ট',
        icon: BarChart3,
        status: 'live',
        roles: ['owner', 'administrator', 'manager'],
        keywords: ['sla', 'reports', 'csv'],
      },
      {
        id: 'support-settings',
        labelEn: 'Departments & SLA',
        labelBn: 'বিভাগ ও SLA সেটিংস',
        icon: Settings,
        status: 'live',
        roles: ['owner', 'administrator'],
        keywords: ['departments', 'sla', 'widget'],
      },
    ],
  },
  {
    id: 'finance',
    labelEn: 'Finance',
    labelBn: 'ফিন্যান্স',
    items: [
      {
        id: 'transactions',
        labelEn: 'Finance dashboard & ledger',
        labelBn: 'ফিন্যান্স ও লেজার',
        icon: Receipt,
        status: 'live',
        roles: ['owner', 'administrator'],
        keywords: ['ledger', 'cod', 'bkash', 'dashboard'],
      },
      {
        id: 'accounting-coa',
        labelEn: 'Chart of accounts',
        labelBn: 'চার্ট অফ অ্যাকাউন্টস',
        icon: ClipboardList,
        status: 'live',
        roles: ['owner', 'administrator'],
        keywords: ['coa', 'accounts', 'periods'],
      },
      {
        id: 'accounting-journal',
        labelEn: 'Journal entries',
        labelBn: 'জার্নাল এন্ট্রি',
        icon: FileText,
        status: 'live',
        roles: ['owner', 'administrator'],
        keywords: ['debit', 'credit', 'opening balance', 'reversal'],
      },
      {
        id: 'payments',
        labelEn: 'Treasury & accounts',
        labelBn: 'ক্যাশ, ব্যাংক ও বিকাশ',
        icon: CreditCard,
        status: 'live',
        roles: ['owner', 'administrator'],
        keywords: ['bkash', 'nagad', 'cash', 'bank', 'transfer'],
      },
      {
        id: 'expenses',
        labelEn: 'Expenses',
        labelBn: 'খরচ',
        icon: Wallet,
        status: 'live',
        roles: ['owner', 'administrator'],
        keywords: ['operating', 'delivery cost', 'rent'],
      },
      {
        id: 'invoices',
        labelEn: 'Tax & statements',
        labelBn: 'ট্যাক্স ও স্টেটমেন্ট',
        icon: FileText,
        status: 'live',
        roles: ['owner', 'administrator', 'manager', 'sales_staff'],
        keywords: ['print', 'receipt', 'tin', 'bin', 'nbr'],
      },
      {
        id: 'profit-loss',
        labelEn: 'P&L & Balance Sheet',
        labelBn: 'লাভ-ক্ষতি ও ব্যালেন্স শিট',
        icon: TrendingUp,
        status: 'live',
        roles: ['owner', 'administrator'],
        keywords: ['cogs', 'gross profit', 'balance sheet'],
      },
      {
        id: 'supplier-payments',
        labelEn: 'Receivables & payables',
        labelBn: 'বকেয়া ও পাওনা',
        icon: Building2,
        status: 'live',
        roles: ['owner', 'administrator'],
        keywords: ['ar', 'ap', 'mill', 'vendor', 'payout'],
      },
    ],
  },
  {
    id: 'administration',
    labelEn: 'Administration',
    labelBn: 'অ্যাডমিনিস্ট্রেশন',
    items: [
      {
        id: 'settings-general',
        labelEn: 'Global website settings',
        labelBn: 'ওয়েবসাইট সেটিংস ও ব্র্যান্ডিং',
        icon: Settings,
        status: 'live',
        roles: ['owner', 'administrator'],
        keywords: ['domain', 'timezone', 'currency', 'logo', 'favicon', 'social', 'seo', 'contact', 'hours'],
      },
      {
        id: 'settings-store',
        labelEn: 'Theme & store settings',
        labelBn: 'থিম ও স্টোর সেটিংস',
        icon: Store,
        status: 'live',
        roles: ['owner', 'administrator'],
        keywords: ['theme', 'colors', 'hours', 'saidpur', 'contact'],
      },
      {
        id: 'settings-payment',
        labelEn: 'Payment settings',
        labelBn: 'পেমেন্ট সেটিংস',
        icon: Sliders,
        status: 'planned',
        phase: 'Phase 3',
        roles: ['owner', 'administrator'],
        keywords: ['bkash', 'nagad', 'cod'],
      },
      {
        id: 'settings-integrations',
        labelEn: 'Integration settings',
        labelBn: 'ইন্টিগ্রেশন',
        icon: Plug,
        status: 'live',
        roles: ['owner', 'administrator'],
        keywords: ['telegram', 'webhook', 'courier api'],
      },
      {
        id: 'staff',
        labelEn: 'Staff management',
        labelBn: 'স্টাফ ব্যবস্থাপনা',
        icon: Users,
        status: 'live',
        roles: ['owner', 'administrator'],
        keywords: ['team', 'accounts'],
      },
      {
        id: 'roles',
        labelEn: 'Roles and permissions',
        labelBn: 'রোল ও অনুমতি',
        icon: Shield,
        status: 'live',
        roles: ['owner'],
        keywords: ['rbac', 'access'],
      },
      {
        id: 'activity-logs',
        labelEn: 'Activity logs',
        labelBn: 'অ্যাক্টিভিটি লগ',
        icon: Activity,
        status: 'live',
        roles: ['owner', 'administrator'],
        keywords: ['audit', 'history'],
      },
      {
        id: 'backup-restore',
        labelEn: 'Backup and restore',
        labelBn: 'ব্যাকআপ ও রিস্টোর',
        icon: DatabaseBackup,
        status: 'live',
        roles: ['owner', 'administrator'],
        keywords: ['json', 'export', 'import', 'reset'],
      },
      {
        id: 'system-health',
        labelEn: 'System health',
        labelBn: 'সিস্টেম স্ট্যাটাস',
        icon: HeartPulse,
        status: 'live',
        roles: ['owner', 'administrator'],
        keywords: ['storage', 'localstorage', 'diagnostics'],
      },
      {
        id: 'launch-control',
        labelEn: 'Launch Control Center',
        labelBn: 'লঞ্চ কন্ট্রোল সেন্টার',
        icon: Shield,
        status: 'live',
        roles: ['owner', 'administrator'],
        keywords: ['launch', 'gates', 'soft launch', 'reconciliation', 'emergency', 'sop'],
      },
      {
        id: 'loyalty-dashboard',
        labelEn: 'Loyalty & Membership',
        labelBn: 'লয়্যালটি ও মেম্বারশিপ',
        icon: Award,
        status: 'live',
        phase: 'Phase 9',
        roles: ['owner', 'administrator', 'manager'],
        keywords: ['loyalty', 'points', 'tiers', 'referral', 'rice plan', 'rewards'],
      },
      {
        id: 'supply-chain',
        labelEn: 'Supply Chain & Locations',
        labelBn: 'সাপ্লাই চেইন ও গুদাম',
        icon: Boxes,
        status: 'live',
        phase: 'Phase 10',
        roles: ['owner', 'administrator', 'manager', 'inventory_manager'],
        keywords: ['warehouse', 'branch', 'location', 'transfer', 'batch', 'quarantine', 'procurement'],
      },
    ],
  },
];

export function findNavItem(moduleId: AdminModuleId): { group: AdminNavGroup; item: AdminNavItem } | null {
  for (const group of ADMIN_NAV_GROUPS) {
    const item = group.items.find((i) => i.id === moduleId);
    if (item) return { group, item };
  }
  return null;
}
