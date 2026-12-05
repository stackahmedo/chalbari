import { FormEvent, useState } from 'react';
import { CheckCircle2, Clock, MapPin, MessageCircle, Phone } from 'lucide-react';
import { AppRoute, Lang } from '../types';

interface ContactPageProps {
  lang: Lang;
  onNavigate: (route: AppRoute) => void;
}

export function ContactPage({ lang, onNavigate }: ContactPageProps) {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [message, setMessage] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !phone.trim() || !message.trim()) return;
    setSubmitted(true);
    setName('');
    setPhone('');
    setMessage('');
  };

  return (
    <section className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
      <div className="max-w-2xl">
        <p className="text-xs font-semibold uppercase tracking-wider text-[#257D4C]">
          {lang === 'en' ? 'Customer Support' : 'গ্রাহক সহায়তা'}
        </p>
        <h1 className="mt-2 font-serif text-3xl sm:text-4xl font-semibold text-[#12261B] tracking-tight">
          {lang === 'en' ? 'Contact Chal Bari' : 'চালবাড়ির সাথে যোগাযোগ'}
        </h1>
        <p className="mt-3 text-sm sm:text-base text-[#4A6355] leading-relaxed">
          {lang === 'en'
            ? 'Questions about rice varieties, delivery schedules, or bulk orders? Reach our Dhaka dispatch team directly.'
            : 'চালের ধরন, ডেলিভারি সময় বা পাইকারি অর্ডার সম্পর্কে যেকোনো প্রশ্নের জন্য সরাসরি আমাদের সাথে যোগাযোগ করুন।'}
        </p>
      </div>

      <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 space-y-4">
          <div className="rounded-xl border border-[#CCE5D4] bg-white p-5 flex items-start gap-3.5">
            <span className="inline-flex items-center justify-center w-10 h-10 rounded-lg bg-[#E6F4EA] text-[#257D4C] shrink-0">
              <Phone className="w-5 h-5" aria-hidden="true" />
            </span>
            <div>
              <h2 className="text-sm font-semibold text-[#12261B]">
                {lang === 'en' ? 'Order Hotline & WhatsApp' : 'অর্ডার হটলাইন ও হোয়াটসঅ্যাপ'}
              </h2>
              <a
                href="tel:+8801302059685"
                className="mt-1 inline-block text-base font-semibold text-[#257D4C] hover:underline tabular-nums"
              >
                {lang === 'en' ? '01302-059685' : '০১৩০২-০৫৯৬৮৫'}
              </a>
              <p className="mt-1 text-xs text-[#4A6355]">
                {lang === 'en'
                  ? 'Direct call or WhatsApp for quick orders and order status.'
                  : 'দ্রুত অর্ডার ও ডেলিভারি তথ্যের জন্য সরাসরি কল বা হোয়াটসঅ্যাপ করুন।'}
              </p>
            </div>
          </div>

          <div className="rounded-xl border border-[#CCE5D4] bg-white p-5 flex items-start gap-3.5">
            <span className="inline-flex items-center justify-center w-10 h-10 rounded-lg bg-[#E6F4EA] text-[#257D4C] shrink-0">
              <Clock className="w-5 h-5" aria-hidden="true" />
            </span>
            <div>
              <h2 className="text-sm font-semibold text-[#12261B]">
                {lang === 'en' ? 'Daily Dispatch Hours' : 'দৈনিক ডেলিভারি সময়'}
              </h2>
              <p className="mt-1 text-sm text-[#12261B] font-medium">
                {lang === 'en' ? '8:00 AM – 9:00 PM (7 days a week)' : 'সকাল ৮টা – রাত ৯টা (সপ্তাহে ৭ দিন)'}
              </p>
            </div>
          </div>

          <div className="rounded-xl border border-[#CCE5D4] bg-white p-5 flex items-start gap-3.5">
            <span className="inline-flex items-center justify-center w-10 h-10 rounded-lg bg-[#E6F4EA] text-[#257D4C] shrink-0">
              <MapPin className="w-5 h-5" aria-hidden="true" />
            </span>
            <div>
              <h2 className="text-sm font-semibold text-[#12261B]">
                {lang === 'en' ? 'Sourcing & Dispatch' : 'উৎস ও ডেলিভারি নেটওয়ার্ক'}
              </h2>
              <p className="mt-1 text-sm text-[#4A6355] leading-relaxed">
                {lang === 'en'
                  ? 'Direct mills in Dinajpur, Naogaon & Sherpur · Same-day Dhaka dispatch and 48h nationwide courier.'
                  : 'দিনাজপুর, নওগাঁ ও শেরপুরের মিল থেকে সরাসরি সংগ্রহ · ঢাকায় একই দিনে ও সারাদেশে ৪৮ ঘণ্টায় ডেলিভারি।'}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2.5 pt-1">
            <button
              type="button"
              onClick={() => onNavigate({ page: 'wholesale' })}
              className="px-4 py-2 rounded-lg border border-[#CCE5D4] bg-white hover:bg-[#E6F4EA] text-sm font-medium text-[#12261B] transition-colors cursor-pointer"
            >
              {lang === 'en' ? 'Wholesale & Corporate' : 'পাইকারি ও কর্পোরেট'}
            </button>
            <button
              type="button"
              onClick={() => onNavigate({ page: 'how-to-order' })}
              className="px-4 py-2 rounded-lg border border-[#CCE5D4] bg-white hover:bg-[#E6F4EA] text-sm font-medium text-[#12261B] transition-colors cursor-pointer"
            >
              {lang === 'en' ? 'How to Order' : 'অর্ডার করার নিয়ম'}
            </button>
          </div>
        </div>

        <div className="lg:col-span-7">
          <div className="rounded-xl border border-[#CCE5D4] bg-white p-6">
            <div className="flex items-center gap-2 text-[#12261B]">
              <MessageCircle className="w-5 h-5 text-[#257D4C]" aria-hidden="true" />
              <h2 className="text-lg font-semibold">
                {lang === 'en' ? 'Send Us a Message' : 'আমাদের বার্তা পাঠান'}
              </h2>
            </div>

            {submitted ? (
              <div className="mt-5 rounded-lg border border-[#CCE5D4] bg-[#F3FAF5] p-5 flex items-start gap-3">
                <CheckCircle2 className="w-5 h-5 text-[#257D4C] shrink-0 mt-0.5" aria-hidden="true" />
                <div>
                  <p className="text-sm font-semibold text-[#12261B]">
                    {lang === 'en' ? 'Message received!' : 'আপনার বার্তা গ্রহণ করা হয়েছে!'}
                  </p>
                  <p className="mt-1 text-xs sm:text-sm text-[#4A6355]">
                    {lang === 'en'
                      ? 'Our support team will reach out to your phone number shortly.'
                      : 'আমাদের সহায়তা টিম খুব শীঘ্রই আপনার নম্বরে যোগাযোগ করবে।'}
                  </p>
                  <button
                    type="button"
                    onClick={() => setSubmitted(false)}
                    className="mt-3 text-xs font-semibold text-[#257D4C] underline underline-offset-4 cursor-pointer"
                  >
                    {lang === 'en' ? 'Send another message' : 'আরেকটি বার্তা পাঠান'}
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="mt-5 space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="contact-name" className="block text-xs font-medium text-[#12261B] mb-1.5">
                      {lang === 'en' ? 'Your Name' : 'আপনার নাম'}
                    </label>
                    <input
                      id="contact-name"
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder={lang === 'en' ? 'e.g. Mahmudul Hasan' : 'যেমন: মাহমুদুল হাসান'}
                      className="w-full px-3.5 py-2.5 rounded-lg border border-[#CCE5D4] bg-[#F3FAF5]/50 text-sm text-[#12261B] focus:outline-none focus:ring-2 focus:ring-[#257D4C]"
                    />
                  </div>
                  <div>
                    <label htmlFor="contact-phone" className="block text-xs font-medium text-[#12261B] mb-1.5">
                      {lang === 'en' ? 'Mobile Number' : 'মোবাইল নম্বর'}
                    </label>
                    <input
                      id="contact-phone"
                      type="tel"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="017XXXXXXXX"
                      className="w-full px-3.5 py-2.5 rounded-lg border border-[#CCE5D4] bg-[#F3FAF5]/50 text-sm text-[#12261B] focus:outline-none focus:ring-2 focus:ring-[#257D4C]"
                    />
                  </div>
                </div>
                <div>
                  <label htmlFor="contact-msg" className="block text-xs font-medium text-[#12261B] mb-1.5">
                    {lang === 'en' ? 'Message' : 'আপনার বার্তা'}
                  </label>
                  <textarea
                    id="contact-msg"
                    rows={4}
                    required
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder={
                      lang === 'en'
                        ? 'Ask about a rice variety, delivery area, or order...'
                        : 'চালের ধরন, ডেলিভারি এলাকা বা অর্ডার সম্পর্কে লিখুন...'
                    }
                    className="w-full px-3.5 py-2.5 rounded-lg border border-[#CCE5D4] bg-[#F3FAF5]/50 text-sm text-[#12261B] focus:outline-none focus:ring-2 focus:ring-[#257D4C]"
                  />
                </div>
                <button
                  type="submit"
                  className="inline-flex items-center justify-center px-5 py-2.5 rounded-lg bg-[#257D4C] hover:bg-[#1D663D] text-white text-sm font-medium transition-colors cursor-pointer"
                >
                  {lang === 'en' ? 'Send Message' : 'বার্তা পাঠান'}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
