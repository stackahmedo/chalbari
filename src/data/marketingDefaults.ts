import {
  MarketingBudgetConfig,
  MarketingContentTemplate,
  MarketingCopyPrompt,
  ProductBundle,
} from '../types';

export const DEFAULT_MARKETING_BUDGET_CONFIG: MarketingBudgetConfig = {
  monthlyBudgetBdt: 15000,
  alertThresholdPct: 80,
  minContributionMarginPct: 8,
  attributionModel: 'last_non_direct',
  attributionWindowDays: 14,
  allowStackablePromotions: false,
};

export const DEFAULT_MARKETING_TEMPLATES: MarketingContentTemplate[] = [
  {
    id: 'mtpl-friday-offer',
    name: 'Friday Rice Offer',
    category: 'Weekly Promotion',
    titleBn: 'শুক্রবারের বিশেষ চাল অফার',
    titleEn: 'Friday Special Rice Offer',
    captionBn: 'সরাসরি মিল থেকে সংগ্রহকৃত খাঁটি মিনিকেট ও নাজিরশাইল চালে আজকের বিশেষ ছাড়! সৈয়দপুর পৌরসভায় ৳২,০০০+ অর্ডারে ফ্রি ডেলিভারি।',
    captionEn: 'Fresh mill-direct Miniket & Nazirshail rice! Enjoy free home delivery inside Saidpur Pourashava on orders ৳2,000+.',
  },
  {
    id: 'mtpl-new-harvest',
    name: 'New Harvest Launch',
    category: 'Product Launch',
    titleBn: 'নতুন মৌসুমের সুগন্ধি চিনিগুঁড়া চাল',
    titleEn: 'New Season Aromatic Chinigura Rice',
    captionBn: 'দিনাজপুরের খাঁটি সুগন্ধি চিনিগুঁড়া চাল এখন স্টকে। আসল ওজন ও মিলের নিশ্চয়তা।',
    captionEn: 'Authentic Dinajpur aromatic Chinigura rice now in stock with verified mill weight.',
  },
  {
    id: 'mtpl-wholesale',
    name: 'Wholesale Mill Rate Offer',
    category: 'Wholesale',
    titleBn: 'পাইকারি ও রেস্তোরাঁ সাপ্লাই অফার',
    titleEn: 'Wholesale & Restaurant Rice Supply',
    captionBn: 'হোটেল, রেস্তোরাঁ ও দোকানের জন্য ১০+ বস্তা অর্ডারে বিশেষ পাইকারি রেট। আজই কোটেশন নিন।',
    captionEn: 'Special mill rates for 10+ sack wholesale orders. Request your quotation at /wholesale.',
  },
];

export const DEFAULT_MARKETING_COPY_PROMPTS: MarketingCopyPrompt[] = [
  {
    id: 'mcp-fb-1',
    type: 'facebook_caption',
    title: 'Saidpur Home Delivery Awareness',
    textBn: 'সৈয়দপুর পৌরসভার ভেতরে ঘরে বসেই পান খাঁটি দেশি চাল! ৳২,০০০+ অর্ডারে সম্পূর্ণ ফ্রি হোম ডেলিভারি।',
    textEn: 'Order pure Bangladeshi rice directly to your doorstep inside Saidpur Pourashava! Free home delivery on orders ৳2,000+.',
    tags: ['saidpur', 'delivery', 'miniket'],
    favorite: true,
  },
  {
    id: 'mcp-poster-1',
    type: 'poster_prompt',
    title: 'Poster Prompt: Pure Mill-Direct Rice (1080×1080)',
    textBn: 'সবুজ ও সাদা মিনিমালিস্ট ব্যাকগ্রাউন্ডে খাঁটি মিনিকেট চালের বস্তা, পাশে চালের দানা ও পরিচ্ছন্ন বাংলা টাইপোগ্রাফি।',
    textEn: 'Clean minimalist green (#188038) and white (#F5F7F6) promotional poster featuring authentic packaged rice sack with clear weight badge and mill-direct seal.',
    tags: ['poster', '1080x1080', 'branding'],
    favorite: false,
  },
];

export const DEFAULT_PRODUCT_BUNDLES: ProductBundle[] = [
  {
    id: 'bnd-family-pack',
    nameEn: 'Family Monthly Rice Combo (Miniket + Chinigura)',
    nameBn: 'পরিবারের মাসিক চাল কম্বো (মিনিকেট + চিনিগুঁড়া)',
    items: [
      { productId: 'sherpur-miniket-25kg', packWeightKg: 25, quantity: 1 },
      { productId: 'pusti-sugondhi-chinigura-25kg', packWeightKg: 25, quantity: 1 },
    ],
    regularTotalBdt: 5200,
    bundlePriceBdt: 5050,
    enabled: true,
  },
];
