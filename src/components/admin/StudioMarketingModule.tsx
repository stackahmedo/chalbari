import { FormEvent, useState } from 'react';
import { Globe, Megaphone, Newspaper, Plus, Trash2 } from 'lucide-react';
import {
  Lang,
  RiceProduct,
  StudioBlogPost,
  StudioCampaign,
  StudioPage,
  StudioRedirect,
} from '../../types';
import { generateRobotsTxt, generateSitemapXml } from '../../utils/studioRegistry';
import { sanitizeCmsText, validateRedirectNoLoop } from '../../utils/studioSecurity';
import { StatusBadge } from './AdminUi';

interface StudioMarketingModuleProps {
  mode: 'seo' | 'campaigns' | 'blog';
  lang: Lang;
  pages: StudioPage[];
  products: RiceProduct[];
  redirects: StudioRedirect[];
  campaigns: StudioCampaign[];
  blogPosts: StudioBlogPost[];
  onSavePageSeo: (page: StudioPage) => void;
  onAddRedirect: (redirect: StudioRedirect) => void;
  onDeleteRedirect: (id: string) => void;
  onSaveCampaign: (campaign: StudioCampaign) => void;
  onSaveBlogPost: (post: StudioBlogPost) => void;
}

export function StudioMarketingModule({
  mode,
  lang,
  pages,
  products,
  redirects,
  campaigns,
  blogPosts,
  onSavePageSeo,
  onAddRedirect,
  onDeleteRedirect,
  onSaveCampaign,
  onSaveBlogPost,
}: StudioMarketingModuleProps) {
  const [seoPageId, setSeoPageId] = useState(pages[0]?.id ?? 'page-home');
  const [redFrom, setRedFrom] = useState('');
  const [redTo, setRedTo] = useState('');
  const [redError, setRedError] = useState<string | null>(null);

  // Campaign form
  const [campName, setCampName] = useState('');
  const [campBannerEn, setCampBannerEn] = useState('');
  const [campBannerBn, setCampBannerBn] = useState('');
  const [campCoupon, setCampCoupon] = useState('CHALBARI10');

  // Blog form
  const [blogTitleEn, setBlogTitleEn] = useState('');
  const [blogTitleBn, setBlogTitleBn] = useState('');
  const [blogCategory, setBlogCategory] = useState('Rice buying guides');
  const [blogBodyEn, setBlogBodyEn] = useState('');

  if (mode === 'seo') {
    const activePage = pages.find((p) => p.id === seoPageId) ?? pages[0];
    const sitemapXml = generateSitemapXml(pages, products, blogPosts);
    const robotsTxt = generateRobotsTxt();

    const handleAddRedirect = (e: FormEvent) => {
      e.preventDefault();
      setRedError(null);
      const check = validateRedirectNoLoop(redFrom, redTo, redirects);
      if (!check.valid) {
        setRedError(check.reason ?? 'Invalid redirect.');
        return;
      }
      onAddRedirect({
        id: `red-${Date.now().toString().slice(-5)}`,
        fromPath: redFrom.trim(),
        toPath: redTo.trim(),
        permanent: true,
        active: true,
        createdAt: new Date().toISOString(),
      });
      setRedFrom('');
      setRedTo('');
    };

    return (
      <div className="space-y-4 text-xs">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {/* Page SEO Editor + Google Search Preview */}
          {activePage && (
            <div className="bg-[var(--adm-surface)] border border-[var(--adm-border)] rounded-lg p-4 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-sm font-semibold flex items-center gap-1.5">
                  <Globe className="w-4 h-4 text-[var(--adm-primary)]" />
                  <span>SEO Metadata</span>
                </h2>
                <select
                  value={activePage.id}
                  onChange={(e) => setSeoPageId(e.target.value)}
                  className="px-2.5 py-1 rounded border border-[var(--adm-border)] bg-[var(--adm-surface-alt)]"
                >
                  {pages.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[10px] text-[var(--adm-text-muted)] mb-1">SEO Title</label>
                <input
                  type="text"
                  value={activePage.seo.title}
                  onChange={(e) =>
                    onSavePageSeo({
                      ...activePage,
                      seo: { ...activePage.seo, title: e.target.value },
                    })
                  }
                  className="w-full px-2.5 py-1.5 rounded border border-[var(--adm-border)] bg-[var(--adm-surface-alt)]"
                />
              </div>
              <div>
                <label className="block text-[10px] text-[var(--adm-text-muted)] mb-1">Meta Description</label>
                <textarea
                  rows={2}
                  value={activePage.seo.description}
                  onChange={(e) =>
                    onSavePageSeo({
                      ...activePage,
                      seo: { ...activePage.seo, description: e.target.value },
                    })
                  }
                  className="w-full px-2.5 py-1.5 rounded border border-[var(--adm-border)] bg-[var(--adm-surface-alt)]"
                />
              </div>
              <div className="p-3 rounded-lg border border-[var(--adm-border)] bg-white text-[#202124] space-y-0.5">
                <p className="text-[11px] text-[#188038]">{activePage.seo.canonicalUrl}</p>
                <p className="text-sm font-medium text-[#1A0DAB]">{activePage.seo.title}</p>
                <p className="text-xs text-[#4D5156]">{activePage.seo.description}</p>
              </div>
            </div>
          )}

          {/* Redirect Manager */}
          <div className="bg-[var(--adm-surface)] border border-[var(--adm-border)] rounded-lg p-4 space-y-3">
            <h2 className="text-sm font-semibold">URL Redirects (Loop-Protected)</h2>
            <form onSubmit={handleAddRedirect} className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              <input
                type="text"
                required
                value={redFrom}
                onChange={(e) => setRedFrom(e.target.value)}
                placeholder="/old-rice"
                className="px-2.5 py-1.5 rounded border border-[var(--adm-border)] bg-[var(--adm-surface-alt)]"
              />
              <input
                type="text"
                required
                value={redTo}
                onChange={(e) => setRedTo(e.target.value)}
                placeholder="/shop"
                className="px-2.5 py-1.5 rounded border border-[var(--adm-border)] bg-[var(--adm-surface-alt)]"
              />
              <button
                type="submit"
                className="py-1.5 px-3 rounded bg-[var(--adm-primary)] text-white font-semibold cursor-pointer"
              >
                Add 301 Redirect
              </button>
            </form>
            {redError && <p className="text-[#D93025] font-medium">{redError}</p>}
            <div className="divide-y divide-[var(--adm-border)]">
              {redirects.map((r) => (
                <div key={r.id} className="py-2 flex items-center justify-between">
                  <span className="font-mono">
                    {r.fromPath} → {r.toPath}
                  </span>
                  <button
                    type="button"
                    onClick={() => onDeleteRedirect(r.id)}
                    className="text-[#D93025] cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Sitemap XML & Robots.txt */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="bg-[var(--adm-surface)] border border-[var(--adm-border)] rounded-lg p-4 space-y-2">
            <h3 className="font-semibold">Generated sitemap.xml (Excludes Drafts & Admin)</h3>
            <pre className="p-2.5 rounded bg-[var(--adm-surface-alt)] border border-[var(--adm-border)] text-[11px] overflow-x-auto max-h-44">
              {sitemapXml}
            </pre>
          </div>
          <div className="bg-[var(--adm-surface)] border border-[var(--adm-border)] rounded-lg p-4 space-y-2">
            <h3 className="font-semibold">robots.txt</h3>
            <pre className="p-2.5 rounded bg-[var(--adm-surface-alt)] border border-[var(--adm-border)] text-[11px] overflow-x-auto max-h-44">
              {robotsTxt}
            </pre>
          </div>
        </div>
      </div>
    );
  }

  // CAMPAIGNS
  if (mode === 'campaigns') {
    const handleAddCampaign = (e: FormEvent) => {
      e.preventDefault();
      if (!campName.trim()) return;
      onSaveCampaign({
        id: `cmp-${Date.now().toString().slice(-5)}`,
        name: campName.trim(),
        bannerText: {
          en: sanitizeCmsText(campBannerEn.trim() || campName.trim()),
          bn: sanitizeCmsText(campBannerBn.trim() || campName.trim()),
        },
        ctaLabel: { en: 'Shop Now', bn: 'এখনই কিনুন' },
        targetPath: '#shop',
        couponCode: campCoupon.trim().toUpperCase(),
        startAt: new Date().toISOString().slice(0, 16),
        endAt: new Date(Date.now() + 7 * 86400000).toISOString().slice(0, 16),
        active: true,
      });
      setCampName('');
      setCampBannerEn('');
      setCampBannerBn('');
    };

    return (
      <div className="space-y-4 text-xs">
        <form
          onSubmit={handleAddCampaign}
          className="bg-[var(--adm-surface)] border border-[var(--adm-border)] rounded-lg p-4 grid grid-cols-1 sm:grid-cols-4 gap-2.5 items-end"
        >
          <input
            type="text"
            required
            value={campName}
            onChange={(e) => setCampName(e.target.value)}
            placeholder="Campaign Name"
            className="px-2.5 py-2 rounded border border-[var(--adm-border)] bg-[var(--adm-surface-alt)]"
          />
          <input
            type="text"
            value={campBannerEn}
            onChange={(e) => setCampBannerEn(e.target.value)}
            placeholder="Banner Text (EN)"
            className="px-2.5 py-2 rounded border border-[var(--adm-border)] bg-[var(--adm-surface-alt)]"
          />
          <input
            type="text"
            value={campCoupon}
            onChange={(e) => setCampCoupon(e.target.value)}
            placeholder="Coupon Code"
            className="px-2.5 py-2 rounded border border-[var(--adm-border)] bg-[var(--adm-surface-alt)] uppercase"
          />
          <button
            type="submit"
            className="py-2 px-3 rounded bg-[var(--adm-primary)] text-white font-semibold flex items-center justify-center gap-1 cursor-pointer"
          >
            <Megaphone className="w-3.5 h-3.5" />
            <span>Create Campaign</span>
          </button>
        </form>

        <div className="bg-[var(--adm-surface)] border border-[var(--adm-border)] rounded-lg divide-y divide-[var(--adm-border)]">
          {campaigns.length === 0 ? (
            <p className="p-6 text-center text-[var(--adm-text-muted)]">No campaigns yet.</p>
          ) : (
            campaigns.map((c) => (
              <div key={c.id} className="p-3.5 flex items-center justify-between gap-3">
                <div>
                  <p className="font-semibold">{c.name}</p>
                  <p className="text-[11px] text-[var(--adm-text-muted)]">
                    {c.bannerText[lang]} {c.couponCode ? `· Code: ${c.couponCode}` : ''}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onSaveCampaign({ ...c, active: !c.active })}
                  className={`px-2.5 py-1 rounded border font-medium cursor-pointer ${
                    c.active
                      ? 'bg-[var(--adm-primary-soft)] text-[var(--adm-primary)] border-[var(--adm-primary)]/30'
                      : 'bg-[var(--adm-surface-alt)] border-[var(--adm-border)]'
                  }`}
                >
                  {c.active ? 'Active' : 'Paused'}
                </button>
              </div>
            ))
          )}
        </div>
      </div>
    );
  }

  // BLOG & CONTENT MARKETING
  const handleAddBlog = (e: FormEvent) => {
    e.preventDefault();
    if (!blogTitleEn.trim()) return;
    const slug = blogTitleEn
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-');
    onSaveBlogPost({
      id: `blog-${Date.now().toString().slice(-5)}`,
      title: {
        en: sanitizeCmsText(blogTitleEn.trim()),
        bn: sanitizeCmsText(blogTitleBn.trim() || blogTitleEn.trim()),
      },
      slug,
      category: blogCategory,
      tags: ['rice', 'chalbari'],
      excerpt: {
        en: sanitizeCmsText(blogBodyEn.slice(0, 120)),
        bn: sanitizeCmsText(blogBodyEn.slice(0, 120)),
      },
      body: { en: sanitizeCmsText(blogBodyEn), bn: sanitizeCmsText(blogBodyEn) },
      featuredImage: '/src/assets/images/hero_chalbari_harvest_1795860158039.jpg',
      author: 'tohriyo',
      status: 'draft',
      readingTimeMin: Math.max(1, Math.ceil(blogBodyEn.split(/\s+/).length / 180)),
      createdAt: new Date().toISOString(),
    });
    setBlogTitleEn('');
    setBlogTitleBn('');
    setBlogBodyEn('');
  };

  return (
    <div className="space-y-4 text-xs">
      <form
        onSubmit={handleAddBlog}
        className="bg-[var(--adm-surface)] border border-[var(--adm-border)] rounded-lg p-4 space-y-2.5"
      >
        <h2 className="text-sm font-semibold flex items-center gap-1.5">
          <Newspaper className="w-4 h-4 text-[var(--adm-primary)]" />
          <span>New Rice Guide / Blog Article</span>
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
          <input
            type="text"
            required
            value={blogTitleEn}
            onChange={(e) => setBlogTitleEn(e.target.value)}
            placeholder="Title (EN)"
            className="px-2.5 py-1.5 rounded border border-[var(--adm-border)] bg-[var(--adm-surface-alt)]"
          />
          <input
            type="text"
            value={blogTitleBn}
            onChange={(e) => setBlogTitleBn(e.target.value)}
            placeholder="Title (বাংলা)"
            className="px-2.5 py-1.5 rounded border border-[var(--adm-border)] bg-[var(--adm-surface-alt)]"
          />
          <select
            value={blogCategory}
            onChange={(e) => setBlogCategory(e.target.value)}
            className="px-2.5 py-1.5 rounded border border-[var(--adm-border)] bg-[var(--adm-surface-alt)]"
          >
            <option>Rice buying guides</option>
            <option>Rice varieties</option>
            <option>Cooking tips</option>
            <option>Rice storage</option>
            <option>Wholesale information</option>
          </select>
        </div>
        <textarea
          rows={3}
          required
          value={blogBodyEn}
          onChange={(e) => setBlogBodyEn(e.target.value)}
          placeholder="Article content..."
          className="w-full px-2.5 py-1.5 rounded border border-[var(--adm-border)] bg-[var(--adm-surface-alt)]"
        />
        <button
          type="submit"
          className="inline-flex items-center gap-1 px-3 py-1.5 rounded bg-[var(--adm-primary)] text-white font-semibold cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Save Article Draft</span>
        </button>
      </form>

      <div className="bg-[var(--adm-surface)] border border-[var(--adm-border)] rounded-lg divide-y divide-[var(--adm-border)]">
        {blogPosts.length === 0 ? (
          <p className="p-6 text-center text-[var(--adm-text-muted)]">No articles yet.</p>
        ) : (
          blogPosts.map((post) => (
            <div key={post.id} className="p-3.5 flex items-center justify-between gap-3">
              <div>
                <p className="font-semibold">{post.title[lang]}</p>
                <p className="text-[11px] text-[var(--adm-text-muted)]">
                  /{post.slug} · {post.category} · {post.readingTimeMin} min read
                </p>
              </div>
              <div className="flex items-center gap-2">
                <StatusBadge tone={post.status === 'published' ? 'green' : 'amber'}>
                  {post.status}
                </StatusBadge>
                <button
                  type="button"
                  onClick={() =>
                    onSaveBlogPost({
                      ...post,
                      status: post.status === 'published' ? 'draft' : 'published',
                      publishedAt:
                        post.status === 'draft' ? new Date().toISOString() : post.publishedAt,
                    })
                  }
                  className="px-2.5 py-1 rounded border border-[var(--adm-border)] cursor-pointer"
                >
                  {post.status === 'published' ? 'Unpublish' : 'Publish'}
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
