import { Lang, RefillCadence, RiceCategory, SortOption } from '../types';

const BN_DIGITS = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];

export function toLocaleDigits(value: string | number, lang: Lang): string {
  const str = String(value);
  if (lang === 'en') return str;
  return str.replace(/\d/g, (d) => BN_DIGITS[Number(d)]);
}

export function formatBDT(amount: number, lang: Lang): string {
  const formatted = Math.round(amount).toLocaleString('en-IN');
  return `৳${toLocaleDigits(formatted, lang)}`;
}

export function formatWeight(kg: number, lang: Lang): string {
  return lang === 'en' ? `${kg} kg` : `${toLocaleDigits(kg, 'bn')} কেজি`;
}

export const UI_COPY = {
  brand: {
    en: 'চালবাড়ি',
    bn: 'চালবাড়ি',
  },
  nav: {
    allProducts: { en: 'All Products', bn: 'সকল পণ্য' },
    wholesale: { en: 'Wholesale', bn: 'পাইকারি' },
    howToOrder: { en: 'How to Order', bn: 'অর্ডার করার নিয়ম' },
    contact: { en: 'Contact', bn: 'যোগাযোগ' },
    search: { en: 'Search', bn: 'খুঁজুন' },
    account: { en: 'Account', bn: 'অ্যাকাউন্ট' },
    bag: { en: 'Bag', bn: 'ব্যাগ' },
  },
  hero: {
    kicker: {
      en: 'Dinajpur · Naogaon · Sherpur · Direct From Mill',
      bn: 'দিনাজপুর · নওগাঁ · শেরপুর · সরাসরি মিল থেকে',
    },
    title: {
      en: 'Trust in purity, a promise of quality.',
      bn: 'বিশুদ্ধতায় আস্থা, গুণগত মানের প্রতিশ্রুতি',
    },
    subtitle: {
      en: 'Unpolished fiber-rich red rice, zero-chemical daily Miniket, and aged Dinajpur Chinigura—packed cleanly in 5kg, 10kg, and 25kg sacks with same-day Saidpur delivery & nationwide courier.',
      bn: 'কৃত্রিম পালিশমুক্ত লাল ফাইবার চাল, প্রতিদিনের মিনিকেট ও দিনাজপুরের সুগন্ধি চিনিগুঁড়া—৫, ১০ ও ২৫ কেজি বস্তায় ঢাকার ভেতরে একই দিনে হোম ডেলিভারি।',
    },
    primaryCta: {
      en: 'Browse Harvest',
      bn: 'চাল দেখুন',
    },
    secondaryCta: {
      en: 'Plan Monthly Rice',
      bn: 'মাসিক চাল হিসাব করুন',
    },
    trustStrip: [
      {
        label: { en: 'Single-Origin Mills', bn: 'একক উৎসের মিল' },
        detail: { en: 'Dinajpur, Naogaon & Sherpur', bn: 'দিনাজপুর, নওগাঁ ও শেরপুর' },
      },
      {
        label: { en: 'Zero Artificial Polish', bn: 'কৃত্রিম পালিশমুক্ত' },
        detail: { en: 'No wax, chalk, or essence', bn: 'মোম বা কেমিক্যাল ছাড়া' },
      },
      {
        label: { en: 'Saidpur Home Delivery', bn: 'সৈয়দপুর হোম ডেলিভারি' },
        detail: { en: 'Free on orders ৳2,000+ · Nationwide courier', bn: '৳২,০০০+ অর্ডারে ফ্রি · সারাদেশে কুরিয়ার' },
      },
      {
        label: { en: 'Flexible Payment', bn: 'সহজ পেমেন্ট ব্যবস্থা' },
        detail: { en: 'Cash on Delivery · bKash · Nagad', bn: 'ক্যাশ অন ডেলিভারি · বিকাশ · নগদ' },
      },
    ],
  },
  catalog: {
    heading: {
      en: 'Harvest Catalog',
      bn: 'মৌসুমি চাল সম্ভার',
    },
    subheading: {
      en: 'Switch pack sizes directly on any card to see transparent per-kg pricing.',
      bn: 'যেকোনো কার্ডেই ৫, ১০ বা ২৫ কেজি বেছে প্রতি কেজির স্বচ্ছ দাম দেখে নিন।',
    },
    searchPlaceholder: {
      en: 'Search Miniket, Red Fiber, Dinajpur...',
      bn: 'মিনিকেট, লাল চাল, দিনাজপুর খুঁজুন...',
    },
    categories: {
      all: { en: 'All Products', bn: 'সব চাল' },
      miniket: { en: 'Miniket Rice', bn: 'মিনিকেট চাল' },
      nazirshail: { en: 'Nazirshail Rice', bn: 'নাজিরশাইল চাল' },
      basmati: { en: 'Basmati Rice', bn: 'বাসমতি চাল' },
      fiber: { en: 'Brown / Fiber Rice', bn: 'ব্রাউন ও ফাইবার চাল' },
      black: { en: 'Black Rice', bn: 'ব্ল্যাক রাইস' },
      aromatic: { en: 'Aromatic & Polao', bn: 'সুগন্ধি ও পোলাও' },
      katari: { en: 'Katari / Kataribhog', bn: 'কাটারিভোগ' },
      chinigura: { en: 'Chinigura Rice', bn: 'চিনিগুঁড়া চাল' },
      specialty: { en: 'Specialty Rice', bn: 'স্পেশাল চাল' },
      khud: { en: 'Khud (Broken) Rice', bn: 'খুদ চাল' },
    } as Record<RiceCategory, { en: string; bn: string }>,
    sortLabel: { en: 'Sort', bn: 'সাজান' },
    sortOptions: {
      featured: { en: 'Featured', bn: 'জনপ্রিয়' },
      'price-asc': { en: 'Price: Low to High', bn: 'কম দাম থেকে বেশি' },
      'fiber-desc': { en: 'Highest Fiber', bn: 'সর্বোচ্চ ফাইবার' },
    } as Record<SortOption, { en: string; bn: string }>,
    perKg: { en: '/kg', bn: '/কেজি' },
    saveLabel: { en: 'Save', bn: 'সাশ্রয়' },
    addToBag: { en: 'Add to Bag', bn: 'ব্যাগে যোগ করুন' },
    added: { en: 'Added to Bag', bn: 'যোগ হয়েছে' },
    viewDetails: { en: 'Cooking & Origin', bn: 'রান্নার তথ্য ও উৎস' },
    emptyTitle: { en: 'No rice varieties match your search.', bn: 'আপনার খোঁজার সাথে কোনো চাল মেলেনি।' },
    emptyDesc: {
      en: 'Try clearing your search or switching back to all rice varieties.',
      bn: 'খোঁজা মুছে ফেলুন অথবা সব চাল ক্যাটাগরিতে ফিরে যান।',
    },
    resetFilters: { en: 'Reset Filters', bn: 'ফিল্টার রিসেট করুন' },
  },
  detail: {
    origin: { en: 'Origin', bn: 'উৎস' },
    harvest: { en: 'Harvest', bn: 'ফসল' },
    grainType: { en: 'Grain Profile', bn: 'দানার ধরন' },
    fiber: { en: 'Fiber Retention', bn: 'ফাইবার মাত্রা' },
    cookingGuide: { en: 'Kitchen & Cooking Guide', bn: 'রান্নার নির্দেশিকা' },
    waterRatio: { en: 'Water Ratio', bn: 'পানির অনুপাত' },
    soakTime: { en: 'Soaking', bn: 'ভিজানো' },
    cookTime: { en: 'Cook Time', bn: 'রান্নার সময়' },
    bestFor: { en: 'Best Paired With', bn: 'যার সাথে মানানসই' },
    selectPack: { en: 'Select Sack Size', bn: 'বস্তার ওজন বেছে নিন' },
    quantity: { en: 'Quantity', bn: 'পরিমাণ' },
    bulkSavings: { en: 'Bulk savings vs 5kg pack', bn: '৫ কেজির তুলনায় সাশ্রয়' },
  },
  calculator: {
    eyebrow: { en: 'Monthly Refill Planner', bn: 'মাসিক চাল পরিকল্পনাকারী' },
    heading: {
      en: 'Estimate your household rice for the month.',
      bn: 'আপনার পরিবারের মাসিক চালের হিসাব করুন।',
    },
    subheading: {
      en: 'Tell us how many people dine at home and your preferred grain balance—we will suggest the exact sack combination with bulk savings.',
      bn: 'পরিবারের সদস্য সংখ্যা ও খাবারের ধরন বেছে নিন—আমরা সঠিক বস্তার সমন্বয় ও সাশ্রয়ী হিসাব তৈরি করে দেব।',
    },
    familySize: { en: 'Family Members', bn: 'পরিবারের সদস্য' },
    people: { en: 'people', bn: 'জন' },
    mealsPerDay: { en: 'Rice Meals per Day', bn: 'দৈনিক ভাতের বেলা' },
    meals: { en: 'meals', bn: 'বেলা' },
    mixPreference: { en: 'Household Grain Mix', bn: 'চালের ধরন' },
    mixOptions: {
      daily: {
        label: { en: 'Daily Staple (Miniket)', bn: 'প্রতিদিনের চাল (মিনিকেট)' },
        desc: { en: '100% Naogaon Premium Miniket', bn: '১০০% নওগাঁ প্রিমিয়াম মিনিকেট' },
      },
      fiber: {
        label: { en: 'Health & Fiber (Red Rice)', bn: 'স্বাস্থ্য ও ফাইবার (লাল চাল)' },
        desc: { en: '100% Amon Full Fiber Red Rice', bn: '১০০% আমন ফুল ফাইবার লাল চাল' },
      },
      balanced: {
        label: { en: 'Balanced Family Split', bn: 'সুষম পারিবারিক সমন্বয়' },
        desc: { en: 'Daily Miniket + Amon Red + Chinigura', bn: 'মিনিকেট + আমন লাল চাল + চিনিগুঁড়া' },
      },
    },
    cadenceLabel: { en: 'Refill Preference', bn: 'রিফিল সময়সূচী' },
    cadences: {
      'one-time': { en: 'One-Time Order', bn: 'এককালীন অর্ডার' },
      monthly: { en: 'Every 30 Days', bn: 'প্রতি ৩০ দিন পর' },
      '45-days': { en: 'Every 45 Days', bn: 'প্রতি ৪৫ দিন পর' },
    } as Record<RefillCadence, { en: string; bn: string }>,
    estimatedMonthly: { en: 'Estimated Monthly Need', bn: 'আনুমানিক মাসিক প্রয়োজন' },
    recommendedBundle: { en: 'Recommended Sack Bundle', bn: 'প্রস্তাবিত বস্তার তালিকা' },
    bundleTotal: { en: 'Monthly Bundle Total', bn: 'মাসিক মোট মূল্য' },
    bulkSaved: { en: 'Bulk savings vs 5kg rate', bn: '৫ কেজি দরের চেয়ে সাশ্রয়' },
    addPlanCta: { en: 'Add Monthly Plan to Bag', bn: 'মাসিক প্ল্যান ব্যাগে যোগ করুন' },
    planAdded: { en: 'Monthly plan added to your bag', bn: 'মাসিক প্ল্যান ব্যাগে যোগ হয়েছে' },
  },
  sourcing: {
    eyebrow: { en: 'Direct From Northern Mills', bn: 'উত্তরাঞ্চলের মিল থেকে সরাসরি' },
    heading: {
      en: 'Honest grain, zero middlemen.',
      bn: 'খাঁটি চাল, কোনো মধ্যস্বত্বভোগী ছাড়া।',
    },
    steps: [
      {
        index: '01',
        title: { en: 'Single-District Paddy Selection', bn: 'একক জেলা থেকে ধান বাছাই' },
        desc: {
          en: 'We source winter Amon from Dinajpur, aged Miniket from Naogaon, and Najirshail from Sherpur—never blending old and new crops in the same sack.',
          bn: 'দিনাজপুরের আমন, নওগাঁর পুরাতন মিনিকেট এবং শেরপুরের নাজিরশাইল—একই বস্তায় কখনো নতুন ও পুরাতন চাল মেশানো হয় না।',
        },
      },
      {
        index: '02',
        title: { en: 'Small-Batch Chemical-Free Milling', bn: 'কেমিক্যালমুক্ত ছোট ব্যাচ মিলিং' },
        desc: {
          en: 'Each week we hull fresh batches without brightening agents or artificial polish, preserving the red bran fiber and authentic cooked aroma.',
          bn: 'প্রতি সপ্তাহে কৃত্রিম উজ্জ্বলতা বা পালিশ ছাড়াই তাজা চাল ছাঁটা হয়, যাতে প্রাকৃতিক ফাইবার ও ঘ্রাণ অক্ষত থাকে।',
        },
      },
      {
        index: '03',
        title: { en: 'Sealed Weight & Fast Dispatch', bn: 'সঠিক ওজন ও দ্রুত ডেলিভারি' },
        desc: {
          en: 'Digitally weighed 5kg, 10kg, and 25kg woven sacks delivered same-day inside Saidpur Pourashava, and via nationwide courier across Bangladesh.',
          bn: 'ডিজিটাল ওজনে সিল করা ৫, ১০ ও ২৫ কেজি বস্তা সৈয়দপুর পৌরসভায় একই দিনে হোম ডেলিভারি এবং সারাদেশে কুরিয়ারে পৌঁছে যায়।',
        },
      },
    ],
    testimonials: [
      {
        quote: {
          en: 'Switching my parents to Chalbari Amon Full Fiber cut their post-meal sugar spikes while still tasting soft and comforting every afternoon.',
          bn: 'বাবা-মায়ের জন্য চালবাড়ির আমন ফুল ফাইবার চাল নেওয়ার পর থেকে ভাত নরম ও সুস্বাদু থাকছে এবং সুগারও নিয়ন্ত্রণে আছে।',
        },
        author: { en: 'Dr. Farhana Rahman', bn: 'ডা. ফারহানা রহমান' },
        meta: { en: 'Dhanmondi, Dhaka · 25kg Monthly Buyer', bn: 'ধানমন্ডি, ঢাকা · মাসিক ২৫ কেজি ক্রেতা' },
      },
      {
        quote: {
          en: 'I used to spend half an hour comparing sacks across local stores. On Chalbari I pick 25kg Miniket and 5kg Chinigura and check out with bKash in under a minute.',
          bn: 'আগে বাজারে গিয়ে ভালো চাল খুঁজতে অনেক সময় লাগত। চালবাড়িতে ১ মিনিটের মধ্যে ২৫ কেজি মিনিকেট আর চিনিগুঁড়া অর্ডার করে ফেলি।',
        },
        author: { en: 'Tanvir Hossain', bn: 'তানভীর হোসেন' },
        meta: { en: 'Uttara Sector 7, Dhaka · 8 Completed Orders', bn: 'উত্তরা সেক্টর ৭, ঢাকা · ৮টি সফল অর্ডার' },
      },
    ],
  },
  cart: {
    title: { en: 'Your Pantry Bag', bn: 'আপনার ব্যাগ' },
    checkoutTitle: { en: 'Fast Checkout', bn: 'দ্রুত চেকআউট' },
    receiptTitle: { en: 'Order Confirmed', bn: 'অর্ডার নিশ্চিত হয়েছে' },
    emptyTitle: { en: 'Your bag is empty.', bn: 'আপনার ব্যাগ বর্তমানে খালি।' },
    emptyDesc: {
      en: 'Pick a 5kg, 10kg, or 25kg sack from our harvest catalog to get started.',
      bn: 'শুরু করতে চাল সম্ভার থেকে ৫, ১০ বা ২৫ কেজির বস্তা বেছে নিন।',
    },
    browseBtn: { en: 'Browse Catalog', bn: 'চাল দেখুন' },
    freeDeliveryUnlocked: {
      en: 'Free Saidpur Pourashava delivery unlocked on this order.',
      bn: 'এই অর্ডারে সৈয়দপুর পৌরসভায় ফ্রি হোম ডেলিভারি আনলক হয়েছে।',
    },
    freeDeliveryRemaining: {
      en: 'Add {amount} more for free Saidpur home delivery.',
      bn: 'সৈয়দপুর পৌরসভায় ফ্রি হোম ডেলিভারির জন্য আরও {amount} যোগ করুন।',
    },
    subtotal: { en: 'Subtotal', bn: 'মোট পণ্যের মূল্য' },
    delivery: { en: 'Delivery', bn: 'ডেলিভারি চার্জ' },
    free: { en: 'Free', bn: 'ফ্রি' },
    total: { en: 'Total Payable', bn: 'সর্বমোট প্রদেয়' },
    proceedCheckout: { en: 'Proceed to Checkout', bn: 'চেকআউটে যান' },
    backToBag: { en: 'Back to Bag', bn: 'ব্যাগে ফিরুন' },
    fullName: { en: 'Full Name', bn: 'আপনার নাম' },
    fullNamePlaceholder: { en: 'e.g. Mahmudul Hasan', bn: 'যেমন: মাহমুদুল হাসান' },
    phone: { en: 'Mobile Number (Bangladesh)', bn: 'মোবাইল নম্বর' },
    phonePlaceholder: { en: '017XXXXXXXX', bn: '017XXXXXXXX' },
    zoneLabel: { en: 'Delivery Zone', bn: 'ডেলিভারি এলাকা' },
    dhakaZone: { en: 'Saidpur Pourashava', bn: 'সৈয়দপুর পৌরসভা' },
    nationwideZone: { en: 'Nationwide Courier', bn: 'সারা বাংলাদেশ কুরিয়ার' },
    address: { en: 'Full Delivery Address', bn: 'বিস্তারিত ঠিকানা' },
    addressPlaceholder: {
      en: 'House, Road, Block / Area, Flat number',
      bn: 'বাসা, রোড, এলাকা ও ফ্ল্যাট নম্বর',
    },
    paymentMethod: { en: 'Payment Method', bn: 'পেমেন্ট মাধ্যম' },
    codLabel: { en: 'Cash on Delivery', bn: 'ক্যাশ অন ডেলিভারি' },
    codHint: { en: 'Pay in cash when your sacks arrive.', bn: 'চাল হাতে পেয়ে নগদ পরিশোধ করুন।' },
    walletGuide: {
      en: 'Send {amount} via {method} Payment to Merchant 01302-059685, then enter your sender number and TrxID below.',
      bn: '{method} অ্যাপ থেকে 01302-059685 মার্চেন্ট নম্বরে {amount} পেমেন্ট করে নিচে আপনার নম্বর ও TrxID দিন।',
    },
    senderNumber: { en: 'Your Wallet Number', bn: 'আপনার পেমেন্ট নম্বর' },
    trxId: { en: 'Transaction ID (TrxID)', bn: 'ট্রানজেকশন আইডি (TrxID)' },
    placeOrder: { en: 'Confirm Order', bn: 'অর্ডার নিশ্চিত করুন' },
    preparingNote: {
      en: 'Preparing your freshly milled sacks for dispatch.',
      bn: 'আপনার তাজা বস্তাগুলো ডেলিভারির জন্য প্রস্তুত করা হচ্ছে।',
    },
    copyId: { en: 'Copy Order ID', bn: 'অর্ডার আইডি কপি' },
    copied: { en: 'Copied', bn: 'কপি হয়েছে' },
    continueShopping: { en: 'Continue Shopping', bn: 'আরও কেনাকাটা করুন' },
    validation: {
      name: { en: 'Please enter your full name.', bn: 'অনুগ্রহ করে আপনার নাম লিখুন।' },
      phone: {
        en: 'Enter a valid 11-digit BD mobile number (01XXXXXXXXX).',
        bn: 'সঠিক ১১ সংখ্যার মোবাইল নম্বর দিন (01XXXXXXXXX)।',
      },
      address: { en: 'Please enter your complete delivery address.', bn: 'অনুগ্রহ করে পূর্ণ ঠিকানা লিখুন।' },
      wallet: {
        en: 'Enter the 11-digit bKash/Nagad wallet number you paid from.',
        bn: 'যে ১১ সংখ্যার নম্বর থেকে পেমেন্ট করেছেন তা দিন।',
      },
      trxId: {
        en: 'Enter the Transaction ID (at least 6 characters).',
        bn: 'সঠিক ট্রানজেকশন আইডি (কমপক্ষে ৬ অক্ষর) দিন।',
      },
    },
  },
  ordersDrawer: {
    title: { en: 'Your Recent Orders', bn: 'আপনার সাম্প্রতিক অর্ডার' },
    emptyTitle: { en: 'No orders placed yet.', bn: 'এখনো কোনো অর্ডার করা হয়নি।' },
    emptyDesc: {
      en: 'Confirmed orders placed from this browser will appear here for quick tracking and 1-click reordering.',
      bn: 'এই ব্রাউজার থেকে করা অর্ডারগুলো এখানে সংরক্ষিত থাকবে এবং ১ ক্লিকে পুনরায় অর্ডার করা যাবে।',
    },
    reorder: { en: 'Reorder All', bn: 'পুনরায় অর্ডার' },
    reordered: { en: 'Order items added to your bag', bn: 'আগের অর্ডারের চাল ব্যাগে যোগ হয়েছে' },
  },
  footer: {
    tagline: {
      en: 'Farm-direct Bangladeshi rice pantry. Single-origin milling from Dinajpur, Naogaon, and Sherpur.',
      bn: 'সরাসরি মিল থেকে খাঁটি দেশি চাল। দিনাজপুর, নওগাঁ ও শেরপুরের একক উৎসের সংগ্রহ।',
    },
    hours: { en: 'Daily Dispatch: 8:00 AM – 9:00 PM', bn: 'প্রতিদিন ডেলিভারি: সকাল ৮টা – রাত ৯টা' },
    support: { en: 'Order Hotline & WhatsApp: 01302-059685', bn: 'অর্ডার হটলাইন ও হোয়াটসঅ্যাপ: ০১৩০২-০৫৯৬৮৫' },
    copyright: {
      en: '© 2026 Chal Bari BD. All rights reserved.',
      bn: '© ২০২৬ চাল বাড়ি বিডি। সর্বস্বত্ব সংরক্ষিত।',
    },
  },
};
