'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useLanguage } from '@/components/LanguageContext';
import { dbAdapter } from '@/lib/dbAdapter';

export default function LoginPage() {
  const { t, isRtl, toggleLanguage, locale } = useLanguage();
  const router = useRouter();

  const [mobile, setMobile] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(false);
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  // Load remembered mobile number
  useEffect(() => {
    const savedMobile = dbAdapter.auth.getRememberedUser();
    if (savedMobile) {
      setMobile(savedMobile);
      setRememberMe(true);
    }
  }, []);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      await dbAdapter.auth.login(mobile, password);
      
      if (rememberMe) {
        dbAdapter.auth.rememberUser(mobile);
      } else {
        localStorage.removeItem('remembered_mobile');
      }

      router.replace('/dashboard');
    } catch (err) {
      setError(t('loginError'));
      setIsLoading(false);
    }
  };

  // Prefill mock credentials helper for easy user review
  const prefillCredentials = (role: 'admin' | 'staff') => {
    if (role === 'admin') {
      setMobile('03001234567');
      setPassword('admin');
    } else {
      setMobile('03007654321');
      setPassword('staff');
    }
  };

  return (
    <div className="min-h-screen bg-background-gray flex flex-col justify-between py-6 px-4">
      {/* Top Bar for Language Toggle */}
      <div className="flex justify-end max-w-7xl mx-auto w-full">
        <button
          onClick={toggleLanguage}
          className="flex items-center gap-1.5 px-4 py-2 text-sm font-semibold text-primary hover:text-white border border-primary hover:bg-primary rounded-lg transition-all shadow-xs"
        >
          <span className={isRtl ? 'font-english' : 'font-urdu-sans font-bold'}>
            {locale === 'ur' ? 'Switch to English' : 'اردو میں تبدیل کریں'}
          </span>
        </button>
      </div>

      {/* Main Login Form Card */}
      <div className="flex-1 flex items-center justify-center my-6">
        <div className="w-full max-w-md bg-white border border-gray-200 rounded-xl shadow-xl p-8 relative overflow-hidden">
          {/* Decorative Top Accent Bar */}
          <div className="absolute top-0 left-0 right-0 h-1.5 bg-accent"></div>

          {/* Company Branding Logo & Title */}
          <div className="text-center mb-8">
            <div className="w-20 h-20 bg-primary-fixed/20 border border-primary/20 rounded-full mx-auto mb-4 flex items-center justify-center shadow-md">
              <span className="text-primary text-3xl font-bold">🚜</span>
            </div>
            <h1 className="font-nastaliq text-2xl font-bold text-primary mb-1">
              {t('appName')}
            </h1>
            <p className="font-urdu-sans text-xs text-gray-500 uppercase tracking-widest mt-1">
              PAKISTAN ENTERPRISE ERP SYSTEM
            </p>
          </div>

          {/* Form */}
          <form onSubmit={handleLogin} className="space-y-6">
            {error && (
              <div className="p-3.5 bg-red-50 border border-red-200 text-red-700 text-xs font-bold rounded-lg text-center font-urdu-sans">
                {error}
              </div>
            )}

            {/* Mobile Number Input */}
            <div className="space-y-1 text-right rtl:text-right ltr:text-left">
              <label className="text-xs font-bold text-gray-700 font-urdu-sans">
                {t('mobileNumber')}
              </label>
              <div className="relative">
                <input
                  type="text"
                  required
                  placeholder="03001234567"
                  value={mobile}
                  onChange={(e) => setMobile(e.target.value)}
                  className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent font-english text-sm ltr:text-left rtl:text-left shadow-xs"
                />
              </div>
            </div>

            {/* Password Input */}
            <div className="space-y-1 text-right rtl:text-right ltr:text-left">
              <label className="text-xs font-bold text-gray-700 font-urdu-sans">
                {t('password')}
              </label>
              <div className="relative">
                <input
                  type="password"
                  required
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent font-english text-sm ltr:text-left rtl:text-left shadow-xs"
                />
              </div>
            </div>

            {/* Remember Me & Forgot Password Toggles */}
            <div className={`flex items-center justify-between text-xs font-semibold ${isRtl ? 'flex-row-reverse' : 'flex-row'}`}>
              <label className={`flex items-center gap-2 cursor-pointer font-urdu-sans ${isRtl ? 'flex-row-reverse' : 'flex-row'}`}>
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="w-4 h-4 rounded text-primary focus:ring-primary border-gray-300"
                />
                <span className="text-gray-600">{t('rememberMe')}</span>
              </label>
              <button
                type="button"
                onClick={() => alert(isRtl ? 'پاس ورڈ دوبارہ حاصل کرنے کے لیے ایڈمنسٹریٹر سے رابطہ کریں!' : 'Please contact the administrator to reset your password!')}
                className="text-primary hover:text-accent font-bold font-urdu-sans"
              >
                {t('forgotPassword')}
              </button>
            </div>

            {/* Login Action Button */}
            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-3.5 bg-primary hover:bg-primary-container text-white font-bold rounded-lg shadow-md hover:shadow-lg transition-all duration-200 flex items-center justify-center font-urdu-sans text-sm active:scale-99"
            >
              {isLoading ? 'لاگ ان ہو رہا ہے...' : t('loginTitle')}
            </button>
          </form>

          {/* Quick Simulation Prefill Buttons */}
          <div className="mt-8 pt-6 border-t border-gray-100 text-center">
            <p className="text-[10px] font-bold text-gray-400 font-urdu-sans mb-3 uppercase tracking-wider">
              فوری جانچ کے لیے لاگ ان (Simulation Keys)
            </p>
            <div className="flex gap-3 justify-center">
              <button
                type="button"
                onClick={() => prefillCredentials('admin')}
                className="px-3.5 py-2 bg-primary-fixed hover:bg-primary-fixed/80 border border-primary/20 text-primary font-bold text-[11px] rounded-lg transition-all font-urdu-sans flex items-center gap-1 active:scale-95"
              >
                🔑 ایڈمنسٹریٹر (مالک)
              </button>
              <button
                type="button"
                onClick={() => prefillCredentials('staff')}
                className="px-3.5 py-2 bg-amber-50 hover:bg-amber-100 border border-accent/20 text-accent-dark font-bold text-[11px] rounded-lg transition-all font-urdu-sans flex items-center gap-1 active:scale-95"
              >
                🔑 سیلز اسٹاف (ملازم)
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Footer Branding Info */}
      <footer className="text-center opacity-60 text-[10px] text-gray-500 font-english mt-4">
        © 2026 ٹریکٹر سیٹ کور بزنس مینجمنٹ سسٹم - ورژن 1.0.0
      </footer>
    </div>
  );
}
