import { FormEvent, useMemo, useState } from 'react';
import {
  AlertCircle,
  Archive,
  Copy,
  Download,
  FileText,
  Image as ImageIcon,
  Languages,
  Palette,
  Plus,
  RotateCcw,
  Trash2,
} from 'lucide-react';
import {
  BusinessSettings,
  Lang,
  LocalizedText,
  RiceProduct,
  SiteCmsContent,
  StudioMediaAsset,
  StudioPage,
  StudioThemeSettings,
} from '../../types';
import { CmsImagePicker } from '../CmsImagePicker';
import { StatusBadge } from './AdminUi';

interface StudioWorkspaceModuleProps {
  mode: 'pages' | 'theme' | 'media' | 'translations';
  lang: Lang;
  pages: StudioPage[];
  products: RiceProduct[];
  cms: SiteCmsContent;
  theme: StudioThemeSettings;
  businessSettings: BusinessSettings;
  mediaAssets: StudioMediaAsset[];
  onSavePage: (page: StudioPage) => void;
  onDeletePage: (pageId: string) => void;
  onOpenPageInStudio: (pageId: string) => void;
  onSaveTheme: (next: StudioThemeSettings) => void;
  onSaveBusinessSettings: (next: BusinessSettings) => void;
  onAddMediaAsset: (asset: StudioMediaAsset) => void;
  onUpdateMediaAsset: (asset: StudioMediaAsset) => void;
  onDeleteMediaAsset: (id: string) => { ok: boolean; error?: string };
  onSaveCms: (next: SiteCmsContent) => void;
}

export function StudioWorkspaceModule({
  mode,
  lang,
  pages,
  products,
  cms,
  theme,
  businessSettings,
  mediaAssets,
  onSavePage,
  onDeletePage,
  onOpenPageInStudio,
  onSaveTheme,
  onSaveBusinessSettings,
  onAddMediaAsset,
  onUpdateMediaAsset,
  onDeleteMediaAsset,
  onSaveCms,
}: StudioWorkspaceModuleProps) {
  // Page creator state
  const [newPageName, setNewPageName] = useState('');
  const [newPageSlug, setNewPageSlug] = useState('');
  const [newPageType, setNewPageType] = useState<StudioPage['pageType']>('landing');
  const [pageError, setPageError] = useState<string | null>(null);

  // Media state
  const [mediaSearch, setMediaSearch] = useState('');
  const [mediaFolder, setMediaFolder] = useState('all');
  const [uploadUrl, setUploadUrl] = useState('');
  const [mediaError, setMediaError] = useState<string | null>(null);

  // Translation search
  const [transSearch, setTransSearch] = useState('');

  // PAGE MANAGEMENT
  if (mode === 'pages') {
    const handleCreatePage = (e: FormEvent) => {
      e.preventDefault();
      setPageError(null);
      const cleanSlug = `/${newPageSlug
        .trim()
        .toLowerCase()
        .replace(/^\/+/, '')
        .replace(/[^a-z0-9-]+/g, '-')}`;
      if (!newPageName.trim() || cleanSlug === '/') {
        setPageError('Valid page name and non-empty URL slug are required.');
        return;
      }
      if (pages.some((p) => p.slug.toLowerCase() === cleanSlug)) {
        setPageError(`Duplicate URL slug: ${cleanSlug} already exists.`);
        return;
      }
      const now = new Date().toISOString();
      onSavePage({
        id: `page-${Date.now().toString().slice(-5)}`,
        name: newPageName.trim(),
        slug: cleanSlug,
        pageType: newPageType,
        template: 'default',
        status: 'draft',
        version: 1,
        isSystemProtected: false,
        author: 'tohriyo',
        createdAt: now,
        updatedAt: now,
        seo: {
          title: `${newPageName.trim()} — Chal Bari`,
          description: 'Chal Bari direct mill rice page.',
          canonicalUrl: `https://chalbari.com/#${cleanSlug.slice(1)}`,
          ogTitle: newPageName.trim(),
          ogDescription: 'Chal Bari direct mill rice.',
          ogImage: cms.hero.image,
          noIndex: false,
        },
        sections: [],
      });
      setNewPageName('');
      setNewPageSlug('');
    };

    return (
      <div className="space-y-4">
        <form
          onSubmit={handleCreatePage}
          className="bg-[var(--adm-surface)] border border-[var(--adm-border)] rounded-lg p-4 grid grid-cols-1 sm:grid-cols-4 gap-2.5 items-end text-xs"
        >
          <div>
            <label className="block text-[10px] text-[var(--adm-text-muted)] mb-1">Page Name</label>
            <input
              type="text"
              required
              value={newPageName}
              onChange={(e) => setNewPageName(e.target.value)}
              placeholder="Eid Special Rice"
              className="w-full px-2.5 py-1.5 rounded border border-[var(--adm-border)] bg-[var(--adm-surface-alt)]"
            />
          </div>
          <div>
            <label className="block text-[10px] text-[var(--adm-text-muted)] mb-1">URL Slug</label>
            <input
              type="text"
              required
              value={newPageSlug}
              onChange={(e) => setNewPageSlug(e.target.value)}
              placeholder="/eid-special"
              className="w-full px-2.5 py-1.5 rounded border border-[var(--adm-border)] bg-[var(--adm-surface-alt)]"
            />
          </div>
          <div>
            <label className="block text-[10px] text-[var(--adm-text-muted)] mb-1">Type</label>
            <select
              value={newPageType}
              onChange={(e) => setNewPageType(e.target.value as StudioPage['pageType'])}
              className="w-full px-2.5 py-1.5 rounded border border-[var(--adm-border)] bg-[var(--adm-surface-alt)]"
            >
              <option value="landing">Landing Page</option>
              <option value="campaign">Campaign Page</option>
              <option value="policy">Policy Page</option>
            </select>
          </div>
          <button
            type="submit"
            className="py-1.5 px-3 rounded-lg bg-[var(--adm-primary)] text-white font-semibold flex items-center justify-center gap-1 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Create Page</span>
          </button>
        </form>
        {pageError && <p className="text-xs text-[#D93025] font-medium">{pageError}</p>}

        <div className="bg-[var(--adm-surface)] border border-[var(--adm-border)] rounded-lg overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-[var(--adm-border)] text-[var(--adm-text-muted)]">
                <th className="py-2.5 px-4 font-medium">Page</th>
                <th className="py-2.5 px-4 font-medium">Slug & Type</th>
                <th className="py-2.5 px-4 font-medium">Status</th>
                <th className="py-2.5 px-4 font-medium">Sections</th>
                <th className="py-2.5 px-4 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--adm-border)]">
              {pages.map((p) => (
                <tr key={p.id}>
                  <td className="py-3 px-4 font-semibold flex items-center gap-2">
                    <FileText className="w-3.5 h-3.5 text-[var(--adm-primary)]" />
                    <span>{p.name}</span>
                    {p.isSystemProtected && (
                      <span className="text-[10px] px-1.5 py-0.5 rounded bg-[var(--adm-surface-alt)] border border-[var(--adm-border)]">
                        System
                      </span>
                    )}
                  </td>
                  <td className="py-3 px-4 font-mono text-[11px] text-[var(--adm-text-muted)]">
                    {p.slug} · {p.pageType}
                  </td>
                  <td className="py-3 px-4">
                    <StatusBadge
                      tone={
                        p.status === 'published'
                          ? 'green'
                          : p.status === 'archived'
                          ? 'neutral'
                          : 'amber'
                      }
                    >
                      {`${p.status} v${p.version}`}
                    </StatusBadge>
                  </td>
                  <td className="py-3 px-4 tabular-nums">{p.sections.length}</td>
                  <td className="py-3 px-4 text-right whitespace-nowrap space-x-1">
                    <button
                      type="button"
                      onClick={() => onOpenPageInStudio(p.id)}
                      className="px-2.5 py-1 rounded bg-[var(--adm-primary-soft)] text-[var(--adm-primary)] font-semibold cursor-pointer"
                    >
                      Edit in Studio
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        const clone = JSON.parse(JSON.stringify(p)) as StudioPage;
                        clone.id = `page-${Date.now().toString().slice(-5)}`;
                        clone.name = `${p.name} Copy`;
                        clone.slug = `${p.slug === '/' ? '/home' : p.slug}-copy-${Date.now().toString().slice(-3)}`;
                        clone.isSystemProtected = false;
                        clone.status = 'draft';
                        onSavePage(clone);
                      }}
                      className="p-1.5 rounded border border-[var(--adm-border)] cursor-pointer"
                      title="Duplicate"
                    >
                      <Copy className="w-3.5 h-3.5" />
                    </button>
                    {!p.isSystemProtected && (
                      <>
                        <button
                          type="button"
                          onClick={() =>
                            onSavePage({
                              ...p,
                              status: p.status === 'archived' ? 'draft' : 'archived',
                            })
                          }
                          className="p-1.5 rounded border border-[var(--adm-border)] cursor-pointer"
                          title={p.status === 'archived' ? 'Restore' : 'Archive'}
                        >
                          {p.status === 'archived' ? (
                            <RotateCcw className="w-3.5 h-3.5" />
                          ) : (
                            <Archive className="w-3.5 h-3.5" />
                          )}
                        </button>
                        <button
                          type="button"
                          onClick={() => onDeletePage(p.id)}
                          className="p-1.5 rounded border border-red-200 text-[#D93025] cursor-pointer"
                          title="Delete"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  // THEME & CENTRALIZED BUSINESS SETTINGS
  if (mode === 'theme') {
    return (
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 text-xs">
        <div className="bg-[var(--adm-surface)] border border-[var(--adm-border)] rounded-lg p-5 space-y-4">
          <h2 className="text-sm font-semibold flex items-center gap-1.5">
            <Palette className="w-4 h-4 text-[var(--adm-primary)]" />
            <span>Global Storefront Theme Tokens</span>
          </h2>
          <div className="grid grid-cols-2 gap-3">
            {(
              [
                ['primaryColor', 'Primary Green'],
                ['primaryHover', 'Primary Hover'],
                ['backgroundColor', 'Canvas Background'],
                ['surfaceColor', 'Card Surface'],
                ['textColor', 'Text Ink'],
                ['accentColor', 'Accent'],
              ] as const
            ).map(([field, label]) => (
              <div key={field} className="flex items-center justify-between gap-2 p-2 rounded border border-[var(--adm-border)] bg-[var(--adm-surface-alt)]">
                <span>{label}</span>
                <input
                  type="color"
                  value={theme[field]}
                  onChange={(e) => onSaveTheme({ ...theme, [field]: e.target.value })}
                  className="w-8 h-6 rounded cursor-pointer"
                />
              </div>
            ))}
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] text-[var(--adm-text-muted)] mb-1">Border Radius (px)</label>
              <input
                type="number"
                min={0}
                max={16}
                value={theme.borderRadiusPx}
                onChange={(e) =>
                  onSaveTheme({ ...theme, borderRadiusPx: Number(e.target.value) || 8 })
                }
                className="w-full px-2.5 py-1.5 rounded border border-[var(--adm-border)] bg-[var(--adm-surface-alt)] tabular-nums"
              />
            </div>
            <div>
              <label className="block text-[11px] text-[var(--adm-text-muted)] mb-1">Container Max Width</label>
              <input
                type="number"
                min={960}
                max={1440}
                value={theme.containerMaxWidthPx}
                onChange={(e) =>
                  onSaveTheme({ ...theme, containerMaxWidthPx: Number(e.target.value) || 1280 })
                }
                className="w-full px-2.5 py-1.5 rounded border border-[var(--adm-border)] bg-[var(--adm-surface-alt)] tabular-nums"
              />
            </div>
          </div>
        </div>

        <div className="bg-[var(--adm-surface)] border border-[var(--adm-border)] rounded-lg p-5 space-y-3">
          <h2 className="text-sm font-semibold">Centralized Business Settings (Single Source of Truth)</h2>
          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <label className="block text-[10px] text-[var(--adm-text-muted)] mb-1">Name (EN)</label>
              <input
                type="text"
                value={businessSettings.businessName.en}
                onChange={(e) =>
                  onSaveBusinessSettings({
                    ...businessSettings,
                    businessName: { ...businessSettings.businessName, en: e.target.value },
                  })
                }
                className="w-full px-2.5 py-1.5 rounded border border-[var(--adm-border)] bg-[var(--adm-surface-alt)]"
              />
            </div>
            <div>
              <label className="block text-[10px] text-[var(--adm-text-muted)] mb-1">Name (বাংলা)</label>
              <input
                type="text"
                value={businessSettings.businessName.bn}
                onChange={(e) =>
                  onSaveBusinessSettings({
                    ...businessSettings,
                    businessName: { ...businessSettings.businessName, bn: e.target.value },
                  })
                }
                className="w-full px-2.5 py-1.5 rounded border border-[var(--adm-border)] bg-[var(--adm-surface-alt)]"
              />
            </div>
            <div>
              <label className="block text-[10px] text-[var(--adm-text-muted)] mb-1">Phone</label>
              <input
                type="text"
                value={businessSettings.phone}
                onChange={(e) =>
                  onSaveBusinessSettings({ ...businessSettings, phone: e.target.value })
                }
                className="w-full px-2.5 py-1.5 rounded border border-[var(--adm-border)] bg-[var(--adm-surface-alt)]"
              />
            </div>
            <div>
              <label className="block text-[10px] text-[var(--adm-text-muted)] mb-1">Email</label>
              <input
                type="email"
                value={businessSettings.email}
                onChange={(e) =>
                  onSaveBusinessSettings({ ...businessSettings, email: e.target.value })
                }
                className="w-full px-2.5 py-1.5 rounded border border-[var(--adm-border)] bg-[var(--adm-surface-alt)]"
              />
            </div>
          </div>
          <div>
            <label className="block text-[10px] text-[var(--adm-text-muted)] mb-1">Business Address</label>
            <input
              type="text"
              value={businessSettings.address[lang]}
              onChange={(e) =>
                onSaveBusinessSettings({
                  ...businessSettings,
                  address: { ...businessSettings.address, [lang]: e.target.value },
                })
              }
              className="w-full px-2.5 py-1.5 rounded border border-[var(--adm-border)] bg-[var(--adm-surface-alt)]"
            />
          </div>
          <p className="text-[11px] text-[var(--adm-text-muted)]">
            Currency: {businessSettings.currency} · Timezone: {businessSettings.timezone}
          </p>
        </div>
      </div>
    );
  }

  // CENTRALIZED MEDIA LIBRARY
  if (mode === 'media') {
    const filteredAssets = mediaAssets.filter((a) => {
      if (mediaFolder !== 'all' && a.folder !== mediaFolder) return false;
      const q = mediaSearch.trim().toLowerCase();
      if (!q) return true;
      return (
        a.filename.toLowerCase().includes(q) ||
        a.altEn.toLowerCase().includes(q) ||
        a.altBn.toLowerCase().includes(q)
      );
    });

    const isAssetReferenced = (url: string) =>
      products.some((p) => p.image === url) ||
      pages.some(
        (pg) =>
          pg.status === 'published' &&
          pg.sections.some((sec) => sec.content.image === url)
      );

    return (
      <div className="space-y-4">
        <div className="bg-[var(--adm-surface)] border border-[var(--adm-border)] rounded-lg p-4 space-y-3">
          <CmsImagePicker
            lang={lang}
            label="Upload or Register Media Asset"
            value={uploadUrl}
            onChange={(url) => {
              setUploadUrl(url);
              if (url && !mediaAssets.some((a) => a.url === url)) {
                onAddMediaAsset({
                  id: `med-${Date.now().toString().slice(-5)}`,
                  filename: `asset-${Date.now().toString().slice(-4)}.jpg`,
                  url,
                  mimeType: 'image/jpeg',
                  sizeBytes: Math.round(url.length * 0.75),
                  folder: 'general',
                  tags: ['uploaded'],
                  altEn: 'Chal Bari rice photo',
                  altBn: 'চালবাড়ি ছবি',
                  uploadedBy: 'tohriyo',
                  createdAt: new Date().toISOString(),
                });
              }
            }}
          />
        </div>

        <div className="bg-[var(--adm-surface)] border border-[var(--adm-border)] rounded-lg p-4 space-y-3 text-xs">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <ImageIcon className="w-4 h-4 text-[var(--adm-primary)]" />
              <span className="font-semibold">Media Assets ({filteredAssets.length})</span>
            </div>
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={mediaSearch}
                onChange={(e) => setMediaSearch(e.target.value)}
                placeholder="Search filename or alt..."
                className="px-2.5 py-1.5 rounded border border-[var(--adm-border)] bg-[var(--adm-surface-alt)]"
              />
              <select
                value={mediaFolder}
                onChange={(e) => setMediaFolder(e.target.value)}
                className="px-2.5 py-1.5 rounded border border-[var(--adm-border)] bg-[var(--adm-surface-alt)]"
              >
                <option value="all">All Folders</option>
                <option value="banners">Banners</option>
                <option value="products">Products</option>
                <option value="general">General</option>
              </select>
            </div>
          </div>

          {mediaError && (
            <p className="text-xs text-[#D93025] bg-red-50 border border-red-200 rounded p-2">
              {mediaError}
            </p>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {filteredAssets.map((asset) => {
              const inUse = isAssetReferenced(asset.url);
              return (
                <div
                  key={asset.id}
                  className="rounded-lg border border-[var(--adm-border)] bg-[var(--adm-surface-alt)] overflow-hidden flex flex-col"
                >
                  <div className="aspect-[16/10] bg-white overflow-hidden">
                    <img
                      src={asset.url}
                      alt={asset.altEn}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="p-2.5 space-y-2 flex-1 flex flex-col justify-between">
                    <div className="space-y-1">
                      <p className="font-semibold truncate">{asset.filename}</p>
                      <input
                        type="text"
                        value={asset.altEn}
                        onChange={(e) =>
                          onUpdateMediaAsset({ ...asset, altEn: e.target.value })
                        }
                        placeholder="Alt text (EN)"
                        className="w-full px-2 py-1 rounded border border-[var(--adm-border)] bg-[var(--adm-surface)] text-[11px]"
                      />
                    </div>
                    <div className="flex items-center justify-between pt-1">
                      <span className="text-[10px] text-[var(--adm-text-muted)]">
                        {inUse ? 'Referenced' : 'Unused'}
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          setMediaError(null);
                          const res = onDeleteMediaAsset(asset.id);
                          if (!res.ok) setMediaError(res.error ?? 'Cannot delete referenced asset.');
                        }}
                        className="p-1 text-[#D93025] hover:bg-red-50 rounded cursor-pointer"
                        title="Delete asset"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    );
  }

  // TRANSLATION WORKSPACE
  const translationEntries = useMemo(() => {
    const entries: {
      key: string;
      label: string;
      value: LocalizedText;
      apply: (next: LocalizedText) => SiteCmsContent;
    }[] = [
      {
        key: 'brand',
        label: 'Brand Name',
        value: cms.brand,
        apply: (v) => ({ ...cms, brand: v }),
      },
      {
        key: 'announcement',
        label: 'Announcement Bar',
        value: cms.announcement.text,
        apply: (v) => ({ ...cms, announcement: { ...cms.announcement, text: v } }),
      },
      {
        key: 'hero.title',
        label: 'Hero Slogan',
        value: cms.hero.title,
        apply: (v) => ({ ...cms, hero: { ...cms.hero, title: v } }),
      },
      {
        key: 'hero.subtitle',
        label: 'Hero Subtitle',
        value: cms.hero.subtitle,
        apply: (v) => ({ ...cms, hero: { ...cms.hero, subtitle: v } }),
      },
      {
        key: 'nav.home',
        label: 'Nav: Home',
        value: cms.nav.home,
        apply: (v) => ({ ...cms, nav: { ...cms.nav, home: v } }),
      },
      {
        key: 'nav.allProducts',
        label: 'Nav: All Products',
        value: cms.nav.allProducts,
        apply: (v) => ({ ...cms, nav: { ...cms.nav, allProducts: v } }),
      },
      {
        key: 'nav.wholesale',
        label: 'Nav: Wholesale',
        value: cms.nav.wholesale,
        apply: (v) => ({ ...cms, nav: { ...cms.nav, wholesale: v } }),
      },
      {
        key: 'nav.howToOrder',
        label: 'Nav: How to Order',
        value: cms.nav.howToOrder,
        apply: (v) => ({ ...cms, nav: { ...cms.nav, howToOrder: v } }),
      },
      {
        key: 'nav.contact',
        label: 'Nav: Contact',
        value: cms.nav.contact,
        apply: (v) => ({ ...cms, nav: { ...cms.nav, contact: v } }),
      },
      {
        key: 'catalog.heading',
        label: 'Catalog Heading',
        value: cms.catalog.heading,
        apply: (v) => ({ ...cms, catalog: { ...cms.catalog, heading: v } }),
      },
      {
        key: 'footer.tagline',
        label: 'Footer Tagline',
        value: cms.footer.tagline,
        apply: (v) => ({ ...cms, footer: { ...cms.footer, tagline: v } }),
      },
    ];
    return entries;
  }, [cms]);

  const completedCount = translationEntries.filter(
    (e) => e.value.en.trim() && e.value.bn.trim()
  ).length;
  const pct = Math.round((completedCount / translationEntries.length) * 100);

  return (
    <div className="space-y-4 text-xs">
      <div className="bg-[var(--adm-surface)] border border-[var(--adm-border)] rounded-lg p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Languages className="w-4 h-4 text-[var(--adm-primary)]" />
          <span className="font-semibold">
            Bilingual Translation Workspace ({pct}% complete)
          </span>
        </div>
        <div className="flex items-center gap-2">
          <input
            type="text"
            value={transSearch}
            onChange={(e) => setTransSearch(e.target.value)}
            placeholder="Filter keys..."
            className="px-2.5 py-1.5 rounded border border-[var(--adm-border)] bg-[var(--adm-surface-alt)]"
          />
          <button
            type="button"
            onClick={() => {
              const blob = new Blob([JSON.stringify(cms, null, 2)], { type: 'application/json' });
              const url = URL.createObjectURL(blob);
              const a = document.createElement('a');
              a.href = url;
              a.download = 'chalbari-translations.json';
              a.click();
              URL.revokeObjectURL(url);
            }}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded border border-[var(--adm-border)] cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export JSON</span>
          </button>
        </div>
      </div>

      <div className="bg-[var(--adm-surface)] border border-[var(--adm-border)] rounded-lg divide-y divide-[var(--adm-border)]">
        {translationEntries
          .filter(
            (e) =>
              !transSearch.trim() ||
              e.label.toLowerCase().includes(transSearch.toLowerCase()) ||
              e.key.toLowerCase().includes(transSearch.toLowerCase())
          )
          .map((entry) => {
            const missing = !entry.value.en.trim() || !entry.value.bn.trim();
            return (
              <div key={entry.key} className="p-3.5 grid grid-cols-1 md:grid-cols-3 gap-2.5 items-center">
                <div>
                  <p className="font-semibold flex items-center gap-1.5">
                    <span>{entry.label}</span>
                    {missing && <AlertCircle className="w-3.5 h-3.5 text-[#F9AB00]" />}
                  </p>
                  <p className="text-[10px] font-mono text-[var(--adm-text-muted)]">{entry.key}</p>
                </div>
                <input
                  type="text"
                  value={entry.value.en}
                  onChange={(e) =>
                    onSaveCms(entry.apply({ ...entry.value, en: e.target.value }))
                  }
                  placeholder="English"
                  className="px-2.5 py-1.5 rounded border border-[var(--adm-border)] bg-[var(--adm-surface-alt)]"
                />
                <input
                  type="text"
                  value={entry.value.bn}
                  onChange={(e) =>
                    onSaveCms(entry.apply({ ...entry.value, bn: e.target.value }))
                  }
                  placeholder="বাংলা"
                  className="px-2.5 py-1.5 rounded border border-[var(--adm-border)] bg-[var(--adm-surface-alt)]"
                />
              </div>
            );
          })}
      </div>
    </div>
  );
}
