import { OrderReceipt, ProductReview, PromoCode, RiceProduct, SavedAddress, WholesaleInquiry } from '../types';
import { buildHomeFeaturedProducts } from './homeFeaturedProducts';
import { buildImportedProducts } from './importedProducts';

export const HERO_IMAGE_PATH = '/src/assets/images/hero_chalbari_harvest_1795860158039.jpg';

export const FREE_DELIVERY_THRESHOLD_BDT = 2500;
export const DHAKA_DELIVERY_FEE_BDT = 60;
export const NATIONWIDE_DELIVERY_FEE_BDT = 130;

const CURATED_RICE_PRODUCTS: RiceProduct[] = [
  {
    id: 'amon-full-fiber',
    slug: 'amon-full-fiber-red-rice',
    category: 'fiber',
    featuredRank: 1,
    fiberScore: 98,
    name: {
      en: 'Amon Full Fiber Red Rice',
      bn: 'আমন ফুল ফাইবার লাল চাল',
    },
    tagline: {
      en: '100% intact red bran layer with an earthy aroma and hearty, chewy bite.',
      bn: '১০০% অক্ষত লাল আবরণ, প্রাকৃতিক ঘ্রাণ ও দৃঢ় দানার ভাত।',
    },
    origin: {
      en: 'Dinajpur',
      bn: 'দিনাজপুর',
    },
    harvestSeason: {
      en: 'Winter Amon Harvest',
      bn: 'শীতকালীন আমন ফসল',
    },
    dietNote: {
      en: 'Full Bran · Unpolished',
      bn: 'ফুল ফাইবার · আনপলিশড',
    },
    description: {
      en: 'Single-husked winter Amon paddy milled gently without abrasive polishing. Retains the entire red bran coat, yielding an earthy, nutty aroma and firm, satisfying cooked texture.',
      bn: 'কোনো রকম পলিশিং ছাড়াই শীতকালীন আমন ধান থেকে হালকা ছাঁটা। সম্পূর্ণ লাল আঁশ অক্ষত থাকায় ভাত হয় সুগন্ধি ও দানাদার।',
    },
    grainType: {
      en: 'Medium Unpolished Red Parboiled',
      bn: 'মাঝারি আনপলিশড লাল সিদ্ধ চাল',
    },
    fiberLevel: {
      en: 'Full Natural Bran (100%)',
      bn: 'সম্পূর্ণ প্রাকৃতিক ফাইবার (১০০%)',
    },
    waterRatio: {
      en: '1 : 2.5 (rice to water)',
      bn: '১ : ২.৫ (চাল ও পানির অনুপাত)',
    },
    soakTime: {
      en: '30 mins before boiling',
      bn: 'রান্নার আগে ৩০ মিনিট ভিজিয়ে রাখুন',
    },
    cookTime: {
      en: '32–36 mins',
      bn: '৩২–৩৬ মিনিট',
    },
    bestFor: {
      en: 'Hearty everyday rice, bhuna fish & leafy shaak',
      bn: 'প্রতিদিনের ভাত, মাছ ভুনা ও শাকভাজি',
    },
    cookingTip: {
      en: 'Rinse gently twice, soak 30 minutes, and simmer covered on low flame for tender grains.',
      bn: 'হালকা করে দুবার ধুয়ে ৩০ মিনিট ভিজিয়ে মৃদু আঁচে ঢেকে রান্না করুন।',
    },
    image: '/src/assets/images/rice_amon_full_fiber_1795860158664.jpg',
    defaultWeight: 10,
    packs: [
      { weightKg: 5, priceBdt: 525 },
      { weightKg: 10, priceBdt: 1010 },
      { weightKg: 25, priceBdt: 2425 },
    ],
    inStock: true,
    stockSacks: 48,
  },
  {
    id: 'amon-half-fiber',
    slug: 'amon-half-fiber-red-rice',
    category: 'fiber',
    featuredRank: 2,
    fiberScore: 84,
    name: {
      en: 'Amon Half Fiber Red Rice',
      bn: 'আমন হাফ ফাইবার লাল চাল',
    },
    tagline: {
      en: 'Softer everyday texture while keeping natural red bran nutrition.',
      bn: 'নরম ও ঝরঝরে প্রতিদিনের ভাতের জন্য অর্ধ-ছাঁটা লাল চাল।',
    },
    origin: {
      en: 'Dinajpur',
      bn: 'দিনাজপুর',
    },
    harvestSeason: {
      en: 'Winter Amon Harvest',
      bn: 'শীতকালীন আমন ফসল',
    },
    dietNote: {
      en: 'Half Fiber · Family Friendly',
      bn: 'হাফ ফাইবার · পরিবারের সবার জন্য',
    },
    description: {
      en: 'Lightly semi-milled Amon red rice designed for families transitioning from white rice to whole-grain texture. Cooks faster and softer than full-fiber rice while retaining natural bran.',
      bn: 'সাদা চাল থেকে লাল চালে অভ্যস্ত হতে চাওয়া পরিবারের জন্য আদর্শ। দ্রুত রান্না হয় এবং ভাত নরম ও ঝরঝরে থাকে।',
    },
    grainType: {
      en: 'Semi-Milled Rosy Parboiled',
      bn: 'অর্ধ-ছাঁটা গোলাপি সিদ্ধ চাল',
    },
    fiberLevel: {
      en: 'Retained Half Bran (55%)',
      bn: 'সংরক্ষিত অর্ধেক ফাইবার (৫৫%)',
    },
    waterRatio: {
      en: '1 : 2.2 (rice to water)',
      bn: '১ : ২.২ (চাল ও পানির অনুপাত)',
    },
    soakTime: {
      en: '15–20 mins optional',
      bn: '১৫–২০ মিনিট ভিজিয়ে রাখা ভালো',
    },
    cookTime: {
      en: '24–28 mins',
      bn: '২৪–২৮ মিনিট',
    },
    bestFor: {
      en: 'Daily family lunches, dal, bhorta, and light curries',
      bn: 'প্রতিদিনের পারিবারিক দুপুরের খাবার, ডাল ও ভর্তা',
    },
    cookingTip: {
      en: 'Drain excess starch water once grains lengthen for light, separated rice that stays soft even at dinner.',
      bn: 'চাল ফুটে উঠলে মাড় গালিয়ে নিলে ভাত ঝরঝরে ও রাত পর্যন্ত নরম থাকে।',
    },
    image: '/src/assets/images/rice_amon_half_fiber_1795860157645.jpg',
    defaultWeight: 10,
    packs: [
      { weightKg: 5, priceBdt: 495 },
      { weightKg: 10, priceBdt: 950 },
      { weightKg: 25, priceBdt: 2275 },
    ],
    inStock: true,
    stockSacks: 36,
  },
  {
    id: 'premium-miniket',
    slug: 'premium-naogaon-miniket',
    category: 'miniket',
    featuredRank: 3,
    fiberScore: 30,
    name: {
      en: 'Premium Miniket Rice',
      bn: 'প্রিমিয়াম মিনিকেট চাল',
    },
    tagline: {
      en: 'Zero-chemical-polish slender daily grains milled fresh in Naogaon.',
      bn: 'কৃত্রিম পলিশমুক্ত চিকন ও ঝরঝরে নওগাঁর প্রতিদিনের মিনিকেট চাল।',
    },
    origin: {
      en: 'Naogaon',
      bn: 'নওগাঁ',
    },
    harvestSeason: {
      en: 'Aged Boro Crop',
      bn: 'পুরাতন বোরো ফসল',
    },
    dietNote: {
      en: 'Daily Staple · Zero Polish',
      bn: 'প্রতিদিনের চাল · কেমিক্যালমুক্ত',
    },
    description: {
      en: 'Carefully aged Naogaon Miniket selected for consistent long-grain elongation and clean natural sweetness. Milled without chalk or artificial glazing so every sack cooks fluffy without clumping.',
      bn: 'নওগাঁর বাছাইকৃত পুরাতন ধান থেকে তৈরি, কোনো রকম কৃত্রিম পালিশ বা মোম ছাড়াই। রান্নার পর ভাত হয় লম্বা, সাদা এবং ঝরঝরে।',
    },
    grainType: {
      en: 'Slender Long-Grain Parboiled',
      bn: 'চিকন ও লম্বা সিদ্ধ চাল',
    },
    fiberLevel: {
      en: 'Lightly Milled Everyday White',
      bn: 'হালকা ছাঁটা প্রতিদিনের সাদা চাল',
    },
    waterRatio: {
      en: '1 : 2.0 (rice to water)',
      bn: '১ : ২.০ (চাল ও পানির অনুপাত)',
    },
    soakTime: {
      en: '10 mins (optional)',
      bn: '১০ মিনিট (ঐচ্ছিক)',
    },
    cookTime: {
      en: '18–20 mins',
      bn: '১৮–২০ মিনিট',
    },
    bestFor: {
      en: 'Everyday Bengali curries, hilsha, chicken jhol, and tiffin boxes',
      bn: 'প্রতিদিনের মাছ-মাংসের ঝোল, ডাল ও অফিসের টিফিন',
    },
    cookingTip: {
      en: 'Use room-temperature water and let rest 5 minutes covered off the heat before fluffing.',
      bn: 'মাড় গালার পর চুলা থেকে নামিয়ে ৫ মিনিট ঢেকে রাখলে প্রতিটি দানা আলাদা থাকে।',
    },
    image: '/src/assets/images/rice_miniket_daily_1795860160303.jpg',
    defaultWeight: 25,
    packs: [
      { weightKg: 5, priceBdt: 410 },
      { weightKg: 10, priceBdt: 795 },
      { weightKg: 25, priceBdt: 1925 },
    ],
    inStock: true,
    stockSacks: 112,
  },
  {
    id: 'jira-shail',
    slug: 'bogura-jira-shail',
    category: 'specialty',
    secondaryCategories: ['miniket'],
    featuredRank: 4,
    fiberScore: 35,
    name: {
      en: 'Jira Shail Fine Rice',
      bn: 'জিরা শাইল চিকন চাল',
    },
    tagline: {
      en: 'Cumin-slender pearlescent grains prized for airy, delicate everyday rice.',
      bn: 'জিরার মতো সরু ও মুক্তা-সাদা দানা, হালকা ও ঝরঝরে ভাতের জন্য।',
    },
    origin: {
      en: 'Bogura',
      bn: 'বগুড়া',
    },
    harvestSeason: {
      en: 'Seasoned Harvest',
      bn: 'বাছাইকৃত মৌসুমি ফসল',
    },
    dietNote: {
      en: 'Ultra Fine · Fluffy Grain',
      bn: 'অতি চিকন · ঝরঝরে ভাত',
    },
    description: {
      en: 'Named for its remarkably delicate, cumin-seed slenderness, Bogura Jira Shail cooks into feather-light, non-sticky rice with a subtle clean aroma. A refined upgrade for households that love fine white grains.',
      bn: 'জিরার দানার মতো সূক্ষ্ম ও চিকন এই বগুড়ার জিরা শাইল চাল রান্নায় হয় অত্যন্ত হালকা, নরম এবং একেবারে ঝরঝরে।',
    },
    grainType: {
      en: 'Extra-Fine Slender Parboiled',
      bn: 'অতি চিকন সরু সিদ্ধ চাল',
    },
    fiberLevel: {
      en: 'Fine Milled Daily White',
      bn: 'সূক্ষ্ম ছাঁটা প্রতিদিনের চাল',
    },
    waterRatio: {
      en: '1 : 1.9 (rice to water)',
      bn: '১ : ১.৯ (চাল ও পানির অনুপাত)',
    },
    soakTime: {
      en: 'No soaking needed',
      bn: 'ভিজিয়ে রাখার প্রয়োজন নেই',
    },
    cookTime: {
      en: '16–18 mins',
      bn: '১৬–১৮ মিনিট',
    },
    bestFor: {
      en: 'Refined daily dining, guest lunches, and light vegetable curries',
      bn: 'প্রতিদিনের ভাত, অতিথি আপ্যায়ন ও হালকা সবজি-মাছ',
    },
    cookingTip: {
      en: 'Watch closely near minute 16—Jira Shail finishes slightly faster than regular Miniket.',
      bn: '১৬ মিনিটের কাছাকাছি খেয়াল রাখুন—সাধারণ মিনিকেটের চেয়ে এটি একটু দ্রুত ফুটে যায়।',
    },
    image: '/src/assets/images/rice_jira_shail_1795860161233.jpg',
    defaultWeight: 10,
    packs: [
      { weightKg: 5, priceBdt: 445 },
      { weightKg: 10, priceBdt: 865 },
      { weightKg: 25, priceBdt: 2100 },
    ],
    inStock: true,
    stockSacks: 64,
  },
  {
    id: 'dinajpur-chinigura',
    slug: 'dinajpur-chinigura-polao',
    category: 'chinigura',
    secondaryCategories: ['aromatic'],
    featuredRank: 5,
    fiberScore: 22,
    name: {
      en: 'Dinajpur Chinigura Polao',
      bn: 'দিনাজপুর চিনিগুঁড়া পোলাও চাল',
    },
    tagline: {
      en: 'Naturally fragrant tiny pearl grains for celebratory polao, biryani, and payesh.',
      bn: 'প্রাকৃতিক সুগন্ধি ছোট দানা—পোলাও, বিরিয়ানি, খিচুড়ি ও পায়েসের জন্য সেরা।',
    },
    origin: {
      en: 'Dinajpur',
      bn: 'দিনাজপুর',
    },
    harvestSeason: {
      en: 'Aged Aromatic Atap',
      bn: 'পুরাতন সুগন্ধি আতপ',
    },
    dietNote: {
      en: 'Aromatic Atap · Pure Origin',
      bn: 'সুগন্ধি আতপ · খাঁটি দিনাজপুর',
    },
    description: {
      en: 'True single-origin Dinajpur Chinigura aged 8 months for peak fragrance and non-clumping polao separation. Zero synthetic essence added—the floral aroma rises naturally the moment warm water touches the grain.',
      bn: 'কোনো কৃত্রিম সুগন্ধি ছাড়া খাঁটি দিনাজপুরের ৮ মাস সংরক্ষিত চিনিগুঁড়া। রান্নার সাথে সাথেই ঘর জুড়ে ছড়িয়ে পড়ে প্রাকৃতিক মিষ্টি ঘ্রাণ।',
    },
    grainType: {
      en: 'Short Pearl Aromatic Atap',
      bn: 'ছোট মুক্তাদানা সুগন্ধি আতপ',
    },
    fiberLevel: {
      en: 'Unparboiled Aromatic White',
      bn: 'সুগন্ধি আতপ চাল',
    },
    waterRatio: {
      en: '1 : 1.75 (for fluffy polao)',
      bn: '১ : ১.৭৫ (ঝরঝরে পোলাওয়ের জন্য)',
    },
    soakTime: {
      en: '20 mins, then drain well',
      bn: '২০ মিনিট ভিজিয়ে পানি ঝরিয়ে নিন',
    },
    cookTime: {
      en: '15–18 mins on dum',
      bn: '১৫–১৮ মিনিট দমে',
    },
    bestFor: {
      en: 'Shahi polao, Kacchi & Morog Polao, Bhuna Khichuri, Firni & Payesh',
      bn: 'শাহী পোলাও, মোরগ পোলাও, ভুনা খিচুড়ি ও পায়েস',
    },
    cookingTip: {
      en: 'Drain completely for 10 minutes before sautéing in ghee so every pearl seals cleanly without breaking.',
      bn: 'ঘিতে ভাজার আগে ১০ মিনিট ছাঁকনিতে পানি ঝরিয়ে নিলে পোলাওয়ের একটি দানাও ভাঙবে না।',
    },
    image: '/src/assets/images/rice_chinigura_polao_1795860162179.jpg',
    defaultWeight: 5,
    packs: [
      { weightKg: 5, priceBdt: 725 },
      { weightKg: 10, priceBdt: 1410 },
      { weightKg: 25, priceBdt: 3425 },
    ],
    inStock: true,
    stockSacks: 29,
  },
  {
    id: 'ganjia-full-fiber',
    slug: 'ganjia-full-fiber-rice',
    category: 'fiber',
    secondaryCategories: ['specialty'],
    featuredRank: 6,
    fiberScore: 95,
    name: {
      en: 'Ganjia Full Fiber Rice',
      bn: 'গাঞ্জিয়া ফুল ফাইবার চাল',
    },
    tagline: {
      en: 'Heritage northern red rice loved for its earthy aroma and hearty bite.',
      bn: 'উত্তরাঞ্চলের ঐতিহ্যবাহী লাল চাল, দৃঢ় দানা ও স্বাদের জন্য পরিচিত।',
    },
    origin: {
      en: 'Thakurgaon',
      bn: 'ঠাকুরগাঁও',
    },
    harvestSeason: {
      en: 'Heritage Winter Crop',
      bn: 'ঐতিহ্যবাহী শীতকালীন ফসল',
    },
    dietNote: {
      en: 'Full Fiber · Heritage Grain',
      bn: 'ফুল ফাইবার · দেশি জাত',
    },
    description: {
      en: 'A beloved heritage cultivar from Thakurgaon known for its distinct earthy aroma and firm cooked grain. Stone-cleaned and single-husked to keep the natural red bran intact.',
      bn: 'ঠাকুরগাঁওয়ের ঐতিহ্যবাহী গাঞ্জিয়া ধান থেকে তৈরি পূর্ণ ফাইবারযুক্ত লাল চাল। ঝরঝরে দানা ও প্রাকৃতিক লাল আঁশের জন্য পরিচিত।',
    },
    grainType: {
      en: 'Medium Heritage Red Parboiled',
      bn: 'মাঝারি দেশি লাল সিদ্ধ চাল',
    },
    fiberLevel: {
      en: 'Full Natural Bran (95%)',
      bn: 'সম্পূর্ণ প্রাকৃতিক ফাইবার (৯৫%)',
    },
    waterRatio: {
      en: '1 : 2.4 (rice to water)',
      bn: '১ : ২.৪ (চাল ও পানির অনুপাত)',
    },
    soakTime: {
      en: '25 mins recommended',
      bn: '২৫ মিনিট ভিজিয়ে রাখা ভালো',
    },
    cookTime: {
      en: '30–34 mins',
      bn: '৩০–৩৪ মিনিট',
    },
    bestFor: {
      en: 'Everyday rice meals, lentil bowls, and traditional country fish curry',
      bn: 'প্রতিদিনের ভাত, ডাল ও দেশি মাছের ঝোল',
    },
    cookingTip: {
      en: 'Great in rice cookers when pre-soaked 25 minutes with an extra half-cup of water.',
      bn: 'রাইস কুকারে রান্নার আগে ২৫ মিনিট ভিজিয়ে আধা কাপ বাড়তি পানি দিলে দারুণ হয়।',
    },
    image: '',
    defaultWeight: 10,
    packs: [
      { weightKg: 5, priceBdt: 490 },
      { weightKg: 10, priceBdt: 960 },
      { weightKg: 25, priceBdt: 2325 },
    ],
    inStock: true,
    stockSacks: 22,
  },
  {
    id: 'old-crop-najirshail',
    slug: 'sherpur-old-crop-najirshail',
    category: 'nazirshail',
    featuredRank: 7,
    fiberScore: 42,
    name: {
      en: 'Old-Crop Najirshail',
      bn: 'পুরাতন নাজিরশাইল চাল',
    },
    tagline: {
      en: 'Aged Sherpur classic prized for clean elongation and silky cooked finish.',
      bn: 'শেরপুরের পুরাতন নাজিরশাইল—লম্বাটে, মিষ্টি স্বাদ ও ঝরঝরে ভাতের ঐতিহ্য।',
    },
    origin: {
      en: 'Sherpur',
      bn: 'শেরপুর',
    },
    harvestSeason: {
      en: '10-Month Aged Crop',
      bn: '১০ মাস সংরক্ষিত পুরাতন ফসল',
    },
    dietNote: {
      en: 'Aged Fine · Zero Breakage',
      bn: 'পুরাতন চিকন · ভাঙামুক্ত দানা',
    },
    description: {
      en: 'Stored naturally for 10 months before milling so moisture stabilizes evenly. Yields slender, elongated, naturally sweet rice that never turns mushy—favored across Dhaka kitchens for generations.',
      bn: 'মিলিংয়ের আগে ১০ মাস প্রাকৃতিকভাবে সংরক্ষিত থাকায় ভাত হয় একেবারে ঝরঝরে ও সুস্বাদু। প্রজন্মের পর প্রজন্ম ঢাকাবাসীর প্রিয় প্রতিদিনের চাল।',
    },
    grainType: {
      en: 'Fine Aged Parboiled',
      bn: 'পুরাতন চিকন সিদ্ধ চাল',
    },
    fiberLevel: {
      en: 'Balanced Everyday Milling',
      bn: 'সুষম ছাঁটা প্রতিদিনের চাল',
    },
    waterRatio: {
      en: '1 : 2.1 (rice to water)',
      bn: '১ : ২.১ (চাল ও পানির অনুপাত)',
    },
    soakTime: {
      en: '10 mins optional',
      bn: '১০ মিনিট (ঐচ্ছিক)',
    },
    cookTime: {
      en: '18–22 mins',
      bn: '১৮–২২ মিনিট',
    },
    bestFor: {
      en: 'Classic Bengali thalis, beef bhuna, shutki bhorta, and family feasts',
      bn: 'গরুর ভুনা, ভর্তা-ভাজি ও প্রতিদিনের পারিবারিক খাবার',
    },
    cookingTip: {
      en: 'Aged Najirshail absorbs slightly more water than new crop—giving you higher cooked volume per cup.',
      bn: 'পুরাতন চাল হওয়ায় প্রতি কাপে ভাতের পরিমাণ বেশি হয় এবং দানা লম্বা হয়।',
    },
    image: '',
    defaultWeight: 25,
    packs: [
      { weightKg: 5, priceBdt: 465 },
      { weightKg: 10, priceBdt: 905 },
      { weightKg: 25, priceBdt: 2175 },
    ],
    inStock: true,
    stockSacks: 41,
  },
  {
    id: 'tipa-boro-aromatic',
    slug: 'tipa-boro-specialty-rice',
    category: 'specialty',
    secondaryCategories: ['aromatic'],
    featuredRank: 8,
    fiberScore: 48,
    name: {
      en: 'Tipa Boro Specialty Rice',
      bn: 'টিপা বোরো বিশেষ চাল',
    },
    tagline: {
      en: 'Subtly fragrant traditional haor-belt grain for khichuri and Sunday meals.',
      bn: 'হাওর অঞ্চলের মৃদু সুগন্ধি ঐতিহ্যবাহী চাল—খিচুড়ি ও বিশেষ আয়োজনের জন্য।',
    },
    origin: {
      en: 'Mymensingh',
      bn: 'ময়মনসিংহ',
    },
    harvestSeason: {
      en: 'Single-Estate Boro',
      bn: 'একক বাছাইকৃত বোরো ফসল',
    },
    dietNote: {
      en: 'Subtle Aroma · Soft Bite',
      bn: 'মৃদু সুগন্ধি · মোলায়েম স্বাদ',
    },
    description: {
      en: 'A prized Mymensingh specialty carrying a delicate natural fragrance without overpowering everyday curries. Ideal for rainy-day khichuri, Sunday duck curry, or comforting soft rice dinners.',
      bn: 'ময়মনসিংহের ঐতিহ্যবাহী টিপা বোরো চালে আছে হালকা প্রাকৃতিক সুবাস। বৃষ্টির দিনের খিচুড়ি, হাঁসের মাংস কিংবা আরামদায়ক রাতের ভাতের জন্য অনন্য।',
    },
    grainType: {
      en: 'Short-Medium Aromatic Specialty',
      bn: 'ছোট-মাঝারি মৃদু সুগন্ধি চাল',
    },
    fiberLevel: {
      en: 'Lightly Unpolished Specialty',
      bn: 'হালকা ছাঁটা বিশেষ চাল',
    },
    waterRatio: {
      en: '1 : 2.0 (rice to water)',
      bn: '১ : ২.০ (চাল ও পানির অনুপাত)',
    },
    soakTime: {
      en: '15 mins before cooking',
      bn: 'রান্নার আগে ১৫ মিনিট ভিজিয়ে রাখুন',
    },
    cookTime: {
      en: '18–20 mins',
      bn: '১৮–২০ মিনিট',
    },
    bestFor: {
      en: 'Letka & Bhuna Khichuri, duck curry, and traditional winter dinners',
      bn: 'ভুনা বা ল্যাটকা খিচুড়ি, হাঁসের মাংস ও শীতের রাতের খাবার',
    },
    cookingTip: {
      en: 'Pair 2 parts Tipa Boro with 1 part roasted moong dal for rich, velvety rainy-day khichuri.',
      bn: '২ ভাগ টিপা বোরো ও ১ ভাগ ভাজা মুগ ডালে তৈরি হয় অসাধারণ স্বাদের ভুনা খিচুড়ি।',
    },
    image: '',
    defaultWeight: 5,
    packs: [
      { weightKg: 5, priceBdt: 560 },
      { weightKg: 10, priceBdt: 1090 },
      { weightKg: 25, priceBdt: 2650 },
    ],
    inStock: true,
    stockSacks: 18,
  },
  {
    id: 'royal-basmati',
    slug: 'royal-long-grain-basmati',
    category: 'basmati',
    secondaryCategories: ['aromatic'],
    featuredRank: 9,
    fiberScore: 28,
    name: {
      en: 'Royal Long-Grain Basmati',
      bn: 'রয়্যাল লং-গ্রেইন বাসমতি চাল',
    },
    tagline: {
      en: 'Extra-long aged biryani grains that double in length with delicate aroma.',
      bn: 'অতি লম্বা ও পুরাতন বিরিয়ানির বাসমতি চাল, রান্নায় ঝরঝরে ও দ্বিগুণ লম্বা হয়।',
    },
    origin: {
      en: 'Himalayan Foothills',
      bn: 'হিমালয় পাদদেশ',
    },
    harvestSeason: {
      en: '18-Month Aged Extra-Long',
      bn: '১৮ মাস সংরক্ষিত পুরাতন ফসল',
    },
    dietNote: {
      en: 'Extra-Long · Biryani Grade',
      bn: 'এক্সট্রা লং · বিরিয়ানি গ্রেড',
    },
    description: {
      en: 'Selected 18-month aged extra-long Basmati milled cleanly for celebratory Kacchi Biryani, Tehari, and Mughlai platters. Cooks into airy, distinct strands without clumping.',
      bn: 'কাচ্চি বিরিয়ানি, তেহারি ও বিশেষ উৎসবের জন্য ১৮ মাস সংরক্ষিত লম্বা দানার খাঁটি বাসমতি। প্রতিটি দানা থাকে আলাদা ও সুগন্ধি।',
    },
    grainType: {
      en: 'Extra-Long Slender Basmati',
      bn: 'অতি লম্বা সরু বাসমতি',
    },
    fiberLevel: {
      en: 'Aged Long-Grain Aromatic',
      bn: 'পুরাতন সুগন্ধি দীর্ঘ দানা',
    },
    waterRatio: {
      en: '1 : 1.75 (or parboil for kacchi)',
      bn: '১ : ১.৭৫ (কাচ্চির জন্য আধা-সিদ্ধ)',
    },
    soakTime: {
      en: '30 mins before boiling',
      bn: 'রান্নার আগে ৩০ মিনিট ভিজিয়ে রাখুন',
    },
    cookTime: {
      en: '12–15 mins',
      bn: '১২–১৫ মিনিট',
    },
    bestFor: {
      en: 'Kacchi Biryani, Hyderabadi Biryani, Jeera Rice, and festive platters',
      bn: 'কাচ্চি বিরিয়ানি, হায়দ্রাবাদি বিরিয়ানি ও জিরা রাইস',
    },
    cookingTip: {
      en: 'Soak gently for 30 minutes and add a few drops of lemon juice to boiling water for bright, unbroken strands.',
      bn: '৩০ মিনিট ভিজিয়ে ফুটন্ত পানিতে কয়েক ফোঁটা লেবুর রস দিলে চাল সাদা ও আস্ত থাকে।',
    },
    image: '',
    defaultWeight: 5,
    packs: [
      { weightKg: 5, priceBdt: 1125 },
      { weightKg: 10, priceBdt: 2190 },
      { weightKg: 25, priceBdt: 5300 },
    ],
    inStock: true,
    stockSacks: 27,
  },
  {
    id: 'organic-black-rice',
    slug: 'organic-black-rice-kalo-chal',
    category: 'black',
    secondaryCategories: ['fiber', 'specialty'],
    featuredRank: 10,
    fiberScore: 99,
    name: {
      en: 'Organic Black Rice (Kalo Chal)',
      bn: 'অর্গানিক ব্ল্যাক রাইস (কালো চাল)',
    },
    tagline: {
      en: 'Unpolished hill-tract black grain with nutty taste and deep purple hue.',
      bn: 'বান্দরবানের আনপলিশড কালো চাল—বাদামি সুবাস ও গভীর বেগুনি রঙ।',
    },
    origin: {
      en: 'Bandarban',
      bn: 'বান্দরবান',
    },
    harvestSeason: {
      en: 'Hill-Tract Heritage Crop',
      bn: 'পাহাড়ি ঐতিহ্যবাহী ফসল',
    },
    dietNote: {
      en: 'Whole Grain · Nutty Aroma',
      bn: 'হোল গ্রেইন · বাদামি সুবাস',
    },
    description: {
      en: 'Rare unpolished Bangladeshi black rice from Bandarban. Turns a rich purple when cooked with a subtly sweet, roasted-nut finish and firm whole-grain bite.',
      bn: 'বান্দরবানের পাহাড়ি জমিতে চাষ করা সম্পূর্ণ আনপলিশড কালো চাল। রান্নায় গভীর বেগুনি রঙ ও বাদামি সুবাস ছড়ায়।',
    },
    grainType: {
      en: 'Whole-Grain Unpolished Black Rice',
      bn: 'সম্পূর্ণ আনপলিশড কালো চাল',
    },
    fiberLevel: {
      en: '100% Whole Natural Bran',
      bn: '১০০% প্রাকৃতিক কালো ফাইবার',
    },
    waterRatio: {
      en: '1 : 2.5 (rice to water)',
      bn: '১ : ২.৫ (চাল ও পানির অনুপাত)',
    },
    soakTime: {
      en: '45 mins recommended',
      bn: '৪৫ মিনিট ভিজিয়ে রাখা ভালো',
    },
    cookTime: {
      en: '35–40 mins',
      bn: '৩৫–৪০ মিনিট',
    },
    bestFor: {
      en: 'Rice bowls, grilled fish, and black-rice payesh',
      bn: 'রাইস বোল, গ্রিলড মাছ ও কালো চালের পায়েস',
    },
    cookingTip: {
      en: 'Soak for 45 minutes and cook in the soaking water to keep the rich purple color and nutty aroma.',
      bn: '৪৫ মিনিট ভিজিয়ে সেই পানিতেই রান্না করলে প্রাকৃতিক বেগুনি রঙ ও সুবাস অটুট থাকে।',
    },
    image: '',
    defaultWeight: 5,
    packs: [
      { weightKg: 5, priceBdt: 1350 },
      { weightKg: 10, priceBdt: 2620 },
      { weightKg: 25, priceBdt: 6350 },
    ],
    inStock: true,
    stockSacks: 15,
  },
  {
    id: 'dinajpur-kataribhog',
    slug: 'dinajpur-kataribhog-rice',
    category: 'katari',
    secondaryCategories: ['aromatic'],
    featuredRank: 11,
    fiberScore: 34,
    name: {
      en: 'Dinajpur Kataribhog Rice',
      bn: 'দিনাজপুর কাটারিভোগ চাল',
    },
    tagline: {
      en: 'GI-certified Dinajpur royal grain with curved tip, fine body, and subtle perfume.',
      bn: 'জিআই স্বীকৃত দিনাজপুরের ঐতিহ্যবাহী কাটারিভোগ—চিকন দানা ও মৃদু সুগন্ধি।',
    },
    origin: {
      en: 'Dinajpur',
      bn: 'দিনাজপুর',
    },
    harvestSeason: {
      en: 'GI-Origin Winter Harvest',
      bn: 'জিআই স্বীকৃত শীতকালীন ফসল',
    },
    dietNote: {
      en: 'GI Heritage · Subtle Aroma',
      bn: 'জিআই ঐতিহ্য · মৃদু সুগন্ধ',
    },
    description: {
      en: 'Bangladesh’s celebrated GI-recognized Kataribhog from Dinajpur—distinguished by its slightly curved ivory tip and refined floral sweetness. Ideal for both elevated daily meals and festive polao.',
      bn: 'দিনাজপুরের বিখ্যাত জিআই স্বীকৃত কাটারিভোগ চাল। হালকা বাঁকানো সূক্ষ্ম দানা ও মিষ্টি ঘ্রাণের কারণে প্রতিদিনের উন্নত ভাত ও পোলাও উভয় ক্ষেত্রেই দারুণ।',
    },
    grainType: {
      en: 'Fine Slightly-Curved Heritage Grain',
      bn: 'চিকন ও সূক্ষ্ম ঐতিহ্যবাহী দানা',
    },
    fiberLevel: {
      en: 'Fine Heritage Milling',
      bn: 'সূক্ষ্ম ঐতিহ্যবাহী ছাঁটা',
    },
    waterRatio: {
      en: '1 : 2.0 (rice to water)',
      bn: '১ : ২.০ (চাল ও পানির অনুপাত)',
    },
    soakTime: {
      en: '15 mins before cooking',
      bn: '১৫ মিনিট ভিজিয়ে রাখুন',
    },
    cookTime: {
      en: '17–20 mins',
      bn: '১৭–২০ মিনিট',
    },
    bestFor: {
      en: 'Festive lunches, Hilsha curry, polao, and traditional Bengali daawats',
      bn: 'ইলিশ ভাজা, অতিথি আপ্যায়ন, পোলাও ও বিশেষ দুপুরের খাবার',
    },
    cookingTip: {
      en: 'Cook on medium-low heat to keep the delicate curved tips intact and naturally fragrant.',
      bn: 'মাঝারি-মৃদু আঁচে রান্না করলে সূক্ষ্ম দানাগুলো আস্ত থাকে এবং সুন্দর ঘ্রাণ বের হয়।',
    },
    image: '',
    defaultWeight: 10,
    packs: [
      { weightKg: 5, priceBdt: 540 },
      { weightKg: 10, priceBdt: 1050 },
      { weightKg: 25, priceBdt: 2550 },
    ],
    inStock: true,
    stockSacks: 33,
  },
  {
    id: 'deshi-polao-khud',
    slug: 'deshi-aromatic-khud-broken-rice',
    category: 'khud',
    secondaryCategories: ['specialty'],
    featuredRank: 12,
    fiberScore: 36,
    name: {
      en: 'Deshi Aromatic Khud (Broken)',
      bn: 'দেশি সুগন্ধি খুদ চাল',
    },
    tagline: {
      en: 'Clean sieved aromatic broken rice prized for comforting Khuder Bhat & bhorta.',
      bn: 'ঝরঝরে বাছাইকৃত সুগন্ধি খুদ চাল—ক্ষুদের ভাত, বউয়া ও ভর্তা খাওয়ার জন্য সেরা।',
    },
    origin: {
      en: 'Dinajpur',
      bn: 'দিনাজপুর',
    },
    harvestSeason: {
      en: 'Fresh Mill Sieved Lot',
      bn: 'তাজা মিলের বাছাইকৃত ব্যাচ',
    },
    dietNote: {
      en: 'Clean Sieved · Boua Grade',
      bn: 'পরিষ্কার চাল · বউয়া গ্রেড',
    },
    description: {
      en: 'Stone-cleaned, dust-free broken pearls sorted directly from our Dinajpur aromatic and fine paddy lots. Cooks fast with rich fragrance for classic Bengali Khuder Bhat (Boua) paired with mustard bhortas.',
      bn: 'আমাদের দিনাজপুরের সুগন্ধি ও চিকন চালের মিল থেকে সরাসরি বাছাইকৃত ধুলামুক্ত খুদ চাল। ক্ষুদের ভাত বা বউয়া আর হরেক রকম ভর্তার জন্য অনন্য।',
    },
    grainType: {
      en: 'Clean Sieved Aromatic Broken Pearls',
      bn: 'বাছাইকৃত সুগন্ধি খুদ দানা',
    },
    fiberLevel: {
      en: 'Natural Unbleached Broken Grain',
      bn: 'প্রাকৃতিক আনব্লিচড খুদ চাল',
    },
    waterRatio: {
      en: '1 : 1.75 (for fluffy boua)',
      bn: '১ : ১.৭৫ (ঝরঝরে ক্ষুদের ভাতের জন্য)',
    },
    soakTime: {
      en: '10 mins, rinse gently',
      bn: '১০ মিনিট ভিজিয়ে হালকা ধুয়ে নিন',
    },
    cookTime: {
      en: '12–15 mins',
      bn: '১২–১৫ মিনিট',
    },
    bestFor: {
      en: 'Khuder Bhat (Boua), shutki & dal bhorta, quick baby khichuri, and pithas',
      bn: 'ক্ষুদের ভাত (বউয়া), শুঁটকি-ডাল ভর্তা ও নরম খিচুড়ি',
    },
    cookingTip: {
      en: 'Sauté with sliced onion, bay leaf, and green chili in mustard oil before adding warm water for authentic village-style Boua.',
      bn: 'সরিষার তেলে পেঁয়াজ, তেজপাতা ও কাঁচামরিচ ভেজে খুদ চাল নেড়ে গরম পানি দিলে দারুণ ঝরঝরে বউয়া হয়।',
    },
    image: '',
    defaultWeight: 5,
    packs: [
      { weightKg: 5, priceBdt: 360 },
      { weightKg: 10, priceBdt: 695 },
      { weightKg: 25, priceBdt: 1680 },
    ],
    inStock: true,
    stockSacks: 44,
  },
];

export const INITIAL_RICE_PRODUCTS: RiceProduct[] = [
  ...buildHomeFeaturedProducts(),
  ...CURATED_RICE_PRODUCTS.map((p, idx) => ({ ...p, featuredRank: 19 + idx })),
  ...buildImportedProducts(19 + CURATED_RICE_PRODUCTS.length),
];

export const INITIAL_PROMO_CODES: PromoCode[] = [
  {
    code: 'CHALBARI10',
    description: {
      en: '10% off orders over ৳1,000 (up to ৳300)',
      bn: '৳১,০০০+ অর্ডারে ১০% ছাড় (সর্বোচ্চ ৳৩০০)',
    },
    type: 'percent',
    value: 10,
    maxDiscountBdt: 300,
    minSubtotalBdt: 1000,
    active: true,
  },
  {
    code: 'FIBER150',
    description: {
      en: '৳150 off when ordering any Fiber Red Rice (min ৳900)',
      bn: 'যেকোনো লাল ফাইবার চালে ৳১৫০ ছাড় (ন্যূনতম ৳৯০০)',
    },
    type: 'fixed',
    value: 150,
    minSubtotalBdt: 900,
    categoryFilter: 'fiber',
    active: true,
  },
  {
    code: 'FREEDHAKA',
    description: {
      en: 'Free Inside-Dhaka delivery on any order',
      bn: 'যেকোনো অর্ডারে ঢাকার ভেতরে ফ্রি ডেলিভারি',
    },
    type: 'free-shipping',
    value: 60,
    minSubtotalBdt: 400,
    active: true,
  },
];

export const INITIAL_REVIEWS: ProductReview[] = [
  {
    id: 'rev-1',
    productId: 'amon-full-fiber',
    author: 'Dr. Farhana Rahman',
    location: 'Dhanmondi, Dhaka',
    rating: 5,
    comment: 'Clean, stone-free unpolished grains. After soaking 30 minutes it cooks softer than any market red rice we have tried.',
    createdAt: '2026-11-12T10:20:00Z',
    verified: true,
  },
  {
    id: 'rev-2',
    productId: 'amon-full-fiber',
    author: 'Nafis Karim',
    location: 'Banani, Dhaka',
    rating: 5,
    comment: 'Ordered the 25kg sack for my parents. Zero dust, authentic earthy scent, and delivered same evening.',
    createdAt: '2026-11-18T14:05:00Z',
    verified: true,
  },
  {
    id: 'rev-3',
    productId: 'premium-miniket',
    author: 'Tanvir Hossain',
    location: 'Uttara Sector 7, Dhaka',
    rating: 5,
    comment: 'Finally Miniket without artificial waxy shine. Stays fluffy and separate even after reheating at night.',
    createdAt: '2026-11-20T09:15:00Z',
    verified: true,
  },
  {
    id: 'rev-4',
    productId: 'dinajpur-chinigura',
    author: 'Shabnam Yasmin',
    location: 'Mirpur DOHS, Dhaka',
    rating: 5,
    comment: 'Made Shahi Polao for 18 guests—not a single broken grain and the cardamom-free natural aroma filled the kitchen.',
    createdAt: '2026-11-22T18:30:00Z',
    verified: true,
  },
  {
    id: 'rev-5',
    productId: 'jira-shail',
    author: 'Kamrul Islam',
    location: 'Chattogram',
    rating: 4,
    comment: 'Very fine slender grains and clean packaging. Courier reached Chattogram in 36 hours.',
    createdAt: '2026-11-24T11:45:00Z',
    verified: true,
  },
];

export const INITIAL_SAVED_ADDRESSES: SavedAddress[] = [
  {
    id: 'addr-home',
    label: 'Home — Dhanmondi',
    fullName: 'Mahmudul Hasan',
    phone: '01711223344',
    zone: 'dhaka',
    address: 'House 24, Road 9/A, Flat 4B, Dhanmondi, Dhaka 1209',
    isDefault: true,
  },
];

export const INITIAL_SAMPLE_ORDERS: OrderReceipt[] = [
  {
    id: 'CB-4821',
    createdAt: '2026-11-27T09:15:00Z',
    status: 'shipped',
    statusUpdatedAt: '2026-11-27T15:40:00Z',
    customerName: 'Mahmudul Hasan',
    phone: '01711223344',
    zone: 'dhaka',
    address: 'House 24, Road 9/A, Flat 4B, Dhanmondi, Dhaka 1209',
    paymentMethod: 'bkash',
    walletNumber: '01711223344',
    transactionId: 'BKA92K41LP',
    items: [
      {
        key: 'premium-miniket-25-monthly',
        productId: 'premium-miniket',
        weightKg: 25,
        unitPriceBdt: 1925,
        quantity: 1,
        cadence: 'monthly',
      },
      {
        key: 'amon-full-fiber-10-monthly',
        productId: 'amon-full-fiber',
        weightKg: 10,
        unitPriceBdt: 1010,
        quantity: 1,
        cadence: 'monthly',
      },
    ],
    subtotalBdt: 2935,
    discountBdt: 294,
    promoCode: 'CHALBARI10',
    deliveryFeeBdt: 0,
    totalBdt: 2641,
    estimatedDelivery: {
      en: 'Today, 4:00 PM – 7:00 PM (Dhaka)',
      bn: 'আজ বিকেল ৪টা – সন্ধ্যা ৭টা (ঢাকা)',
    },
  },
  {
    id: 'CB-4795',
    createdAt: '2026-11-15T11:30:00Z',
    status: 'delivered',
    statusUpdatedAt: '2026-11-16T10:10:00Z',
    customerName: 'Dr. Farhana Rahman',
    phone: '01819445566',
    zone: 'dhaka',
    address: 'House 12, Road 6, Dhanmondi, Dhaka 1205',
    paymentMethod: 'cod',
    items: [
      {
        key: 'dinajpur-chinigura-5-one-time',
        productId: 'dinajpur-chinigura',
        weightKg: 5,
        unitPriceBdt: 725,
        quantity: 2,
        cadence: 'one-time',
      },
    ],
    subtotalBdt: 1450,
    discountBdt: 0,
    deliveryFeeBdt: 60,
    totalBdt: 1510,
    estimatedDelivery: {
      en: 'Delivered on 16 Nov (Dhaka)',
      bn: '১৬ নভেম্বর ডেলিভারি সম্পন্ন (ঢাকা)',
    },
  },
];

export const INITIAL_WHOLESALE_INQUIRIES: WholesaleInquiry[] = [
  {
    id: 'WH-304',
    createdAt: '2026-11-26T08:40:00Z',
    businessName: 'Purbachal Kitchen & Catering',
    contactName: 'Rafiqul Alam',
    phone: '01912778899',
    city: 'Dhaka',
    productId: 'dinajpur-chinigura',
    quantityKg: 250,
    perKgQuoteBdt: 124,
    estimatedTotalBdt: 31000,
    notes: 'Monthly supply for wedding catering; need sealed 25kg woven sacks.',
    status: 'quoted',
  },
];
