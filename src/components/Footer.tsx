import { AppRoute, Lang, SiteCmsContent } from '../types';
import { UI_COPY } from '../data/translations';

interface FooterProps {
  lang: Lang;
  cms: SiteCmsContent;
  onChangeLang: (lang: Lang) => void;
  onNavigate: (route: AppRoute) => void;
}

export function Footer({ lang, cms, onChangeLang, onNavigate }: FooterProps) {
  return (
    <footer className="border-t border-[#DADCE0] bg-[#F8F9FA] pb-16 md:pb-0">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 pb-10 border-b border-[#DADCE0]">
          <div className="md:col-span-4">
            <button
              type="button"
              onClick={() => onNavigate({ page: 'home' })}
              className="font-serif text-xl font-semibold text-[#202124] cursor-pointer"
            >
              {cms.brand[lang]}
            </button>
            <p className="mt-3 text-sm leading-relaxed text-[#5F6368] max-w-sm">
              {cms.footer.tagline[lang]}
            </p>
          </div>

          <div className="md:col-span-2 space-y-2.5 text-sm text-[#5F6368]">
            <p className="text-xs font-semibold text-[#202124]">
              {lang === 'en' ? 'Shop' : 'স্টোর'}
            </p>
            <div className="flex flex-col gap-2">
              <button
                type="button"
                onClick={() => onNavigate({ page: 'shop', initialCategory: 'all' })}
                className="text-left hover:text-[#202124] transition-colors w-fit cursor-pointer"
              >
                {lang === 'en' ? 'All Rice' : 'সকল চাল'}
              </button>
              <button
                type="button"
                onClick={() => onNavigate({ page: 'offers' })}
                className="text-left hover:text-[#202124] transition-colors w-fit cursor-pointer"
              >
                {lang === 'en' ? 'Special Offers' : 'বিশেষ অফার'}
              </button>
              <button
                type="button"
                onClick={() => onNavigate({ page: 'why-chalbari' })}
                className="text-left hover:text-[#202124] transition-colors w-fit cursor-pointer"
              >
                {lang === 'en' ? 'Why Chalbari' : 'কেন চালবাড়ি'}
              </button>
              <button
                type="button"
                onClick={() => onNavigate({ page: 'wholesale' })}
                className="text-left hover:text-[#202124] transition-colors w-fit cursor-pointer"
              >
                {lang === 'en' ? 'Wholesale & Corporate' : 'পাইকারি ও কর্পোরেট'}
              </button>
            </div>
          </div>

          <div className="md:col-span-3 space-y-2.5 text-sm text-[#5F6368]">
            <p className="text-xs font-semibold text-[#202124]">
              {lang === 'en' ? 'Customer Care & Policies' : 'গ্রাহক সেবা ও নীতিমালা'}
            </p>
            <div className="flex flex-col gap-2">
              <button
                type="button"
                onClick={() => onNavigate({ page: 'track' })}
                className="text-left hover:text-[#202124] transition-colors w-fit cursor-pointer"
              >
                {lang === 'en' ? 'Order Status' : 'অর্ডারের অবস্থা'}
              </button>
              <button
                type="button"
                onClick={() => onNavigate({ page: 'delivery-info' })}
                className="text-left hover:text-[#202124] transition-colors w-fit cursor-pointer"
              >
                {lang === 'en' ? 'Delivery Information' : 'ডেলিভারি তথ্য'}
              </button>
              <button
                type="button"
                onClick={() => onNavigate({ page: 'return-policy' })}
                className="text-left hover:text-[#202124] transition-colors w-fit cursor-pointer"
              >
                {lang === 'en' ? 'Return & Refund Policy' : 'রিটার্ন ও রিফান্ড নীতি'}
              </button>
              <button
                type="button"
                onClick={() => onNavigate({ page: 'privacy' })}
                className="text-left hover:text-[#202124] transition-colors w-fit cursor-pointer"
              >
                {lang === 'en' ? 'Privacy Policy' : 'গোপনীয়তা নীতি'}
              </button>
              <button
                type="button"
                onClick={() => onNavigate({ page: 'terms' })}
                className="text-left hover:text-[#202124] transition-colors w-fit cursor-pointer"
              >
                {lang === 'en' ? 'Terms & Conditions' : 'শর্তাবলি'}
              </button>
            </div>
          </div>

          <div className="md:col-span-3 space-y-2.5 text-sm text-[#5F6368]">
            <p className="text-xs font-semibold text-[#202124]">
              {lang === 'en' ? 'Dispatch & Support' : 'ডেলিভারি ও সহায়তা'}
            </p>
            <p>{cms.footer.hours[lang]}</p>
            <p className="tabular-nums text-[#202124] font-medium">
              {cms.footer.support[lang]}
            </p>
            <div className="pt-2 flex flex-col gap-2">
              <button
                type="button"
                onClick={() => onNavigate({ page: 'contact' })}
                className="text-left text-xs font-medium text-[#1A73E8] hover:underline underline-offset-4 cursor-pointer w-fit"
              >
                {lang === 'en' ? 'Contact Us' : 'যোগাযোগ করুন'}
              </button>
              <button
                type="button"
                onClick={() => onChangeLang(lang === 'en' ? 'bn' : 'en')}
                className="text-left text-xs font-medium text-[#1A73E8] underline underline-offset-4 hover:text-[#202124] cursor-pointer w-fit"
              >
                {lang === 'en' ? 'বাংলা সংস্করণে দেখুন' : 'Switch to English'}
              </button>
            </div>
          </div>
        </div>

        <div className="pt-6 flex flex-wrap items-center justify-between gap-4 text-xs text-[#5F6368]">
          <p>{cms.footer.copyright[lang]}</p>
          <p>{cms.footer.promoHint[lang]}</p>
        </div>
      </div>
    </footer>
  );
}
