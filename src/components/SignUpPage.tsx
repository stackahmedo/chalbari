import { FormEvent, useState } from 'react';
import { Eye, EyeOff, UserPlus } from 'lucide-react';
import { AppRoute, DeliveryZone, Lang } from '../types';
import { UI_COPY } from '../data/translations';

interface SignUpPageProps {
  lang: Lang;
  onSignUp: (payload: {
    fullName: string;
    phone: string;
    email: string;
    password: string;
    zone: DeliveryZone;
  }) => { ok: boolean; error?: string };
  onNavigate: (route: AppRoute) => void;
}

export function SignUpPage({ lang, onSignUp, onNavigate }: SignUpPageProps) {
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [zone, setZone] = useState<DeliveryZone>('dhaka');
  const [showPass, setShowPass] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!fullName.trim()) {
      setError(UI_COPY.cart.validation.name[lang]);
      return;
    }
    if (!/^01\d{9}$/.test(phone.trim())) {
      setError(UI_COPY.cart.validation.phone[lang]);
      return;
    }
    if (password.length < 4) {
      setError(
        lang === 'en'
          ? 'Password must be at least 4 characters.'
          : 'পাসওয়ার্ড কমপক্ষে ৪ অক্ষরের হতে হবে।'
      );
      return;
    }

    const res = onSignUp({
      fullName: fullName.trim(),
      phone: phone.trim(),
      email: email.trim(),
      password,
      zone,
    });

    if (!res.ok) {
      setError(res.error ?? (lang === 'en' ? 'Could not create account.' : 'অ্যাকাউন্ট তৈরি করা যায়নি।'));
      return;
    }

    onNavigate({ page: 'account', tab: 'orders' });
  };

  return (
    <div className="py-12 sm:py-16">
      <div className="max-w-md mx-auto px-4">
        <form
          onSubmit={handleSubmit}
          className="bg-white rounded-2xl border border-[#DADCE0] p-6 sm:p-8 space-y-5"
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-[#E6F4EA] text-[#137333] flex items-center justify-center shrink-0">
              <UserPlus className="w-5 h-5" aria-hidden="true" />
            </div>
            <div>
              <p className="text-xs font-semibold text-[#137333]">
                {lang === 'en' ? 'Create Account' : 'নতুন অ্যাকাউন্ট'}
              </p>
              <h1 className="font-serif text-2xl font-semibold text-[#202124]">
                {lang === 'en' ? 'Sign Up' : 'সাইন আপ করুন'}
              </h1>
            </div>
          </div>

          <div className="space-y-3.5">
            <div>
              <label htmlFor="signup-name" className="block text-xs font-medium text-[#5F6368] mb-1">
                {UI_COPY.cart.fullName[lang]}
              </label>
              <input
                id="signup-name"
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder={UI_COPY.cart.fullNamePlaceholder[lang]}
                className="w-full px-3.5 py-2.5 text-sm bg-[#F8F9FA] border border-[#DADCE0] rounded-lg text-[#202124] focus:outline-none focus:border-[#34A853]"
              />
            </div>

            <div>
              <label htmlFor="signup-phone" className="block text-xs font-medium text-[#5F6368] mb-1">
                {UI_COPY.cart.phone[lang]}
              </label>
              <input
                id="signup-phone"
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="017XXXXXXXX"
                className="w-full px-3.5 py-2.5 text-sm bg-[#F8F9FA] border border-[#DADCE0] rounded-lg text-[#202124] tabular-nums focus:outline-none focus:border-[#34A853]"
              />
            </div>

            <div>
              <label htmlFor="signup-email" className="block text-xs font-medium text-[#5F6368] mb-1">
                {lang === 'en' ? 'Email (Optional)' : 'ইমেইল (ঐচ্ছিক)'}
              </label>
              <input
                id="signup-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full px-3.5 py-2.5 text-sm bg-[#F8F9FA] border border-[#DADCE0] rounded-lg text-[#202124] focus:outline-none focus:border-[#34A853]"
              />
            </div>

            <div>
              <label htmlFor="signup-zone" className="block text-xs font-medium text-[#5F6368] mb-1">
                {UI_COPY.cart.zoneLabel[lang]}
              </label>
              <select
                id="signup-zone"
                value={zone}
                onChange={(e) => setZone(e.target.value as DeliveryZone)}
                className="w-full px-3.5 py-2.5 text-sm bg-[#F8F9FA] border border-[#DADCE0] rounded-lg text-[#202124] focus:outline-none focus:border-[#34A853]"
              >
                <option value="dhaka">{UI_COPY.cart.dhakaZone[lang]}</option>
                <option value="nationwide">{UI_COPY.cart.nationwideZone[lang]}</option>
              </select>
            </div>

            <div>
              <label htmlFor="signup-pass" className="block text-xs font-medium text-[#5F6368] mb-1">
                {lang === 'en' ? 'Password' : 'পাসওয়ার্ড'}
              </label>
              <div className="relative">
                <input
                  id="signup-pass"
                  type={showPass ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••"
                  className="w-full pl-3.5 pr-10 py-2.5 text-sm bg-[#F8F9FA] border border-[#DADCE0] rounded-lg text-[#202124] focus:outline-none focus:border-[#34A853]"
                />
                <button
                  type="button"
                  onClick={() => setShowPass((v) => !v)}
                  aria-label={
                    showPass
                      ? lang === 'en'
                        ? 'Hide password'
                        : 'পাসওয়ার্ড লুকান'
                      : lang === 'en'
                      ? 'Show password'
                      : 'পাসওয়ার্ড দেখুন'
                  }
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-[#5F6368] hover:text-[#202124] cursor-pointer"
                >
                  {showPass ? (
                    <EyeOff className="w-4 h-4" aria-hidden="true" />
                  ) : (
                    <Eye className="w-4 h-4" aria-hidden="true" />
                  )}
                </button>
              </div>
            </div>
          </div>

          {error && (
            <p className="text-xs font-medium text-[#EA4335] bg-red-50 border border-red-200 rounded-lg px-3 py-2">
              {error}
            </p>
          )}

          <button
            type="submit"
            className="w-full py-3 px-4 min-h-[44px] rounded-lg bg-[#137333] hover:bg-[#0D652D] text-white text-sm font-semibold transition-colors cursor-pointer"
          >
            {lang === 'en' ? 'Create Account' : 'সাইন আপ সম্পন্ন করুন'}
          </button>

          <p className="text-center text-xs text-[#5F6368]">
            {lang === 'en' ? 'Already have an account? ' : 'আগেই অ্যাকাউন্ট আছে? '}
            <button
              type="button"
              onClick={() => onNavigate({ page: 'login' })}
              className="font-semibold text-[#137333] hover:underline underline-offset-4 cursor-pointer"
            >
              {lang === 'en' ? 'Log In' : 'লগ ইন করুন'}
            </button>
          </p>
        </form>
      </div>
    </div>
  );
}
