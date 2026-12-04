import { FormEvent, useEffect, useState } from 'react';
import { LogOut, Plus, RotateCcw, Save, Trash2, UserCheck } from 'lucide-react';
import {
  AppRoute,
  CustomerAccount,
  DeliveryZone,
  Lang,
  OrderReceipt,
  PackWeight,
  PaymentMethod,
  ProductReview,
  RiceProduct,
  SavedAddress,
} from '../types';
import { formatBDT, formatWeight, toLocaleDigits, UI_COPY } from '../data/translations';
import { getOrderStatusLabel } from '../utils/commerce';
import { ProductCard } from './ProductCard';

type AccountTab = 'profile' | 'orders' | 'wishlist' | 'addresses';

interface AccountPageProps {
  lang: Lang;
  initialTab?: AccountTab;
  account: CustomerAccount;
  orders: OrderReceipt[];
  products: RiceProduct[];
  reviews: ProductReview[];
  wishlistIds: string[];
  compareIds: string[];
  savedAddresses: SavedAddress[];
  onSignIn: (payload: {
    fullName: string;
    phone: string;
    email: string;
    defaultZone: DeliveryZone;
  }) => void;
  onUpdateProfile: (next: CustomerAccount) => void;
  onSignOut: () => void;
  onToggleWishlist: (productId: string) => void;
  onToggleCompare: (productId: string) => void;
  onAddToCart: (product: RiceProduct, weightKg: PackWeight) => void;
  onReorder: (order: OrderReceipt) => void;
  onAddAddress: (addr: Omit<SavedAddress, 'id' | 'isDefault'>) => void;
  onSetDefaultAddress: (id: string) => void;
  onDeleteAddress: (id: string) => void;
  onNavigate: (route: AppRoute) => void;
}

export function AccountPage({
  lang,
  initialTab = 'orders',
  account,
  orders,
  products,
  reviews,
  wishlistIds,
  compareIds,
  savedAddresses,
  onSignIn,
  onUpdateProfile,
  onSignOut,
  onToggleWishlist,
  onToggleCompare,
  onAddToCart,
  onReorder,
  onAddAddress,
  onSetDefaultAddress,
  onDeleteAddress,
  onNavigate,
}: AccountPageProps) {
  const [tab, setTab] = useState<AccountTab>(initialTab);
  const [showAddrForm, setShowAddrForm] = useState(false);
  const [label, setLabel] = useState('');
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [zone, setZone] = useState<DeliveryZone>('dhaka');
  const [address, setAddress] = useState('');

  // Sign-in / Register form state
  const [authName, setAuthName] = useState(account.fullName || '');
  const [authPhone, setAuthPhone] = useState(account.phone || '');
  const [authEmail, setAuthEmail] = useState(account.email || '');
  const [authZone, setAuthZone] = useState<DeliveryZone>(account.defaultZone || 'dhaka');

  // Editable Profile state
  const [profileDraft, setProfileDraft] = useState<CustomerAccount>(account);

  useEffect(() => {
    setProfileDraft(account);
  }, [account]);

  useEffect(() => {
    setTab(initialTab);
  }, [initialTab]);

  const totalSpent = orders
    .filter((o) => o.status !== 'cancelled')
    .reduce((sum, o) => sum + o.totalBdt, 0);

  const handleAuthSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!authName.trim() || !authPhone.trim()) return;
    onSignIn({
      fullName: authName,
      phone: authPhone,
      email: authEmail,
      defaultZone: authZone,
    });
  };

  const handleProfileSave = (e: FormEvent) => {
    e.preventDefault();
    if (!profileDraft.fullName.trim() || !profileDraft.phone.trim()) return;
    onUpdateProfile(profileDraft);
  };

  const wishlistProducts = products.filter((p) => wishlistIds.includes(p.id));

  const handleCreateAddress = (e: FormEvent) => {
    e.preventDefault();
    if (!label.trim() || !fullName.trim() || !address.trim()) return;
    onAddAddress({
      label: label.trim(),
      fullName: fullName.trim(),
      phone: phone.trim(),
      zone,
      address: address.trim(),
    });
    setLabel('');
    setFullName('');
    setPhone('');
    setAddress('');
    setShowAddrForm(false);
  };

  return (
    <div className="py-10 sm:py-14">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-[#CCE5D4]">
          <div>
            <p className="text-xs font-medium text-[#257D4C]">
              {account.isSignedIn
                ? lang === 'en'
                  ? `Signed in · ${account.phone}`
                  : `সাইন ইন · ${account.phone}`
                : lang === 'en'
                ? 'Customer Hub'
                : 'গ্রাহক ড্যাশবোর্ড'}
            </p>
            <h1 className="mt-1 font-serif text-3xl font-semibold tracking-tight text-[#12261B]">
              {account.isSignedIn
                ? account.fullName
                : lang === 'en'
                ? 'My Account'
                : 'আমার অ্যাকাউন্ট'}
            </h1>
          </div>

          <div className="flex items-center gap-3 self-start sm:self-auto">
            {account.isSignedIn && (
              <button
                type="button"
                onClick={onSignOut}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#CCE5D4] bg-white hover:bg-[#E6F4EA] text-xs font-medium text-[#4A6355] cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>{lang === 'en' ? 'Sign Out' : 'সাইন আউট'}</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => onNavigate({ page: 'admin' })}
              className="text-xs font-medium text-[#4A6355] hover:text-[#257D4C] underline underline-offset-4 cursor-pointer"
            >
              {lang === 'en' ? 'Open Store Manager →' : 'স্টোর ম্যানেজার খুলুন →'}
            </button>
          </div>
        </div>

        {/* Sign In / Create Account Card when signed out */}
        {!account.isSignedIn && (
          <form
            onSubmit={handleAuthSubmit}
            className="mt-6 bg-white rounded-xl border border-[#CCE5D4] p-6 space-y-4"
          >
            <div className="flex items-center gap-2">
              <UserCheck className="w-4 h-4 text-[#257D4C]" />
              <h2 className="text-base font-semibold text-[#12261B]">
                {lang === 'en'
                  ? 'Sign In or Create Customer Account'
                  : 'সাইন ইন করুন বা নতুন অ্যাকাউন্ট খুলুন'}
              </h2>
            </div>
            <p className="text-xs text-[#4A6355]">
              {lang === 'en'
                ? 'Save your delivery preferences, track rice refills, and speed up checkout.'
                : 'আপনার ঠিকানা, পছন্দতালিকা ও দ্রুত চেকআউট সুবিধা সংরক্ষণ করুন।'}
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 items-end">
              <div>
                <label className="block text-xs text-[#4A6355] mb-1">
                  {UI_COPY.cart.fullName[lang]}
                </label>
                <input
                  type="text"
                  required
                  value={authName}
                  onChange={(e) => setAuthName(e.target.value)}
                  placeholder={UI_COPY.cart.fullNamePlaceholder[lang]}
                  className="w-full px-3 py-2 text-sm bg-[#F3FAF5] border border-[#CCE5D4] rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs text-[#4A6355] mb-1">
                  {UI_COPY.cart.phone[lang]}
                </label>
                <input
                  type="tel"
                  required
                  value={authPhone}
                  onChange={(e) => setAuthPhone(e.target.value)}
                  placeholder="017XXXXXXXX"
                  className="w-full px-3 py-2 text-sm bg-[#F3FAF5] border border-[#CCE5D4] rounded-lg tabular-nums"
                />
              </div>
              <div>
                <label className="block text-xs text-[#4A6355] mb-1">
                  {lang === 'en' ? 'Email (Optional)' : 'ইমেইল (ঐচ্ছিক)'}
                </label>
                <input
                  type="email"
                  value={authEmail}
                  onChange={(e) => setAuthEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full px-3 py-2 text-sm bg-[#F3FAF5] border border-[#CCE5D4] rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs text-[#4A6355] mb-1">
                  {UI_COPY.cart.zoneLabel[lang]}
                </label>
                <select
                  value={authZone}
                  onChange={(e) => setAuthZone(e.target.value as DeliveryZone)}
                  className="w-full px-3 py-2 text-sm bg-[#F3FAF5] border border-[#CCE5D4] rounded-lg"
                >
                  <option value="dhaka">{UI_COPY.cart.dhakaZone[lang]}</option>
                  <option value="nationwide">{UI_COPY.cart.nationwideZone[lang]}</option>
                </select>
              </div>
              <button
                type="submit"
                className="py-2.5 px-4 rounded-lg bg-[#257D4C] hover:bg-[#1D663D] text-white text-xs font-semibold cursor-pointer"
              >
                {lang === 'en' ? 'Continue to Account' : 'এগিয়ে যান'}
              </button>
            </div>
          </form>
        )}

        {/* Clean Segmented Tabs */}
        <div className="mt-6 inline-flex flex-wrap items-center gap-1 p-1 rounded-lg bg-[#E6F4EA] border border-[#CCE5D4]">
          {(
            [
              {
                id: 'profile',
                label: lang === 'en' ? 'Profile' : 'প্রোফাইল',
              },
              {
                id: 'orders',
                label: `${lang === 'en' ? 'Orders' : 'অর্ডার'} (${toLocaleDigits(orders.length, lang)})`,
              },
              {
                id: 'wishlist',
                label: `${lang === 'en' ? 'Wishlist' : 'পছন্দতালিকা'} (${toLocaleDigits(wishlistProducts.length, lang)})`,
              },
              {
                id: 'addresses',
                label: `${lang === 'en' ? 'Addresses' : 'ঠিকানা'} (${toLocaleDigits(savedAddresses.length, lang)})`,
              },
            ] as { id: AccountTab; label: string }[]
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={`px-4 py-2 text-xs sm:text-sm font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer tabular-nums ${
                tab === item.id
                  ? 'bg-[#257D4C] text-white'
                  : 'text-[#4A6355] hover:text-[#12261B]'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        {/* TAB 0: PROFILE & PREFERENCES */}
        {tab === 'profile' && (
          <div className="mt-8 space-y-6">
            <div className="grid grid-cols-2 lg:grid-cols-4 bg-white rounded-xl border border-[#CCE5D4] divide-y lg:divide-y-0 lg:divide-x divide-[#CCE5D4]">
              <div className="p-5">
                <p className="text-xs text-[#4A6355]">
                  {lang === 'en' ? 'Total Orders' : 'মোট অর্ডার'}
                </p>
                <p className="mt-1 font-serif text-2xl font-semibold text-[#12261B] tabular-nums">
                  {toLocaleDigits(orders.length, lang)}
                </p>
              </div>
              <div className="p-5">
                <p className="text-xs text-[#4A6355]">
                  {lang === 'en' ? 'Total Spent' : 'মোট খরচ'}
                </p>
                <p className="mt-1 font-serif text-2xl font-semibold text-[#12261B] tabular-nums">
                  {formatBDT(totalSpent, lang)}
                </p>
              </div>
              <div className="p-5">
                <p className="text-xs text-[#4A6355]">
                  {lang === 'en' ? 'Saved Varieties' : 'পছন্দের চাল'}
                </p>
                <p className="mt-1 font-serif text-2xl font-semibold text-[#12261B] tabular-nums">
                  {toLocaleDigits(wishlistProducts.length, lang)}
                </p>
              </div>
              <div className="p-5">
                <p className="text-xs text-[#4A6355]">
                  {lang === 'en' ? 'Saved Addresses' : 'সংরক্ষিত ঠিকানা'}
                </p>
                <p className="mt-1 font-serif text-2xl font-semibold text-[#12261B] tabular-nums">
                  {toLocaleDigits(savedAddresses.length, lang)}
                </p>
              </div>
            </div>

            <form
              onSubmit={handleProfileSave}
              className="bg-white rounded-xl border border-[#CCE5D4] p-6 space-y-5"
            >
              <div className="flex items-center justify-between gap-4">
                <h2 className="text-base font-semibold text-[#12261B]">
                  {lang === 'en' ? 'Account Details & Checkout Preferences' : 'প্রোফাইল ও পেমেন্ট পছন্দ'}
                </h2>
                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#257D4C] hover:bg-[#1D663D] text-white text-xs font-semibold cursor-pointer"
                >
                  <Save className="w-3.5 h-3.5" />
                  <span>{lang === 'en' ? 'Save Profile' : 'সংরক্ষণ করুন'}</span>
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs text-[#4A6355] mb-1">
                    {UI_COPY.cart.fullName[lang]}
                  </label>
                  <input
                    type="text"
                    required
                    value={profileDraft.fullName}
                    onChange={(e) =>
                      setProfileDraft({ ...profileDraft, fullName: e.target.value })
                    }
                    placeholder={UI_COPY.cart.fullNamePlaceholder[lang]}
                    className="w-full px-3 py-2 text-sm bg-[#F3FAF5] border border-[#CCE5D4] rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs text-[#4A6355] mb-1">
                    {UI_COPY.cart.phone[lang]}
                  </label>
                  <input
                    type="tel"
                    required
                    value={profileDraft.phone}
                    onChange={(e) =>
                      setProfileDraft({ ...profileDraft, phone: e.target.value })
                    }
                    placeholder="017XXXXXXXX"
                    className="w-full px-3 py-2 text-sm bg-[#F3FAF5] border border-[#CCE5D4] rounded-lg tabular-nums"
                  />
                </div>
                <div>
                  <label className="block text-xs text-[#4A6355] mb-1">
                    {lang === 'en' ? 'Email' : 'ইমেইল'}
                  </label>
                  <input
                    type="email"
                    value={profileDraft.email}
                    onChange={(e) =>
                      setProfileDraft({ ...profileDraft, email: e.target.value })
                    }
                    placeholder="you@example.com"
                    className="w-full px-3 py-2 text-sm bg-[#F3FAF5] border border-[#CCE5D4] rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs text-[#4A6355] mb-1">
                    {UI_COPY.cart.zoneLabel[lang]}
                  </label>
                  <select
                    value={profileDraft.defaultZone}
                    onChange={(e) =>
                      setProfileDraft({
                        ...profileDraft,
                        defaultZone: e.target.value as DeliveryZone,
                      })
                    }
                    className="w-full px-3 py-2 text-sm bg-[#F3FAF5] border border-[#CCE5D4] rounded-lg"
                  >
                    <option value="dhaka">{UI_COPY.cart.dhakaZone[lang]}</option>
                    <option value="nationwide">{UI_COPY.cart.nationwideZone[lang]}</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs text-[#4A6355] mb-1">
                    {UI_COPY.cart.paymentMethod[lang]}
                  </label>
                  <select
                    value={profileDraft.preferredPayment}
                    onChange={(e) =>
                      setProfileDraft({
                        ...profileDraft,
                        preferredPayment: e.target.value as PaymentMethod,
                      })
                    }
                    className="w-full px-3 py-2 text-sm bg-[#F3FAF5] border border-[#CCE5D4] rounded-lg"
                  >
                    <option value="cod">{UI_COPY.cart.codLabel[lang]}</option>
                    <option value="bkash">bKash</option>
                    <option value="nagad">Nagad</option>
                  </select>
                </div>
              </div>
            </form>
          </div>
        )}

        {/* TAB 1: ORDERS */}
        {tab === 'orders' && (
          <div className="mt-8 space-y-4">
            {orders.length === 0 ? (
              <div className="bg-white rounded-xl border border-[#CCE5D4] p-12 text-center">
                <p className="font-serif text-xl font-semibold text-[#12261B]">
                  {UI_COPY.ordersDrawer.emptyTitle[lang]}
                </p>
                <p className="mt-2 text-sm text-[#4A6355]">
                  {UI_COPY.ordersDrawer.emptyDesc[lang]}
                </p>
              </div>
            ) : (
              orders.map((order) => (
                <article
                  key={order.id}
                  className="bg-white rounded-xl border border-[#CCE5D4] p-5 sm:p-6 flex flex-col md:flex-row md:items-center justify-between gap-5"
                >
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-[#4A6355]">
                      <span className="font-semibold text-sm text-[#12261B] tabular-nums">
                        #{order.id}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="font-medium text-[#257D4C]">
                        {getOrderStatusLabel(order.status, lang)}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>
                        {new Date(order.createdAt).toLocaleDateString(
                          lang === 'bn' ? 'bn-BD' : 'en-GB',
                          { day: 'numeric', month: 'short', year: 'numeric' }
                        )}
                      </span>
                    </div>

                    <p className="text-sm text-[#12261B]">
                      {order.items
                        .map((i) => {
                          const p = products.find((prod) => prod.id === i.productId);
                          return `${toLocaleDigits(i.quantity, lang)}× ${p?.name[lang] ?? i.productId} (${formatWeight(i.weightKg, lang)})`;
                        })
                        .join(' · ')}
                    </p>
                    <p className="text-xs text-[#4A6355]">{order.address}</p>
                  </div>

                  <div className="flex flex-wrap items-center gap-3 shrink-0">
                    <span className="text-lg font-semibold text-[#12261B] tabular-nums mr-2">
                      {formatBDT(order.totalBdt, lang)}
                    </span>
                    <button
                      type="button"
                      onClick={() => onNavigate({ page: 'track', orderId: order.id })}
                      className="px-3.5 py-2 rounded-lg border border-[#CCE5D4] hover:border-[#257D4C] text-xs font-medium text-[#12261B] cursor-pointer"
                    >
                      {lang === 'en' ? 'Track' : 'ট্র্যাক'}
                    </button>
                    <button
                      type="button"
                      onClick={() => onReorder(order)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#257D4C] hover:bg-[#1D663D] text-white text-xs font-medium cursor-pointer"
                    >
                      <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>{UI_COPY.ordersDrawer.reorder[lang]}</span>
                    </button>
                  </div>
                </article>
              ))
            )}
          </div>
        )}

        {/* TAB 2: WISHLIST (4-Column Grid) */}
        {tab === 'wishlist' && (
          <div className="mt-8">
            {wishlistProducts.length === 0 ? (
              <div className="bg-white rounded-xl border border-[#CCE5D4] p-12 text-center">
                <p className="font-serif text-xl font-semibold text-[#12261B]">
                  {lang === 'en' ? 'No saved rice varieties yet.' : 'পছন্দতালিকায় এখনো কোনো চাল নেই।'}
                </p>
                <p className="mt-2 text-sm text-[#4A6355]">
                  {lang === 'en'
                    ? 'Tap the heart icon on any product card to save favorites for quick reordering.'
                    : 'যেকোনো চালের কার্ডে হার্ট আইকনে ক্লিক করে এখানে সংরক্ষণ করুন।'}
                </p>
                <button
                  type="button"
                  onClick={() => onNavigate({ page: 'shop' })}
                  className="mt-5 px-5 py-2.5 rounded-lg bg-[#257D4C] hover:bg-[#1D663D] text-white text-sm font-medium cursor-pointer"
                >
                  {lang === 'en' ? 'Browse Catalog' : 'চাল দেখুন'}
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-5">
                {wishlistProducts.map((p) => (
                  <ProductCard
                    key={p.id}
                    lang={lang}
                    product={p}
                    reviews={reviews}
                    isWishlisted
                    isCompared={compareIds.includes(p.id)}
                    onToggleWishlist={onToggleWishlist}
                    onToggleCompare={onToggleCompare}
                    onOpenProduct={(slug) => onNavigate({ page: 'product', slug })}
                    onAddToCart={onAddToCart}
                  />
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB 3: SAVED ADDRESSES */}
        {tab === 'addresses' && (
          <div className="mt-8 space-y-5">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {savedAddresses.map((addr) => (
                <div
                  key={addr.id}
                  className="bg-white rounded-xl border border-[#CCE5D4] p-5 flex flex-col justify-between gap-4"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-sm font-semibold text-[#12261B]">{addr.label}</p>
                      {addr.isDefault && (
                        <span className="text-xs font-medium text-[#257D4C]">
                          {lang === 'en' ? 'Default' : 'ডিফল্ট'}
                        </span>
                      )}
                    </div>
                    <p className="mt-2 text-sm text-[#12261B]">{addr.fullName}</p>
                    <p className="text-xs text-[#4A6355] tabular-nums">{addr.phone}</p>
                    <p className="mt-1.5 text-xs leading-relaxed text-[#4A6355]">{addr.address}</p>
                  </div>

                  <div className="flex items-center justify-between pt-3 border-t border-[#CCE5D4] text-xs">
                    {!addr.isDefault ? (
                      <button
                        type="button"
                        onClick={() => onSetDefaultAddress(addr.id)}
                        className="font-medium text-[#257D4C] hover:underline cursor-pointer"
                      >
                        {lang === 'en' ? 'Set as Default' : 'ডিফল্ট করুন'}
                      </button>
                    ) : (
                      <span className="text-[#4A6355]">
                        {addr.zone === 'dhaka'
                          ? UI_COPY.cart.dhakaZone[lang]
                          : UI_COPY.cart.nationwideZone[lang]}
                      </span>
                    )}
                    <button
                      type="button"
                      onClick={() => onDeleteAddress(addr.id)}
                      aria-label={`Delete ${addr.label}`}
                      className="p-1 text-[#4A6355] hover:text-red-700 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}

              <button
                type="button"
                onClick={() => setShowAddrForm((v) => !v)}
                className="min-h-[160px] rounded-xl border border-dashed border-[#CCE5D4] hover:border-[#257D4C] bg-white/50 flex flex-col items-center justify-center gap-2 text-sm font-medium text-[#4A6355] hover:text-[#257D4C] transition-colors cursor-pointer"
              >
                <Plus className="w-5 h-5" />
                <span>{lang === 'en' ? 'Add New Address' : 'নতুন ঠিকানা যোগ করুন'}</span>
              </button>
            </div>

            {showAddrForm && (
              <form
                onSubmit={handleCreateAddress}
                className="max-w-xl bg-white rounded-xl border border-[#CCE5D4] p-6 space-y-4"
              >
                <h2 className="text-base font-semibold text-[#12261B]">
                  {lang === 'en' ? 'New Delivery Address' : 'নতুন ডেলিভারি ঠিকানা'}
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input
                    type="text"
                    required
                    value={label}
                    onChange={(e) => setLabel(e.target.value)}
                    placeholder={lang === 'en' ? 'Label (e.g. Office — Gulshan)' : 'নাম (যেমন: অফিস)'}
                    className="px-3.5 py-2.5 text-sm bg-[#F3FAF5] border border-[#CCE5D4] rounded-lg focus:outline-none focus:border-[#257D4C]"
                  />
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder={UI_COPY.cart.fullName[lang]}
                    className="px-3.5 py-2.5 text-sm bg-[#F3FAF5] border border-[#CCE5D4] rounded-lg focus:outline-none focus:border-[#257D4C]"
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="017XXXXXXXX"
                    className="px-3.5 py-2.5 text-sm bg-[#F3FAF5] border border-[#CCE5D4] rounded-lg tabular-nums focus:outline-none focus:border-[#257D4C]"
                  />
                  <select
                    value={zone}
                    onChange={(e) => setZone(e.target.value as DeliveryZone)}
                    className="px-3.5 py-2.5 text-sm bg-[#F3FAF5] border border-[#CCE5D4] rounded-lg focus:outline-none focus:border-[#257D4C]"
                  >
                    <option value="dhaka">{UI_COPY.cart.dhakaZone[lang]}</option>
                    <option value="nationwide">{UI_COPY.cart.nationwideZone[lang]}</option>
                  </select>
                </div>
                <textarea
                  rows={2}
                  required
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder={UI_COPY.cart.addressPlaceholder[lang]}
                  className="w-full px-3.5 py-2.5 text-sm bg-[#F3FAF5] border border-[#CCE5D4] rounded-lg focus:outline-none focus:border-[#257D4C]"
                />
                <div className="flex items-center gap-2">
                  <button
                    type="submit"
                    className="px-5 py-2.5 rounded-lg bg-[#257D4C] hover:bg-[#1D663D] text-white text-sm font-medium cursor-pointer"
                  >
                    {lang === 'en' ? 'Save Address' : 'সংরক্ষণ করুন'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowAddrForm(false)}
                    className="px-4 py-2.5 rounded-lg text-sm text-[#4A6355] hover:text-[#12261B] cursor-pointer"
                  >
                    {lang === 'en' ? 'Cancel' : 'বাতিল'}
                  </button>
                </div>
              </form>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
