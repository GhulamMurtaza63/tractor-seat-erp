'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { Locale, translations } from '@/lib/translations';

interface LanguageContextType {
  locale: Locale;
  setLocale: (locale: Locale) => void;
  toggleLanguage: () => void;
  t: (key: string) => string;
  isRtl: boolean;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Try to load locale from localStorage on mount, defaulting to Urdu 'ur'
  const [locale, setLocaleState] = useState<Locale>('ur');
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const savedLocale = localStorage.getItem('erp_locale') as Locale;
    if (savedLocale === 'ur' || savedLocale === 'en') {
      setLocaleState(savedLocale);
    }
    setMounted(true);
  }, []);

  const setLocale = (newLocale: Locale) => {
    setLocaleState(newLocale);
    localStorage.setItem('erp_locale', newLocale);
  };

  const toggleLanguage = () => {
    const nextLocale = locale === 'ur' ? 'en' : 'ur';
    setLocale(nextLocale);
  };

  // Keep HTML page direction (dir) and body font classes synchronized with active language
  useEffect(() => {
    if (!mounted) return;
    
    const root = document.documentElement;
    const isRTL = locale === 'ur';
    
    // Set text direction
    root.setAttribute('dir', isRTL ? 'rtl' : 'ltr');
    root.setAttribute('lang', locale);
    
    // Manage body font styling
    const body = document.body;
    if (body) {
      if (isRTL) {
        body.classList.remove('font-english');
        body.classList.add('font-urdu-sans');
      } else {
        body.classList.remove('font-urdu-sans');
        body.classList.add('font-english');
      }
    }
  }, [locale, mounted]);

  // Translate helper supporting deep nesting (e.g. 'dashboard.kpis.sales' or flat 'kpiTodaySales')
  const t = (key: string): string => {
    const dictionary = translations[locale];
    if (!dictionary) return key;

    // Simple flat key lookup
    const value = (dictionary as any)[key];
    if (typeof value === 'string') return value;

    // Support nested lookup paths if needed
    const parts = key.split('.');
    let current: any = dictionary;
    for (const part of parts) {
      if (current === undefined || current === null) return key;
      current = current[part];
    }
    return typeof current === 'string' ? current : key;
  };

  const isRtl = locale === 'ur';

  // Render children immediately to avoid layout shifts on mount, but dir is updated by useEffect
  return (
    <LanguageContext.Provider value={{ locale, setLocale, toggleLanguage, t, isRtl }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => {
  const context = useContext(LanguageContext);
  if (context === undefined) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
};
