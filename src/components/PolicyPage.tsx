import { Lang } from '../types';

type PolicyType = 'delivery-info' | 'return-policy' | 'privacy' | 'terms';

interface PolicyPageProps {
  lang: Lang;
  type: PolicyType;
}

const POLICY_CONTENT: Record<
  PolicyType,
  {
    title: { en: string; bn: string };
    sections: { heading: { en: string; bn: string }; body: { en: string; bn: string } }[];
  }
> = {
  'delivery-info': {
    title: { en: 'Delivery Information', bn: 'ডেলিভারি তথ্য' },
    sections: [
      {
        heading: { en: 'Dhaka City Delivery', bn: 'ঢাকা শহরের ভেতরে ডেলিভারি' },
        body: {
          en: 'Orders placed before 3:00 PM are dispatched the same day (within 24 hours). Delivery charge is ৳60, and orders of ৳2,500 or above qualify for free Dhaka delivery.',
          bn: 'বিকেল ৩টার আগে করা অর্ডার সাধারণত একই দিনে (২৪ ঘণ্টার মধ্যে) ডেলিভারি করা হয়। ডেলিভারি চার্জ ৳৬০ এবং ৳২,৫০০+ অর্ডারে ঢাকায় ডেলিভারি সম্পূর্ণ ফ্রি।',
        },
      },
      {
        heading: { en: 'Nationwide Courier', bn: 'ঢাকার বাইরে ও সারাদেশে ডেলিভারি' },
        body: {
          en: 'Outside Dhaka, sealed sacks are dispatched via trusted courier partners within 48 hours. Standard nationwide delivery charge is ৳130.',
          bn: 'ঢাকার বাইরে ৪৮ ঘণ্টার মধ্যে নির্ধারিত কুরিয়ার সার্ভিসের মাধ্যমে সিল করা বস্তা পৌঁছে দেওয়া হয়। ডেলিভারি চার্জ ৳১৩০।',
        },
      },
    ],
  },
  'return-policy': {
    title: { en: 'Return & Refund Policy', bn: 'রিটার্ন ও রিফান্ড নীতি' },
    sections: [
      {
        heading: { en: 'Inspection on Delivery', bn: 'ডেলিভারির সময় যাচাই' },
        body: {
          en: 'Please inspect the sack seal and weight at delivery. If a bag is torn, damp, or different from what you ordered, you may decline it immediately at no cost.',
          bn: 'পণ্য গ্রহণের সময় বস্তার সিল ও ওজন যাচাই করে নিন। বস্তা ছেঁড়া, ভেজা বা ভুল পণ্য হলে ডেলিভারি রাইডারের কাছেই তাৎক্ষণিক ফেরত দিতে পারবেন।',
        },
      },
      {
        heading: { en: 'Post-Delivery Support', bn: 'ডেলিভারি-পরবর্তী সহায়তা' },
        body: {
          en: 'For unopened sacks with quality concerns reported within 48 hours of delivery, contact our hotline with your Order ID for replacement or refund processing.',
          bn: 'ডেলিভারির ৪৮ ঘণ্টার মধ্যে না খোলা বস্তায় কোনো মানগত সমস্যা দেখা দিলে অর্ডার আইডিসহ হটলাইনে যোগাযোগ করলে পরিবর্তন বা রিফান্ড করা হবে।',
        },
      },
    ],
  },
  privacy: {
    title: { en: 'Privacy Policy', bn: 'গোপনীয়তা নীতি' },
    sections: [
      {
        heading: { en: 'Information We Collect', bn: 'সংগ্রহকৃত তথ্য' },
        body: {
          en: 'We collect only the name, phone number, delivery address, and order details required to fulfill your rice order and provide delivery updates.',
          bn: 'অর্ডার সম্পন্ন করা ও ডেলিভারি আপডেট দেওয়ার জন্য কেবল আপনার নাম, মোবাইল নম্বর, ঠিকানা ও অর্ডারের তথ্য ব্যবহার করা হয়।',
        },
      },
      {
        heading: { en: 'Data Protection', bn: 'তথ্যের সুরক্ষা' },
        body: {
          en: 'Customer contact details are never sold or shared with third-party marketers. Unauthenticated visitors cannot view personal order or address records.',
          bn: 'গ্রাহকের ব্যক্তিগত তথ্য কখনো তৃতীয় পক্ষের সাথে বিনিময় বা বিক্রি করা হয় না। সাইন-ইন ছাড়া কোনো ব্যক্তিগত অর্ডার বা ঠিকানা দেখা যায় না।',
        },
      },
    ],
  },
  terms: {
    title: { en: 'Terms & Conditions', bn: 'শর্তাবলি' },
    sections: [
      {
        heading: { en: 'Pricing & Availability', bn: 'মূল্য ও প্রাপ্যতা' },
        body: {
          en: 'Listed prices are per pack in Bangladeshi Taka (BDT) and reflect current mill rates. Stock availability is updated regularly.',
          bn: 'প্রদর্শিত মূল্য বাংলাদেশি টাকায় (BDT) প্যাকপ্রতি নির্ধারিত এবং বর্তমান মিল দর অনুযায়ী হালনাগাদ করা হয়।',
        },
      },
      {
        heading: { en: 'Payments', bn: 'পেমেন্ট ব্যবস্থা' },
        body: {
          en: 'We accept Cash on Delivery, bKash, and Nagad. For mobile wallet payments, please provide an accurate sender number and transaction ID.',
          bn: 'ক্যাশ অন ডেলিভারি, বিকাশ ও নগদের মাধ্যমে পেমেন্ট গ্রহণ করা হয়। ডিজিটাল পেমেন্টের ক্ষেত্রে সঠিক নম্বর ও TrxID প্রদান করুন।',
        },
      },
    ],
  },
};

export function PolicyPage({ lang, type }: PolicyPageProps) {
  const doc = POLICY_CONTENT[type];

  return (
    <div className="py-10 sm:py-16">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        <h1 className="font-serif text-3xl font-semibold tracking-tight text-[#1E1916]">
          {doc.title[lang]}
        </h1>

        <div className="space-y-4">
          {doc.sections.map((sec, idx) => (
            <section
              key={idx}
              className="bg-white rounded-xl border border-[#E5DDD0] p-6 space-y-2"
            >
              <h2 className="text-base font-semibold text-[#1E1916]">{sec.heading[lang]}</h2>
              <p className="text-sm leading-relaxed text-[#655A52]">{sec.body[lang]}</p>
            </section>
          ))}
        </div>
      </div>
    </div>
  );
}
