import { FormEvent, useState } from 'react';
import { ExternalLink, Eye, EyeOff, Lock, LogOut, Minus, Plus } from 'lucide-react';
import {
  AppRoute,
  Lang,
  OrderReceipt,
  OrderStatus,
  PromoCode,
  RiceCategory,
  RiceProduct,
  SiteCmsContent,
  WholesaleInquiry,
} from '../types';
import { formatBDT, toLocaleDigits } from '../data/translations';
import { getOrderStatusLabel } from '../utils/commerce';
import { CmsControlPanel } from './CmsControlPanel';
import { ProductCmsEditor } from './ProductCmsEditor';

type AdminTab = 'cms' | 'catalog' | 'orders' | 'inventory' | 'promos';

interface AdminDashboardPageProps {
  lang: Lang;
  products: RiceProduct[];
  orders: OrderReceipt[];
  promos: PromoCode[];
  wholesaleInquiries: WholesaleInquiry[];
  cms: SiteCmsContent;
  onUpdateOrderStatus: (orderId: string, status: OrderStatus) => void;
  onUpdateProductStock: (productId: string, delta: number) => void;
  onToggleProductStockFlag: (productId: string) => void;
  onUpdateProductBasePrice: (productId: string, newFiveKgPrice: number) => void;
  onAddProduct: (product: RiceProduct) => void;
  onUpdateProduct: (product: RiceProduct) => void;
  onDeleteProduct: (productId: string) => void;
  onTogglePromo: (code: string) => void;
  onAddPromo: (promo: PromoCode) => void;
  onUpdateWholesaleStatus: (id: string, status: WholesaleInquiry['status']) => void;
  onUpdateCms: (nextCms: SiteCmsContent) => void;
  onResetCms: () => void;
  onNavigate: (route: AppRoute) => void;
}

const ORDER_STATUSES: OrderStatus[] = ['pending', 'packed', 'shipped', 'delivered', 'cancelled'];
const CMS_AUTH_STORAGE_KEY = 'chalbari_cms_auth_v1';
const CMS_USERNAME = 'tohriyo';
const CMS_PASSWORD = '1122';

function readCmsAuth(): boolean {
  try {
    return window.sessionStorage.getItem(CMS_AUTH_STORAGE_KEY) === '1';
  } catch {
    return false;
  }
}

export function AdminDashboardPage({
  lang,
  products,
  orders,
  promos,
  wholesaleInquiries,
  cms,
  onUpdateOrderStatus,
  onUpdateProductStock,
  onToggleProductStockFlag,
  onUpdateProductBasePrice,
  onAddProduct,
  onUpdateProduct,
  onDeleteProduct,
  onTogglePromo,
  onAddPromo,
  onUpdateWholesaleStatus,
  onUpdateCms,
  onResetCms,
  onNavigate,
}: AdminDashboardPageProps) {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(() => readCmsAuth());
  const [loginUser, setLoginUser] = useState('');
  const [loginPass, setLoginPass] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [loginError, setLoginError] = useState<string | null>(null);

  const [tab, setTab] = useState<AdminTab>('cms');
  const [showAddProduct, setShowAddProduct] = useState(false);

  // New Promo form state
  const [promoCodeInput, setPromoCodeInput] = useState('');
  const [promoType, setPromoType] = useState<PromoCode['type']>('percent');
  const [promoValue, setPromoValue] = useState(10);
  const [promoMinSubtotal, setPromoMinSubtotal] = useState(1000);

  // Add Product form state
  const [newNameEn, setNewNameEn] = useState('');
  const [newNameBn, setNewNameBn] = useState('');
  const [newOrigin, setNewOrigin] = useState('Dinajpur');
  const [newCategory, setNewCategory] = useState<Exclude<RiceCategory, 'all'>>('miniket');
  const [newPrice5kg, setNewPrice5kg] = useState(480);
  const [newStock, setNewStock] = useState(30);

  const totalRevenue = orders
    .filter((o) => o.status !== 'cancelled')
    .reduce((sum, o) => sum + o.totalBdt, 0);
  const activeOrdersCount = orders.filter(
    (o) => o.status === 'pending' || o.status === 'packed' || o.status === 'shipped'
  ).length;
  const totalSacksInStock = products.reduce((sum, p) => sum + (p.inStock ? p.stockSacks : 0), 0);

  const handleCreateProduct = (e: FormEvent) => {
    e.preventDefault();
    if (!newNameEn.trim()) return;
    const slug = newNameEn
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-');
    const p5 = Math.max(200, Number(newPrice5kg) || 450);
    const p10 = Math.round(p5 * 1.94);
    const p25 = Math.round(p5 * 4.65);

    const imageByCat: Record<Exclude<RiceCategory, 'all'>, string> = {
      miniket: '/src/assets/images/rice_miniket_daily_1795860160303.jpg',
      nazirshail: '/src/assets/images/rice_jira_shail_1795860161233.jpg',
      basmati: '/src/assets/images/rice_jira_shail_1795860161233.jpg',
      fiber: '/src/assets/images/rice_amon_full_fiber_1795860158664.jpg',
      black: '/src/assets/images/rice_amon_full_fiber_1795860158664.jpg',
      aromatic: '/src/assets/images/rice_chinigura_polao_1795860162179.jpg',
      katari: '/src/assets/images/rice_chinigura_polao_1795860162179.jpg',
      chinigura: '/src/assets/images/rice_chinigura_polao_1795860162179.jpg',
      specialty: '/src/assets/images/rice_miniket_daily_1795860160303.jpg',
      khud: '/src/assets/images/rice_amon_half_fiber_1795860157645.jpg',
    };

    const created: RiceProduct = {
      id: `${slug}-${Date.now().toString().slice(-4)}`,
      slug: `${slug}-${Date.now().toString().slice(-4)}`,
      category: newCategory,
      featuredRank: products.length + 1,
      fiberScore: newCategory === 'fiber' ? 92 : 38,
      name: { en: newNameEn.trim(), bn: newNameBn.trim() || newNameEn.trim() },
      tagline: {
        en: `Freshly milled single-origin ${newOrigin} harvest packed cleanly in sealed sacks.`,
        bn: `${newOrigin} থেকে সরাসরি সংগৃহীত তাজা ও খাঁটি চাল।`,
      },
      origin: { en: newOrigin, bn: newOrigin },
      harvestSeason: { en: 'Current Harvest', bn: 'নতুন ফসল' },
      dietNote: {
        en: newCategory === 'fiber' ? 'High Fiber · Natural' : 'Fresh Mill · Clean Grain',
        bn: newCategory === 'fiber' ? 'উচ্চ ফাইবার · প্রাকৃতিক' : 'তাজা মিল · খাঁটি দানা',
      },
      description: {
        en: `Added directly from Chalbari Store Manager. Sourced from ${newOrigin} and milled without artificial polishing.`,
        bn: `${newOrigin} থেকে সংগৃহীত ও কৃত্রিম পালিশমুক্ত খাঁটি চাল।`,
      },
      grainType: { en: 'Selected Parboiled Grain', bn: 'বাছাইকৃত সিদ্ধ চাল' },
      fiberLevel: {
        en: newCategory === 'fiber' ? 'Full Natural Bran' : 'Everyday Milled',
        bn: newCategory === 'fiber' ? 'পূর্ণ প্রাকৃতিক ফাইবার' : 'প্রতিদিনের ছাঁটা চাল',
      },
      waterRatio: { en: '1 : 2.1 (rice to water)', bn: '১ : ২.১' },
      soakTime: { en: '15 mins optional', bn: '১৫ মিনিট (ঐচ্ছিক)' },
      cookTime: { en: '20–24 mins', bn: '২০–২৪ মিনিট' },
      bestFor: { en: 'Daily family dining and curries', bn: 'প্রতিদিনের পারিবারিক খাবার' },
      cookingTip: {
        en: 'Rinse gently twice and rest 5 minutes covered after draining.',
        bn: 'দুবার ধুয়ে রান্নার পর ৫ মিনিট ঢেকে রাখুন।',
      },
      image: imageByCat[newCategory],
      defaultWeight: 10,
      packs: [
        { weightKg: 5, priceBdt: p5 },
        { weightKg: 10, priceBdt: p10 },
        { weightKg: 25, priceBdt: p25 },
      ],
      inStock: true,
      stockSacks: Math.max(1, Number(newStock) || 20),
    };

    onAddProduct(created);
    setNewNameEn('');
    setNewNameBn('');
    setShowAddProduct(false);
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

  const handleCmsLogin = (e: FormEvent) => {
    e.preventDefault();
    setLoginError(null);
    if (loginUser.trim() === CMS_USERNAME && loginPass === CMS_PASSWORD) {
      try {
        window.sessionStorage.setItem(CMS_AUTH_STORAGE_KEY, '1');
      } catch {
        // ignore storage errors
      }
      setIsAuthenticated(true);
      setLoginPass('');
      return;
    }
    setLoginError(
      lang === 'en'
        ? 'Invalid username or password.'
        : 'ইউজারনেম বা পাসওয়ার্ড সঠিক নয়।'
    );
  };

  const handleCmsLogout = () => {
    try {
      window.sessionStorage.removeItem(CMS_AUTH_STORAGE_KEY);
    } catch {
      // ignore storage errors
    }
    setIsAuthenticated(false);
    setLoginUser('');
    setLoginPass('');
  };

  if (!isAuthenticated) {
    return (
      <div className="py-14 sm:py-20">
        <div className="max-w-md mx-auto px-4">
          <form
            onSubmit={handleCmsLogin}
            className="bg-white rounded-2xl border border-[#DADCE0] p-6 sm:p-8 space-y-5 shadow-xs"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#E6F4EA] text-[#137333] flex items-center justify-center shrink-0">
                <Lock className="w-5 h-5" aria-hidden="true" />
              </div>
              <div>
                <p className="text-xs font-medium text-[#137333]">
                  {lang === 'en' ? 'Chalbari Back Office' : 'চালবাড়ি অ্যাডমিন'}
                </p>
                <h1 className="font-serif text-2xl font-semibold text-[#202124]">
                  {lang === 'en' ? 'CMS Panel Login' : 'সিএমএস প্যানেল লগইন'}
                </h1>
              </div>
            </div>

            <div className="space-y-3.5">
              <div>
                <label
                  htmlFor="cms-username"
                  className="block text-xs font-medium text-[#5F6368] mb-1"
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
                  className="w-full px-3.5 py-2.5 text-sm bg-[#F8F9FA] border border-[#DADCE0] rounded-lg text-[#202124] focus:outline-none focus:border-[#137333]"
                />
              </div>

              <div>
                <label
                  htmlFor="cms-password"
                  className="block text-xs font-medium text-[#5F6368] mb-1"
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
                    className="w-full pl-3.5 pr-10 py-2.5 text-sm bg-[#F8F9FA] border border-[#DADCE0] rounded-lg text-[#202124] focus:outline-none focus:border-[#137333]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPass((v) => !v)}
                    aria-label={
                      showPass
                        ? lang === 'en'
                          ? 'Hide password'
                          : 'পাসওয়ার্ড লুকান'
                        : lang === 'en'
                        ? 'Show password'
                        : 'পাসওয়ার্ড দেখুন'
                    }
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-[#5F6368] hover:text-[#202124] cursor-pointer"
                  >
                    {showPass ? (
                      <EyeOff className="w-4 h-4" aria-hidden="true" />
                    ) : (
                      <Eye className="w-4 h-4" aria-hidden="true" />
                    )}
                  </button>
                </div>
              </div>
            </div>

            {loginError && (
              <p className="text-xs font-medium text-red-700 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
                {loginError}
              </p>
            )}

            <button
              type="submit"
              className="w-full py-2.5 px-4 rounded-lg bg-[#137333] hover:bg-[#0D652D] text-white text-sm font-semibold transition-colors cursor-pointer"
            >
              {lang === 'en' ? 'Sign In to CMS' : 'সিএমএস-এ প্রবেশ করুন'}
            </button>

            <button
              type="button"
              onClick={() => onNavigate({ page: 'home' })}
              className="w-full py-2 text-xs font-medium text-[#5F6368] hover:text-[#202124] cursor-pointer"
            >
              {lang === 'en' ? '← Back to Storefront' : '← স্টোরে ফিরে যান'}
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="py-10 sm:py-14">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-medium text-[#137333]">
              {lang === 'en' ? 'Chalbari Back Office & CMS' : 'চালবাড়ি পরিচালনা ও সিএমএস'}
            </p>
            <h1 className="mt-1 font-serif text-3xl font-semibold tracking-tight text-[#202124]">
              {lang === 'en' ? 'CMS Control & Store Manager' : 'সিএমএস কন্ট্রোল ও স্টোর ম্যানেজার'}
            </h1>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onNavigate({ page: 'home' })}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-[#DADCE0] bg-white hover:bg-[#F8F9FA] text-xs font-semibold text-[#202124] cursor-pointer"
            >
              <span>{lang === 'en' ? 'Preview Storefront' : 'স্টোর দেখুন'}</span>
              <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={handleCmsLogout}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#DADCE0] bg-white hover:bg-red-50 hover:border-red-200 hover:text-red-700 text-xs font-medium text-[#5F6368] cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{lang === 'en' ? 'Logout' : 'লগ আউট'}</span>
            </button>
          </div>
        </div>

        {/* 4-Column KPI Summary Strip */}
        <div className="grid grid-cols-2 lg:grid-cols-4 border-t border-b border-[#DADCE0] divide-y lg:divide-y-0 lg:divide-x divide-[#DADCE0] bg-white rounded-xl border">
          <div className="p-5">
            <p className="text-xs text-[#5F6368]">{lang === 'en' ? 'Gross Revenue' : 'মোট বিক্রয়'}</p>
            <p className="mt-1.5 font-serif text-2xl font-semibold text-[#202124] tabular-nums">
              {formatBDT(totalRevenue, lang)}
            </p>
          </div>
          <div className="p-5">
            <p className="text-xs text-[#5F6368]">
              {lang === 'en' ? 'Active Orders' : 'চলমান অর্ডার'}
            </p>
            <p className="mt-1.5 font-serif text-2xl font-semibold text-[#202124] tabular-nums">
              {toLocaleDigits(activeOrdersCount, lang)} / {toLocaleDigits(orders.length, lang)}
            </p>
          </div>
          <div className="p-5">
            <p className="text-xs text-[#5F6368]">
              {lang === 'en' ? 'Sacks Ready in Mill' : 'মজুদ বস্তা'}
            </p>
            <p className="mt-1.5 font-serif text-2xl font-semibold text-[#202124] tabular-nums">
              {toLocaleDigits(totalSacksInStock, lang)}
            </p>
          </div>
          <div className="p-5">
            <p className="text-xs text-[#5F6368]">
              {lang === 'en' ? 'Wholesale Quotes' : 'পাইকারি অনুরোধ'}
            </p>
            <p className="mt-1.5 font-serif text-2xl font-semibold text-[#202124] tabular-nums">
              {toLocaleDigits(wholesaleInquiries.length, lang)}
            </p>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex flex-wrap items-center gap-1 p-1 rounded-lg bg-[#F8F9FA] border border-[#DADCE0] w-fit">
          {(
            [
              { id: 'cms', label: lang === 'en' ? 'Site Content CMS' : 'সাইট কনটেন্ট (CMS)' },
              { id: 'catalog', label: lang === 'en' ? 'Product CMS' : 'পণ্য কনটেন্ট' },
              { id: 'orders', label: lang === 'en' ? 'Orders & Fulfillment' : 'অর্ডার ব্যবস্থাপনা' },
              { id: 'inventory', label: lang === 'en' ? 'Inventory & Pricing' : 'স্টক ও মূল্য' },
              { id: 'promos', label: lang === 'en' ? 'Promos & Wholesale' : 'প্রোমো ও পাইকারি' },
            ] as { id: AdminTab; label: string }[]
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={`px-4 py-2 text-xs sm:text-sm font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                tab === item.id
                  ? 'bg-[#137333] text-white'
                  : 'text-[#5F6368] hover:text-[#202124]'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        {/* TAB: SITE CONTENT CMS */}
        {tab === 'cms' && (
          <CmsControlPanel
            lang={lang}
            cms={cms}
            onSaveCms={onUpdateCms}
            onResetCms={onResetCms}
          />
        )}

        {/* TAB: PRODUCT CMS */}
        {tab === 'catalog' && (
          <ProductCmsEditor
            lang={lang}
            products={products}
            onSaveProduct={onUpdateProduct}
            onDeleteProduct={onDeleteProduct}
          />
        )}

        {/* TAB 1: ORDERS */}
        {tab === 'orders' && (
          <div className="bg-white rounded-xl border border-[#DADCE0] overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-[#DADCE0] text-xs text-[#5F6368]">
                  <th className="py-3.5 px-5 font-medium">Order</th>
                  <th className="py-3.5 px-5 font-medium">Customer</th>
                  <th className="py-3.5 px-5 font-medium">Payment</th>
                  <th className="py-3.5 px-5 font-medium">Total</th>
                  <th className="py-3.5 px-5 font-medium">Fulfillment Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#DADCE0]">
                {orders.map((order) => (
                  <tr key={order.id}>
                    <td className="py-4 px-5 font-semibold text-[#202124] tabular-nums whitespace-nowrap">
                      #{order.id}
                    </td>
                    <td className="py-4 px-5">
                      <p className="font-medium text-[#202124]">{order.customerName}</p>
                      <p className="text-xs text-[#5F6368] tabular-nums">
                        {order.phone} · {order.zone === 'dhaka' ? 'Dhaka' : 'Nationwide'}
                      </p>
                    </td>
                    <td className="py-4 px-5 text-xs text-[#5F6368] whitespace-nowrap">
                      {order.paymentMethod.toUpperCase()}
                      {order.transactionId ? ` · ${order.transactionId}` : ''}
                    </td>
                    <td className="py-4 px-5 font-semibold text-[#202124] tabular-nums whitespace-nowrap">
                      {formatBDT(order.totalBdt, lang)}
                    </td>
                    <td className="py-4 px-5">
                      <select
                        aria-label={`Status for order ${order.id}`}
                        value={order.status}
                        onChange={(e) =>
                          onUpdateOrderStatus(order.id, e.target.value as OrderStatus)
                        }
                        className="py-1.5 px-2.5 text-xs font-medium bg-[#F8F9FA] border border-[#DADCE0] rounded-md text-[#202124] focus:outline-none focus:border-[#137333] cursor-pointer"
                      >
                        {ORDER_STATUSES.map((st) => (
                          <option key={st} value={st}>
                            {getOrderStatusLabel(st, lang)}
                          </option>
                        ))}
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* TAB 2: INVENTORY & PRICING */}
        {tab === 'inventory' && (
          <div className="space-y-5">
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => setShowAddProduct((v) => !v)}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg bg-[#137333] hover:bg-[#0D652D] text-white text-xs font-medium cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>{lang === 'en' ? 'Add Rice Variety' : 'নতুন চাল যোগ করুন'}</span>
              </button>
            </div>

            {showAddProduct && (
              <form
                onSubmit={handleCreateProduct}
                className="bg-white rounded-xl border border-[#DADCE0] p-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3 items-end"
              >
                <div className="lg:col-span-2">
                  <label className="block text-xs text-[#5F6368] mb-1">Name (English)</label>
                  <input
                    type="text"
                    required
                    value={newNameEn}
                    onChange={(e) => setNewNameEn(e.target.value)}
                    placeholder="e.g. Kataribhog Heritage Rice"
                    className="w-full px-3 py-2 text-sm bg-[#F8F9FA] border border-[#DADCE0] rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs text-[#5F6368] mb-1">Name (বাংলা)</label>
                  <input
                    type="text"
                    value={newNameBn}
                    onChange={(e) => setNewNameBn(e.target.value)}
                    placeholder="কাটারিভোগ চাল"
                    className="w-full px-3 py-2 text-sm bg-[#F8F9FA] border border-[#DADCE0] rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs text-[#5F6368] mb-1">Origin</label>
                  <input
                    type="text"
                    value={newOrigin}
                    onChange={(e) => setNewOrigin(e.target.value)}
                    className="w-full px-3 py-2 text-sm bg-[#F8F9FA] border border-[#DADCE0] rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs text-[#5F6368] mb-1">Category & 5kg ৳</label>
                  <div className="flex gap-1.5">
                    <select
                      value={newCategory}
                      onChange={(e) =>
                        setNewCategory(e.target.value as Exclude<RiceCategory, 'all'>)
                      }
                      className="w-1/2 px-2 py-2 text-xs bg-[#F8F9FA] border border-[#DADCE0] rounded-lg"
                    >
                      <option value="miniket">Miniket</option>
                      <option value="nazirshail">Nazirshail</option>
                      <option value="basmati">Basmati</option>
                      <option value="fiber">Brown / Fiber</option>
                      <option value="black">Black Rice</option>
                      <option value="aromatic">Aromatic</option>
                      <option value="katari">Kataribhog</option>
                      <option value="chinigura">Chinigura</option>
                      <option value="specialty">Specialty</option>
                      <option value="khud">Khud</option>
                    </select>
                    <input
                      type="number"
                      min={200}
                      value={newPrice5kg}
                      onChange={(e) => setNewPrice5kg(Number(e.target.value))}
                      className="w-1/2 px-2 py-2 text-xs tabular-nums bg-[#F8F9FA] border border-[#DADCE0] rounded-lg"
                    />
                  </div>
                </div>
                <div className="flex gap-2">
                  <input
                    type="number"
                    min={1}
                    aria-label="Stock sacks"
                    value={newStock}
                    onChange={(e) => setNewStock(Number(e.target.value))}
                    className="w-16 px-2 py-2 text-xs tabular-nums bg-[#F8F9FA] border border-[#DADCE0] rounded-lg"
                  />
                  <button
                    type="submit"
                    className="flex-1 py-2 px-3 rounded-lg bg-[#137333] text-white text-xs font-medium cursor-pointer"
                  >
                    Publish
                  </button>
                </div>
              </form>
            )}

            <div className="bg-white rounded-xl border border-[#DADCE0] overflow-x-auto">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="border-b border-[#DADCE0] text-xs text-[#5F6368]">
                    <th className="py-3.5 px-5 font-medium">Variety</th>
                    <th className="py-3.5 px-5 font-medium">Origin</th>
                    <th className="py-3.5 px-5 font-medium">5kg Base Price (৳)</th>
                    <th className="py-3.5 px-5 font-medium">Sacks in Stock</th>
                    <th className="py-3.5 px-5 font-medium">Availability</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#DADCE0]">
                  {products.map((prod) => (
                    <tr key={prod.id}>
                      <td className="py-3.5 px-5 font-medium text-[#202124]">{prod.name[lang]}</td>
                      <td className="py-3.5 px-5 text-xs text-[#5F6368]">{prod.origin[lang]}</td>
                      <td className="py-3.5 px-5">
                        <input
                          type="number"
                          min={200}
                          step={5}
                          aria-label={`5kg price for ${prod.name.en}`}
                          value={prod.packs[0].priceBdt}
                          onChange={(e) =>
                            onUpdateProductBasePrice(prod.id, Number(e.target.value))
                          }
                          className="w-24 px-2.5 py-1.5 text-xs tabular-nums bg-[#F8F9FA] border border-[#DADCE0] rounded-md"
                        />
                      </td>
                      <td className="py-3.5 px-5">
                        <div className="inline-flex items-center border border-[#DADCE0] rounded-md bg-[#F8F9FA]">
                          <button
                            type="button"
                            onClick={() => onUpdateProductStock(prod.id, -5)}
                            className="w-7 h-7 flex items-center justify-center hover:bg-[#F8F9FA] cursor-pointer"
                            aria-label="Decrease stock by 5"
                          >
                            <Minus className="w-3 h-3" />
                          </button>
                          <span className="w-10 text-center text-xs font-semibold tabular-nums">
                            {prod.stockSacks}
                          </span>
                          <button
                            type="button"
                            onClick={() => onUpdateProductStock(prod.id, 5)}
                            className="w-7 h-7 flex items-center justify-center hover:bg-[#F8F9FA] cursor-pointer"
                            aria-label="Increase stock by 5"
                          >
                            <Plus className="w-3 h-3" />
                          </button>
                        </div>
                      </td>
                      <td className="py-3.5 px-5">
                        <button
                          type="button"
                          onClick={() => onToggleProductStockFlag(prod.id)}
                          className={`px-3 py-1 rounded-md text-xs font-medium border cursor-pointer ${
                            prod.inStock && prod.stockSacks > 0
                              ? 'bg-[#E6F4EA] text-[#137333] border-[#137333]/30'
                              : 'bg-red-50 text-red-700 border-red-200'
                          }`}
                        >
                          {prod.inStock && prod.stockSacks > 0 ? 'In Stock' : 'Out of Stock'}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 3: PROMOS & WHOLESALE */}
        {tab === 'promos' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white rounded-xl border border-[#DADCE0] p-6 space-y-4">
              <h2 className="text-base font-semibold text-[#202124]">
                {lang === 'en' ? 'Active Promo Codes' : 'সক্রিয় প্রোমো কোড'}
              </h2>
              <form
                onSubmit={handleCreatePromo}
                className="grid grid-cols-2 sm:grid-cols-5 gap-2 p-3 rounded-lg bg-[#F8F9FA] border border-[#DADCE0] items-end"
              >
                <div className="col-span-2 sm:col-span-1">
                  <label className="block text-[11px] text-[#5F6368] mb-1">Code</label>
                  <input
                    type="text"
                    required
                    value={promoCodeInput}
                    onChange={(e) => setPromoCodeInput(e.target.value)}
                    placeholder="EID15"
                    className="w-full px-2.5 py-1.5 text-xs bg-white border border-[#DADCE0] rounded-md uppercase"
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-[#5F6368] mb-1">Type</label>
                  <select
                    value={promoType}
                    onChange={(e) => setPromoType(e.target.value as PromoCode['type'])}
                    className="w-full px-2 py-1.5 text-xs bg-white border border-[#DADCE0] rounded-md"
                  >
                    <option value="percent">% Off</option>
                    <option value="fixed">৳ Off</option>
                    <option value="free-shipping">Free Ship</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] text-[#5F6368] mb-1">Value</label>
                  <input
                    type="number"
                    min={1}
                    disabled={promoType === 'free-shipping'}
                    value={promoValue}
                    onChange={(e) => setPromoValue(Number(e.target.value))}
                    className="w-full px-2 py-1.5 text-xs tabular-nums bg-white border border-[#DADCE0] rounded-md disabled:opacity-50"
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-[#5F6368] mb-1">Min ৳</label>
                  <input
                    type="number"
                    min={0}
                    value={promoMinSubtotal}
                    onChange={(e) => setPromoMinSubtotal(Number(e.target.value))}
                    className="w-full px-2 py-1.5 text-xs tabular-nums bg-white border border-[#DADCE0] rounded-md"
                  />
                </div>
                <button
                  type="submit"
                  className="col-span-2 sm:col-span-1 py-1.5 px-3 rounded-md bg-[#137333] hover:bg-[#0D652D] text-white text-xs font-semibold cursor-pointer"
                >
                  {lang === 'en' ? 'Add' : 'যোগ'}
                </button>
              </form>
              <div className="divide-y divide-[#DADCE0]">
                {promos.map((promo) => (
                  <div key={promo.code} className="py-3.5 flex items-center justify-between gap-4">
                    <div>
                      <p className="text-sm font-semibold text-[#202124]">{promo.code}</p>
                      <p className="text-xs text-[#5F6368]">{promo.description[lang]}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onTogglePromo(promo.code)}
                      className={`px-3 py-1.5 rounded-md text-xs font-medium border cursor-pointer ${
                        promo.active
                          ? 'bg-[#E6F4EA] text-[#137333] border-[#137333]/30'
                          : 'bg-[#F8F9FA] text-[#5F6368] border-[#DADCE0]'
                      }`}
                    >
                      {promo.active ? 'Active' : 'Paused'}
                    </button>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-white rounded-xl border border-[#DADCE0] p-6 space-y-4">
              <h2 className="text-base font-semibold text-[#202124]">
                {lang === 'en' ? 'Wholesale B2B Inquiries' : 'পাইকারি অনুরোধসমূহ'}
              </h2>
              <div className="divide-y divide-[#DADCE0]">
                {wholesaleInquiries.map((inq) => {
                  const prod = products.find((p) => p.id === inq.productId);
                  return (
                    <div key={inq.id} className="py-3.5 space-y-1.5">
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-sm font-semibold text-[#202124]">
                          {inq.businessName}{' '}
                          <span className="font-normal text-xs text-[#5F6368]">#{inq.id}</span>
                        </p>
                        <select
                          aria-label={`Wholesale status for ${inq.id}`}
                          value={inq.status}
                          onChange={(e) =>
                            onUpdateWholesaleStatus(
                              inq.id,
                              e.target.value as WholesaleInquiry['status']
                            )
                          }
                          className="py-1 px-2 text-xs bg-[#F8F9FA] border border-[#DADCE0] rounded-md cursor-pointer"
                        >
                          <option value="new">New</option>
                          <option value="quoted">Quoted</option>
                          <option value="approved">Approved</option>
                        </select>
                      </div>
                      <p className="text-xs text-[#5F6368] tabular-nums">
                        {inq.contactName} ({inq.phone}) · {inq.quantityKg}kg{' '}
                        {prod?.name[lang] ?? inq.productId} ·{' '}
                        {formatBDT(inq.estimatedTotalBdt, lang)}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
