'use client';

import React from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { useLanguage } from '@/components/LanguageContext';
import {
  LayoutDashboard,
  Users,
  Receipt,
  Package,
  Settings,
  Warehouse,
  TrendingDown,
  BarChart3
} from 'lucide-react';

const navItems = [
  { href: '/dashboard', icon: LayoutDashboard, labelUr: 'ڈیش بورڈ', labelEn: 'Dashboard' },
  { href: '/customers', icon: Users, labelUr: 'صارفین', labelEn: 'Customers' },
  { href: '/sales', icon: Receipt, labelUr: 'فروخت', labelEn: 'Sales' },
  { href: '/stock', icon: Warehouse, labelUr: 'اسٹاک', labelEn: 'Stock' },
  { href: '/expenses', icon: TrendingDown, labelUr: 'اخراجات', labelEn: 'Expenses' },
];

export default function BottomNav() {
  const router = useRouter();
  const pathname = usePathname();
  const { isRtl } = useLanguage();

  return (
    <nav className="md:hidden fixed bottom-0 left-0 right-0 z-50 h-[68px] bg-white border-t border-gray-200 flex items-center justify-around px-1 safe-area-pb">
      {navItems.map((item) => {
        const Icon = item.icon;
        const isActive = pathname === item.href;
        return (
          <button
            key={item.href}
            onClick={() => router.push(item.href)}
            className={`flex flex-col items-center gap-0.5 px-2 py-1 rounded-xl transition-all cursor-pointer min-w-[56px] ${
              isActive ? 'text-primary' : 'text-gray-400 hover:text-gray-600'
            }`}
          >
            <div className={`flex items-center justify-center w-12 h-7 rounded-2xl transition-all ${
              isActive ? 'bg-primary/10' : ''
            }`}>
              <Icon size={isActive ? 22 : 20} strokeWidth={isActive ? 2.5 : 1.8} />
            </div>
            <span className={`text-[9px] font-urdu-sans font-bold leading-tight ${
              isActive ? 'text-primary' : 'text-gray-400'
            }`}>
              {isRtl ? item.labelUr : item.labelEn}
            </span>
          </button>
        );
      })}
    </nav>
  );
}
