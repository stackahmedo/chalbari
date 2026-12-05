import { FormEvent, useState } from 'react';
import { Minus, Plus } from 'lucide-react';
import {
  Lang,
  OrderReceipt,
  OrderStatus,
  PromoCode,
  RiceCategory,
  RiceProduct,
  WholesaleInquiry,
} from '../types';
import { formatBDT, toLocaleDigits } from '../data/translations';
import { getOrderStatusLabel } from '../utils/commerce';

type AdminTab = 'orders' | 'inventory' | 'promos';

interface AdminDashboardPageProps {
  lang: Lang;
  products: RiceProduct[];
  orders: OrderReceipt[];
  promos: PromoCode[];
  wholesaleInquiries: WholesaleInquiry[];
  onUpdateOrderStatus: (orderId: string, status: OrderStatus) => void;
  onUpdateProductStock: (productId: string, delta: number) => void;
  onToggleProductStockFlag: (productId: string) => void;
  onUpdateProductBasePrice: (productId: string, newFiveKgPrice: number) => void;
  onAddProduct: (product: RiceProduct) => void;
  onTogglePromo: (code: string) => void;
  onUpdateWholesaleStatus: (id: string, status: WholesaleInquiry['status']) => void;
}

const ORDER_STATUSES: OrderStatus[] = ['pending', 'packed', 'shipped', 'delivered', 'cancelled'];

export function AdminDashboardPage({
  lang,
  products,
  orders,
  promos,
  wholesaleInquiries,
  onUpdateOrderStatus,
  onUpdateProductStock,
  onToggleProductStockFlag,
  onUpdateProductBasePrice,
  onAddProduct,
  onTogglePromo,
  onUpdateWholesaleStatus,
}: AdminDashboardPageProps) {
  const [tab, setTab] = useState<AdminTab>('orders');
  const [showAddProduct, setShowAddProduct] = useState(false);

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

  return (
    <div className="py-10 sm:py-14">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div>
          <p className="text-xs font-medium text-[#257D4C]">
            {lang === 'en' ? 'Chal Bari BD Back Office' : 'চাল বাড়ি বিডি পরিচালনা'}
          </p>
          <h1 className="mt-1 font-serif text-3xl font-semibold tracking-tight text-[#12261B]">
            {lang === 'en' ? 'Store Manager' : 'স্টোর ম্যানেজার'}
          </h1>
        </div>

        {/* 4-Column KPI Summary Strip */}
        <div className="grid grid-cols-2 lg:grid-cols-4 border-t border-b border-[#CCE5D4] divide-y lg:divide-y-0 lg:divide-x divide-[#CCE5D4] bg-white rounded-xl border">
          <div className="p-5">
            <p className="text-xs text-[#4A6355]">{lang === 'en' ? 'Gross Revenue' : 'মোট বিক্রয়'}</p>
            <p className="mt-1.5 font-serif text-2xl font-semibold text-[#12261B] tabular-nums">
              {formatBDT(totalRevenue, lang)}
            </p>
          </div>
          <div className="p-5">
            <p className="text-xs text-[#4A6355]">
              {lang === 'en' ? 'Active Orders' : 'চলমান অর্ডার'}
            </p>
            <p className="mt-1.5 font-serif text-2xl font-semibold text-[#12261B] tabular-nums">
              {toLocaleDigits(activeOrdersCount, lang)} / {toLocaleDigits(orders.length, lang)}
            </p>
          </div>
          <div className="p-5">
            <p className="text-xs text-[#4A6355]">
              {lang === 'en' ? 'Sacks Ready in Mill' : 'মজুদ বস্তা'}
            </p>
            <p className="mt-1.5 font-serif text-2xl font-semibold text-[#12261B] tabular-nums">
              {toLocaleDigits(totalSacksInStock, lang)}
            </p>
          </div>
          <div className="p-5">
            <p className="text-xs text-[#4A6355]">
              {lang === 'en' ? 'Wholesale Quotes' : 'পাইকারি অনুরোধ'}
            </p>
            <p className="mt-1.5 font-serif text-2xl font-semibold text-[#12261B] tabular-nums">
              {toLocaleDigits(wholesaleInquiries.length, lang)}
            </p>
          </div>
        </div>

        {/* Tabs */}
        <div className="inline-flex items-center gap-1 p-1 rounded-lg bg-[#E6F4EA] border border-[#CCE5D4]">
          {(
            [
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
          <div className="bg-white rounded-xl border border-[#CCE5D4] overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-[#CCE5D4] text-xs text-[#4A6355]">
                  <th className="py-3.5 px-5 font-medium">Order</th>
                  <th className="py-3.5 px-5 font-medium">Customer</th>
                  <th className="py-3.5 px-5 font-medium">Payment</th>
                  <th className="py-3.5 px-5 font-medium">Total</th>
                  <th className="py-3.5 px-5 font-medium">Fulfillment Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#CCE5D4]">
                {orders.map((order) => (
                  <tr key={order.id}>
                    <td className="py-4 px-5 font-semibold text-[#12261B] tabular-nums whitespace-nowrap">
                      #{order.id}
                    </td>
                    <td className="py-4 px-5">
                      <p className="font-medium text-[#12261B]">{order.customerName}</p>
                      <p className="text-xs text-[#4A6355] tabular-nums">
                        {order.phone} · {order.zone === 'dhaka' ? 'Dhaka' : 'Nationwide'}
                      </p>
                    </td>
                    <td className="py-4 px-5 text-xs text-[#4A6355] whitespace-nowrap">
                      {order.paymentMethod.toUpperCase()}
                      {order.transactionId ? ` · ${order.transactionId}` : ''}
                    </td>
                    <td className="py-4 px-5 font-semibold text-[#12261B] tabular-nums whitespace-nowrap">
                      {formatBDT(order.totalBdt, lang)}
                    </td>
                    <td className="py-4 px-5">
                      <select
                        aria-label={`Status for order ${order.id}`}
                        value={order.status}
                        onChange={(e) =>
                          onUpdateOrderStatus(order.id, e.target.value as OrderStatus)
                        }
                        className="py-1.5 px-2.5 text-xs font-medium bg-[#F3FAF5] border border-[#CCE5D4] rounded-md text-[#12261B] focus:outline-none focus:border-[#257D4C] cursor-pointer"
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
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg bg-[#257D4C] hover:bg-[#1D663D] text-white text-xs font-medium cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>{lang === 'en' ? 'Add Rice Variety' : 'নতুন চাল যোগ করুন'}</span>
              </button>
            </div>

            {showAddProduct && (
              <form
                onSubmit={handleCreateProduct}
                className="bg-white rounded-xl border border-[#CCE5D4] p-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3 items-end"
              >
                <div className="lg:col-span-2">
                  <label className="block text-xs text-[#4A6355] mb-1">Name (English)</label>
                  <input
                    type="text"
                    required
                    value={newNameEn}
                    onChange={(e) => setNewNameEn(e.target.value)}
                    placeholder="e.g. Kataribhog Heritage Rice"
                    className="w-full px-3 py-2 text-sm bg-[#F3FAF5] border border-[#CCE5D4] rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs text-[#4A6355] mb-1">Name (বাংলা)</label>
                  <input
                    type="text"
                    value={newNameBn}
                    onChange={(e) => setNewNameBn(e.target.value)}
                    placeholder="কাটারিভোগ চাল"
                    className="w-full px-3 py-2 text-sm bg-[#F3FAF5] border border-[#CCE5D4] rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs text-[#4A6355] mb-1">Origin</label>
                  <input
                    type="text"
                    value={newOrigin}
                    onChange={(e) => setNewOrigin(e.target.value)}
                    className="w-full px-3 py-2 text-sm bg-[#F3FAF5] border border-[#CCE5D4] rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs text-[#4A6355] mb-1">Category & 5kg ৳</label>
                  <div className="flex gap-1.5">
                    <select
                      value={newCategory}
                      onChange={(e) =>
                        setNewCategory(e.target.value as Exclude<RiceCategory, 'all'>)
                      }
                      className="w-1/2 px-2 py-2 text-xs bg-[#F3FAF5] border border-[#CCE5D4] rounded-lg"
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
                      className="w-1/2 px-2 py-2 text-xs tabular-nums bg-[#F3FAF5] border border-[#CCE5D4] rounded-lg"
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
                    className="w-16 px-2 py-2 text-xs tabular-nums bg-[#F3FAF5] border border-[#CCE5D4] rounded-lg"
                  />
                  <button
                    type="submit"
                    className="flex-1 py-2 px-3 rounded-lg bg-[#257D4C] text-white text-xs font-medium cursor-pointer"
                  >
                    Publish
                  </button>
                </div>
              </form>
            )}

            <div className="bg-white rounded-xl border border-[#CCE5D4] overflow-x-auto">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="border-b border-[#CCE5D4] text-xs text-[#4A6355]">
                    <th className="py-3.5 px-5 font-medium">Variety</th>
                    <th className="py-3.5 px-5 font-medium">Origin</th>
                    <th className="py-3.5 px-5 font-medium">
                      {lang === 'en' ? 'Base Pack Price (৳)' : 'বেস প্যাক মূল্য (৳)'}
                    </th>
                    <th className="py-3.5 px-5 font-medium">
                      {lang === 'en' ? 'Sacks in Stock' : 'মজুদ বস্তা'}
                    </th>
                    <th className="py-3.5 px-5 font-medium">
                      {lang === 'en' ? 'Availability' : 'স্ট্যাটাস'}
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#CCE5D4]">
                  {products.map((prod) => (
                    <tr key={prod.id}>
                      <td className="py-3.5 px-5 font-medium text-[#12261B]">{prod.name[lang]}</td>
                      <td className="py-3.5 px-5 text-xs text-[#4A6355]">{prod.origin[lang]}</td>
                      <td className="py-3.5 px-5">
                        <div className="inline-flex items-center gap-1.5">
                          <input
                            type="number"
                            min={50}
                            step={5}
                            aria-label={`${prod.packs[0].weightKg}kg price for ${prod.name.en}`}
                            value={prod.packs[0].priceBdt}
                            onChange={(e) =>
                              onUpdateProductBasePrice(prod.id, Number(e.target.value))
                            }
                            className="w-24 px-2.5 py-1.5 text-xs tabular-nums bg-[#F3FAF5] border border-[#CCE5D4] rounded-md"
                          />
                          <span className="text-[11px] text-[#4A6355] tabular-nums">
                            /{toLocaleDigits(prod.packs[0].weightKg, lang)}
                            {lang === 'en' ? 'kg' : 'কেজি'}
                          </span>
                        </div>
                      </td>
                      <td className="py-3.5 px-5">
                        <div className="inline-flex items-center border border-[#CCE5D4] rounded-md bg-[#F3FAF5]">
                          <button
                            type="button"
                            onClick={() => onUpdateProductStock(prod.id, -5)}
                            className="w-7 h-7 flex items-center justify-center hover:bg-[#E6F4EA] cursor-pointer"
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
                            className="w-7 h-7 flex items-center justify-center hover:bg-[#E6F4EA] cursor-pointer"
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
                              ? 'bg-[#DFF2E5] text-[#257D4C] border-[#257D4C]/30'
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
            <div className="bg-white rounded-xl border border-[#CCE5D4] p-6 space-y-4">
              <h2 className="text-base font-semibold text-[#12261B]">
                {lang === 'en' ? 'Active Promo Codes' : 'সক্রিয় প্রোমো কোড'}
              </h2>
              <div className="divide-y divide-[#CCE5D4]">
                {promos.map((promo) => (
                  <div key={promo.code} className="py-3.5 flex items-center justify-between gap-4">
                    <div>
                      <p className="text-sm font-semibold text-[#12261B]">{promo.code}</p>
                      <p className="text-xs text-[#4A6355]">{promo.description[lang]}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onTogglePromo(promo.code)}
                      className={`px-3 py-1.5 rounded-md text-xs font-medium border cursor-pointer ${
                        promo.active
                          ? 'bg-[#DFF2E5] text-[#257D4C] border-[#257D4C]/30'
                          : 'bg-[#E6F4EA] text-[#4A6355] border-[#CCE5D4]'
                      }`}
                    >
                      {promo.active ? 'Active' : 'Paused'}
                    </button>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-white rounded-xl border border-[#CCE5D4] p-6 space-y-4">
              <h2 className="text-base font-semibold text-[#12261B]">
                {lang === 'en' ? 'Wholesale B2B Inquiries' : 'পাইকারি অনুরোধসমূহ'}
              </h2>
              <div className="divide-y divide-[#CCE5D4]">
                {wholesaleInquiries.map((inq) => {
                  const prod = products.find((p) => p.id === inq.productId);
                  return (
                    <div key={inq.id} className="py-3.5 space-y-1.5">
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-sm font-semibold text-[#12261B]">
                          {inq.businessName}{' '}
                          <span className="font-normal text-xs text-[#4A6355]">#{inq.id}</span>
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
                          className="py-1 px-2 text-xs bg-[#F3FAF5] border border-[#CCE5D4] rounded-md cursor-pointer"
                        >
                          <option value="new">New</option>
                          <option value="quoted">Quoted</option>
                          <option value="approved">Approved</option>
                        </select>
                      </div>
                      <p className="text-xs text-[#4A6355] tabular-nums">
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
