import {
  BusinessSettings,
  RiceProduct,
  SiteCmsContent,
  StudioBlogPost,
  StudioMediaAsset,
  StudioPage,
  StudioSectionConfig,
  StudioSectionType,
  StudioThemeSettings,
} from '../types';

export interface SectionRegistryMeta {
  type: StudioSectionType;
  schemaVersion: number;
  labelEn: string;
  labelBn: string;
  category: 'general' | 'ecommerce' | 'business' | 'promo';
  defaultSection: () => StudioSectionConfig;
}

function makeDefaultSection(
  type: StudioSectionType,
  name: string,
  content: StudioSectionConfig['content']
): StudioSectionConfig {
  return {
    id: `sec-${type}-${Math.random().toString(36).slice(2, 7)}`,
    type,
    schemaVersion: 1,
    name,
    locked: false,
    visible: { desktop: true, tablet: true, mobile: true },
    layout: { container: 'contained', columns: 1, paddingY: 'md', align: 'left' },
    design: { bgToken: 'surface', textToken: 'ink', radius: 'md' },
    content,
  };
}

export const SECTION_REGISTRY: SectionRegistryMeta[] = [
  {
    type: 'announcement_bar',
    schemaVersion: 1,
    labelEn: 'Announcement Bar',
    labelBn: 'ঘোষণা বার',
    category: 'general',
    defaultSection: () =>
      makeDefaultSection('announcement_bar', 'Announcement Bar', {
        text: {
          en: 'Saidpur Pourashava Home Delivery · Nationwide Courier',
          bn: 'সৈয়দপুর পৌরসভায় হোম ডেলিভারি · সারাদেশে কুরিয়ার',
        },
        enabled: true,
      }),
  },
  {
    type: 'hero_banner',
    schemaVersion: 1,
    labelEn: 'Hero Banner',
    labelBn: 'হিরো ব্যানার',
    category: 'general',
    defaultSection: () =>
      makeDefaultSection('hero_banner', 'Hero Banner', {
        kicker: { en: 'Dinajpur · Naogaon · Saidpur', bn: 'দিনাজপুর · নওগাঁ · সৈয়দপুর' },
        title: {
          en: 'Purity you trust, quality we promise',
          bn: 'বিশুদ্ধতায় আস্থা, গুণগত মানের প্রতিশ্রুতি',
        },
        subtitle: {
          en: 'Freshly milled Bangladeshi rice direct from partner mills.',
          bn: 'সরাসরি মিল থেকে সংগৃহীত খাঁটি দেশি চাল।',
        },
        ctaLabel: { en: 'Shop Rice Catalog', bn: 'চাল দেখুন' },
        image: '/src/assets/images/hero_chalbari_harvest_1795860158039.jpg',
      }),
  },
  {
    type: 'featured_products',
    schemaVersion: 1,
    labelEn: 'Featured Products',
    labelBn: 'বাছাইকৃত পণ্য',
    category: 'ecommerce',
    defaultSection: () =>
      makeDefaultSection('featured_products', 'Featured Products', {
        heading: { en: 'Featured Rice Harvest', bn: 'বাছাইকৃত চাল সম্ভার' },
        count: 4,
        category: 'all',
        showPrice: true,
      }),
  },
  {
    type: 'product_grid',
    schemaVersion: 1,
    labelEn: 'Dynamic Product Grid',
    labelBn: 'ডাইনামিক পণ্য গ্রিড',
    category: 'ecommerce',
    defaultSection: () =>
      makeDefaultSection('product_grid', 'All Products Grid', {
        heading: { en: 'All Rice Varieties', bn: 'সব চাল' },
        count: 8,
        category: 'all',
        showPrice: true,
      }),
  },
  {
    type: 'mill_rates',
    schemaVersion: 1,
    labelEn: "Today's Mill Rates",
    labelBn: 'আজকের মিল দর',
    category: 'ecommerce',
    defaultSection: () =>
      makeDefaultSection('mill_rates', "Today's Mill Rates", {
        heading: { en: "Today's Direct Mill Rates", bn: 'আজকের সরাসরি মিল দর' },
        subtitle: { en: 'Updated daily from Dinajpur & Naogaon', bn: 'দিনাজপুর ও নওগাঁ থেকে সরাসরি' },
      }),
  },
  {
    type: 'trust_strip',
    schemaVersion: 1,
    labelEn: 'Trust Indicators',
    labelBn: 'আস্থার প্রতীক',
    category: 'business',
    defaultSection: () =>
      makeDefaultSection('trust_strip', 'Trust Indicators', {
        heading: { en: 'Why Families Trust Chal Bari', bn: 'কেন চালবাড়ি সেরা' },
        item1: { en: 'Direct from Mill · Zero Polish', bn: 'সরাসরি মিল থেকে · পালিশমুক্ত' },
        item2: { en: 'Saidpur Home Delivery & Nationwide Courier', bn: 'সৈয়দপুরে হোম ডেলিভারি · সারাদেশে কুরিয়ার' },
      }),
  },
  {
    type: 'sourcing_story',
    schemaVersion: 1,
    labelEn: 'Rice Sourcing & Story',
    labelBn: 'চাল সংগ্রহের গল্প',
    category: 'business',
    defaultSection: () =>
      makeDefaultSection('sourcing_story', 'Sourcing Story', {
        heading: { en: 'From Mill to Kitchen', bn: 'মিল থেকে সরাসরি রান্নাঘরে' },
        body: {
          en: 'Every batch is sourced from partner mills in Dinajpur, Naogaon, and Sherpur.',
          bn: 'প্রতিটি ব্যাচ দিনাজপুর, নওগাঁ ও শেরপুরের মিল থেকে সরাসরি সংগৃহীত।',
        },
      }),
  },
  {
    type: 'campaign_banner',
    schemaVersion: 1,
    labelEn: 'Campaign Banner',
    labelBn: 'ক্যাম্পেইন ব্যানার',
    category: 'promo',
    defaultSection: () =>
      makeDefaultSection('campaign_banner', 'Seasonal Offer Banner', {
        heading: { en: 'New Aman Harvest Offer', bn: 'নতুন আমন ফসল অফার' },
        subtitle: {
          en: 'Use code CHALBARI10 for 10% off orders ৳1,500+.',
          bn: '৳১,৫০০+ অর্ডারে CHALBARI10 কোডে ১০% ছাড়।',
        },
        ctaLabel: { en: 'Shop Offer', bn: 'অফার দেখুন' },
      }),
  },
  {
    type: 'faq_accordion',
    schemaVersion: 1,
    labelEn: 'FAQ Section',
    labelBn: 'সাধারণ জিজ্ঞাসা',
    category: 'business',
    defaultSection: () =>
      makeDefaultSection('faq_accordion', 'Frequently Asked Questions', {
        heading: { en: 'Common Questions', bn: 'সচরাচর জিজ্ঞাসা' },
        q1: { en: 'Where is home delivery available?', bn: 'হোম ডেলিভারি কোথায় পাওয়া যায়?' },
        a1: {
          en: 'Home delivery is available inside Saidpur Pourashava, and nationwide via courier.',
          bn: 'সৈয়দপুর পৌরসভায় হোম ডেলিভারি এবং সারাদেশে কুরিয়ারের মাধ্যমে ডেলিভারি দেওয়া হয়।',
        },
      }),
  },
  {
    type: 'rich_text',
    schemaVersion: 1,
    labelEn: 'Rich Text Block',
    labelBn: 'টেক্সট ব্লক',
    category: 'general',
    defaultSection: () =>
      makeDefaultSection('rich_text', 'Rich Text Block', {
        heading: { en: 'Section Title', bn: 'শিরোনাম' },
        body: {
          en: 'Write structured page content here.',
          bn: 'এখানে বিস্তারিত তথ্য লিখুন।',
        },
      }),
  },
  {
    type: 'cta_banner',
    schemaVersion: 1,
    labelEn: 'Call to Action',
    labelBn: 'কল টু অ্যাকশন',
    category: 'promo',
    defaultSection: () =>
      makeDefaultSection('cta_banner', 'Wholesale CTA', {
        heading: { en: 'Need Bulk Rice for Restaurants or Events?', bn: 'হোটেল বা অনুষ্ঠানের জন্য পাইকারি চাল?' },
        ctaLabel: { en: 'Request Wholesale Quote', bn: 'পাইকারি দর জানুন' },
      }),
  },
];

export const DEFAULT_STUDIO_THEME: StudioThemeSettings = {
  primaryColor: '#257D4C',
  primaryHover: '#1D663D',
  backgroundColor: '#F3FAF5',
  surfaceColor: '#FFFFFF',
  textColor: '#12261B',
  accentColor: '#9A6B2F',
  borderRadiusPx: 8,
  containerMaxWidthPx: 1280,
  headingFont: 'Fraunces',
  bodyFont: 'Plus Jakarta Sans',
};

export const DEFAULT_BUSINESS_SETTINGS: BusinessSettings = {
  businessName: { en: 'Chal Bari', bn: 'চালবাড়ি' },
  phone: '01302-059685',
  whatsapp: '01302-059685',
  email: 'support@chalbari.com',
  address: {
    en: 'Saidpur Pourashava, Nilphamari, Bangladesh',
    bn: 'সৈয়দপুর পৌরসভা, নীলফামারী, বাংলাদেশ',
  },
  operatingHours: {
    en: '8:00 AM – 9:00 PM (7 days a week)',
    bn: 'সকাল ৮টা – রাত ৯টা (সপ্তাহে ৭ দিন)',
  },
  currency: 'BDT',
  timezone: 'Asia/Dhaka',
  facebookUrl: 'https://facebook.com',
  instagramUrl: 'https://instagram.com',
};

export function migrateCmsToStudioPages(cms: SiteCmsContent): StudioPage[] {
  const now = new Date().toISOString();
  const homeSections: StudioSectionConfig[] = [
    makeDefaultSection('announcement_bar', 'Announcement Bar', {
      text: cms.announcement.text,
      enabled: cms.announcement.enabled,
    }),
    makeDefaultSection('hero_banner', 'Hero Banner', {
      kicker: cms.hero.kicker,
      title: cms.hero.title,
      subtitle: cms.hero.subtitle,
      ctaLabel: cms.hero.primaryCta,
      image: cms.hero.image,
    }),
    makeDefaultSection('product_grid', 'Catalog Grid', {
      heading: cms.catalog.heading,
      subtitle: cms.catalog.subline,
      count: 6,
      category: 'all',
      showPrice: true,
    }),
    makeDefaultSection('mill_rates', "Today's Mill Rates", {
      heading: cms.hero.millRatesTitle,
      subtitle: { en: 'Transparent direct mill pricing', bn: 'সরাসরি মিলের স্বচ্ছ মূল্য' },
    }),
    makeDefaultSection('trust_strip', 'Trust Indicators', {
      heading: { en: 'Chal Bari Promise', bn: 'চালবাড়ির প্রতিশ্রুতি' },
      item1: cms.hero.trustStrip[0]?.label ?? { en: 'Direct Mill', bn: 'সরাসরি মিল' },
      item2: cms.hero.trustStrip[1]?.label ?? { en: 'Zero Polish', bn: 'পালিশমুক্ত' },
    }),
    makeDefaultSection('sourcing_story', 'Sourcing & Heritage', {
      heading: cms.sourcing.heading,
      body: cms.sourcing.steps[0]?.desc ?? { en: 'Direct mill sourcing.', bn: 'সরাসরি মিল থেকে।' },
    }),
  ];

  return [
    {
      id: 'page-home',
      name: 'Homepage',
      slug: '/',
      pageType: 'system',
      template: 'default',
      status: 'published',
      version: 1,
      isSystemProtected: true,
      author: 'tohriyo',
      createdAt: now,
      updatedAt: now,
      publishedAt: now,
      seo: {
        title: `${cms.brand.en} — Direct Mill Bangladeshi Rice`,
        description: cms.hero.subtitle.en,
        canonicalUrl: 'https://chalbari.com/',
        ogTitle: `${cms.brand.bn} — খাঁটি দেশি চালের স্টোর`,
        ogDescription: cms.hero.subtitle.bn,
        ogImage: cms.hero.image,
        noIndex: false,
      },
      sections: homeSections,
      publishedSections: JSON.parse(JSON.stringify(homeSections)) as StudioSectionConfig[],
    },
    {
      id: 'page-wholesale',
      name: 'Wholesale B2B',
      slug: '/wholesale',
      pageType: 'system',
      template: 'default',
      status: 'published',
      version: 1,
      isSystemProtected: true,
      author: 'tohriyo',
      createdAt: now,
      updatedAt: now,
      publishedAt: now,
      seo: {
        title: 'Wholesale Rice Supply — Chal Bari',
        description: cms.wholesale.subtitle.en,
        canonicalUrl: 'https://chalbari.com/#wholesale',
        ogTitle: cms.wholesale.heading.en,
        ogDescription: cms.wholesale.subtitle.en,
        ogImage: cms.hero.image,
        noIndex: false,
      },
      sections: [
        makeDefaultSection('cta_banner', 'Wholesale Hero', {
          heading: cms.wholesale.heading,
          subtitle: cms.wholesale.subtitle,
          ctaLabel: { en: 'Submit Wholesale Inquiry', bn: 'পাইকারি অনুরোধ পাঠান' },
        }),
      ],
    },
    {
      id: 'page-how-to-order',
      name: 'How to Order',
      slug: '/how-to-order',
      pageType: 'system',
      template: 'default',
      status: 'published',
      version: 1,
      isSystemProtected: true,
      author: 'tohriyo',
      createdAt: now,
      updatedAt: now,
      publishedAt: now,
      seo: {
        title: 'How to Order — Chal Bari',
        description: cms.howToOrder.subtitle.en,
        canonicalUrl: 'https://chalbari.com/#how-to-order',
        ogTitle: cms.howToOrder.heading.en,
        ogDescription: cms.howToOrder.subtitle.en,
        ogImage: cms.hero.image,
        noIndex: false,
      },
      sections: [
        makeDefaultSection('rich_text', 'Ordering Guide', {
          heading: cms.howToOrder.heading,
          body: cms.howToOrder.subtitle,
        }),
      ],
    },
    {
      id: 'page-delivery-policy',
      name: 'Delivery & Return Policy',
      slug: '/delivery-policy',
      pageType: 'policy',
      template: 'policy',
      status: 'published',
      version: 1,
      isSystemProtected: true,
      author: 'tohriyo',
      createdAt: now,
      updatedAt: now,
      publishedAt: now,
      seo: {
        title: 'Delivery & Return Policy — Chal Bari',
        description: 'Saidpur Pourashava home delivery and nationwide Bangladesh courier terms.',
        canonicalUrl: 'https://chalbari.com/#delivery-policy',
        ogTitle: 'Delivery & Return Policy',
        ogDescription: 'Saidpur Pourashava home delivery & nationwide courier.',
        ogImage: cms.hero.image,
        noIndex: false,
      },
      sections: [
        makeDefaultSection('faq_accordion', 'Delivery Policy FAQ', {
          heading: { en: 'Delivery & Returns', bn: 'ডেলিভারি ও রিটার্ন নীতি' },
          q1: { en: 'Where is local home delivery available?', bn: 'হোম ডেলিভারি কোথায় পাওয়া যায়?' },
          a1: {
            en: 'Local home delivery operates inside Saidpur Pourashava. Other districts are served by nationwide courier.',
            bn: 'হোম ডেলিভারি শুধুমাত্র সৈয়দপুর পৌরসভার ভেতরে এবং অন্যান্য জেলায় কুরিয়ারের মাধ্যমে পাঠানো হয়।',
          },
        }),
      ],
    },
  ];
}

export function buildInitialMediaAssets(cms: SiteCmsContent, products: RiceProduct[]): StudioMediaAsset[] {
  const now = new Date().toISOString();
  const seen = new Set<string>();
  const assets: StudioMediaAsset[] = [];

  const pushAsset = (url: string, filename: string, folder: string, altEn: string, altBn: string) => {
    if (!url || seen.has(url)) return;
    seen.add(url);
    assets.push({
      id: `med-${assets.length + 1}`,
      filename,
      url,
      mimeType: 'image/jpeg',
      sizeBytes: 85000,
      folder,
      tags: [folder],
      altEn,
      altBn,
      uploadedBy: 'tohriyo',
      createdAt: now,
    });
  };

  pushAsset(cms.hero.image, 'hero_chalbari_harvest.jpg', 'banners', 'Chal Bari harvest banner', 'চালবাড়ি ফসল ব্যানার');
  for (const p of products) {
    pushAsset(p.image, `${p.slug}.jpg`, 'products', p.name.en, p.name.bn);
  }
  return assets;
}

export function generateSitemapXml(
  pages: StudioPage[],
  products: RiceProduct[],
  blogPosts: StudioBlogPost[],
  baseUrl = 'https://chalbari.com'
): string {
  const urls: string[] = [];

  for (const p of pages) {
    if (p.status !== 'published' || p.seo.noIndex) continue;
    const loc = p.slug === '/' ? `${baseUrl}/` : `${baseUrl}/${p.slug.replace(/^\//, '')}`;
    urls.push(`  <url><loc>${loc}</loc><lastmod>${p.updatedAt.slice(0, 10)}</lastmod></url>`);
  }

  for (const prod of products) {
    if (prod.status === 'archived' || prod.status === 'draft') continue;
    urls.push(`  <url><loc>${baseUrl}/products/${prod.slug}</loc></url>`);
  }

  for (const post of blogPosts) {
    if (post.status !== 'published') continue;
    urls.push(`  <url><loc>${baseUrl}/blog/${post.slug}</loc></url>`);
  }

  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>`;
}

export function generateRobotsTxt(baseUrl = 'https://chalbari.com'): string {
  return [
    'User-agent: *',
    'Allow: /',
    'Disallow: /admin',
    'Disallow: /delivery',
    'Disallow: /checkout',
    'Disallow: /account',
    'Disallow: /track',
    `Sitemap: ${baseUrl}/sitemap.xml`,
  ].join('\n');
}
