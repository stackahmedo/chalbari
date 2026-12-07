import { FormEvent, useEffect, useState } from 'react';
import { Award, Gift, Plus, RotateCcw, Share2, Trash2 } from 'lucide-react';
import {
  AppRoute,
  DeliveryZone,
  Lang,
  LoyaltyAccountRecord,
  LoyaltyPointsTransaction,
  LoyaltyProgramConfig,
  LoyaltyRewardCatalogItem,
  LoyaltyTierRule,
  MonthlyRicePlanRecord,
  OrderReceipt,
  PackWeight,
  ProductReview,
  RiceProduct,
  SavedAddress,
} from '../types';
import { formatBDT, formatWeight, toLocaleDigits, UI_COPY } from '../data/translations';
import { getOrderStatusLabel } from '../utils/commerce';
import { pointsToBdt } from '../utils/loyaltyEngine';
import { ProductCard } from './ProductCard';

type AccountTab = 'orders' | 'wishlist' | 'addresses' | 'loyalty';

interface AccountPageProps {
  lang: Lang;
  initialTab?: AccountTab;
  orders: OrderReceipt[];
  products: RiceProduct[];
  reviews: ProductReview[];
  wishlistIds: string[];
  compareIds: string[];
  savedAddresses: SavedAddress[];
  loyaltyConfig?: LoyaltyProgramConfig;
  loyaltyAccount?: LoyaltyAccountRecord | null;
  loyaltyTransactions?: LoyaltyPointsTransaction[];
  loyaltyTiers?: LoyaltyTierRule[];
  loyaltyRewards?: LoyaltyRewardCatalogItem[];
  customerRicePlans?: MonthlyRicePlanRecord[];
  onClaimReward?: (rewardId: string) => void;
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
  orders,
  products,
  reviews,
  wishlistIds,
  compareIds,
  savedAddresses,
  loyaltyConfig,
  loyaltyAccount,
  loyaltyTransactions = [],
  loyaltyTiers = [],
  loyaltyRewards = [],
  customerRicePlans = [],
  onClaimReward,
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

  useEffect(() => {
    setTab(initialTab);
  }, [initialTab]);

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
              {lang === 'en' ? 'Customer Hub' : 'গ্রাহক ড্যাশবোর্ড'}
            </p>
            <h1 className="mt-1 font-serif text-3xl font-semibold tracking-tight text-[#12261B]">
              {lang === 'en' ? 'My Account' : 'আমার অ্যাকাউন্ট'}
            </h1>
          </div>

          <button
            type="button"
            onClick={() => onNavigate({ page: 'admin' })}
            className="text-xs font-medium text-[#4A6355] hover:text-[#257D4C] underline underline-offset-4 self-start sm:self-auto cursor-pointer"
          >
            {lang === 'en' ? 'Open Store Manager →' : 'স্টোর ম্যানেজার খুলুন →'}
          </button>
        </div>

        {/* Clean Segmented Tabs */}
        <div className="mt-6 inline-flex items-center gap-1 p-1 rounded-lg bg-[#E6F4EA] border border-[#CCE5D4]">
          {(
            [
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
              {
                id: 'loyalty',
                label: `${lang === 'en' ? 'Loyalty & Rewards' : 'লয়্যালটি ও রিওয়ার্ড'}`,
              },
            ] as { id: AccountTab; label: string }[]
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={`px-4 py-2 text-xs sm:text-sm font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer tabular-nums ${tab === item.id
                ? 'bg-[#257D4C] text-white'
                : 'text-[#4A6355] hover:text-[#12261B]'
                }`}
            >
              {item.label}
            </button>
          ))}
        </div>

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

        {tab === 'loyalty' && (
          <div className="mt-6 space-y-6">
            {!loyaltyAccount ? (
              <div className="p-6 rounded-xl bg-white border border-[#CCE5D4] text-sm text-[#4A6355]">
                {lang === 'en'
                  ? 'Place your first order or sign in with your customer phone to view your Chal Bari loyalty balance, tier progress, and referral code.'
                  : 'আপনার চাল বাড়ি লয়্যালটি পয়েন্ট, মেম্বারশিপ টিয়ার এবং রেফারেল কোড দেখতে প্রথম অর্ডার করুন অথবা ফোন নম্বর দিয়ে সাইন ইন করুন।'}
              </div>
            ) : (
              <>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="p-5 rounded-xl bg-white border border-[#CCE5D4]">
                    <p className="text-xs text-[#4A6355] flex items-center gap-1.5">
                      <Award className="w-4 h-4 text-[#257D4C]" />
                      {lang === 'en' ? 'Membership Tier' : 'মেম্বারশিপ টিয়ার'}
                    </p>
                    <p className="mt-1 text-2xl font-bold uppercase text-[#12261B]">
                      {loyaltyAccount.tierId}
                    </p>
                    <p className="text-xs text-[#4A6355] mt-1 tabular-nums">
                      {lang === 'en' ? '12m Spend:' : '১২ মাসের ক্রয়:'} ৳
                      {loyaltyAccount.rolling12MonthSpendBdt.toLocaleString()}
                    </p>
                  </div>

                  <div className="p-5 rounded-xl bg-white border border-[#CCE5D4]">
                    <p className="text-xs text-[#4A6355]">
                      {lang === 'en' ? 'Available Points' : 'ব্যবহারযোগ্য পয়েন্ট'}
                    </p>
                    <p className="mt-1 text-2xl font-bold text-[#257D4C] tabular-nums">
                      {loyaltyAccount.availablePoints.toLocaleString()} pts
                    </p>
                    <p className="text-xs text-[#4A6355] mt-1 tabular-nums">
                      ≈ ৳
                      {pointsToBdt(
                        loyaltyAccount.availablePoints,
                        loyaltyConfig?.pointsPerBdtValue || 100
                      )}{' '}
                      · {lang === 'en' ? 'Pending:' : 'অপেক্ষমাণ:'}{' '}
                      {loyaltyAccount.pendingPoints.toLocaleString()} pts
                    </p>
                  </div>

                  <div className="p-5 rounded-xl bg-white border border-[#CCE5D4]">
                    <p className="text-xs text-[#4A6355] flex items-center gap-1.5">
                      <Share2 className="w-4 h-4 text-[#257D4C]" />
                      {lang === 'en' ? 'Your Referral Code' : 'আপনার রেফারেল কোড'}
                    </p>
                    <p className="mt-1 text-xl font-mono font-bold text-[#12261B]">
                      {loyaltyAccount.referralCode}
                    </p>
                    <p className="text-xs text-[#4A6355] mt-1">
                      {lang === 'en'
                        ? `Successful referrals: ${loyaltyAccount.totalSuccessfulReferrals}`
                        : `সফল রেফারেল: ${loyaltyAccount.totalSuccessfulReferrals}`}
                    </p>
                  </div>
                </div>

                {loyaltyTiers.length > 0 && (
                  <div className="p-5 rounded-xl bg-white border border-[#CCE5D4] space-y-3">
                    <h3 className="text-sm font-semibold text-[#12261B]">
                      {lang === 'en' ? 'Tier Earn Rates' : 'টিয়ার অনুযায়ী পয়েন্ট হার'}
                    </h3>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                      {loyaltyTiers.map((t) => (
                        <div
                          key={t.id}
                          className={`p-3 rounded-lg border ${
                            t.id === loyaltyAccount.tierId
                              ? 'border-[#257D4C] bg-[#E6F4EA]'
                              : 'border-[#CCE5D4] bg-[#F3FAF5]'
                          }`}
                        >
                          <p className="font-bold text-[#12261B]">
                            {lang === 'en' ? t.name : t.nameBn}
                          </p>
                          <p className="text-[#257D4C] font-semibold mt-0.5">
                            {t.earnRatePercent}% pts
                          </p>
                          <p className="text-[11px] text-[#4A6355]">
                            ৳{t.minAnnualSpendBdt.toLocaleString()}+
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {loyaltyRewards.length > 0 && (
                  <div className="p-5 rounded-xl bg-white border border-[#CCE5D4] space-y-3">
                    <h3 className="text-sm font-semibold text-[#12261B] flex items-center gap-1.5">
                      <Gift className="w-4 h-4 text-[#257D4C]" />
                      {lang === 'en' ? 'Available Rewards' : 'রিওয়ার্ড ক্যাটালগ'}
                    </h3>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      {loyaltyRewards
                        .filter((r) => r.active)
                        .map((rw) => (
                          <div
                            key={rw.id}
                            className="p-3.5 rounded-lg border border-[#CCE5D4] bg-[#F3FAF5] flex flex-col justify-between gap-2 text-xs"
                          >
                            <div>
                              <p className="font-semibold text-[#12261B]">
                                {lang === 'en' ? rw.title : rw.titleBn}
                              </p>
                              <p className="text-[11px] text-[#4A6355] mt-0.5">
                                {rw.pointsCost.toLocaleString()} pts · ৳{rw.valueBdt}
                              </p>
                            </div>
                            {onClaimReward && (
                              <button
                                type="button"
                                disabled={
                                  !loyaltyConfig?.enabled ||
                                  !loyaltyConfig?.pointsRedemptionEnabled ||
                                  loyaltyAccount.availablePoints < rw.pointsCost
                                }
                                onClick={() => onClaimReward(rw.id)}
                                className="px-3 py-1.5 rounded bg-[#257D4C] text-white font-medium disabled:opacity-40 cursor-pointer"
                              >
                                {lang === 'en' ? 'Claim Reward' : 'রিওয়ার্ড নিন'}
                              </button>
                            )}
                          </div>
                        ))}
                    </div>
                  </div>
                )}

                {customerRicePlans.length > 0 && (
                  <div className="p-5 rounded-xl bg-white border border-[#CCE5D4] space-y-2 text-xs">
                    <h3 className="text-sm font-semibold text-[#12261B]">
                      {lang === 'en'
                        ? 'My Monthly Rice Plans (Reminder Only)'
                        : 'আমার মাসিক রাইস প্ল্যান (শুধুমাত্র রিমাইন্ডার)'}
                    </h3>
                    {customerRicePlans.map((p) => (
                      <div key={p.id} className="p-3 rounded-lg bg-[#F3FAF5] border border-[#CCE5D4]">
                        <p className="font-semibold">{p.planName}</p>
                        <p className="text-[#4A6355]">
                          Every {p.intervalDays} days · Next reminder: {p.nextReminderDate.slice(0, 10)}
                        </p>
                      </div>
                    ))}
                  </div>
                )}

                <div className="p-5 rounded-xl bg-white border border-[#CCE5D4] space-y-2 text-xs">
                  <h3 className="text-sm font-semibold text-[#12261B]">
                    {lang === 'en' ? 'Points History' : 'পয়েন্ট ইতিহাস'}
                  </h3>
                  {loyaltyTransactions.length === 0 ? (
                    <p className="text-[#4A6355]">
                      {lang === 'en' ? 'No points activity yet.' : 'এখনো কোনো পয়েন্ট লেনদেন নেই।'}
                    </p>
                  ) : (
                    <ul className="divide-y divide-[#E6F4EA]">
                      {loyaltyTransactions.slice(0, 15).map((tx) => (
                        <li key={tx.id} className="py-2 flex justify-between gap-2">
                          <div>
                            <p className="font-medium text-[#12261B]">{tx.reason}</p>
                            <p className="text-[11px] text-[#4A6355]">
                              {tx.createdAt.slice(0, 10)} · {tx.type} ({tx.status})
                            </p>
                          </div>
                          <span
                            className={`font-semibold tabular-nums ${
                              tx.pointsDelta >= 0 ? 'text-emerald-700' : 'text-red-700'
                            }`}
                          >
                            {tx.pointsDelta > 0 ? '+' : ''}
                            {tx.pointsDelta} pts
                          </span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
