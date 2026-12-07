import { useMemo, useState } from 'react';
import { AlertTriangle, ArrowRight, CheckCircle2, TrendingUp } from 'lucide-react';
import {
  Lang,
  OrderReceipt,
  RiceProduct,
  WholesaleInquiry,
} from '../../types';
import { formatBDT, toLocaleDigits } from '../../data/translations';
import { getOrderStatusLabel } from '../../utils/commerce';
import { getEstimatedPurchasePrice } from '../../utils/pricing';
import { getAvailableStock } from '../../utils/inventorySync';
import { AdminModuleId } from './adminNav';
import { DatePreset, getDhakaDateKey, matchesDatePreset, StatusBadge } from './AdminUi';

interface DashboardModuleProps {
  lang: Lang;
  products: RiceProduct[];
  orders: OrderReceipt[];
  wholesaleInquiries: WholesaleInquiry[];
  totalCustomers: number;
  onNavigateModule: (mod: AdminModuleId) => void;
}

export function DashboardModule({
  lang,
  products,
  orders,
  wholesaleInquiries,
  totalCustomers,
  onNavigateModule,
}: DashboardModuleProps) {
  const [datePreset, setDatePreset] = useState<DatePreset>('all');
  const [customStart, setCustomStart] = useState('');
  const [customEnd, setCustomEnd] = useState('');

  const filteredOrders = useMemo(
    () => orders.filter((o) => matchesDatePreset(o.createdAt, datePreset, customStart, customEnd)),
    [orders, datePreset, customStart, customEnd]
  );

  const metrics = useMemo(() => {
    const validOrders = filteredOrders.filter((o) => o.status !== 'cancelled' && o.status !== 'refunded');
    const revenue = validOrders.reduce((s, o) => s + o.totalBdt, 0);

    let cogs = 0;
    const productSalesMap = new Map<string, { name: string; qty: number; revenue: number }>();

    for (const o of validOrders) {
      for (const item of o.items) {
        const prod = products.find((p) => p.id === item.productId);
        const unitCost = prod ? getEstimatedPurchasePrice(prod, item.weightKg) : Math.round(item.unitPriceBdt * 0.82);
        cogs += unitCost * item.quantity;

        const existing = productSalesMap.get(item.productId) ?? {
          name: prod?.name[lang] ?? item.productId,
          qty: 0,
          revenue: 0,
        };
        existing.qty += item.quantity;
        existing.revenue += item.unitPriceBdt * item.quantity;
        productSalesMap.set(item.productId, existing);
      }
    }

    const grossProfit = Math.max(0, revenue - cogs);
    const todayRevenue = orders
      .filter((o) => o.status !== 'cancelled' && matchesDatePreset(o.createdAt, 'today'))
      .reduce((s, o) => s + o.totalBdt, 0);
    const yesterdayRevenue = orders
      .filter((o) => o.status !== 'cancelled' && matchesDatePreset(o.createdAt, 'yesterday'))
      .reduce((s, o) => s + o.totalBdt, 0);
    const weekRevenue = orders
      .filter((o) => o.status !== 'cancelled' && matchesDatePreset(o.createdAt, '7d'))
      .reduce((s, o) => s + o.totalBdt, 0);

    const pendingOrders = filteredOrders.filter((o) => o.status === 'pending').length;
    const completedOrders = filteredOrders.filter((o) => o.status === 'delivered').length;
    const pendingDeliveries = filteredOrders.filter((o) =>
      ['confirmed', 'processing', 'packed', 'ready_for_dispatch', 'shipped', 'out_for_delivery'].includes(
        o.status
      )
    ).length;

    const outstandingPayments = validOrders
      .filter((o) => o.paymentStatus !== 'paid')
      .reduce((s, o) => s + o.totalBdt, 0);

    const availableInventory = products
      .filter((p) => p.status !== 'archived')
      .reduce((s, p) => s + getAvailableStock(p), 0);

    const lowStockProducts = products.filter(
      (p) => p.status !== 'archived' && (!p.inStock || getAvailableStock(p) <= (p.lowStockThreshold ?? 10))
    );

    const bestSellers = Array.from(productSalesMap.values())
      .sort((a, b) => b.revenue - a.revenue)
      .slice(0, 5);

    // 7-day revenue trend (Asia/Dhaka)
    const trendDays: { label: string; key: string; amount: number }[] = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date(Date.now() - i * 86400000);
      const key = getDhakaDateKey(d);
      const dayRevenue = orders
        .filter((o) => o.status !== 'cancelled' && getDhakaDateKey(o.createdAt) === key)
        .reduce((s, o) => s + o.totalBdt, 0);
      trendDays.push({ label: key.slice(5), key, amount: dayRevenue });
    }
    const maxTrend = Math.max(1, ...trendDays.map((d) => d.amount));

    return {
      revenue,
      grossProfit,
      todayRevenue,
      yesterdayRevenue,
      weekRevenue,
      pendingOrders,
      completedOrders,
      pendingDeliveries,
      outstandingPayments,
      availableInventory,
      lowStockProducts,
      bestSellers,
      trendDays,
      maxTrend,
    };
  }, [filteredOrders, lang, orders, products]);

  const kpiCards: {
    label: string;
    value: string;
    tone?: string;
    target: AdminModuleId;
  }[] = [
    {
      label: lang === 'en' ? "Today's Sales" : 'আজকের বিক্রয়',
      value: formatBDT(metrics.todayRevenue, lang),
      target: 'orders',
    },
    {
      label: lang === 'en' ? "Yesterday's Sales" : 'গতকালের বিক্রয়',
      value: formatBDT(metrics.yesterdayRevenue, lang),
      target: 'orders',
    },
    {
      label: lang === 'en' ? '7-Day Revenue' : '৭ দিনের আয়',
      value: formatBDT(metrics.weekRevenue, lang),
      target: 'orders',
    },
    {
      label: lang === 'en' ? 'Period Revenue' : 'নির্বাচিত সময়ের আয়',
      value: formatBDT(metrics.revenue, lang),
      target: 'orders',
    },
    {
      label: lang === 'en' ? 'Est. Gross Profit' : 'মোট মুনাফা',
      value: formatBDT(metrics.grossProfit, lang),
      tone: 'text-[var(--adm-primary)]',
      target: 'products',
    },
    {
      label: lang === 'en' ? 'Pending Orders' : 'অপেক্ষমাণ অর্ডার',
      value: toLocaleDigits(metrics.pendingOrders, lang),
      tone: metrics.pendingOrders > 0 ? 'text-[#F9AB00]' : undefined,
      target: 'orders',
    },
    {
      label: lang === 'en' ? 'Pending Deliveries' : 'ডেলিভারি বাকি',
      value: toLocaleDigits(metrics.pendingDeliveries, lang),
      tone: 'text-[#1A73E8]',
      target: 'orders',
    },
    {
      label: lang === 'en' ? 'Completed Orders' : 'সম্পন্ন অর্ডার',
      value: toLocaleDigits(metrics.completedOrders, lang),
      target: 'orders',
    },
    {
      label: lang === 'en' ? 'Total Customers' : 'মোট গ্রাহক',
      value: toLocaleDigits(totalCustomers, lang),
      target: 'customers',
    },
    {
      label: lang === 'en' ? 'Available Sacks' : 'বিক্রয়যোগ্য বস্তা',
      value: toLocaleDigits(metrics.availableInventory, lang),
      target: 'inventory',
    },
    {
      label: lang === 'en' ? 'Low-Stock SKUs' : 'কম স্টক পণ্য',
      value: toLocaleDigits(metrics.lowStockProducts.length, lang),
      tone: metrics.lowStockProducts.length > 0 ? 'text-[#D93025]' : undefined,
      target: 'inventory',
    },
    {
      label: lang === 'en' ? 'Outstanding COD/Due' : 'বকেয়া পেমেন্ট',
      value: formatBDT(metrics.outstandingPayments, lang),
      target: 'orders',
    },
  ];

  return (
    <div className="space-y-5">
      {/* Date Filter Bar (Asia/Dhaka) */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-[var(--adm-surface)] border border-[var(--adm-border)] rounded-lg px-4 py-2.5">
        <div className="flex flex-wrap items-center gap-1.5">
          {(
            [
              { id: 'all', en: 'All Time', bn: 'সব সময়' },
              { id: 'today', en: 'Today', bn: 'আজ' },
              { id: 'yesterday', en: 'Yesterday', bn: 'গতকাল' },
              { id: '7d', en: 'Last 7 Days', bn: 'গত ৭ দিন' },
              { id: '30d', en: 'Last 30 Days', bn: 'গত ৩০ দিন' },
              { id: 'month', en: 'This Month', bn: 'এই মাস' },
              { id: 'custom', en: 'Custom', bn: 'কাস্টম' },
            ] as { id: DatePreset; en: string; bn: string }[]
          ).map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => setDatePreset(f.id)}
              className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                datePreset === f.id
                  ? 'bg-[var(--adm-primary)] text-white'
                  : 'bg-[var(--adm-surface-alt)] text-[var(--adm-text-muted)] hover:text-[var(--adm-text)]'
              }`}
            >
              {lang === 'en' ? f.en : f.bn}
            </button>
          ))}
        </div>

        {datePreset === 'custom' ? (
          <div className="flex items-center gap-2 text-xs">
            <input
              type="date"
              value={customStart}
              onChange={(e) => setCustomStart(e.target.value)}
              className="px-2 py-1 rounded border border-[var(--adm-border)] bg-[var(--adm-surface-alt)]"
            />
            <span>–</span>
            <input
              type="date"
              value={customEnd}
              onChange={(e) => setCustomEnd(e.target.value)}
              className="px-2 py-1 rounded border border-[var(--adm-border)] bg-[var(--adm-surface-alt)]"
            />
          </div>
        ) : (
          <span className="text-[11px] text-[var(--adm-text-muted)]">
            Asia/Dhaka · BDT (৳) · {wholesaleInquiries.filter((w) => w.status === 'new').length}{' '}
            {lang === 'en' ? 'new wholesale quotes' : 'টি নতুন পাইকারি অনুরোধ'}
          </span>
        )}
      </div>

      {/* 12 Clickable Compact KPI Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-3">
        {kpiCards.map((card) => (
          <button
            key={card.label}
            type="button"
            onClick={() => onNavigateModule(card.target)}
            className="text-left bg-[var(--adm-surface)] border border-[var(--adm-border)] hover:border-[var(--adm-primary)] rounded-lg p-3 transition-colors cursor-pointer"
          >
            <p className="text-[11px] font-medium text-[var(--adm-text-muted)] truncate">
              {card.label}
            </p>
            <p className={`mt-1 text-base sm:text-lg font-semibold tabular-nums ${card.tone ?? 'text-[var(--adm-text)]'}`}>
              {card.value}
            </p>
          </button>
        ))}
      </div>

      {/* Charts + Best Sellers */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2 bg-[var(--adm-surface)] border border-[var(--adm-border)] rounded-lg p-4 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-[var(--adm-text)] flex items-center gap-1.5">
              <TrendingUp className="w-4 h-4 text-[var(--adm-primary)]" />
              <span>{lang === 'en' ? '7-Day Revenue Trend' : '৭ দিনের আয়ের ধারা'}</span>
            </h2>
            <span className="text-[11px] text-[var(--adm-text-muted)]">Asia/Dhaka</span>
          </div>
          <div className="grid grid-cols-7 gap-2 items-end h-36 pt-4">
            {metrics.trendDays.map((day) => {
              const pct = Math.max(6, Math.round((day.amount / metrics.maxTrend) * 100));
              return (
                <div key={day.key} className="flex flex-col items-center gap-1.5 h-full justify-end">
                  <span className="text-[10px] text-[var(--adm-text-muted)] tabular-nums truncate max-w-full">
                    {day.amount > 0 ? `৳${Math.round(day.amount / 1000)}k` : '৳0'}
                  </span>
                  <div className="w-full max-w-[36px] bg-[var(--adm-surface-alt)] rounded-t h-20 flex items-end overflow-hidden border border-[var(--adm-border)]">
                    <div
                      className="w-full bg-[var(--adm-primary)] rounded-t"
                      style={{ height: `${day.amount > 0 ? pct : 4}%` }}
                    />
                  </div>
                  <span className="text-[10px] text-[var(--adm-text-muted)] tabular-nums">
                    {day.label}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        <div className="bg-[var(--adm-surface)] border border-[var(--adm-border)] rounded-lg p-4 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-[var(--adm-text)]">
              {lang === 'en' ? 'Best-Selling Rice' : 'সর্বাধিক বিক্রিত চাল'}
            </h2>
            <button
              type="button"
              onClick={() => onNavigateModule('products')}
              className="text-xs font-medium text-[var(--adm-primary)] hover:underline cursor-pointer"
            >
              {lang === 'en' ? 'Catalog' : 'পণ্য'}
            </button>
          </div>
          {metrics.bestSellers.length === 0 ? (
            <p className="text-xs text-[var(--adm-text-muted)] py-4">
              {lang === 'en' ? 'No sales in selected period.' : 'এই সময়ে কোনো বিক্রয় নেই।'}
            </p>
          ) : (
            <div className="divide-y divide-[var(--adm-border)]">
              {metrics.bestSellers.map((item, idx) => (
                <div key={idx} className="py-2 flex items-center justify-between gap-2 text-xs">
                  <div className="min-w-0">
                    <p className="font-medium truncate">{item.name}</p>
                    <p className="text-[11px] text-[var(--adm-text-muted)] tabular-nums">
                      {toLocaleDigits(item.qty, lang)} {lang === 'en' ? 'sacks' : 'বস্তা'}
                    </p>
                  </div>
                  <span className="font-semibold tabular-nums shrink-0">
                    {formatBDT(item.revenue, lang)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Recent Orders + Actionable Alerts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2 bg-[var(--adm-surface)] border border-[var(--adm-border)] rounded-lg overflow-hidden">
          <div className="px-4 py-3 border-b border-[var(--adm-border)] flex items-center justify-between">
            <h2 className="text-sm font-semibold text-[var(--adm-text)]">
              {lang === 'en' ? 'Recent Orders' : 'সাম্প্রতিক অর্ডার'}
            </h2>
            <button
              type="button"
              onClick={() => onNavigateModule('orders')}
              className="inline-flex items-center gap-1 text-xs font-medium text-[var(--adm-primary)] hover:underline cursor-pointer"
            >
              <span>{lang === 'en' ? 'Open Orders' : 'সব অর্ডার'}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-[var(--adm-border)] text-[var(--adm-text-muted)]">
                  <th className="py-2.5 px-4 font-medium">Order</th>
                  <th className="py-2.5 px-4 font-medium">Customer</th>
                  <th className="py-2.5 px-4 font-medium">Payment</th>
                  <th className="py-2.5 px-4 font-medium">Total</th>
                  <th className="py-2.5 px-4 font-medium">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--adm-border)]">
                {filteredOrders.slice(0, 6).map((o) => (
                  <tr key={o.id}>
                    <td className="py-2.5 px-4 font-semibold tabular-nums">#{o.id}</td>
                    <td className="py-2.5 px-4">
                      <span className="font-medium">{o.customerName}</span>
                      <span className="block text-[11px] text-[var(--adm-text-muted)] tabular-nums">
                        {o.phone}
                      </span>
                    </td>
                    <td className="py-2.5 px-4 uppercase text-[11px] text-[var(--adm-text-muted)]">
                      {o.paymentMethod} · {o.paymentStatus ?? 'unpaid'}
                    </td>
                    <td className="py-2.5 px-4 font-semibold tabular-nums">
                      {formatBDT(o.totalBdt, lang)}
                    </td>
                    <td className="py-2.5 px-4">
                      <StatusBadge
                        tone={
                          o.status === 'delivered'
                            ? 'green'
                            : o.status === 'cancelled' || o.status === 'failed_delivery'
                            ? 'red'
                            : o.status === 'pending'
                            ? 'amber'
                            : 'blue'
                        }
                      >
                        {getOrderStatusLabel(o.status, lang)}
                      </StatusBadge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="bg-[var(--adm-surface)] border border-[var(--adm-border)] rounded-lg p-4 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-[var(--adm-text)] flex items-center gap-1.5">
              <AlertTriangle className="w-4 h-4 text-[#F9AB00]" />
              <span>{lang === 'en' ? 'Actionable Alerts' : 'জরুরি সতর্কতা'}</span>
            </h2>
            <button
              type="button"
              onClick={() => onNavigateModule('inventory')}
              className="text-xs font-medium text-[var(--adm-primary)] hover:underline cursor-pointer"
            >
              {lang === 'en' ? 'Inventory' : 'স্টক'}
            </button>
          </div>
          {metrics.lowStockProducts.length === 0 ? (
            <p className="text-xs text-[var(--adm-text-muted)] flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-[var(--adm-primary)]" />
              <span>{lang === 'en' ? 'All active SKUs are above threshold.' : 'সব পণ্যের স্টক স্বাভাবিক।'}</span>
            </p>
          ) : (
            <div className="divide-y divide-[var(--adm-border)]">
              {metrics.lowStockProducts.slice(0, 5).map((p) => (
                <div key={p.id} className="py-2 flex items-center justify-between gap-2 text-xs">
                  <span className="truncate font-medium">{p.name[lang]}</span>
                  <span className="shrink-0 font-semibold text-[#D93025] tabular-nums">
                    {getAvailableStock(p)} {lang === 'en' ? 'avail' : 'বস্তা'}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
