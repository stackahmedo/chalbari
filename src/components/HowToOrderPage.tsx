import { ArrowRight, CheckCircle2, CreditCard, PackageCheck, ShoppingBag, Truck } from 'lucide-react';
import { AppRoute, Lang } from '../types';

interface HowToOrderPageProps {
  lang: Lang;
  onNavigate: (route: AppRoute) => void;
}

export function HowToOrderPage({ lang, onNavigate }: HowToOrderPageProps) {
  const steps = [
    {
      num: lang === 'en' ? '01' : '০১',
      icon: ShoppingBag,
      title: lang === 'en' ? 'Choose Your Rice & Sack Size' : 'চাল ও বস্তার ওজন বেছে নিন',
      desc:
        lang === 'en'
          ? 'Browse All Products and select your preferred variety—Miniket, Amon Fiber, Chinigura, or Nazirshail—in 5kg, 10kg, or 25kg packs.'
          : 'সকল পণ্য থেকে আপনার পছন্দের চাল—মিনিকেট, আমন লাল চাল, চিনিগুঁড়া বা নাজিরশাইল—এবং ৫, ১০ বা ২৫ কেজি বস্তা নির্বাচন করুন।',
    },
    {
      num: lang === 'en' ? '02' : '০২',
      icon: PackageCheck,
      title: lang === 'en' ? 'Add to Bag & Review' : 'ব্যাগে যোগ করুন ও যাচাই করুন',
      desc:
        lang === 'en'
          ? 'Open the shopping bag icon at the top right to review quantities, check transparent per-kg pricing, and apply any promo code at checkout.'
          : 'উপরের ডানদিকের ব্যাগ আইকনে ক্লিক করে পরিমাণ ও প্রতি কেজির স্বচ্ছ দাম দেখে নিন এবং চেকআউটে প্রোমো কোড ব্যবহার করুন।',
    },
    {
      num: lang === 'en' ? '03' : '০৩',
      icon: CreditCard,
      title: lang === 'en' ? 'Select Delivery & Payment' : 'ঠিকানা ও পেমেন্ট মাধ্যম দিন',
      desc:
        lang === 'en'
          ? 'Enter your name, 11-digit mobile number, and delivery address. Pay via Cash on Delivery, bKash, or Nagad (Merchant: 01302-059685).'
          : 'আপনার নাম, ১১ সংখ্যার মোবাইল নম্বর ও ঠিকানা দিন। ক্যাশ অন ডেলিভারি, বিকাশ বা নগদ (মার্চেন্ট: ০১৩০২-০৫৯৬৮৫) এর মাধ্যমে পেমেন্ট করুন।',
    },
    {
      num: lang === 'en' ? '04' : '০৪',
      icon: Truck,
      title: lang === 'en' ? 'Fast Dispatch & Order Tracking' : 'দ্রুত ডেলিভারি ও অর্ডার ট্র্যাক',
      desc:
        lang === 'en'
          ? 'Inside Dhaka orders dispatch within 24 hours (free on orders ৳2,500+). Nationwide courier arrives within 48 hours. Track status anytime with your Order ID.'
          : 'ঢাকার ভেতরে ২৪ ঘণ্টায় ডেলিভারি (৳২,৫০০+ অর্ডারে ফ্রি) এবং সারাদেশে ৪৮ ঘণ্টার মধ্যে পৌঁছে যাবে। অর্ডার আইডি দিয়ে যেকোনো সময় অবস্থা জানতে পারবেন।',
    },
  ];

  return (
    <section className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
      <div className="max-w-2xl">
        <p className="text-xs font-semibold uppercase tracking-wider text-[#257D4C]">
          {lang === 'en' ? 'Simple Ordering Guide' : 'সহজ অর্ডার নির্দেশিকা'}
        </p>
        <h1 className="mt-2 font-serif text-3xl sm:text-4xl font-semibold text-[#12261B] tracking-tight">
          {lang === 'en' ? 'How to Order from Chal Bari' : 'চালবাড়ি থেকে অর্ডার করার নিয়ম'}
        </h1>
        <p className="mt-3 text-sm sm:text-base text-[#4A6355] leading-relaxed">
          {lang === 'en'
            ? 'Order freshly milled Bangladeshi rice in four simple steps—no account required, with flexible payment and fast doorstep delivery.'
            : 'মাত্র চারটি সহজ ধাপে সরাসরি মিল থেকে তাজা দেশি চাল অর্ডার করুন—সহজ পেমেন্ট ও দ্রুত হোম ডেলিভারির সুবিধাসহ।'}
        </p>
      </div>

      <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-5">
        {steps.map((step) => {
          const Icon = step.icon;
          return (
            <div
              key={step.num}
              className="rounded-xl border border-[#CCE5D4] bg-white p-6 flex flex-col gap-3"
            >
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center justify-center w-10 h-10 rounded-lg bg-[#E6F4EA] text-[#257D4C]">
                  <Icon className="w-5 h-5" aria-hidden="true" />
                </span>
                <span className="text-xs font-semibold text-[#4A6355] tabular-nums">
                  {lang === 'en' ? `STEP ${step.num}` : `ধাপ ${step.num}`}
                </span>
              </div>
              <h2 className="text-lg font-semibold text-[#12261B]">{step.title}</h2>
              <p className="text-sm text-[#4A6355] leading-relaxed">{step.desc}</p>
            </div>
          );
        })}
      </div>

      <div className="mt-8 rounded-xl border border-[#CCE5D4] bg-white p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <CheckCircle2 className="w-5 h-5 text-[#257D4C] shrink-0 mt-0.5" aria-hidden="true" />
          <div>
            <p className="text-sm font-semibold text-[#12261B]">
              {lang === 'en'
                ? 'Prefer ordering by phone or WhatsApp?'
                : 'ফোন বা হোয়াটসঅ্যাপে অর্ডার করতে চান?'}
            </p>
            <p className="text-xs sm:text-sm text-[#4A6355] mt-0.5 tabular-nums">
              {lang === 'en'
                ? 'Call or message 01302-059685 daily from 8:00 AM – 9:00 PM.'
                : 'প্রতিদিন সকাল ৮টা – রাত ৯টা পর্যন্ত ০১৩০২-০৫৯৬৮৫ নম্বরে কল বা মেসেজ করুন।'}
            </p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => onNavigate({ page: 'shop' })}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#257D4C] hover:bg-[#1D663D] text-white text-sm font-medium transition-colors cursor-pointer"
          >
            <span>{lang === 'en' ? 'Browse All Products' : 'সকল পণ্য দেখুন'}</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => onNavigate({ page: 'track' })}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-[#CCE5D4] bg-[#F3FAF5] hover:bg-[#E6F4EA] text-[#12261B] text-sm font-medium transition-colors cursor-pointer"
          >
            <span>{lang === 'en' ? 'Track an Order' : 'অর্ডার ট্র্যাক করুন'}</span>
          </button>
        </div>
      </div>
    </section>
  );
}
