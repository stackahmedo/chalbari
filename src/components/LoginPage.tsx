import { FormEvent, useState } from 'react';
import { Eye, EyeOff, LogIn } from 'lucide-react';
import { AppRoute, Lang } from '../types';

interface LoginPageProps {
  lang: Lang;
  onLogin: (identifier: string, password: string) => { ok: boolean; error?: string };
  onNavigate: (route: AppRoute) => void;
}

export function LoginPage({ lang, onLogin, onNavigate }: LoginPageProps) {
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    const res = onLogin(identifier, password);
    if (!res.ok) {
      setError(
        res.error ??
          (lang === 'en'
            ? 'Invalid mobile number/email or password.'
            : 'মোবাইল নম্বর/ইমেইল বা পাসওয়ার্ড সঠিক নয়।')
      );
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
              <LogIn className="w-5 h-5" aria-hidden="true" />
            </div>
            <div>
              <p className="text-xs font-semibold text-[#137333]">
                {lang === 'en' ? 'Customer Account' : 'গ্রাহক অ্যাকাউন্ট'}
              </p>
              <h1 className="font-serif text-2xl font-semibold text-[#202124]">
                {lang === 'en' ? 'Log In' : 'লগ ইন করুন'}
              </h1>
            </div>
          </div>

          <div className="space-y-4">
            <div>
              <label
                htmlFor="login-identifier"
                className="block text-xs font-medium text-[#5F6368] mb-1"
              >
                {lang === 'en' ? 'Mobile Number or Email' : 'মোবাইল নম্বর বা ইমেইল'}
              </label>
              <input
                id="login-identifier"
                type="text"
                required
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                placeholder="017XXXXXXXX"
                className="w-full px-3.5 py-2.5 text-sm bg-[#F8F9FA] border border-[#DADCE0] rounded-lg text-[#202124] focus:outline-none focus:border-[#34A853]"
              />
            </div>

            <div>
              <label
                htmlFor="login-password"
                className="block text-xs font-medium text-[#5F6368] mb-1"
              >
                {lang === 'en' ? 'Password' : 'পাসওয়ার্ড'}
              </label>
              <div className="relative">
                <input
                  id="login-password"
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
            {lang === 'en' ? 'Log In' : 'লগ ইন'}
          </button>

          <p className="text-center text-xs text-[#5F6368]">
            {lang === 'en' ? "Don't have an account? " : 'নতুন গ্রাহক? '}
            <button
              type="button"
              onClick={() => onNavigate({ page: 'signup' })}
              className="font-semibold text-[#137333] hover:underline underline-offset-4 cursor-pointer"
            >
              {lang === 'en' ? 'Sign Up' : 'সাইন আপ করুন'}
            </button>
          </p>
        </form>
      </div>
    </div>
  );
}
