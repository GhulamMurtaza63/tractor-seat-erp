'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useLanguage } from '@/components/LanguageContext';
import { dbAdapter, DbNotification } from '@/lib/dbAdapter';
import { Bell, Globe, Menu, Shield, User, CheckCheck, Loader2 } from 'lucide-react';
import { useRouter } from 'next/navigation';

interface HeaderProps {
  onMenuToggle: () => void;
  pageTitleKey?: string;
}

export default function Header({ onMenuToggle, pageTitleKey }: HeaderProps) {
  const { locale, toggleLanguage, t, isRtl } = useLanguage();
  const router = useRouter();
  
  const [notifications, setNotifications] = useState<DbNotification[]>([]);
  const [showNotifDropdown, setShowNotifDropdown] = useState(false);
  const [user, setUser] = useState<any>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Load user and notifications
  useEffect(() => {
    setUser(dbAdapter.auth.getCurrentUser());
    loadNotifications();
    
    // Set up click-outside handler for dropdown
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setShowNotifDropdown(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const loadNotifications = async () => {
    try {
      const data = await dbAdapter.notifications.getAll();
      setNotifications(data);
    } catch (e) {
      console.error(e);
    }
  };

  const markAllAsRead = async () => {
    try {
      await dbAdapter.notifications.markAllAsRead();
      loadNotifications();
    } catch (e) {
      console.error(e);
    }
  };

  const unreadCount = notifications.filter(n => !n.read).length;

  return (
    <header className="h-16 sticky top-0 z-30 bg-white border-b border-gray-200 shadow-xs px-4 md:px-6 flex items-center justify-between">
      {/* Menu burger (always visible to allow minimizing) */}
      <div className="flex items-center gap-4">
        <button 
          onClick={onMenuToggle}
          className="p-2 -mr-2 text-gray-500 hover:text-primary hover:bg-gray-100 rounded-lg transition-colors cursor-pointer"
        >
          <Menu size={22} />
        </button>

        {/* Dynamic Page Title */}
        <h2 className={`text-lg md:text-xl font-bold text-primary font-nastaliq leading-none mt-1`}>
          {pageTitleKey ? t(pageTitleKey) : t('appName')}
        </h2>
      </div>

      {/* Control Actions (Locale, Notifications, Profile) */}
      <div className="flex items-center gap-3">
        {/* Language Toggle Button */}
        <button
          onClick={toggleLanguage}
          className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-primary hover:text-white border border-primary hover:bg-primary rounded-lg transition-all"
        >
          <Globe size={14} />
          <span className={isRtl ? 'font-english' : 'font-urdu-sans font-bold'}>
            {locale === 'ur' ? 'English' : 'اردو'}
          </span>
        </button>

        {/* Notifications Dropdown Trigger */}
        <div className="relative" ref={dropdownRef}>
          <button
            onClick={() => setShowNotifDropdown(!showNotifDropdown)}
            className="p-2 text-gray-600 hover:text-primary hover:bg-gray-100 rounded-full transition-all relative"
          >
            <Bell size={20} />
            {unreadCount > 0 && (
              <span className="absolute top-1.5 right-1.5 w-4 h-4 bg-red-600 text-[10px] text-white font-bold flex items-center justify-center rounded-full animate-pulse">
                {unreadCount}
              </span>
            )}
          </button>

          {/* Notifications Panel */}
          {showNotifDropdown && (
            <div className={`absolute mt-2 w-80 sm:w-96 bg-white border border-gray-200 rounded-lg shadow-xl overflow-hidden z-50 ${isRtl ? 'left-0 origin-top-left' : 'right-0 origin-top-right'}`}>
              <div className="px-4 py-3 bg-primary text-white flex items-center justify-between">
                <span className={`text-sm font-bold ${isRtl ? 'font-urdu-sans' : 'font-english'}`}>{t('recentSales')} / الرٹس</span>
                {unreadCount > 0 && (
                  <button 
                    onClick={markAllAsRead}
                    className="flex items-center gap-1 text-[11px] text-accent hover:text-accent-light font-bold"
                  >
                    <CheckCheck size={13} />
                    <span className={isRtl ? 'font-urdu-sans' : 'font-english'}>{t('readAll')}</span>
                  </button>
                )}
              </div>

              {/* Notification Items */}
              <div className="max-h-80 overflow-y-auto divide-y divide-gray-100">
                {notifications.length === 0 ? (
                  <div className="p-6 text-center text-gray-400 text-xs">
                    {t('noNotifications')}
                  </div>
                ) : (
                  notifications.map((n) => (
                    <div 
                      key={n.id} 
                      className={`p-3.5 hover:bg-gray-50 transition-colors ${!n.read ? 'bg-amber-50/40 border-r-4 border-accent' : ''}`}
                    >
                      <p className={`text-xs font-semibold text-gray-700 leading-relaxed ${isRtl ? 'text-right font-urdu-sans' : 'text-left font-english'}`}>
                        {locale === 'ur' ? n.message_ur : n.message_en}
                      </p>
                      <span className="text-[9px] text-gray-400 mt-1 block">
                        {new Date(n.created_at).toLocaleString()}
                      </span>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        {/* User Profile display */}
        <div className={`h-8 w-[1px] bg-gray-200 hidden sm:block`}></div>

        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-full bg-primary-fixed text-primary flex items-center justify-center border border-primary/20 shadow-xs font-bold text-xs uppercase">
            {user?.role === 'admin' ? 'A' : 'S'}
          </div>
          <div className={`hidden md:block text-right rtl:text-right ltr:text-left`}>
            <p className="text-xs font-bold text-gray-900 leading-none">{user?.name || 'صارف'}</p>
            <span className="text-[10px] text-gray-500">
              {user?.role === 'admin' ? t('adminRole') : t('staffRole')}
            </span>
          </div>
        </div>
      </div>
    </header>
  );
}
