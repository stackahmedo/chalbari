import { SiteCmsContent } from '../types';
import { HERO_IMAGE_PATH } from './products';
import { UI_COPY } from './translations';

export const DEFAULT_CMS_CONTENT: SiteCmsContent = {
  brand: {
    en: UI_COPY.brand.en,
    bn: UI_COPY.brand.bn,
  },
  announcement: {
    enabled: false,
    text: {
      en: 'New winter Dinajpur harvest is live — use code CHALBARI10 for 10% off your first sack.',
      bn: 'দিনাজপুরের নতুন শীতকালীন ফসল চলে এসেছে — প্রথম অর্ডারে ১০% ছাড়ে কোড: CHALBARI10',
    },
  },
  subBarText: {
    en: 'Free Dhaka delivery on orders ৳2,500+ · COD · bKash · Nagad',
    bn: '৳২,৫০০+ অর্ডারে ঢাকায় ফ্রি ডেলিভারি · ক্যাশ · বিকাশ · নগদ',
  },
  hero: {
    kicker: { ...UI_COPY.hero.kicker },
    title: { ...UI_COPY.hero.title },
    subtitle: { ...UI_COPY.hero.subtitle },
    primaryCta: {
      en: 'Shop All Rice',
      bn: 'সব চাল দেখুন',
    },
    secondaryCta: {
      en: 'Bulk & Wholesale',
      bn: 'পাইকারি অর্ডার',
    },
    image: HERO_IMAGE_PATH,
    millRatesTitle: {
      en: 'Today’s Direct Mill Rates (25kg Sack)',
      bn: 'আজকের সরাসরি মিল দর (২৫ কেজি বস্তা)',
    },
    featuredPicks: [
      {
        category: 'miniket',
        name: { en: 'Naogaon Miniket', bn: 'নওগাঁ মিনিকেট' },
        rateBdt: 77,
      },
      {
        category: 'fiber',
        name: { en: 'Amon Full Fiber', bn: 'আমন ফুল ফাইবার' },
        rateBdt: 97,
      },
      {
        category: 'chinigura',
        name: { en: 'Dinajpur Chinigura', bn: 'দিনাজপুর চিনিগুঁড়া' },
        rateBdt: 137,
      },
    ],
    trustStrip: UI_COPY.hero.trustStrip.map((item) => ({
      label: { ...item.label },
      detail: { ...item.detail },
    })),
  },
  sourcing: {
    eyebrow: { ...UI_COPY.sourcing.eyebrow },
    heading: { ...UI_COPY.sourcing.heading },
    steps: UI_COPY.sourcing.steps.map((s) => ({
      index: s.index,
      title: { ...s.title },
      desc: { ...s.desc },
    })),
    testimonials: UI_COPY.sourcing.testimonials.map((t) => ({
      quote: { ...t.quote },
      author: { ...t.author },
      meta: { ...t.meta },
    })),
  },
  footer: {
    tagline: { ...UI_COPY.footer.tagline },
    hours: { ...UI_COPY.footer.hours },
    support: { ...UI_COPY.footer.support },
    copyright: { ...UI_COPY.footer.copyright },
    promoHint: {
      en: 'Promo codes: CHALBARI10 · FIBER150 · FREEDHAKA',
      bn: 'প্রোমো কোড: CHALBARI10 · FIBER150 · FREEDHAKA',
    },
  },
};
