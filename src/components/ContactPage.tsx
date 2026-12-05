import { FormEvent, useState } from 'react';
import { Clock, Mail, MapPin, Phone, Send } from 'lucide-react';
import { Lang, SiteCmsContent } from '../types';

interface ContactPageProps {
  lang: Lang;
  cms: SiteCmsContent;
}

export function ContactPage({ lang, cms }: ContactPageProps) {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [message, setMessage] = useState('');
  const [sent, setSent] = useState(false);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !phone.trim() || !message.trim()) return;
    setSent(true);
    setName('');
    setPhone('');
    setMessage('');
  };

  return (
    <div className="py-10 sm:py-16">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl space-y-2 mb-8">
          <p className="text-xs font-semibold text-[#137333] uppercase tracking-wider">
            {lang === 'en' ? 'Contact & Customer Care' : 'যোগাযোগ ও গ্রাহক সেবা'}
          </p>
          <h1 className="font-serif text-3xl sm:text-4xl font-semibold tracking-tight text-[#202124]">
            {lang === 'en' ? 'We are here to help with your order.' : 'আপনার অর্ডার সংক্রান্ত যেকোনো সহায়তায় আমরা আছি।'}
          </h1>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-5 space-y-4">
            <div className="bg-white rounded-xl border border-[#DADCE0] p-6 space-y-4">
              <div className="flex items-start gap-3">
                <Phone className="w-5 h-5 text-[#137333] shrink-0 mt-0.5" strokeWidth={1.6} aria-hidden="true" />
                <div>
                  <p className="text-xs font-semibold text-[#202124]">
                    {lang === 'en' ? 'Hotline & WhatsApp' : 'হটলাইন ও হোয়াটসঅ্যাপ'}
                  </p>
                  <p className="mt-0.5 text-sm text-[#5F6368] tabular-nums">
                    {cms.footer.support[lang]}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3 pt-3 border-t border-[#DADCE0]">
                <Clock className="w-5 h-5 text-[#137333] shrink-0 mt-0.5" strokeWidth={1.6} aria-hidden="true" />
                <div>
                  <p className="text-xs font-semibold text-[#202124]">
                    {lang === 'en' ? 'Dispatch & Support Hours' : 'ডেলিভারি ও সেবার সময়'}
                  </p>
                  <p className="mt-0.5 text-sm text-[#5F6368]">{cms.footer.hours[lang]}</p>
                </div>
              </div>

              <div className="flex items-start gap-3 pt-3 border-t border-[#DADCE0]">
                <MapPin className="w-5 h-5 text-[#137333] shrink-0 mt-0.5" strokeWidth={1.6} aria-hidden="true" />
                <div>
                  <p className="text-xs font-semibold text-[#202124]">
                    {lang === 'en' ? 'Service Coverage' : 'ডেলিভারি এলাকা'}
                  </p>
                  <p className="mt-0.5 text-sm text-[#5F6368]">
                    {lang === 'en'
                      ? 'Dhaka Metro (same-day / 24h) & Nationwide Courier (48h)'
                      : 'ঢাকা মেট্রো (২৪ ঘণ্টা) ও সারাদেশে কুরিয়ার (৪৮ ঘণ্টা)'}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3 pt-3 border-t border-[#DADCE0]">
                <Mail className="w-5 h-5 text-[#137333] shrink-0 mt-0.5" strokeWidth={1.6} aria-hidden="true" />
                <div>
                  <p className="text-xs font-semibold text-[#202124]">
                    {lang === 'en' ? 'Email' : 'ইমেইল'}
                  </p>
                  <p className="mt-0.5 text-sm text-[#5F6368]">support@chalbari.com</p>
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7">
            <form
              onSubmit={handleSubmit}
              className="bg-white rounded-xl border border-[#DADCE0] p-6 sm:p-8 space-y-4"
            >
              <h2 className="font-serif text-xl font-semibold text-[#202124]">
                {lang === 'en' ? 'Send a Message' : 'বার্তা পাঠান'}
              </h2>

              {sent && (
                <div className="p-3.5 rounded-lg bg-[#E6F4EA] border border-[#DADCE0] text-xs font-medium text-[#202124]">
                  {lang === 'en'
                    ? 'Thank you! Your message has been recorded. Our support team will contact you shortly.'
                    : 'ধন্যবাদ! আপনার বার্তা গ্রহণ করা হয়েছে। আমাদের টিম শীঘ্রই যোগাযোগ করবে।'}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs text-[#5F6368] mb-1">
                    {lang === 'en' ? 'Your Name' : 'আপনার নাম'}
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm bg-[#F8F9FA] border border-[#DADCE0] rounded-lg text-[#202124] focus:outline-none focus:border-[#137333]"
                  />
                </div>
                <div>
                  <label className="block text-xs text-[#5F6368] mb-1">
                    {lang === 'en' ? 'Phone Number' : 'মোবাইল নম্বর'}
                  </label>
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="017XXXXXXXX"
                    className="w-full px-3.5 py-2.5 text-sm bg-[#F8F9FA] border border-[#DADCE0] rounded-lg text-[#202124] tabular-nums focus:outline-none focus:border-[#137333]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs text-[#5F6368] mb-1">
                  {lang === 'en' ? 'Message' : 'আপনার প্রশ্ন বা বার্তা'}
                </label>
                <textarea
                  rows={4}
                  required
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm bg-[#F8F9FA] border border-[#DADCE0] rounded-lg text-[#202124] focus:outline-none focus:border-[#137333]"
                />
              </div>

              <button
                type="submit"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#137333] hover:bg-[#0D652D] text-[#F8F9FA] text-sm font-semibold cursor-pointer"
              >
                <Send className="w-4 h-4" strokeWidth={1.6} aria-hidden="true" />
                <span>{lang === 'en' ? 'Send Message' : 'বার্তা পাঠান'}</span>
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
