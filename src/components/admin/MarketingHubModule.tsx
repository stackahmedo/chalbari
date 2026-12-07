import { FormEvent, useMemo, useState } from 'react';
import {
  AlertTriangle,
  Copy,
  Layers,
  Link2,
  Plus,
  ShieldCheck,
  Sparkles,
  Tag,
} from 'lucide-react';
import {
  AutomaticDiscountRule,
  CustomerActivityEvent,
  ExpenseRecord,
  FlashSaleCampaign,
  Lang,
  MarketingBudgetConfig,
  MarketingCampaignRecord,
  MarketingCampaignStatus,
  MarketingConsentRecord,
  MarketingContentTemplate,
  MarketingCopyPrompt,
  MarketingObjective,
  MarketingSocialPlatform,
  OrderReceipt,
  ProductAlertSubscription,
  ProductBundle,
  PromoCode,
  ReferralCodeRecord,
  RiceProduct,
  SocialContentItem,
  UtmTrackingLink,
} from '../../types';
import {
  buildUtmCampaignUrl,
  computeBundleAvailability,
  computeMarketingMetrics,
  evaluateProfitProtection,
} from '../../utils/marketingEngine';
import { StatusBadge } from './AdminUi';

export type MarketingHubTab =
  | 'dashboard'
  | 'campaigns'
  | 'calendar'
  | 'prompts-creatives'
  | 'discounts-profit'
  | 'bundles'
  | 'utm-referrals'
  | 'channels-consent';

interface MarketingHubModuleProps {
  lang: Lang;
  initialTab?: MarketingHubTab;
  canApproveBudgetOrBelowCost: boolean;
  products: RiceProduct[];
  orders: OrderReceipt[];
  expenses: ExpenseRecord[];
  promos: PromoCode[];
  activityEvents: CustomerActivityEvent[];
  campaigns: MarketingCampaignRecord[];
  socialPosts: SocialContentItem[];
  contentTemplates: MarketingContentTemplate[];
  copyPrompts: MarketingCopyPrompt[];
  discountRules: AutomaticDiscountRule[];
  flashSales: FlashSaleCampaign[];
  bundles: ProductBundle[];
  referrals: ReferralCodeRecord[];
  productAlerts: ProductAlertSubscription[];
  utmLinks: UtmTrackingLink[];
  consents: MarketingConsentRecord[];
  budgetConfig: MarketingBudgetConfig;
  onSaveCampaign: (camp: MarketingCampaignRecord) => void;
  onSaveSocialPost: (post: SocialContentItem) => void;
  onSaveDiscountRule: (rule: AutomaticDiscountRule) => void;
  onSaveFlashSale: (fs: FlashSaleCampaign) => void;
  onSaveBundle: (bundle: ProductBundle) => void;
  onSaveReferral: (ref: ReferralCodeRecord) => void;
  onSaveUtmLink: (link: UtmTrackingLink) => void;
  onSaveBudgetConfig: (cfg: MarketingBudgetConfig) => void;
}

export function MarketingHubModule({
  initialTab = 'dashboard',
  canApproveBudgetOrBelowCost,
  products,
  orders,
  expenses,
  activityEvents,
  campaigns,
  socialPosts,
  contentTemplates,
  copyPrompts,
  discountRules,
  flashSales,
  bundles,
  referrals,
  utmLinks,
  consents,
  budgetConfig,
  onSaveCampaign,
  onSaveSocialPost,
  onSaveDiscountRule,
  onSaveFlashSale,
  onSaveBundle,
  onSaveReferral,
  onSaveUtmLink,
  onSaveBudgetConfig,
}: MarketingHubModuleProps) {
  const [tab, setTab] = useState<MarketingHubTab>(initialTab);
  const [notice, setNotice] = useState<string | null>(null);

  // Campaign form
  const [campName, setCampName] = useState('');
  const [campTitleBn, setCampTitleBn] = useState('');
  const [campObj, setCampObj] = useState<MarketingObjective>('sales_growth');
  const [campBudget, setCampBudget] = useState(2000);
  const [campStart, setCampStart] = useState(new Date().toISOString().slice(0, 10));
  const [campEnd, setCampEnd] = useState(
    new Date(Date.now() + 7 * 86400000).toISOString().slice(0, 10)
  );

  // Social post form
  const [postTitle, setPostTitle] = useState('');
  const [postPlatform, setPostPlatform] = useState<MarketingSocialPlatform>('facebook');
  const [postCaptionBn, setPostCaptionBn] = useState('');
  const [postCaptionEn, setPostCaptionEn] = useState('');
  const [postSchedule, setPostSchedule] = useState(new Date().toISOString().slice(0, 16));

  // Profit protection simulator
  const [simProdId, setSimProdId] = useState(products[0]?.id ?? '');
  const [simDiscountBdt, setSimDiscountBdt] = useState(150);
  const [simDeliverySubsidy, setSimDeliverySubsidy] = useState(0);

  // UTM builder
  const [utmDest, setUtmDest] = useState('https://chalbari.com/products');
  const [utmSource, setUtmSource] = useState('facebook');
  const [utmMedium, setUtmMedium] = useState('social');
  const [utmCampaign, setUtmCampaign] = useState('friday_rice_offer');

  const uniqueSessionsCount = useMemo(
    () => new Set(activityEvents.map((e) => e.sessionHash)).size,
    [activityEvents]
  );

  const metrics = useMemo(
    () =>
      computeMarketingMetrics({
        campaigns,
        orders,
        expenses,
        eligibleSessionsCount: uniqueSessionsCount,
        budgetConfig,
      }),
    [budgetConfig, campaigns, expenses, orders, uniqueSessionsCount]
  );

  const simProduct = products.find((p) => p.id === simProdId) ?? products[0];
  const simSelling = simProduct?.packs[0]?.priceBdt ?? 1850;
  const simCost = simProduct?.purchasePriceBdt ?? Math.round(simSelling * 0.78);
  const profitPreview = useMemo(
    () =>
      evaluateProfitProtection({
        sellingPriceBdt: simSelling,
        discountBdt: simDiscountBdt,
        inventoryCostBdt: simCost,
        deliverySubsidyBdt: simDeliverySubsidy,
        minContributionMarginPct: budgetConfig.minContributionMarginPct,
      }),
    [budgetConfig.minContributionMarginPct, simCost, simDeliverySubsidy, simDiscountBdt, simSelling]
  );

  const handleCreateCampaign = (e: FormEvent) => {
    e.preventDefault();
    if (!campName.trim()) return;
    const nowIso = new Date().toISOString();
    onSaveCampaign({
      id: `mcmp-${Date.now().toString(36)}`,
      name: campName.trim(),
      titleBn: campTitleBn.trim() || campName.trim(),
      titleEn: campName.trim(),
      description: '',
      objective: campObj,
      targetSegments: ['returning_customers'],
      channels: ['facebook', 'website_banner'],
      productIds: [],
      couponCodes: [],
      creativeAssetIds: [],
      startDate: campStart,
      endDate: campEnd,
      budgetBdt: campBudget,
      expectedRevenueBdt: campBudget * 4,
      actualExpenseBdt: 0,
      responsibleStaff: 'tohriyo',
      approvalStatus: 'pending',
      status: 'draft',
      createdAt: nowIso,
      updatedAt: nowIso,
    });
    setCampName('');
    setCampTitleBn('');
    setNotice('Campaign draft created (awaiting approval before activation).');
  };

  const handleCreatePost = (e: FormEvent) => {
    e.preventDefault();
    if (!postTitle.trim()) return;
    onSaveSocialPost({
      id: `socp-${Date.now().toString(36)}`,
      title: postTitle.trim(),
      captionBn: postCaptionBn.trim() || postTitle.trim(),
      captionEn: postCaptionEn.trim() || postTitle.trim(),
      objective: 'product_promotion',
      platform: postPlatform,
      hashtags: ['#ChalBari', '#BangladeshiRice', '#Saidpur'],
      ctaText: 'Order Now',
      destinationUrl: 'https://chalbari.com/products',
      scheduledAt: postSchedule,
      assignedStaff: 'tohriyo',
      approvalStatus: 'pending',
      publicationStatus: 'planned',
    });
    setPostTitle('');
    setPostCaptionBn('');
    setPostCaptionEn('');
    setNotice('Content scheduled in calendar (manual publishing mode — no auto-posting).');
  };

  const handleBuildUtm = (e: FormEvent) => {
    e.preventDefault();
    const res = buildUtmCampaignUrl({
      destinationUrl: utmDest,
      utmSource,
      utmMedium,
      utmCampaign,
    });
    if (!res.ok || !res.fullUrl) {
      setNotice(res.error ?? 'Invalid UTM parameters');
      return;
    }
    onSaveUtmLink({
      id: `utm-${Date.now().toString(36)}`,
      destinationUrl: utmDest,
      utmSource,
      utmMedium,
      utmCampaign,
      fullUrl: res.fullUrl,
      createdAt: new Date().toISOString(),
    });
    setNotice(`Generated UTM URL: ${res.fullUrl}`);
  };

  return (
    <div className="space-y-4">
      {/* Sub-navigation */}
      <div className="bg-[var(--adm-surface)] border border-[var(--adm-border)] rounded-lg p-2 flex flex-wrap gap-1">
        {(
          [
            { id: 'dashboard', label: 'Marketing Dashboard' },
            { id: 'campaigns', label: 'Campaign Manager' },
            { id: 'calendar', label: 'Content Calendar & Social' },
            { id: 'prompts-creatives', label: 'Templates & Prompt Library' },
            { id: 'discounts-profit', label: 'Discounts, Flash Sales & Profit Guard' },
            { id: 'bundles', label: 'Product Bundles' },
            { id: 'utm-referrals', label: 'UTM Builder & Referrals' },
            { id: 'channels-consent', label: 'Email / WA / Push & Consent' },
          ] as { id: MarketingHubTab; label: string }[]
        ).map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`px-2.5 py-1.5 rounded-lg text-xs font-medium cursor-pointer ${
              tab === t.id
                ? 'bg-[#E6F4EA] text-[#137333] font-semibold'
                : 'text-[var(--adm-text-muted)] hover:bg-[var(--adm-surface-alt)]'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {notice && (
        <div className="bg-[#E6F4EA] border border-[#188038]/30 text-[#137333] text-xs px-3 py-2 rounded-lg flex items-center justify-between">
          <span>{notice}</span>
          <button type="button" onClick={() => setNotice(null)} className="underline cursor-pointer">
            Dismiss
          </button>
        </div>
      )}

      {/* 1. MARKETING DASHBOARD */}
      {tab === 'dashboard' && (
        <div className="space-y-4">
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-3">
            {[
              { label: 'Active / Scheduled', value: `${metrics.activeCampaigns} / ${metrics.scheduledCampaigns}` },
              { label: 'Attributed Sales', value: `৳${metrics.attributedRevenueBdt.toLocaleString()}` },
              { label: 'Est. Gross Profit', value: `৳${metrics.attributedGrossProfitBdt.toLocaleString()}` },
              { label: 'Marketing Spend', value: `৳${metrics.totalMarketingSpendBdt.toLocaleString()}` },
              { label: 'ROAS', value: metrics.roas !== null ? `${metrics.roas}x` : 'N/A' },
              { label: 'Marketing ROI', value: metrics.marketingRoiPct !== null ? `${metrics.marketingRoiPct}%` : 'N/A' },
              { label: 'Coupon Redemptions', value: metrics.couponRedemptions },
              { label: 'Conversion Rate', value: metrics.conversionRatePct !== null ? `${metrics.conversionRatePct}%` : 'N/A' },
              { label: 'CAC', value: metrics.cacBdt !== null ? `৳${metrics.cacBdt}` : 'N/A' },
              { label: 'Monthly Budget Cap', value: `৳${budgetConfig.monthlyBudgetBdt.toLocaleString()}` },
            ].map((k) => (
              <div key={k.label} className="bg-[var(--adm-surface)] border border-[var(--adm-border)] rounded-lg p-3">
                <p className="text-[11px] text-[var(--adm-text-muted)]">{k.label}</p>
                <p className="mt-1 text-base font-semibold tabular-nums">{k.value}</p>
              </div>
            ))}
          </div>
          <div className="bg-[var(--adm-surface)] border border-[var(--adm-border)] rounded-lg p-4 text-xs space-y-1">
            <p className="font-semibold">Saidpur & Nationwide Compliance Notice</p>
            <p className="text-[var(--adm-text-muted)]">
              All campaigns strictly enforce Saidpur Pourashava home delivery + nationwide courier rules, verified product weights, and server-side profit protection. Zero-denominator metrics render as N/A rather than fabricated numbers.
            </p>
          </div>
        </div>
      )}

      {/* 2. CAMPAIGN MANAGER */}
      {tab === 'campaigns' && (
        <div className="space-y-4 text-xs">
          <form
            onSubmit={handleCreateCampaign}
            className="bg-[var(--adm-surface)] border border-[var(--adm-border)] rounded-lg p-4 grid grid-cols-1 sm:grid-cols-3 gap-2"
          >
            <input required value={campName} onChange={(e) => setCampName(e.target.value)} placeholder="Campaign Name (EN)" className="px-2.5 py-1.5 rounded border border-[var(--adm-border)]" />
            <input value={campTitleBn} onChange={(e) => setCampTitleBn(e.target.value)} placeholder="Campaign Title (বাংলা)" className="px-2.5 py-1.5 rounded border border-[var(--adm-border)]" />
            <select value={campObj} onChange={(e) => setCampObj(e.target.value as MarketingObjective)} className="px-2.5 py-1.5 rounded border border-[var(--adm-border)]">
              <option value="sales_growth">Sales Growth</option>
              <option value="customer_acquisition">Customer Acquisition</option>
              <option value="repeat_purchases">Repeat Purchases</option>
              <option value="abandoned_cart_recovery">Abandoned Cart Recovery</option>
              <option value="wholesale_leads">Wholesale Leads</option>
              <option value="seasonal_promotion">Seasonal Promotion (Eid/Ramadan)</option>
              <option value="new_product_launch">New Product Launch</option>
            </select>
            <input type="number" min={0} value={campBudget} onChange={(e) => setCampBudget(Number(e.target.value))} placeholder="Budget (৳)" className="px-2.5 py-1.5 rounded border border-[var(--adm-border)] tabular-nums" />
            <input type="date" value={campStart} onChange={(e) => setCampStart(e.target.value)} className="px-2.5 py-1.5 rounded border border-[var(--adm-border)]" />
            <input type="date" value={campEnd} onChange={(e) => setCampEnd(e.target.value)} className="px-2.5 py-1.5 rounded border border-[var(--adm-border)]" />
            <button type="submit" className="px-3 py-1.5 rounded bg-[#188038] text-white font-semibold cursor-pointer justify-self-start">
              Create Campaign Draft
            </button>
          </form>

          <div className="bg-[var(--adm-surface)] border border-[var(--adm-border)] rounded-lg divide-y divide-[var(--adm-border)]">
            {campaigns.map((c) => (
              <div key={c.id} className="p-3 flex flex-wrap items-center justify-between gap-2">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-semibold">{c.name}</span>
                    <StatusBadge tone={c.status === 'active' ? 'green' : c.status === 'draft' ? 'amber' : 'neutral'}>{c.status}</StatusBadge>
                    <StatusBadge tone={c.approvalStatus === 'approved' ? 'green' : 'amber'}>{c.approvalStatus}</StatusBadge>
                  </div>
                  <p className="text-[11px] text-[var(--adm-text-muted)]">
                    Objective: {c.objective} · Budget: ৳{c.budgetBdt} · {c.startDate} to {c.endDate}
                  </p>
                </div>
                <div className="flex items-center gap-1.5">
                  {c.approvalStatus !== 'approved' && canApproveBudgetOrBelowCost && (
                    <button
                      type="button"
                      onClick={() =>
                        onSaveCampaign({
                          ...c,
                          approvalStatus: 'approved',
                          approvedBy: 'tohriyo',
                          status: 'active',
                          updatedAt: new Date().toISOString(),
                        })
                      }
                      className="px-2.5 py-1 rounded bg-[#188038] text-white font-semibold cursor-pointer"
                    >
                      Approve & Activate
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() =>
                      onSaveCampaign({
                        ...c,
                        id: `mcmp-copy-${Date.now().toString(36)}`,
                        name: `${c.name} (Copy)`,
                        status: 'draft',
                        approvalStatus: 'pending',
                        createdAt: new Date().toISOString(),
                        updatedAt: new Date().toISOString(),
                      })
                    }
                    className="px-2 py-1 rounded border border-[var(--adm-border)] cursor-pointer"
                  >
                    Duplicate
                  </button>
                </div>
              </div>
            ))}
            {campaigns.length === 0 && (
              <p className="py-6 text-center text-[var(--adm-text-muted)]">No campaigns created yet.</p>
            )}
          </div>
        </div>
      )}

      {/* 3. SOCIAL CONTENT CALENDAR */}
      {tab === 'calendar' && (
        <div className="space-y-4 text-xs">
          <form
            onSubmit={handleCreatePost}
            className="bg-[var(--adm-surface)] border border-[var(--adm-border)] rounded-lg p-4 grid grid-cols-1 sm:grid-cols-3 gap-2"
          >
            <input required value={postTitle} onChange={(e) => setPostTitle(e.target.value)} placeholder="Post Title" className="px-2.5 py-1.5 rounded border border-[var(--adm-border)]" />
            <select value={postPlatform} onChange={(e) => setPostPlatform(e.target.value as MarketingSocialPlatform)} className="px-2.5 py-1.5 rounded border border-[var(--adm-border)]">
              {['facebook', 'instagram', 'whatsapp', 'messenger', 'tiktok', 'youtube', 'threads', 'telegram', 'twitter', 'google_business'].map((pl) => (
                <option key={pl} value={pl}>{pl}</option>
              ))}
            </select>
            <input type="datetime-local" value={postSchedule} onChange={(e) => setPostSchedule(e.target.value)} className="px-2.5 py-1.5 rounded border border-[var(--adm-border)]" />
            <input value={postCaptionBn} onChange={(e) => setPostCaptionBn(e.target.value)} placeholder="Caption (বাংলা)" className="px-2.5 py-1.5 rounded border border-[var(--adm-border)]" />
            <input value={postCaptionEn} onChange={(e) => setPostCaptionEn(e.target.value)} placeholder="Caption (EN)" className="px-2.5 py-1.5 rounded border border-[var(--adm-border)]" />
            <button type="submit" className="px-3 py-1.5 rounded bg-[#188038] text-white font-semibold cursor-pointer justify-self-start">
              Schedule Planned Post
            </button>
          </form>

          <div className="bg-[var(--adm-surface)] border border-[var(--adm-border)] rounded-lg divide-y divide-[var(--adm-border)]">
            {socialPosts.map((p) => (
              <div key={p.id} className="p-3 flex flex-wrap items-center justify-between gap-2">
                <div>
                  <span className="font-semibold">{p.title}</span>{' '}
                  <StatusBadge tone="neutral">{p.platform}</StatusBadge>{' '}
                  <StatusBadge tone={p.publicationStatus === 'manually_published' ? 'green' : 'amber'}>{p.publicationStatus}</StatusBadge>
                  <p className="text-[11px] text-[var(--adm-text-muted)] mt-0.5">
                    {p.scheduledAt} · {p.captionBn}
                  </p>
                </div>
                <div className="flex gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      navigator.clipboard?.writeText(`${p.captionBn}\n\n${p.captionEn}`);
                      setNotice('Caption copied to clipboard!');
                    }}
                    className="inline-flex items-center gap-1 px-2 py-1 rounded border border-[var(--adm-border)] cursor-pointer"
                  >
                    <Copy className="w-3 h-3" /> Copy
                  </button>
                  <button
                    type="button"
                    onClick={() => onSaveSocialPost({ ...p, publicationStatus: 'manually_published' })}
                    className="px-2 py-1 rounded border border-[var(--adm-border)] cursor-pointer"
                  >
                    Mark Published
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 4. TEMPLATES & PROMPT LIBRARY */}
      {tab === 'prompts-creatives' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
          <div className="bg-[var(--adm-surface)] border border-[var(--adm-border)] rounded-lg p-4 space-y-2">
            <h3 className="text-sm font-semibold">Reusable Content Templates</h3>
            {contentTemplates.map((t) => (
              <div key={t.id} className="p-2.5 rounded border border-[var(--adm-border)] bg-[var(--adm-surface-alt)] space-y-1">
                <p className="font-semibold">{t.name} ({t.category})</p>
                <p className="text-[11px]">{t.captionBn}</p>
                <p className="text-[11px] text-[var(--adm-text-muted)]">{t.captionEn}</p>
              </div>
            ))}
          </div>
          <div className="bg-[var(--adm-surface)] border border-[var(--adm-border)] rounded-lg p-4 space-y-2">
            <h3 className="text-sm font-semibold flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-[#188038]" /> Copy & Poster Prompt Library (No Paid AI Required)
            </h3>
            {copyPrompts.map((cp) => (
              <div key={cp.id} className="p-2.5 rounded border border-[var(--adm-border)] space-y-1">
                <div className="flex items-center justify-between">
                  <span className="font-semibold">{cp.title}</span>
                  <button
                    type="button"
                    onClick={() => {
                      navigator.clipboard?.writeText(cp.textEn);
                      setNotice('Prompt copied!');
                    }}
                    className="px-2 py-0.5 rounded border text-[11px] cursor-pointer"
                  >
                    Copy
                  </button>
                </div>
                <p className="text-[11px] text-[var(--adm-text-muted)]">{cp.textEn}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 5. DISCOUNTS, FLASH SALES & PROFIT PROTECTION */}
      {tab === 'discounts-profit' && (
        <div className="space-y-4 text-xs">
          <div className="bg-[var(--adm-surface)] border border-[var(--adm-border)] rounded-lg p-4 space-y-3">
            <h3 className="text-sm font-semibold flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-[#188038]" />
              Profit Protection Simulator (Server-Side Margin Guard)
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <select value={simProdId} onChange={(e) => setSimProdId(e.target.value)} className="px-2.5 py-1.5 rounded border border-[var(--adm-border)]">
                {products.map((p) => (
                  <option key={p.id} value={p.id}>{p.name.en} (৳{p.packs[0]?.priceBdt})</option>
                ))}
              </select>
              <input type="number" min={0} value={simDiscountBdt} onChange={(e) => setSimDiscountBdt(Number(e.target.value))} placeholder="Discount ৳" className="px-2.5 py-1.5 rounded border border-[var(--adm-border)] tabular-nums" />
              <input type="number" min={0} value={simDeliverySubsidy} onChange={(e) => setSimDeliverySubsidy(Number(e.target.value))} placeholder="Delivery Subsidy ৳" className="px-2.5 py-1.5 rounded border border-[var(--adm-border)] tabular-nums" />
            </div>
            <div className={`p-3 rounded border ${profitPreview.belowCost ? 'bg-red-50 border-red-200 text-[#D93025]' : 'bg-[#E6F4EA] border-[#188038]/30 text-[#137333]'}`}>
              <p className="font-semibold tabular-nums">
                Net Price: ৳{profitPreview.netSellingPriceBdt} · Cost: ৳{profitPreview.inventoryCostBdt} + Pkg/Fee: ৳{profitPreview.packagingCostBdt + profitPreview.paymentFeeBdt} → Est. Contribution Profit: ৳{profitPreview.estimatedContributionProfitBdt} ({profitPreview.contributionMarginPct}%)
              </p>
              {profitPreview.warning && (
                <p className="mt-1 flex items-center gap-1">
                  <AlertTriangle className="w-3.5 h-3.5" /> {profitPreview.warning}
                </p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-[var(--adm-surface)] border border-[var(--adm-border)] rounded-lg p-4 space-y-2">
              <div className="flex items-center justify-between">
                <h4 className="font-semibold">Automatic Discounts ({discountRules.length})</h4>
                <button
                  type="button"
                  onClick={() =>
                    onSaveDiscountRule({
                      id: `disc-${Date.now().toString(36)}`,
                      name: 'Order ৳3,000+ Auto ৳100 Off',
                      type: 'order_value',
                      minOrderBdt: 3000,
                      discountFixedBdt: 100,
                      stackable: false,
                      requiresOwnerApproval: false,
                      ownerApproved: true,
                      startAt: new Date().toISOString(),
                      endAt: new Date(Date.now() + 30 * 86400000).toISOString(),
                      enabled: true,
                    })
                  }
                  className="inline-flex items-center gap-1 px-2 py-1 rounded border cursor-pointer"
                >
                  <Plus className="w-3 h-3" /> Add Sample Rule
                </button>
              </div>
              {discountRules.map((d) => (
                <div key={d.id} className="p-2 rounded border border-[var(--adm-border)] flex justify-between">
                  <span>{d.name} (Stackable: {d.stackable ? 'Yes' : 'No'})</span>
                  <StatusBadge tone={d.enabled ? 'green' : 'neutral'}>{d.enabled ? 'Active' : 'Paused'}</StatusBadge>
                </div>
              ))}
            </div>

            <div className="bg-[var(--adm-surface)] border border-[var(--adm-border)] rounded-lg p-4 space-y-2">
              <div className="flex items-center justify-between">
                <h4 className="font-semibold">Flash Sales ({flashSales.length})</h4>
                <button
                  type="button"
                  onClick={() =>
                    onSaveFlashSale({
                      id: `fs-${Date.now().toString(36)}`,
                      name: 'Weekend Miniket Flash',
                      productId: products[0]?.id ?? 'sherpur-miniket-25kg',
                      packWeightKg: 25,
                      promotionalPriceBdt: Math.max(100, simSelling - 100),
                      startAt: new Date().toISOString(),
                      endAt: new Date(Date.now() + 48 * 3600000).toISOString(),
                      maxPromoUnits: 20,
                      soldPromoUnits: 0,
                      perCustomerLimit: 2,
                      enabled: true,
                    })
                  }
                  className="inline-flex items-center gap-1 px-2 py-1 rounded border cursor-pointer"
                >
                  <Plus className="w-3 h-3" /> Add Flash Sale
                </button>
              </div>
              {flashSales.map((f) => (
                <div key={f.id} className="p-2 rounded border border-[var(--adm-border)] flex justify-between">
                  <span>{f.name} · ৳{f.promotionalPriceBdt} ({f.soldPromoUnits}/{f.maxPromoUnits} sold)</span>
                  <StatusBadge tone={f.enabled ? 'green' : 'neutral'}>{f.enabled ? 'Live' : 'Ended'}</StatusBadge>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* 6. PRODUCT BUNDLES */}
      {tab === 'bundles' && (
        <div className="bg-[var(--adm-surface)] border border-[var(--adm-border)] rounded-lg p-4 space-y-3 text-xs">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold flex items-center gap-1.5">
              <Layers className="w-4 h-4 text-[#188038]" />
              Rice Product Bundles (Synced to Physical Component Inventory)
            </h3>
            <button
              type="button"
              onClick={() =>
                onSaveBundle({
                  id: `bnd-${Date.now().toString(36)}`,
                  nameEn: '2-Bag Family Combo',
                  nameBn: '২ বস্তা পরিবার কম্বো',
                  items: [{ productId: products[0]?.id ?? 'sherpur-miniket-25kg', packWeightKg: 25, quantity: 2 }],
                  regularTotalBdt: simSelling * 2,
                  bundlePriceBdt: simSelling * 2 - 120,
                  enabled: true,
                })
              }
              className="px-2.5 py-1 rounded bg-[#188038] text-white font-semibold cursor-pointer"
            >
              Add Bundle
            </button>
          </div>
          {bundles.map((b) => {
            const avail = computeBundleAvailability(b, products);
            return (
              <div key={b.id} className="p-3 rounded border border-[var(--adm-border)] flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="font-semibold">{b.nameEn} · {b.nameBn}</p>
                  <p className="text-[11px] text-[var(--adm-text-muted)]">
                    Bundle Price: ৳{b.bundlePriceBdt} (Save ৳{avail.savingsBdt}) · Derived Available Stock: {avail.availableBundles} bundles
                  </p>
                </div>
                <StatusBadge tone={avail.inStock ? 'green' : 'red'}>
                  {avail.inStock ? 'In Stock' : 'Out of Stock'}
                </StatusBadge>
              </div>
            );
          })}
        </div>
      )}

      {/* 7. UTM & REFERRALS */}
      {tab === 'utm-referrals' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
          <div className="bg-[var(--adm-surface)] border border-[var(--adm-border)] rounded-lg p-4 space-y-3">
            <h3 className="text-sm font-semibold flex items-center gap-1.5">
              <Link2 className="w-4 h-4 text-[#188038]" /> UTM Campaign Link Builder (No PII)
            </h3>
            <form onSubmit={handleBuildUtm} className="space-y-2">
              <input value={utmDest} onChange={(e) => setUtmDest(e.target.value)} placeholder="Destination URL" className="w-full px-2.5 py-1.5 rounded border border-[var(--adm-border)]" />
              <div className="grid grid-cols-3 gap-2">
                <input value={utmSource} onChange={(e) => setUtmSource(e.target.value)} placeholder="utm_source" className="px-2 py-1.5 rounded border border-[var(--adm-border)]" />
                <input value={utmMedium} onChange={(e) => setUtmMedium(e.target.value)} placeholder="utm_medium" className="px-2 py-1.5 rounded border border-[var(--adm-border)]" />
                <input value={utmCampaign} onChange={(e) => setUtmCampaign(e.target.value)} placeholder="utm_campaign" className="px-2 py-1.5 rounded border border-[var(--adm-border)]" />
              </div>
              <button type="submit" className="px-3 py-1.5 rounded bg-[#188038] text-white font-semibold cursor-pointer">
                Generate UTM Link
              </button>
            </form>
            <div className="space-y-1">
              {utmLinks.slice(0, 5).map((l) => (
                <p key={l.id} className="font-mono text-[10px] p-1.5 rounded bg-[var(--adm-surface-alt)] break-all">
                  {l.fullUrl}
                </p>
              ))}
            </div>
          </div>

          <div className="bg-[var(--adm-surface)] border border-[var(--adm-border)] rounded-lg p-4 space-y-2">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold flex items-center gap-1.5">
                <Tag className="w-4 h-4 text-[#188038]" /> Referral Codes ({referrals.length})
              </h3>
              <button
                type="button"
                onClick={() =>
                  onSaveReferral({
                    id: `ref-${Date.now().toString(36)}`,
                    code: `CBREF${Math.floor(100 + Math.random() * 900)}`,
                    referrerCustomerId: 'cust-01',
                    referrerRewardBdt: 100,
                    newCustomerRewardBdt: 100,
                    minPurchaseBdt: 1500,
                    maxUses: 20,
                    usedCount: 0,
                    expiresAt: new Date(Date.now() + 90 * 86400000).toISOString(),
                    enabled: true,
                  })
                }
                className="px-2 py-1 rounded border cursor-pointer"
              >
                New Referral Code
              </button>
            </div>
            {referrals.map((r) => (
              <div key={r.id} className="p-2 rounded border border-[var(--adm-border)] flex justify-between">
                <span className="font-mono font-semibold">{r.code} (৳{r.referrerRewardBdt} reward)</span>
                <span className="text-[11px] text-[var(--adm-text-muted)]">{r.usedCount}/{r.maxUses} used</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 8. CHANNELS, CONSENT & BUDGET SETTINGS */}
      {tab === 'channels-consent' && (
        <div className="bg-[var(--adm-surface)] border border-[var(--adm-border)] rounded-lg p-4 space-y-3 text-xs">
          <h3 className="text-sm font-semibold">Promotional Channels, Consent & Budget Guardrails</h3>
          <p className="text-[var(--adm-text-muted)]">
            External WhatsApp marketing, paid Email campaigns, and automated social publishing remain disabled until Phase 7.5 / owner approval. Marketing consent ({consents.length} records) is enforced separately from transactional order notifications.
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-[11px] text-[var(--adm-text-muted)] mb-1">Monthly Budget (৳)</label>
              <input
                type="number"
                value={budgetConfig.monthlyBudgetBdt}
                onChange={(e) => onSaveBudgetConfig({ ...budgetConfig, monthlyBudgetBdt: Number(e.target.value) })}
                className="w-full px-2 py-1.5 rounded border border-[var(--adm-border)] tabular-nums"
              />
            </div>
            <div>
              <label className="block text-[11px] text-[var(--adm-text-muted)] mb-1">Min Contribution Margin (%)</label>
              <input
                type="number"
                value={budgetConfig.minContributionMarginPct}
                onChange={(e) => onSaveBudgetConfig({ ...budgetConfig, minContributionMarginPct: Number(e.target.value) })}
                className="w-full px-2 py-1.5 rounded border border-[var(--adm-border)] tabular-nums"
              />
            </div>
            <div>
              <label className="block text-[11px] text-[var(--adm-text-muted)] mb-1">Attribution Model</label>
              <select
                value={budgetConfig.attributionModel}
                onChange={(e) =>
                  onSaveBudgetConfig({
                    ...budgetConfig,
                    attributionModel: e.target.value as MarketingBudgetConfig['attributionModel'],
                  })
                }
                className="w-full px-2 py-1.5 rounded border border-[var(--adm-border)]"
              >
                <option value="last_non_direct">Last Non-Direct Touch</option>
                <option value="first_touch">First Touch</option>
                <option value="coupon_associated">Coupon Associated</option>
              </select>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
