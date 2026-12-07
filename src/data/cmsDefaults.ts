import { SiteCmsContent } from '../types';
import { HERO_IMAGE_PATH } from './products';
import { UI_COPY } from './translations';

export const DEFAULT_CMS_CONTENT: SiteCmsContent = {
  brand: { ...UI_COPY.brand },
  announcement: {
    enabled: false,
    text: {
      en: 'New winter Dinajpur harvest is live — use code CHALBARI10 for 10% off your first sack.',
      bn: 'দিনাজপুরের নতুন শীতকালীন ফসল চলে এসেছে — প্রথম অর্ডারে ১০% ছাড়ে কোড: CHALBARI10',
    },
  },
  nav: {
    home: { en: 'Home', bn: 'হোম' },
    allProducts: { ...UI_COPY.nav.allProducts },
    wholesale: { ...UI_COPY.nav.wholesale },
    howToOrder: { ...UI_COPY.nav.howToOrder },
    contact: { ...UI_COPY.nav.contact },
  },
  hero: {
    kicker: { ...UI_COPY.hero.kicker },
    title: { ...UI_COPY.hero.title },
    subtitle: { ...UI_COPY.hero.subtitle },
    primaryCta: { en: 'Shop All Rice', bn: 'সব চাল দেখুন' },
    secondaryCta: { en: 'Bulk & Wholesale', bn: 'পাইকারি অর্ডার' },
    image: HERO_IMAGE_PATH,
    millRatesTitle: {
      en: 'Today’s Direct Mill Rates (25kg Sack)',
      bn: 'আজকের সরাসরি মিল দর (২৫ কেজি বস্তা)',
    },
    featuredPicks: [
      { category: 'miniket', name: { en: 'Naogaon Miniket', bn: 'নওগাঁ মিনিকেট' }, sackPriceBdt: 1925 },
      { category: 'fiber', name: { en: 'Amon Full Fiber', bn: 'আমন ফুল ফাইবার' }, sackPriceBdt: 2425 },
      { category: 'chinigura', name: { en: 'Dinajpur Chinigura', bn: 'দিনাজপুর চিনিগুঁড়া' }, sackPriceBdt: 3425 },
    ],
    trustStrip: UI_COPY.hero.trustStrip.map((item) => ({
      label: { ...item.label },
      detail: { ...item.detail },
    })),
  },
  catalog: {
    heading: { en: 'All Rice', bn: 'সব চাল' },
    subline: {
      en: 'Direct from mill · Cash on delivery',
      bn: 'সরাসরি মিল থেকে · ক্যাশ অন ডেলিভারি',
    },
    searchPlaceholder: { en: 'Search rice', bn: 'চাল খুঁজুন' },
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
  wholesale: {
    eyebrow: { en: 'Wholesale & Corporate', bn: 'পাইকারি ও কর্পোরেট' },
    heading: {
      en: 'Bulk mill-direct rice supply for restaurants, offices, and events.',
      bn: 'রেস্তোরাঁ, অফিস ও অনুষ্ঠানের জন্য সরাসরি মিল থেকে পাইকারি চাল।',
    },
    subtitle: {
      en: 'Select any variety and quantity from 50 kg to 1,000+ kg to get instant tiered mill pricing.',
      bn: '৫০ কেজি থেকে ১,০০০+ কেজি পর্যন্ত যেকোনো পরিমাণ বেছে নিয়ে তাৎক্ষণিক পাইকারি দর দেখুন।',
    },
  },
  howToOrder: {
    eyebrow: { en: 'Ordering Guide', bn: 'অর্ডার নির্দেশিকা' },
    heading: { en: 'How to Order from Chalbari', bn: 'চালবাড়ি থেকে অর্ডার করার নিয়ম' },
    subtitle: {
      en: 'Simple 5-step checkout for home kitchens and bulk buyers across Bangladesh.',
      bn: 'মাত্র ৫টি সহজ ধাপে ঘরে বসেই সরাসরি মিলের খাঁটি চাল অর্ডার করুন।',
    },
    steps: [
      {
        title: { en: '1. Choose Rice & Pack Size', bn: '১. চাল ও প্যাকেটের ওজন বেছে নিন' },
        desc: {
          en: 'Browse All Products, compare 5 kg, 10 kg, and 25 kg pack options, and check transparent per-kg rates.',
          bn: 'সকল পণ্য থেকে আপনার পছন্দের চাল দেখুন এবং ৫ কেজি, ১০ কেজি বা ২৫ কেজি প্যাক ও প্রতি কেজির দাম তুলনা করুন।',
        },
      },
      {
        title: { en: '2. Add to Bag', bn: '২. ব্যাগে যোগ করুন' },
        desc: {
          en: 'Click Add to Bag on any variety. Open the Bag icon at the top right to review quantities or adjust pack weights.',
          bn: 'পছন্দের চালে "ব্যাগে যোগ করুন" ক্লিক করুন এবং ডানদিকের ব্যাগ আইকন থেকে পরিমাণ যাচাই করুন।',
        },
      },
      {
        title: { en: '3. Enter Delivery Details', bn: '৩. ডেলিভারি ঠিকানা দিন' },
        desc: {
          en: 'Provide your name, 11-digit BD mobile number, District/Upazila/Ward (Saidpur Pourashava home delivery or Nationwide courier), and full address.',
          bn: 'চেকআউটে আপনার নাম, ১১ সংখ্যার মোবাইল নম্বর, জেলা/উপজেলা/ওয়ার্ড (সৈয়দপুর পৌরসভা হোম ডেলিভারি বা সারাদেশে কুরিয়ার) ও বিস্তারিত ঠিকানা লিখুন।',
        },
      },
      {
        title: { en: '4. Choose Payment Method', bn: '৪. পেমেন্ট মাধ্যম নির্বাচন করুন' },
        desc: {
          en: 'Pay with Cash on Delivery upon arrival, or via bKash / Nagad merchant payment with your TrxID.',
          bn: 'হাতে পেয়ে নগদ পরিশোধ (Cash on Delivery) অথবা বিকাশ / নগদ মার্চেন্ট পেমেন্টের মাধ্যমে মূল্য পরিশোধ করুন।',
        },
      },
      {
        title: { en: '5. Confirm & Track Delivery', bn: '৫. অর্ডার নিশ্চিত ও ট্র্যাক করুন' },
        desc: {
          en: 'Receive your Order ID immediately after checkout. Saidpur Pourashava deliveries arrive same day; nationwide courier within 48–72 hours.',
          bn: 'অর্ডার নিশ্চিত হলে একটি অর্ডার আইডি পাবেন। সৈয়দপুর পৌরসভায় একই দিনে এবং সারাদেশে ৪৮–৭২ ঘণ্টার মধ্যে ডেলিভারি পৌঁছে যাবে।',
        },
      },
    ],
  },
  contact: {
    eyebrow: { en: 'Contact & Support', bn: 'যোগাযোগ ও সহায়তা' },
    heading: { en: 'Get in touch with Chalbari', bn: 'চালবাড়ির সাথে যোগাযোগ করুন' },
    phone: { ...UI_COPY.footer.support },
    hours: { ...UI_COPY.footer.hours },
    coverage: {
      en: 'Saidpur Pourashava Home Delivery & Nationwide Courier (48–72h)',
      bn: 'সৈয়দপুর পৌরসভায় হোম ডেলিভারি ও সারাদেশে কুরিয়ার (৪৮–৭২ ঘণ্টা)',
    },
    email: 'support@chalbari.com',
  },
  footer: {
    tagline: { ...UI_COPY.footer.tagline },
    hours: { ...UI_COPY.footer.hours },
    support: { ...UI_COPY.footer.support },
    copyright: { ...UI_COPY.footer.copyright },
    promoHint: {
      en: 'Promo codes: CHALBARI10 · FIBER150 · FREESAIDPUR',
      bn: 'প্রোমো কোড: CHALBARI10 · FIBER150 · FREESAIDPUR',
    },
  },
};
