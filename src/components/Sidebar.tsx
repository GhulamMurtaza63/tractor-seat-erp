'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useLanguage } from '@/components/LanguageContext';
import { dbAdapter } from '@/lib/dbAdapter';
import { 
  LayoutDashboard, 
  Users, 
  Package, 
  Warehouse, 
  Receipt, 
  CreditCard, 
  TrendingUp, 
  BarChart3, 
  Settings, 
  LogOut,
  X,
  ShieldCheck,
  UserCheck
} from 'lucide-react';

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function Sidebar({ isOpen, onClose }: SidebarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { t, isRtl } = useLanguage();
  
  const user = dbAdapter.auth.getCurrentUser();
  const isAdmin = user?.role === 'admin';

  const handleLogout = () => {
    dbAdapter.auth.logout();
    router.push('/login');
  };

  // Sidebar Menu Items with role permissions
  const menuItems = [
    { name: t('dashboard'), path: '/dashboard', icon: LayoutDashboard, role: 'all' },
    { name: t('customers'), path: '/customers', icon: Users, role: 'all' },
    { name: t('products'), path: '/products', icon: Package, role: isAdmin ? 'admin' : 'hidden' }, // Staff cannot view products
    { name: t('stock'), path: '/stock', icon: Warehouse, role: isAdmin ? 'admin' : 'hidden' }, // Staff cannot edit stock
    { name: t('sales'), path: '/sales', icon: Receipt, role: 'all' },
    { name: t('expenses'), path: '/expenses', icon: CreditCard, role: isAdmin ? 'admin' : 'hidden' }, // Staff cannot view expenses
    { name: t('profitLoss'), path: '/profit-loss', icon: TrendingUp, role: isAdmin ? 'admin' : 'hidden' },
    { name: t('reports'), path: '/reports', icon: BarChart3, role: isAdmin ? 'admin' : 'hidden' },
    { name: t('settings'), path: '/settings', icon: Settings, role: isAdmin ? 'admin' : 'hidden' }
  ];

  const activeClasses = "bg-accent text-primary font-bold shadow-md scale-98";
  const inactiveClasses = "text-white/80 hover:bg-white/10 hover:text-white hover:scale-101";

  const sidebarDirClass = isRtl ? "right-0 border-l border-white/10" : "left-0 border-r border-white/10";
  const translateClass = isOpen 
    ? "translate-x-0" 
    : isRtl ? "translate-x-full" : "-translate-x-full";

  return (
    <>
      {/* Mobile Backdrop Overlay */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-black/60 z-40 lg:hidden backdrop-blur-xs" 
          onClick={onClose}
        />
      )}

      {/* Sidebar Navigation */}
      <aside 
        className={`fixed top-0 h-screen w-72 bg-primary text-white z-50 transition-transform duration-300 ease-in-out flex flex-col justify-between py-6 ${sidebarDirClass} ${translateClass}`}
      >
        <div className="flex-1 overflow-y-auto no-scrollbar pb-6">
          {/* Header & Logo */}
          <div className="px-6 mb-8 flex items-center justify-between">
            <div className={`flex items-center gap-3 ${isRtl ? 'flex-row' : 'flex-row-reverse'}`}>
              <div className="w-10 h-10 bg-accent rounded-full flex items-center justify-center border border-accent-light shadow-lg">
                <span className="font-bold text-primary text-lg">T</span>
              </div>
              <div className={isRtl ? 'text-right' : 'text-left'}>
                <h1 className="font-nastaliq text-md leading-none text-accent font-bold">ٹیک کور</h1>
                <p className="text-[10px] text-white/50 tracking-wider">PAKISTAN INDUSTRIAL ERP</p>
              </div>
            </div>
            {/* Close / Minimize Button */}
            <button className="text-white/70 hover:text-white cursor-pointer" onClick={onClose}>
              <X size={20} />
            </button>
          </div>

          {/* User Profile Info Summary */}
          <div className={`mx-4 mb-6 p-3 bg-white/5 rounded-lg border border-white/10 flex items-center gap-3 ${isRtl ? 'flex-row' : 'flex-row-reverse text-left'}`}>
            <div className="w-10 h-10 rounded-full bg-accent/20 flex items-center justify-center border border-accent/30 text-accent">
              {isAdmin ? <ShieldCheck size={22} /> : <UserCheck size={22} />}
            </div>
            <div className="flex-1 overflow-hidden">
              <p className="text-sm font-bold text-white truncate">{user?.name || 'صارف'}</p>
              <p className="text-[11px] text-accent font-medium uppercase tracking-wider">
                {isAdmin ? t('adminRole') : t('staffRole')}
              </p>
            </div>
          </div>

          {/* Navigation Links */}
          <nav className="space-y-1.5 px-3">
            {menuItems
              .filter(item => item.role === 'all' || item.role === 'admin')
              .map((item) => {
                const IconComponent = item.icon;
                const isActive = pathname === item.path || pathname?.startsWith(item.path + '/');
                return (
                  <Link
                    key={item.path}
                    href={item.path}
                    onClick={onClose}
                    className={`flex items-center gap-3 px-4 py-3.5 rounded-lg text-sm transition-all duration-150 ${isRtl ? 'flex-row' : 'flex-row-reverse text-left'} ${isActive ? activeClasses : inactiveClasses}`}
                  >
                    <IconComponent size={18} className={isActive ? 'text-primary' : 'text-white/80'} />
                    <span className={isRtl ? 'font-urdu-sans font-medium' : 'font-english'}>{item.name}</span>
                  </Link>
                );
              })}
          </nav>
        </div>

        {/* Logout Section */}
        <div className="px-3">
          <button
            onClick={handleLogout}
            className={`w-full flex items-center gap-3 px-4 py-3.5 rounded-lg text-sm font-medium bg-red-950/40 text-red-200 hover:bg-red-900/40 hover:text-white border border-red-900/30 transition-all ${isRtl ? 'flex-row' : 'flex-row-reverse text-left'}`}
          >
            <LogOut size={18} />
            <span className={isRtl ? 'font-urdu-sans' : 'font-english'}>{t('logout')}</span>
          </button>
        </div>
      </aside>
    </>
  );
}
