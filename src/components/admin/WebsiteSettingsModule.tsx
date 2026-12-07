import { FormEvent, useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Globe,
  RotateCcw,
  Save,
  Trash2,
} from 'lucide-react';
import {
  BrandAssetSlot,
  Lang,
  NotificationProviderConfig,
  SocialLinkRecord,
  SocialPlatform,
  StudioMediaAsset,
  WebsiteOperationMode,
  WebsiteSettingsBundle,
  WebsiteSettingsState,
} from '../../types';
import {
  buildWhatsAppContactUrl,
  getContrastRatio,
  getShopOpenStatusDhaka,
  getVersionedAssetUrl,
  isValidSafeUrl,
  sanitizeSvgMarkup,
} from '../../utils/websiteSettingsEngine';
import { StatusBadge } from './AdminUi';

export type SettingsSubSection =
  | 'general'
  | 'branding'
  | 'assets'
  | 'seo'
  | 'social'
  | 'whatsapp-contact'
  | 'contact'
  | 'hours'
  | 'delivery-policy'
  | 'header'
  | 'footer'
  | 'announcements'
  | 'analytics'
  | 'integrations'
  | 'maintenance-legal'
  | 'history';

interface WebsiteSettingsModuleProps {
  lang: Lang;
  initialSection?: SettingsSubSection;
  bundle: WebsiteSettingsBundle;
  mediaAssets: StudioMediaAsset[];
  providers: NotificationProviderConfig[];
  onUpdateDraft: (nextDraft: WebsiteSettingsState) => void;
  onPublishDraft: (changeNote: string) => void;
  onRollbackRevision: (revisionId: string) => void;
  onRestoreDefaults: () => void;
}

const SECTIONS: { id: SettingsSubSection; label: string }[] = [
  { id: 'general', label: 'General Settings' },
  { id: 'branding', label: 'Brand Identity & Colors' },
  { id: 'assets', label: 'Logo & Favicon Manager' },
  { id: 'seo', label: 'SEO & Metadata' },
  { id: 'social', label: 'Social Media Links' },
  { id: 'whatsapp-contact', label: 'WhatsApp Business Contact' },
  { id: 'contact', label: 'Contact Information' },
  { id: 'hours', label: 'Business Hours (Dhaka)' },
  { id: 'delivery-policy', label: 'Delivery Policy' },
  { id: 'header', label: 'Header Settings' },
  { id: 'footer', label: 'Footer Settings' },
  { id: 'announcements', label: 'Announcements & Localization' },
  { id: 'analytics', label: 'Analytics & Tracking' },
  { id: 'integrations', label: 'Integrations Overview' },
  { id: 'maintenance-legal', label: 'Maintenance & Legal' },
  { id: 'history', label: 'Settings History & Rollback' },
];

const ASSET_SLOTS: { slot: BrandAssetSlot; label: string; spec: string }[] = [
  { slot: 'primary_logo', label: 'Primary Website Logo', spec: 'PNG / WebP / SVG' },
  { slot: 'bengali_logo', label: 'Bengali Logo', spec: 'চাল বাড়ি wordmark' },
  { slot: 'english_logo', label: 'English Logo', spec: 'Chal Bari wordmark' },
  { slot: 'header_logo', label: 'Header Logo', spec: '128×36px recommended' },
  { slot: 'footer_logo', label: 'Footer Logo', spec: 'Light/Clean surface' },
  { slot: 'light_mode_logo', label: 'Light-Mode Logo', spec: 'Dark ink on light' },
  { slot: 'dark_mode_logo', label: 'Dark-Mode Logo', spec: 'White ink on dark' },
  { slot: 'mobile_logo', label: 'Mobile Logo', spec: 'Compact mark' },
  { slot: 'icon_only_logo', label: 'Icon-Only Logo', spec: 'Square 1:1' },
  { slot: 'admin_logo', label: 'Admin Panel Logo', spec: 'CMS sidebar' },
  { slot: 'invoice_logo', label: 'Invoice Logo', spec: 'A4 / Thermal print' },
  { slot: 'email_logo', label: 'Email Logo', spec: 'Transactional email' },
  { slot: 'favicon', label: 'Favicon', spec: '16×16, 32×32, 48×48 ICO/PNG' },
  { slot: 'apple_touch_icon', label: 'Apple Touch Icon', spec: '180×180 PNG' },
  { slot: 'pwa_icon_192', label: 'PWA Icon (192×192)', spec: '192×192 PNG' },
  { slot: 'pwa_icon_512', label: 'PWA Icon (512×512)', spec: '512×512 PNG' },
  { slot: 'og_default_image', label: 'Default Social Share (OG)', spec: '1200×630 PNG/WebP' },
];

export function WebsiteSettingsModule({
  lang,
  initialSection = 'general',
  bundle,
  mediaAssets,
  providers,
  onUpdateDraft,
  onPublishDraft,
  onRollbackRevision,
  onRestoreDefaults,
}: WebsiteSettingsModuleProps) {
  const [section, setSection] = useState<SettingsSubSection>(initialSection);
  const [changeNote, setChangeNote] = useState('');
  const [feedback, setFeedback] = useState<string | null>(null);
  const [urlError, setUrlError] = useState<string | null>(null);

  // Social form
  const [newPlatform, setNewPlatform] = useState<SocialPlatform>('instagram');
  const [newSocialName, setNewSocialName] = useState('');
  const [newSocialUrl, setNewSocialUrl] = useState('');
  const [newSocialUser, setNewSocialUser] = useState('');

  // Asset editor state
  const [activeSlot, setActiveSlot] = useState<BrandAssetSlot>('favicon');
  const [assetUrlInput, setAssetUrlInput] = useState(
    bundle.draft.assets.favicon?.url ?? '/favicon.ico'
  );
  const [svgInput, setSvgInput] = useState('');

  const draft = bundle.draft;
  const hasUnsavedChanges = useMemo(
    () => JSON.stringify(bundle.draft) !== JSON.stringify(bundle.published),
    [bundle.draft, bundle.published]
  );

  const contrastRatio = useMemo(
    () => getContrastRatio(draft.branding.primaryColor, draft.branding.buttonTextColor),
    [draft.branding.buttonTextColor, draft.branding.primaryColor]
  );

  const dhakaOpen = useMemo(() => getShopOpenStatusDhaka(draft), [draft]);

  const handleSaveAsset = (e: FormEvent) => {
    e.preventDefault();
    setUrlError(null);
    let finalUrl = assetUrlInput.trim();
    if (svgInput.trim()) {
      const cleanSvg = sanitizeSvgMarkup(svgInput.trim());
      finalUrl = `data:image/svg+xml;utf8,${encodeURIComponent(cleanSvg)}`;
    }
    if (!finalUrl || (!isValidSafeUrl(finalUrl) && !finalUrl.startsWith('data:image/'))) {
      setUrlError('Invalid or unsafe asset URL. Use https://, /path, or sanitized image.');
      return;
    }
    const prevVersion = draft.assets[activeSlot]?.version ?? 0;
    onUpdateDraft({
      ...draft,
      assets: {
        ...draft.assets,
        [activeSlot]: {
          slot: activeSlot,
          url: finalUrl,
          mimeType: finalUrl.includes('svg') ? 'image/svg+xml' : 'image/png',
          transparentBg: true,
          version: prevVersion + 1,
          updatedAt: new Date().toISOString(),
        },
      },
    });
    setSvgInput('');
    setFeedback(`Updated ${activeSlot} in draft (cache-bust v${prevVersion + 1}). Click Publish to apply live.`);
  };

  const handleAddSocialLink = (e: FormEvent) => {
    e.preventDefault();
    setUrlError(null);
    if (!isValidSafeUrl(newSocialUrl)) {
      setUrlError('Invalid social profile URL. Only https://, http://, mailto:, tel: allowed.');
      return;
    }
    const next: SocialLinkRecord = {
      id: `soc-${Date.now().toString(36)}`,
      platform: newPlatform,
      displayName: newSocialName.trim() || newPlatform,
      profileUrl: newSocialUrl.trim(),
      username: newSocialUser.trim(),
      displayOrder: draft.socialLinks.length + 1,
      enabled: true,
      openInNewTab: true,
      showInHeader: false,
      showInFooter: true,
      showInContact: true,
      showInMobile: true,
      showFloatingButton: false,
    };
    onUpdateDraft({ ...draft, socialLinks: [...draft.socialLinks, next] });
    setNewSocialName('');
    setNewSocialUrl('');
    setNewSocialUser('');
  };

  const moveSocial = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= draft.socialLinks.length) return;
    const copy = [...draft.socialLinks];
    const [item] = copy.splice(idx, 1);
    copy.splice(target, 0, item);
    onUpdateDraft({
      ...draft,
      socialLinks: copy.map((s, i) => ({ ...s, displayOrder: i + 1 })),
    });
  };

  const whatsappPreviewUrl = buildWhatsAppContactUrl(draft.whatsappContact, lang);

  return (
    <div className="space-y-4">
      {/* Top Draft/Publish Bar */}
      <div className="bg-[var(--adm-surface)] border border-[var(--adm-border)] rounded-lg p-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <StatusBadge tone={hasUnsavedChanges ? 'amber' : 'green'}>
            {hasUnsavedChanges ? 'Unpublished Draft Changes' : `Published v${bundle.published.version}`}
          </StatusBadge>
          <span className="text-[var(--adm-text-muted)]">
            Mode: <strong className="text-[var(--adm-text)]">{draft.general.operationMode}</strong> · Shop ({dhakaOpen.dhakaTime} BST):{' '}
            <strong className={dhakaOpen.isOpen ? 'text-[#188038]' : 'text-[#B06000]'}>
              {dhakaOpen.labelEn}
            </strong>
          </span>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <input
            type="text"
            placeholder="Publish note (optional)..."
            value={changeNote}
            onChange={(e) => setChangeNote(e.target.value)}
            className="px-2.5 py-1.5 text-xs rounded-lg border border-[var(--adm-border)] bg-[var(--adm-surface)] w-48"
          />
          <button
            type="button"
            onClick={() => {
              onPublishDraft(changeNote);
              setChangeNote('');
              setFeedback('Settings published atomically and document head/favicons synchronized.');
            }}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#188038] hover:bg-[#137333] text-white text-xs font-semibold cursor-pointer"
          >
            <Save className="w-3.5 h-3.5" />
            Publish Settings
          </button>
        </div>
      </div>

      {feedback && (
        <div className="bg-[#E6F4EA] border border-[#188038]/30 text-[#137333] text-xs px-3 py-2 rounded-lg flex items-center justify-between">
          <span>{feedback}</span>
          <button type="button" onClick={() => setFeedback(null)} className="underline cursor-pointer">
            Dismiss
          </button>
        </div>
      )}
      {urlError && (
        <div className="bg-red-50 border border-red-200 text-[#D93025] text-xs px-3 py-2 rounded-lg">
          {urlError}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        {/* Settings Categorized Sidebar */}
        <aside className="lg:col-span-3 bg-[var(--adm-surface)] border border-[var(--adm-border)] rounded-lg p-2 space-y-0.5">
          {SECTIONS.map((s) => (
            <button
              key={s.id}
              type="button"
              onClick={() => setSection(s.id)}
              className={`w-full text-left px-3 py-2 rounded-lg text-xs font-medium cursor-pointer transition-colors ${
                section === s.id
                  ? 'bg-[#E6F4EA] text-[#137333] font-semibold'
                  : 'text-[var(--adm-text-muted)] hover:bg-[var(--adm-surface-alt)]'
              }`}
            >
              {s.label}
            </button>
          ))}
        </aside>

        {/* Active Settings Form */}
        <div className="lg:col-span-9 bg-[var(--adm-surface)] border border-[var(--adm-border)] rounded-lg p-4 space-y-4 text-xs">
          {/* GENERAL */}
          {section === 'general' && (
            <div className="space-y-3">
              <h3 className="text-sm font-semibold">General Website Settings</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] text-[var(--adm-text-muted)] mb-1">Website Name (বাংলা)</label>
                  <input
                    value={draft.general.websiteNameBn}
                    onChange={(e) => onUpdateDraft({ ...draft, general: { ...draft.general, websiteNameBn: e.target.value } })}
                    className="w-full px-2.5 py-1.5 rounded border border-[var(--adm-border)]"
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-[var(--adm-text-muted)] mb-1">Website Name (English)</label>
                  <input
                    value={draft.general.websiteNameEn}
                    onChange={(e) => onUpdateDraft({ ...draft, general: { ...draft.general, websiteNameEn: e.target.value } })}
                    className="w-full px-2.5 py-1.5 rounded border border-[var(--adm-border)]"
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-[var(--adm-text-muted)] mb-1">Title Suffix</label>
                  <input
                    value={draft.general.titleSuffix}
                    onChange={(e) => onUpdateDraft({ ...draft, general: { ...draft.general, titleSuffix: e.target.value } })}
                    className="w-full px-2.5 py-1.5 rounded border border-[var(--adm-border)]"
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-[var(--adm-text-muted)] mb-1">Primary URL</label>
                  <input
                    value={draft.general.primaryUrl}
                    onChange={(e) => onUpdateDraft({ ...draft, general: { ...draft.general, primaryUrl: e.target.value } })}
                    className="w-full px-2.5 py-1.5 rounded border border-[var(--adm-border)]"
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-[var(--adm-text-muted)] mb-1">Default Language</label>
                  <select
                    value={draft.general.defaultLanguage}
                    onChange={(e) => onUpdateDraft({ ...draft, general: { ...draft.general, defaultLanguage: e.target.value as Lang } })}
                    className="w-full px-2.5 py-1.5 rounded border border-[var(--adm-border)]"
                  >
                    <option value="bn">Bengali (বাংলা)</option>
                    <option value="en">English</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] text-[var(--adm-text-muted)] mb-1">Currency & Timezone</label>
                  <input
                    readOnly
                    value={`${draft.general.defaultCurrency} · ${draft.general.timezone}`}
                    className="w-full px-2.5 py-1.5 rounded border border-[var(--adm-border)] bg-[var(--adm-surface-alt)]"
                  />
                </div>
              </div>
            </div>
          )}

          {/* BRAND IDENTITY */}
          {section === 'branding' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold">Global Brand Identity & Contrast</h3>
                <StatusBadge tone={contrastRatio >= 4.5 ? 'green' : 'amber'}>
                  {`Button Contrast: ${contrastRatio}:1 ${contrastRatio >= 4.5 ? '(WCAG AA)' : '(Low)'}`}
                </StatusBadge>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {[
                  { key: 'primaryColor', label: 'Primary Brand' },
                  { key: 'secondaryColor', label: 'Primary Hover' },
                  { key: 'accentColor', label: 'Light Accent' },
                  { key: 'backgroundColor', label: 'Background' },
                  { key: 'surfaceColor', label: 'Surface' },
                  { key: 'primaryTextColor', label: 'Primary Text' },
                  { key: 'buttonBgColor', label: 'Button Fill' },
                  { key: 'buttonTextColor', label: 'Button Text' },
                ].map((c) => (
                  <div key={c.key}>
                    <label className="block text-[11px] text-[var(--adm-text-muted)] mb-1">{c.label}</label>
                    <div className="flex items-center gap-1.5">
                      <input
                        type="color"
                        value={String(draft.branding[c.key as keyof typeof draft.branding])}
                        onChange={(e) =>
                          onUpdateDraft({
                            ...draft,
                            branding: { ...draft.branding, [c.key]: e.target.value },
                          })
                        }
                        className="w-7 h-7 rounded border border-[var(--adm-border)] cursor-pointer"
                      />
                      <span className="font-mono text-[11px]">
                        {String(draft.branding[c.key as keyof typeof draft.branding])}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-[11px] text-[var(--adm-text-muted)] mb-1">Bengali Font</label>
                  <input
                    value={draft.branding.bengaliFont}
                    onChange={(e) => onUpdateDraft({ ...draft, branding: { ...draft.branding, bengaliFont: e.target.value } })}
                    className="w-full px-2.5 py-1.5 rounded border border-[var(--adm-border)]"
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-[var(--adm-text-muted)] mb-1">English Font</label>
                  <input
                    value={draft.branding.englishFont}
                    onChange={(e) => onUpdateDraft({ ...draft, branding: { ...draft.branding, englishFont: e.target.value } })}
                    className="w-full px-2.5 py-1.5 rounded border border-[var(--adm-border)]"
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-[var(--adm-text-muted)] mb-1">Border Radius (px)</label>
                  <input
                    type="number"
                    min={0}
                    max={24}
                    value={draft.branding.borderRadiusPx}
                    onChange={(e) => onUpdateDraft({ ...draft, branding: { ...draft.branding, borderRadiusPx: Number(e.target.value) } })}
                    className="w-full px-2.5 py-1.5 rounded border border-[var(--adm-border)] tabular-nums"
                  />
                </div>
              </div>
            </div>
          )}

          {/* LOGO & FAVICON MANAGER */}
          {section === 'assets' && (
            <div className="space-y-4">
              <h3 className="text-sm font-semibold">Logo, Favicon & App Icon Manager (17 Slots)</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <form onSubmit={handleSaveAsset} className="space-y-3">
                  <div>
                    <label className="block text-[11px] text-[var(--adm-text-muted)] mb-1">Asset Slot</label>
                    <select
                      value={activeSlot}
                      onChange={(e) => {
                        const nextSlot = e.target.value as BrandAssetSlot;
                        setActiveSlot(nextSlot);
                        setAssetUrlInput(draft.assets[nextSlot]?.url ?? '');
                      }}
                      className="w-full px-2.5 py-1.5 rounded border border-[var(--adm-border)]"
                    >
                      {ASSET_SLOTS.map((s) => (
                        <option key={s.slot} value={s.slot}>
                          {s.label} ({s.spec})
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-[11px] text-[var(--adm-text-muted)] mb-1">Image URL or Media Path</label>
                    <input
                      value={assetUrlInput}
                      onChange={(e) => setAssetUrlInput(e.target.value)}
                      placeholder="https://... or /logo.png"
                      className="w-full px-2.5 py-1.5 rounded border border-[var(--adm-border)]"
                    />
                  </div>
                  {mediaAssets.length > 0 && (
                    <div>
                      <label className="block text-[11px] text-[var(--adm-text-muted)] mb-1">Or Select from Media Library</label>
                      <select
                        onChange={(e) => {
                          if (e.target.value) setAssetUrlInput(e.target.value);
                        }}
                        className="w-full px-2.5 py-1.5 rounded border border-[var(--adm-border)]"
                      >
                        <option value="">-- Choose Media Asset --</option>
                        {mediaAssets.map((m) => (
                          <option key={m.id} value={m.url}>
                            {m.filename}
                          </option>
                        ))}
                      </select>
                    </div>
                  )}
                  <div>
                    <label className="block text-[11px] text-[var(--adm-text-muted)] mb-1">
                      Or Paste Raw SVG (auto-sanitized for XSS)
                    </label>
                    <textarea
                      rows={2}
                      value={svgInput}
                      onChange={(e) => setSvgInput(e.target.value)}
                      placeholder="<svg ...>...</svg>"
                      className="w-full px-2.5 py-1.5 rounded border border-[var(--adm-border)] font-mono text-[11px]"
                    />
                  </div>
                  <div className="flex gap-2">
                    <button
                      type="submit"
                      className="px-3 py-1.5 rounded bg-[#188038] text-white font-semibold cursor-pointer"
                    >
                      Save Asset to Draft
                    </button>
                    {draft.assets[activeSlot] && (
                      <button
                        type="button"
                        onClick={() => {
                          const nextAssets = { ...draft.assets };
                          delete nextAssets[activeSlot];
                          onUpdateDraft({ ...draft, assets: nextAssets });
                        }}
                        className="px-3 py-1.5 rounded border border-red-200 text-[#D93025] cursor-pointer"
                      >
                        Remove Asset
                      </button>
                    )}
                  </div>
                </form>

                {/* Live Light/Dark & Browser Tab Previews */}
                <div className="space-y-3">
                  <div className="p-3 rounded-lg border border-[var(--adm-border)] bg-white text-[#12261B]">
                    <p className="text-[10px] uppercase tracking-wider text-gray-500 mb-2">Light Surface & Browser Tab Preview</p>
                    <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-t border border-gray-200 bg-gray-50 text-xs">
                      {getVersionedAssetUrl(draft.assets.favicon) ? (
                        <img
                          src={getVersionedAssetUrl(draft.assets.favicon)!}
                          alt="Favicon"
                          className="w-4 h-4 object-contain"
                        />
                      ) : (
                        <Globe className="w-3.5 h-3.5 text-[#188038]" />
                      )}
                      <span className="font-medium truncate max-w-[180px]">
                        {draft.general.websiteNameBn} | {draft.general.websiteNameEn}
                      </span>
                    </div>
                  </div>
                  <div className="p-3 rounded-lg border border-gray-700 bg-[#12261B] text-white">
                    <p className="text-[10px] uppercase tracking-wider text-gray-300 mb-2">Dark Surface Logo Preview</p>
                    {getVersionedAssetUrl(draft.assets.dark_mode_logo ?? draft.assets[activeSlot]) ? (
                      <img
                        src={getVersionedAssetUrl(draft.assets.dark_mode_logo ?? draft.assets[activeSlot])!}
                        alt="Dark logo preview"
                        className="h-9 object-contain"
                      />
                    ) : (
                      <span className="font-serif text-lg">{draft.general.websiteNameEn}</span>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* SEO & METADATA */}
          {section === 'seo' && (
            <div className="space-y-4">
              <h3 className="text-sm font-semibold">Global SEO, Open Graph & Search Simulations</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] text-[var(--adm-text-muted)] mb-1">Default SEO Title (EN)</label>
                  <input
                    value={draft.seo.defaultTitle.en}
                    onChange={(e) => onUpdateDraft({ ...draft, seo: { ...draft.seo, defaultTitle: { ...draft.seo.defaultTitle, en: e.target.value } } })}
                    className="w-full px-2.5 py-1.5 rounded border border-[var(--adm-border)]"
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-[var(--adm-text-muted)] mb-1">Canonical URL</label>
                  <input
                    value={draft.seo.canonicalUrl}
                    onChange={(e) => onUpdateDraft({ ...draft, seo: { ...draft.seo, canonicalUrl: e.target.value } })}
                    className="w-full px-2.5 py-1.5 rounded border border-[var(--adm-border)]"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-[11px] text-[var(--adm-text-muted)] mb-1">Meta Description (EN)</label>
                  <textarea
                    rows={2}
                    value={draft.seo.defaultDescription.en}
                    onChange={(e) => onUpdateDraft({ ...draft, seo: { ...draft.seo, defaultDescription: { ...draft.seo.defaultDescription, en: e.target.value } } })}
                    className="w-full px-2.5 py-1.5 rounded border border-[var(--adm-border)]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-[var(--adm-border)]">
                <div className="p-3 rounded-lg border border-[var(--adm-border)] bg-[var(--adm-surface-alt)]">
                  <p className="text-[10px] font-semibold uppercase text-[var(--adm-text-muted)] mb-1">
                    Simulated Google Search Preview
                  </p>
                  <p className="text-sm text-[#1a0dab] font-medium truncate">{draft.seo.defaultTitle.en}</p>
                  <p className="text-[11px] text-[#006621]">{draft.seo.canonicalUrl}</p>
                  <p className="text-[11px] text-[var(--adm-text-muted)] line-clamp-2 mt-0.5">{draft.seo.defaultDescription.en}</p>
                </div>
                <div className="p-3 rounded-lg border border-[var(--adm-border)] bg-[var(--adm-surface-alt)]">
                  <p className="text-[10px] font-semibold uppercase text-[var(--adm-text-muted)] mb-1">
                    Simulated Facebook / WhatsApp / X Share Preview
                  </p>
                  <p className="font-semibold text-xs">{draft.seo.ogTitle.en}</p>
                  <p className="text-[11px] text-[var(--adm-text-muted)] mt-0.5">{draft.seo.ogDescription.en}</p>
                </div>
              </div>
            </div>
          )}

          {/* SOCIAL LINKS */}
          {section === 'social' && (
            <div className="space-y-4">
              <h3 className="text-sm font-semibold">Social Media Link Manager</h3>
              <form onSubmit={handleAddSocialLink} className="grid grid-cols-1 sm:grid-cols-5 gap-2 items-end">
                <select
                  value={newPlatform}
                  onChange={(e) => setNewPlatform(e.target.value as SocialPlatform)}
                  className="px-2 py-1.5 rounded border border-[var(--adm-border)]"
                >
                  {['facebook', 'instagram', 'whatsapp', 'messenger', 'youtube', 'tiktok', 'twitter', 'linkedin', 'threads', 'telegram', 'pinterest', 'google_business', 'custom'].map((pl) => (
                    <option key={pl} value={pl}>{pl}</option>
                  ))}
                </select>
                <input
                  value={newSocialName}
                  onChange={(e) => setNewSocialName(e.target.value)}
                  placeholder="Display Name"
                  className="px-2 py-1.5 rounded border border-[var(--adm-border)]"
                />
                <input
                  required
                  value={newSocialUrl}
                  onChange={(e) => setNewSocialUrl(e.target.value)}
                  placeholder="https://..."
                  className="px-2 py-1.5 rounded border border-[var(--adm-border)]"
                />
                <input
                  value={newSocialUser}
                  onChange={(e) => setNewSocialUser(e.target.value)}
                  placeholder="@handle"
                  className="px-2 py-1.5 rounded border border-[var(--adm-border)]"
                />
                <button type="submit" className="py-1.5 px-3 rounded bg-[#188038] text-white font-semibold cursor-pointer">
                  Add Link
                </button>
              </form>

              <div className="divide-y divide-[var(--adm-border)] border border-[var(--adm-border)] rounded-lg">
                {draft.socialLinks.map((s, idx) => (
                  <div key={s.id} className="p-2.5 flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <span className="font-semibold">{s.displayName}</span>{' '}
                      <span className="text-[11px] text-[var(--adm-text-muted)]">({s.platform}) · {s.profileUrl}</span>
                      <div className="flex flex-wrap gap-2 mt-1 text-[10px] text-[var(--adm-text-muted)]">
                        {(['showInHeader', 'showInFooter', 'showInContact', 'showFloatingButton'] as const).map((flag) => (
                          <label key={flag} className="flex items-center gap-1 cursor-pointer">
                            <input
                              type="checkbox"
                              checked={s[flag]}
                              onChange={(e) =>
                                onUpdateDraft({
                                  ...draft,
                                  socialLinks: draft.socialLinks.map((x) =>
                                    x.id === s.id ? { ...x, [flag]: e.target.checked } : x
                                  ),
                                })
                              }
                            />
                            {flag.replace('showIn', '').replace('show', '')}
                          </label>
                        ))}
                      </div>
                    </div>
                    <div className="flex items-center gap-1">
                      <button type="button" onClick={() => moveSocial(idx, -1)} className="p-1 border rounded cursor-pointer"><ArrowUp className="w-3 h-3" /></button>
                      <button type="button" onClick={() => moveSocial(idx, 1)} className="p-1 border rounded cursor-pointer"><ArrowDown className="w-3 h-3" /></button>
                      <button
                        type="button"
                        onClick={() =>
                          onUpdateDraft({
                            ...draft,
                            socialLinks: draft.socialLinks.map((x) =>
                              x.id === s.id ? { ...x, enabled: !x.enabled } : x
                            ),
                          })
                        }
                        className={`px-2 py-1 rounded border text-[11px] cursor-pointer ${s.enabled ? 'bg-[#E6F4EA] text-[#137333]' : 'text-gray-400'}`}
                      >
                        {s.enabled ? 'Enabled' : 'Disabled'}
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          onUpdateDraft({
                            ...draft,
                            socialLinks: draft.socialLinks.filter((x) => x.id !== s.id),
                          })
                        }
                        className="p-1 text-[#D93025] cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* WHATSAPP BUSINESS CONTACT */}
          {section === 'whatsapp-contact' && (
            <div className="space-y-3">
              <h3 className="text-sm font-semibold">Customer-Facing WhatsApp Business Contact (Click-to-Chat)</h3>
              <p className="text-[11px] text-[var(--adm-text-muted)]">
                Separate from internal Phase 7.1 Automation Center credentials and private WhatsApp groups. Never exposes private group IDs.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-[11px] text-[var(--adm-text-muted)] mb-1">Country Code</label>
                  <input
                    value={draft.whatsappContact.countryCode}
                    onChange={(e) => onUpdateDraft({ ...draft, whatsappContact: { ...draft.whatsappContact, countryCode: e.target.value } })}
                    className="w-full px-2.5 py-1.5 rounded border border-[var(--adm-border)]"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-[11px] text-[var(--adm-text-muted)] mb-1">WhatsApp Business Number</label>
                  <input
                    value={draft.whatsappContact.businessNumber}
                    onChange={(e) => onUpdateDraft({ ...draft, whatsappContact: { ...draft.whatsappContact, businessNumber: e.target.value } })}
                    className="w-full px-2.5 py-1.5 rounded border border-[var(--adm-border)]"
                  />
                </div>
                <div className="sm:col-span-3">
                  <label className="block text-[11px] text-[var(--adm-text-muted)] mb-1">Default Bengali Message</label>
                  <input
                    value={draft.whatsappContact.defaultMessageBn}
                    onChange={(e) => onUpdateDraft({ ...draft, whatsappContact: { ...draft.whatsappContact, defaultMessageBn: e.target.value } })}
                    className="w-full px-2.5 py-1.5 rounded border border-[var(--adm-border)]"
                  />
                </div>
              </div>
              {whatsappPreviewUrl && (
                <p className="p-2 rounded bg-[var(--adm-surface-alt)] font-mono text-[11px] break-all">
                  Click-to-Chat URL: {whatsappPreviewUrl}
                </p>
              )}
            </div>
          )}

          {/* CONTACT INFO */}
          {section === 'contact' && (
            <div className="space-y-3">
              <h3 className="text-sm font-semibold">Centralized Contact Information</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] text-[var(--adm-text-muted)] mb-1">Primary Phone</label>
                  <input
                    value={draft.contact.primaryPhone}
                    onChange={(e) => onUpdateDraft({ ...draft, contact: { ...draft.contact, primaryPhone: e.target.value } })}
                    className="w-full px-2.5 py-1.5 rounded border border-[var(--adm-border)]"
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-[var(--adm-text-muted)] mb-1">Business Email</label>
                  <input
                    value={draft.contact.businessEmail}
                    onChange={(e) => onUpdateDraft({ ...draft, contact: { ...draft.contact, businessEmail: e.target.value } })}
                    className="w-full px-2.5 py-1.5 rounded border border-[var(--adm-border)]"
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-[var(--adm-text-muted)] mb-1">Address (বাংলা)</label>
                  <input
                    value={draft.contact.addressBn}
                    onChange={(e) => onUpdateDraft({ ...draft, contact: { ...draft.contact, addressBn: e.target.value } })}
                    className="w-full px-2.5 py-1.5 rounded border border-[var(--adm-border)]"
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-[var(--adm-text-muted)] mb-1">Address (English)</label>
                  <input
                    value={draft.contact.addressEn}
                    onChange={(e) => onUpdateDraft({ ...draft, contact: { ...draft.contact, addressEn: e.target.value } })}
                    className="w-full px-2.5 py-1.5 rounded border border-[var(--adm-border)]"
                  />
                </div>
              </div>
            </div>
          )}

          {/* BUSINESS HOURS */}
          {section === 'hours' && (
            <div className="space-y-3">
              <h3 className="text-sm font-semibold">Weekly Business Hours (Asia/Dhaka)</h3>
              <div className="divide-y divide-[var(--adm-border)] border border-[var(--adm-border)] rounded-lg">
                {draft.businessHours.weekly.map((d, idx) => (
                  <div key={d.dayIndex} className="p-2 flex flex-wrap items-center justify-between gap-2">
                    <span className="w-24 font-medium">{d.dayName}</span>
                    <label className="flex items-center gap-1 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={d.closed}
                        onChange={(e) =>
                          onUpdateDraft({
                            ...draft,
                            businessHours: {
                              ...draft.businessHours,
                              weekly: draft.businessHours.weekly.map((x, i) =>
                                i === idx ? { ...x, closed: e.target.checked } : x
                              ),
                            },
                          })
                        }
                      />
                      Weekly Holiday
                    </label>
                    <div className="flex items-center gap-1.5">
                      <input
                        type="time"
                        disabled={d.closed}
                        value={d.openTime}
                        onChange={(e) =>
                          onUpdateDraft({
                            ...draft,
                            businessHours: {
                              ...draft.businessHours,
                              weekly: draft.businessHours.weekly.map((x, i) =>
                                i === idx ? { ...x, openTime: e.target.value } : x
                              ),
                            },
                          })
                        }
                        className="px-2 py-1 rounded border border-[var(--adm-border)]"
                      />
                      <span>–</span>
                      <input
                        type="time"
                        disabled={d.closed}
                        value={d.closeTime}
                        onChange={(e) =>
                          onUpdateDraft({
                            ...draft,
                            businessHours: {
                              ...draft.businessHours,
                              weekly: draft.businessHours.weekly.map((x, i) =>
                                i === idx ? { ...x, closeTime: e.target.value } : x
                              ),
                            },
                          })
                        }
                        className="px-2 py-1 rounded border border-[var(--adm-border)]"
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* DELIVERY POLICY */}
          {section === 'delivery-policy' && (
            <div className="space-y-3">
              <h3 className="text-sm font-semibold">Centralized Delivery Business Policy</h3>
              <p className="text-[11px] text-[var(--adm-text-muted)]">
                Home delivery is restricted exclusively to Saidpur Pourashava. Nationwide orders dispatch via courier within weight limits.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-[11px] text-[var(--adm-text-muted)] mb-1">Free Saidpur Threshold (৳)</label>
                  <input
                    type="number"
                    value={draft.deliveryPolicy.freeDeliveryThresholdBdt}
                    onChange={(e) => onUpdateDraft({ ...draft, deliveryPolicy: { ...draft.deliveryPolicy, freeDeliveryThresholdBdt: Number(e.target.value) } })}
                    className="w-full px-2.5 py-1.5 rounded border border-[var(--adm-border)] tabular-nums"
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-[var(--adm-text-muted)] mb-1">Max Courier Package Weight (kg)</label>
                  <input
                    type="number"
                    value={draft.deliveryPolicy.maxPackageWeightKg}
                    onChange={(e) => onUpdateDraft({ ...draft, deliveryPolicy: { ...draft.deliveryPolicy, maxPackageWeightKg: Number(e.target.value) } })}
                    className="w-full px-2.5 py-1.5 rounded border border-[var(--adm-border)] tabular-nums"
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-[var(--adm-text-muted)] mb-1">Delivery Contact</label>
                  <input
                    value={draft.deliveryPolicy.deliveryContactPhone}
                    onChange={(e) => onUpdateDraft({ ...draft, deliveryPolicy: { ...draft.deliveryPolicy, deliveryContactPhone: e.target.value } })}
                    className="w-full px-2.5 py-1.5 rounded border border-[var(--adm-border)]"
                  />
                </div>
              </div>
            </div>
          )}

          {/* HEADER / FOOTER / ANNOUNCEMENTS */}
          {(section === 'header' || section === 'footer' || section === 'announcements') && (
            <div className="space-y-3">
              <h3 className="text-sm font-semibold">Header, Footer & Announcement Bar Configuration</h3>
              <div className="flex flex-wrap gap-3">
                {[
                  { key: 'showAnnouncementBar', label: 'Announcement Bar' },
                  { key: 'showSearchButton', label: 'Search' },
                  { key: 'showCartButton', label: 'Cart' },
                  { key: 'showAccountButton', label: 'Account' },
                  { key: 'showLanguageSelector', label: 'Language Switcher' },
                  { key: 'showSocialIcons', label: 'Header Social Icons' },
                  { key: 'stickyHeader', label: 'Sticky Header' },
                ].map((opt) => (
                  <label key={opt.key} className="flex items-center gap-1.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={Boolean(draft.header[opt.key as keyof typeof draft.header])}
                      onChange={(e) =>
                        onUpdateDraft({
                          ...draft,
                          header: { ...draft.header, [opt.key]: e.target.checked },
                        })
                      }
                    />
                    {opt.label}
                  </label>
                ))}
              </div>
              <div>
                <label className="block text-[11px] text-[var(--adm-text-muted)] mb-1">Announcement Text (EN)</label>
                <input
                  value={draft.announcement.text.en}
                  onChange={(e) => onUpdateDraft({ ...draft, announcement: { ...draft.announcement, text: { ...draft.announcement.text, en: e.target.value } } })}
                  className="w-full px-2.5 py-1.5 rounded border border-[var(--adm-border)]"
                />
              </div>
              <div>
                <label className="block text-[11px] text-[var(--adm-text-muted)] mb-1">Footer Copyright (EN)</label>
                <input
                  value={draft.footer.copyrightText.en}
                  onChange={(e) => onUpdateDraft({ ...draft, footer: { ...draft.footer, copyrightText: { ...draft.footer.copyrightText, en: e.target.value } } })}
                  className="w-full px-2.5 py-1.5 rounded border border-[var(--adm-border)]"
                />
              </div>
            </div>
          )}

          {/* ANALYTICS & INTEGRATIONS */}
          {(section === 'analytics' || section === 'integrations') && (
            <div className="space-y-4">
              <h3 className="text-sm font-semibold">Analytics & Centralized Integrations (Secrets Never Exposed)</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] text-[var(--adm-text-muted)] mb-1">Google Analytics 4 ID</label>
                  <input
                    value={draft.analytics.ga4MeasurementId}
                    onChange={(e) => onUpdateDraft({ ...draft, analytics: { ...draft.analytics, ga4MeasurementId: e.target.value, ga4Enabled: Boolean(e.target.value.trim()) } })}
                    placeholder="G-XXXXXXXXXX (disabled when blank)"
                    className="w-full px-2.5 py-1.5 rounded border border-[var(--adm-border)]"
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-[var(--adm-text-muted)] mb-1">Meta Pixel ID</label>
                  <input
                    value={draft.analytics.metaPixelId}
                    onChange={(e) => onUpdateDraft({ ...draft, analytics: { ...draft.analytics, metaPixelId: e.target.value, metaPixelEnabled: Boolean(e.target.value.trim()) } })}
                    placeholder="Disabled until configured"
                    className="w-full px-2.5 py-1.5 rounded border border-[var(--adm-border)]"
                  />
                </div>
              </div>
              <div className="border border-[var(--adm-border)] rounded-lg divide-y divide-[var(--adm-border)]">
                {providers.map((p) => (
                  <div key={p.id} className="p-2.5 flex items-center justify-between">
                    <span className="font-medium">{p.displayName}</span>
                    <StatusBadge tone={p.enabled && p.configured ? 'green' : 'amber'}>
                      {p.enabled && p.configured ? 'Connected' : 'Disabled / Safe'}
                    </StatusBadge>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* MAINTENANCE & LEGAL */}
          {section === 'maintenance-legal' && (
            <div className="space-y-3">
              <h3 className="text-sm font-semibold">Website Operation Mode & Maintenance</h3>
              <select
                value={draft.general.operationMode}
                onChange={(e) =>
                  onUpdateDraft({
                    ...draft,
                    general: { ...draft.general, operationMode: e.target.value as WebsiteOperationMode },
                  })
                }
                className="px-3 py-1.5 rounded border border-[var(--adm-border)]"
              >
                <option value="public">Public (Normal Storefront)</option>
                <option value="coming_soon">Coming Soon</option>
                <option value="maintenance">Maintenance Mode (Admins keep CMS access)</option>
                <option value="checkout_disabled">Checkout Temporarily Disabled</option>
                <option value="catalog_only">Catalog-Only Mode</option>
              </select>
              <div>
                <label className="block text-[11px] text-[var(--adm-text-muted)] mb-1">Maintenance Notice (EN)</label>
                <input
                  value={draft.maintenance.description.en}
                  onChange={(e) => onUpdateDraft({ ...draft, maintenance: { ...draft.maintenance, description: { ...draft.maintenance.description, en: e.target.value } } })}
                  className="w-full px-2.5 py-1.5 rounded border border-[var(--adm-border)]"
                />
              </div>
            </div>
          )}

          {/* SETTINGS HISTORY & ROLLBACK */}
          {section === 'history' && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold">Published Revisions & Rollback</h3>
                <button
                  type="button"
                  onClick={onRestoreDefaults}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded border border-red-200 text-[#D93025] cursor-pointer"
                >
                  <RotateCcw className="w-3 h-3" /> Reset Draft to Defaults
                </button>
              </div>
              <div className="divide-y divide-[var(--adm-border)] border border-[var(--adm-border)] rounded-lg">
                {bundle.revisions.map((rev) => (
                  <div key={rev.id} className="p-2.5 flex items-center justify-between gap-2">
                    <div>
                      <span className="font-semibold">v{rev.version}</span> · {rev.changeNote}
                      <p className="text-[11px] text-[var(--adm-text-muted)]">
                        By {rev.publishedBy} · {new Date(rev.publishedAt).toLocaleString()}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onRollbackRevision(rev.id)}
                      className="px-2.5 py-1 rounded border border-[var(--adm-border)] hover:bg-[var(--adm-surface-alt)] cursor-pointer"
                    >
                      Rollback
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
