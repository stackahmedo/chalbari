import { ArrowRight, CheckCircle2, MapPin, Scale, ShieldCheck, Truck } from 'lucide-react';
import { AppRoute, Lang } from '../types';

interface WhyChalbariPageProps {
  lang: Lang;
  onNavigate: (route: AppRoute) => void;
}

export function WhyChalbariPage({ lang, onNavigate }: WhyChalbariPageProps) {
  const pillars = [
    {
      icon: Truck,
      title: {
        en: 'Direct-From-Mill Sourcing',
        bn: 'সরাসরি মিল থেকে সংগ্রহ',
      },
      desc: {
        en: 'We procure rice directly from partner mills in northern and central growing belts—eliminating multi-layer wholesale markups and unnecessary storage delays.',
        bn: 'উত্তরাঞ্চল ও দেশের প্রধান ধান উৎপাদন এলাকার মিল থেকে সরাসরি চাল সংগ্রহ করা হয়, যাতে মধ্যস্বত্বভোগীর বাড়তি খরচ ও গুদামজাতকরণ কমে।',
      },
    },
    {
      icon: ShieldCheck,
      title: {
        en: 'Authentic Bangladeshi Rice',
        bn: 'খাঁটি দেশি চালের নিশ্চয়তা',
      },
      desc: {
        en: 'Single-variety sacks packed cleanly without artificial essence, chalk dust, or chemical brightening agents—keeping natural grain aroma and cooking behavior intact.',
        bn: 'কৃত্রিম ঘ্রাণ, মোম বা পালিশ ছাড়াই একক জাতের চাল পরিষ্কারভাবে বস্তাবন্দি করা হয়, যাতে চালের স্বাভাবিক স্বাদ ও ঘ্রাণ অক্ষত থাকে।',
      },
    },
    {
      icon: CheckCircle2,
      title: {
        en: 'Quality & Selection Process',
        bn: 'মান যাচাই ও বাছাই প্রক্রিয়া',
      },
      desc: {
        en: 'Every incoming batch is checked for moisture, broken-grain ratio, uniform grain length, and cooking consistency before it is listed in the storefront.',
        bn: 'প্রতিটি ব্যাচ তালিকায় যুক্ত করার আগে আর্দ্রতা, ভাঙা দানার হার, দানার সামঞ্জস্য ও রান্নার মান যাচাই করা হয়।',
      },
    },
    {
      icon: MapPin,
      title: {
        en: 'Regional Rice Varieties',
        bn: 'আঞ্চলিক ঐতিহ্যবাহী জাতসমূহ',
      },
      desc: {
        en: 'From Naogaon Miniket and Dinajpur Chinigura & Kataribhog to Sherpur Nazirshail and Bogura Katari—each region’s signature harvest is clearly labeled.',
        bn: 'নওগাঁর মিনিকেট, দিনাজপুরের চিনিগুঁড়া ও কাটারিভোগ, শেরপুরের নাজিরশাইল ও বগুড়ার কাটারি—প্রতিটি অঞ্চলের পরিচিত জাত স্পষ্টভাবে উল্লেখ থাকে।',
      },
    },
    {
      icon: Scale,
      title: {
        en: 'Transparent Per-Kg Pricing',
        bn: 'স্বচ্ছ প্রতি কেজি মূল্য',
      },
      desc: {
        en: 'Every product card shows the exact sack price alongside the calculated per-kg rate, so comparing 1 kg, 5 kg, 10 kg, and 25 kg options takes seconds.',
        bn: 'প্রতিটি কার্ডে প্যাকের মোট দামের পাশাপাশি প্রতি কেজির হিসাব স্পষ্টভাবে দেখানো হয়, যাতে সহজেই তুলনা করে সিদ্ধান্ত নেওয়া যায়।',
      },
    },
    {
      icon: Truck,
      title: {
        en: 'Delivery & Customer Commitments',
        bn: 'ডেলিভারি ও গ্রাহক প্রতিশ্রুতি',
      },
      desc: {
        en: 'Accurate digital sack weights, clear order-status tracking, and responsive support for Dhaka and nationwide courier deliveries.',
        bn: 'সঠিক ওজনে সিল করা বস্তা, অর্ডারের অবস্থা ট্র্যাকিং এবং ঢাকা ও সারাদেশে নির্ভরযোগ্য ডেলিভারি সহায়তা।',
      },
    },
  ];

  const regions = [
    {
      name: { en: 'Dinajpur & Thakurgaon', bn: 'দিনাজপুর ও ঠাকুরগাঁও' },
      varieties: {
        en: 'Chinigura, Kataribhog, Unpolished Amon Red Rice',
        bn: 'চিনিগুঁড়া, কাটারিভোগ ও আনপলিশড আমন লাল চাল',
      },
    },
    {
      name: { en: 'Naogaon & Bogura', bn: 'নওগাঁ ও বগুড়া' },
      varieties: {
        en: 'Aged Miniket, Katari Atop, Jirashail',
        bn: 'পুরাতন মিনিকেট, বগুড়া কাটারি আতপ ও জিরাশাইল',
      },
    },
    {
      name: { en: 'Sherpur & Mymensingh', bn: 'শেরপুর ও ময়মনসিংহ' },
      varieties: {
        en: 'Nazirshail, Tulshimala, Paijam',
        bn: 'নাজিরশাইল, তুলশীমালা ও পাইজাম',
      },
    },
  ];

  return (
    <div className="py-10 sm:py-16">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        {/* Header */}
        <div className="max-w-2xl space-y-3">
          <p className="text-xs font-semibold text-[#137333] uppercase tracking-wider">
            {lang === 'en' ? 'Why Chalbari' : 'কেন চালবাড়ি'}
          </p>
          <h1 className="font-serif text-3xl sm:text-4xl font-semibold tracking-tight text-[#202124]">
            {lang === 'en'
              ? 'Honest Bangladeshi rice, sourced directly and priced transparently.'
              : 'সরাসরি মিল থেকে খাঁটি দেশি চাল, স্বচ্ছ দামে ও সঠিক ওজনে।'}
          </h1>
          <p className="text-sm sm:text-base leading-relaxed text-[#5F6368]">
            {lang === 'en'
              ? 'Chalbari exists to make buying everyday and occasion rice straightforward: verified origins, clear cooking notes, and honest per-kg pricing.'
              : 'চালবাড়ির লক্ষ্য হলো প্রতিদিনের ও উৎসবের চাল কেনা সহজ ও নির্ভরযোগ্য করা—পরিচিত উৎস, রান্নার স্পষ্ট তথ্য এবং প্রতি কেজির স্বচ্ছ মূল্য।'}
          </p>
        </div>

        {/* 6 Pillars */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {pillars.map((item, idx) => {
            const Icon = item.icon;
            return (
              <div
                key={idx}
                className="bg-white rounded-xl border border-[#DADCE0] p-6 space-y-3"
              >
                <div className="w-10 h-10 rounded-lg bg-[#F8F9FA] border border-[#DADCE0] flex items-center justify-center text-[#137333]">
                  <Icon className="w-5 h-5" strokeWidth={1.6} aria-hidden="true" />
                </div>
                <h2 className="text-base font-semibold text-[#202124]">{item.title[lang]}</h2>
                <p className="text-sm leading-relaxed text-[#5F6368]">{item.desc[lang]}</p>
              </div>
            );
          })}
        </div>

        {/* Regional Varieties */}
        <div className="bg-white rounded-2xl border border-[#DADCE0] p-6 sm:p-8 space-y-5">
          <div className="max-w-xl">
            <h2 className="font-serif text-2xl font-semibold text-[#202124]">
              {lang === 'en' ? 'Regional Harvest Map' : 'অঞ্চলভিত্তিক চালের সংগ্রহ'}
            </h2>
            <p className="mt-1.5 text-sm text-[#5F6368]">
              {lang === 'en'
                ? 'We label each rice variety by its growing region and milling style.'
                : 'প্রতিটি চালের জাত তার উৎপাদন অঞ্চল ও ছাঁটার ধরন অনুযায়ী তালিকাভুক্ত করা হয়।'}
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {regions.map((reg, idx) => (
              <div
                key={idx}
                className="p-4 rounded-xl bg-[#F8F9FA] border border-[#DADCE0] space-y-1.5"
              >
                <p className="text-sm font-semibold text-[#202124]">{reg.name[lang]}</p>
                <p className="text-xs leading-relaxed text-[#5F6368]">{reg.varieties[lang]}</p>
              </div>
            ))}
          </div>
        </div>

        {/* CTA */}
        <div className="flex flex-wrap items-center justify-between gap-4 bg-[#F8F9FA] rounded-2xl border border-[#DADCE0] p-6 sm:p-8">
          <div>
            <h2 className="font-serif text-xl sm:text-2xl font-semibold text-[#202124]">
              {lang === 'en'
                ? 'Ready to compare packs and per-kg prices?'
                : 'সকল চাল ও প্রতি কেজির দাম দেখে নিতে চান?'}
            </h2>
            <p className="mt-1 text-sm text-[#5F6368]">
              {lang === 'en'
                ? 'Browse all varieties with transparent 1 kg to 25 kg pack options.'
                : '১ কেজি থেকে ২৫ কেজি পর্যন্ত প্যাক অনুযায়ী দাম ও রান্নার তথ্য দেখুন।'}
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate({ page: 'shop' })}
            className="inline-flex items-center gap-2 px-5 py-3 rounded-lg bg-[#137333] hover:bg-[#0D652D] text-[#F8F9FA] text-sm font-semibold cursor-pointer"
          >
            <span>{lang === 'en' ? 'Browse All Rice' : 'সকল চাল দেখুন'}</span>
            <ArrowRight className="w-4 h-4" strokeWidth={1.6} aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
}
