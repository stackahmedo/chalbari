import {
  AppRoute,
  BrandAssetRecord,
  Lang,
  PublicWebsiteSettings,
  SettingsRevisionRecord,
  WebsiteSettingsBundle,
  WebsiteSettingsState,
} from '../types';

const SAFE_URL_PROTOCOLS = ['http:', 'https:', 'mailto:', 'tel:'];

export function isValidSafeUrl(raw: string): boolean {
  const trimmed = raw.trim();
  if (!trimmed) return false;
  if (trimmed.startsWith('/')) return !trimmed.startsWith('//');
  try {
    const parsed = new URL(trimmed);
    return SAFE_URL_PROTOCOLS.includes(parsed.protocol);
  } catch {
    return false;
  }
}

export function sanitizeSvgMarkup(rawSvg: string): string {
  return rawSvg
    .replace(/<script[\s\S]*?>[\s\S]*?<\/script>/gi, '')
    .replace(/<foreignObject[\s\S]*?>[\s\S]*?<\/foreignObject>/gi, '')
    .replace(/\son\w+\s*=\s*(['"])[\s\S]*?\1/gi, '')
    .replace(/\son\w+\s*=\s*[^\s>]+/gi, '')
    .replace(/(href|xlink:href)\s*=\s*(['"])\s*javascript:[\s\S]*?\2/gi, '');
}

function hexToRgb(hex: string): [number, number, number] | null {
  const clean = hex.replace('#', '').trim();
  if (!/^[0-9a-fA-F]{6}$/.test(clean)) return null;
  return [
    parseInt(clean.slice(0, 2), 16),
    parseInt(clean.slice(2, 4), 16),
    parseInt(clean.slice(4, 6), 16),
  ];
}

function relativeLuminance([r, g, b]: [number, number, number]): number {
  const toLinear = (c: number) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  };
  return 0.2126 * toLinear(r) + 0.7152 * toLinear(g) + 0.0722 * toLinear(b);
}

export function getContrastRatio(hex1: string, hex2: string): number {
  const rgb1 = hexToRgb(hex1);
  const rgb2 = hexToRgb(hex2);
  if (!rgb1 || !rgb2) return 1;
  const l1 = relativeLuminance(rgb1);
  const l2 = relativeLuminance(rgb2);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return Math.round(((lighter + 0.05) / (darker + 0.05)) * 100) / 100;
}

export function formatPageTitle(params: {
  settings: PublicWebsiteSettings | WebsiteSettingsState;
  route: AppRoute;
  lang: Lang;
  pageTitleOverride?: string;
  productTitle?: string;
  categoryTitle?: string;
}): string {
  const { settings, route, pageTitleOverride, productTitle, categoryTitle } = params;
  const isPublicShape = 'websiteNameEn' in settings;
  const brandSuffix = isPublicShape ? settings.titleSuffix : settings.general.titleSuffix;
  const nameBn = isPublicShape ? settings.websiteNameBn : settings.general.websiteNameBn;
  const nameEn = isPublicShape ? settings.websiteNameEn : settings.general.websiteNameEn;
  const sep = settings.seo.titleSeparator || '|';

  if (pageTitleOverride?.trim()) {
    return `${pageTitleOverride.trim()} ${sep} ${brandSuffix}`;
  }

  switch (route.page) {
    case 'home':
      return `${nameBn} ${sep} ${nameEn}`;
    case 'product':
      return `${productTitle || 'Product'} ${sep} ${brandSuffix}`;
    case 'shop':
      return categoryTitle
        ? `${categoryTitle} ${sep} ${brandSuffix}`
        : `Rice Catalog ${sep} ${brandSuffix}`;
    case 'admin':
      return `Administration ${sep} ${brandSuffix}`;
    case 'delivery':
      return `Delivery Portal ${sep} ${brandSuffix}`;
    case 'pos':
      return `POS Terminal ${sep} ${brandSuffix}`;
    case 'wholesale':
      return `Wholesale B2B ${sep} ${brandSuffix}`;
    case 'contact':
      return `Contact ${sep} ${brandSuffix}`;
    case 'how-to-order':
      return `How to Order ${sep} ${brandSuffix}`;
    case 'track':
      return `Track Order ${sep} ${brandSuffix}`;
    default:
      return `${nameBn} ${sep} ${nameEn}`;
  }
}

export function getShopOpenStatusDhaka(
  settings: Pick<WebsiteSettingsState, 'businessHours' | 'general'>,
  now = new Date()
): { isOpen: boolean; labelEn: string; labelBn: string; dhakaTime: string } {
  const fmt = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Dhaka',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    weekday: 'short',
    hour12: false,
  });
  const parts = fmt.formatToParts(now);
  const get = (t: string) => parts.find((p) => p.type === t)?.value ?? '';
  const dateStr = `${get('year')}-${get('month')}-${get('day')}`;
  const hhmm = `${String(Number(get('hour')) % 24).padStart(2, '0')}:${get('minute')}`;
  const dayMap: Record<string, number> = {
    Sun: 0,
    Mon: 1,
    Tue: 2,
    Wed: 3,
    Thu: 4,
    Fri: 5,
    Sat: 6,
  };
  const dayIdx = dayMap[get('weekday')] ?? 0;

  if (settings.general.operationMode === 'maintenance') {
    return {
      isOpen: false,
      labelEn: 'Temporarily Closed (Maintenance)',
      labelBn: 'সাময়িকভাবে বন্ধ (রক্ষণাবেক্ষণ)',
      dhakaTime: hhmm,
    };
  }

  const special = settings.businessHours.special.find((s) => s.dateStr === dateStr);
  if (special) {
    if (special.closed) {
      return {
        isOpen: false,
        labelEn: `Closed (${special.label})`,
        labelBn: `বন্ধ (${special.label})`,
        dhakaTime: hhmm,
      };
    }
    const open = Boolean(special.openTime && special.closeTime && hhmm >= special.openTime && hhmm < special.closeTime);
    return {
      isOpen: open,
      labelEn: open ? `Open (${special.label})` : `Closed (${special.label})`,
      labelBn: open ? `খোলা (${special.label})` : `বন্ধ (${special.label})`,
      dhakaTime: hhmm,
    };
  }

  const todayRule = settings.businessHours.weekly.find((d) => d.dayIndex === dayIdx);
  if (!todayRule || todayRule.closed) {
    return { isOpen: false, labelEn: 'Weekly Holiday', labelBn: 'সাপ্তাহিক ছুটি', dhakaTime: hhmm };
  }

  const inFirst = hhmm >= todayRule.openTime && hhmm < todayRule.closeTime;
  const inSecond = Boolean(
    todayRule.secondOpenTime &&
      todayRule.secondCloseTime &&
      hhmm >= todayRule.secondOpenTime &&
      hhmm < todayRule.secondCloseTime
  );
  const isOpen = inFirst || inSecond;

  return {
    isOpen,
    labelEn: isOpen ? `Open now (${todayRule.openTime}–${todayRule.closeTime} BST)` : 'Closed now',
    labelBn: isOpen ? `এখন খোলা (${todayRule.openTime}–${todayRule.closeTime})` : 'এখন বন্ধ',
    dhakaTime: hhmm,
  };
}

export function buildWhatsAppContactUrl(
  config: WebsiteSettingsState['whatsappContact'],
  lang: Lang,
  customMessage?: string
): string | null {
  const digits = `${config.countryCode}${config.businessNumber}`.replace(/\D/g, '');
  if (!digits || digits.length < 8) return null;
  const msg = customMessage || (lang === 'bn' ? config.defaultMessageBn : config.defaultMessageEn);
  return `https://wa.me/${digits}?text=${encodeURIComponent(msg)}`;
}

export function getVersionedAssetUrl(asset?: BrandAssetRecord): string | null {
  if (!asset?.url) return null;
  if (!isValidSafeUrl(asset.url) && !asset.url.startsWith('data:image/')) return null;
  if (asset.url.startsWith('data:')) return asset.url;
  const sep = asset.url.includes('?') ? '&' : '?';
  return `${asset.url}${sep}v=${asset.version}`;
}

/**
 * Strips private verification tokens, internal notes, and any server/automation config.
 * Safe for public storefront & public API responses.
 */
export function getPublicWebsiteSettings(published: WebsiteSettingsState): PublicWebsiteSettings {
  const { googleVerificationToken: _g, bingVerificationToken: _b, robotsTxtCustom: _r, ...publicSeo } =
    published.seo;
  return {
    websiteNameBn: published.general.websiteNameBn,
    websiteNameEn: published.general.websiteNameEn,
    titleSuffix: published.general.titleSuffix,
    primaryUrl: published.general.primaryUrl,
    operationMode: published.general.operationMode,
    branding: published.branding,
    assets: published.assets,
    seo: publicSeo,
    socialLinks: published.socialLinks
      .filter((s) => s.enabled && isValidSafeUrl(s.profileUrl))
      .sort((a, b) => a.displayOrder - b.displayOrder),
    whatsappContact: published.whatsappContact,
    contact: published.contact,
    businessHours: published.businessHours,
    deliveryPolicy: published.deliveryPolicy,
    header: published.header,
    footer: published.footer,
    announcement: published.announcement,
    maintenance: published.maintenance,
    legal: published.legal,
  };
}

export function publishWebsiteSettingsDraft(
  bundle: WebsiteSettingsBundle,
  actor: string,
  changeNote: string
): WebsiteSettingsBundle {
  const nextVersion = bundle.published.version + 1;
  const nowIso = new Date().toISOString();
  const publishedSnapshot: WebsiteSettingsState = {
    ...JSON.parse(JSON.stringify(bundle.draft)),
    version: nextVersion,
    updatedAt: nowIso,
    updatedBy: actor,
  };
  const revision: SettingsRevisionRecord = {
    id: `setrev-${Date.now()}`,
    version: nextVersion,
    snapshot: publishedSnapshot,
    changeNote: changeNote.trim() || `Published v${nextVersion}`,
    publishedBy: actor,
    publishedAt: nowIso,
  };
  return {
    draft: publishedSnapshot,
    published: publishedSnapshot,
    revisions: [revision, ...bundle.revisions].slice(0, 30),
  };
}

export function rollbackWebsiteSettingsRevision(
  bundle: WebsiteSettingsBundle,
  revisionId: string,
  actor: string
): { ok: boolean; bundle: WebsiteSettingsBundle } {
  const rev = bundle.revisions.find((r) => r.id === revisionId);
  if (!rev) return { ok: false, bundle };
  const nextVersion = bundle.published.version + 1;
  const nowIso = new Date().toISOString();
  const restored: WebsiteSettingsState = {
    ...JSON.parse(JSON.stringify(rev.snapshot)),
    version: nextVersion,
    updatedAt: nowIso,
    updatedBy: actor,
  };
  const newRev: SettingsRevisionRecord = {
    id: `setrev-${Date.now()}`,
    version: nextVersion,
    snapshot: restored,
    changeNote: `Rollback to v${rev.version}`,
    publishedBy: actor,
    publishedAt: nowIso,
  };
  return {
    ok: true,
    bundle: {
      draft: restored,
      published: restored,
      revisions: [newRev, ...bundle.revisions].slice(0, 30),
    },
  };
}

export function syncDocumentHeadFromSettings(params: {
  publicSettings: PublicWebsiteSettings;
  route: AppRoute;
  lang: Lang;
  pageTitleOverride?: string;
  productTitle?: string;
  categoryTitle?: string;
}) {
  if (typeof document === 'undefined') return;
  const { publicSettings, route, lang } = params;
  const title = formatPageTitle({
    settings: publicSettings,
    route,
    lang,
    pageTitleOverride: params.pageTitleOverride,
    productTitle: params.productTitle,
    categoryTitle: params.categoryTitle,
  });
  document.title = title;

  const setMeta = (selector: string, attr: 'name' | 'property', key: string, content: string) => {
    let el = document.querySelector<HTMLMetaElement>(selector);
    if (!el) {
      el = document.createElement('meta');
      el.setAttribute(attr, key);
      document.head.appendChild(el);
    }
    el.setAttribute('content', content);
  };

  setMeta('meta[name="description"]', 'name', 'description', publicSettings.seo.defaultDescription[lang]);
  setMeta('meta[property="og:title"]', 'property', 'og:title', title);
  setMeta('meta[property="og:description"]', 'property', 'og:description', publicSettings.seo.ogDescription[lang]);
  setMeta('meta[name="theme-color"]', 'name', 'theme-color', publicSettings.branding.primaryColor);

  const rawFaviconUrl = getVersionedAssetUrl(publicSettings.assets.favicon);
  const faviconUrl =
    !rawFaviconUrl || rawFaviconUrl.startsWith('/favicon.ico') ? '/favicon.png' : rawFaviconUrl;
  if (faviconUrl) {
    let link = document.querySelector<HTMLLinkElement>('link[rel="icon"]');
    if (!link) {
      link = document.createElement('link');
      link.rel = 'icon';
      document.head.appendChild(link);
    }
    link.href = faviconUrl;
  }

  const appleUrl = getVersionedAssetUrl(publicSettings.assets.apple_touch_icon);
  if (appleUrl) {
    let link = document.querySelector<HTMLLinkElement>('link[rel="apple-touch-icon"]');
    if (!link) {
      link = document.createElement('link');
      link.rel = 'apple-touch-icon';
      document.head.appendChild(link);
    }
    link.href = appleUrl;
  }
}
