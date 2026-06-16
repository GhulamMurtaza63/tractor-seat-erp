'use client';

import React, { useState, useEffect } from 'react';
import { useRouter as useNextRouter } from 'next/navigation';
import { useLanguage } from '@/components/LanguageContext';
import { dbAdapter, DbProduct } from '@/lib/dbAdapter';
import Sidebar from '@/components/Sidebar';
import Header from '@/components/Header';
import BottomNav from '@/components/BottomNav';
import { 
  Warehouse, 
  ArrowUpRight, 
  ArrowDownLeft, 
  SlidersHorizontal,
  PlusCircle, 
  Coins, 
  AlertTriangle,
  ClipboardList,
  Calendar,
  X,
  Plus
} from 'lucide-react';

export default function StockPage() {
  const router = useNextRouter();
  const { t, isRtl } = useLanguage();

  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [currentUser, setCurrentUser] = useState<any>(null);

  // Stats
  const [products, setProducts] = useState<DbProduct[]>([]);
  const [movements, setMovements] = useState<any[]>([]);
  const [valuation, setValuation] = useState({ totalValuation: 0, totalItems: 0 });

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedProductId, setSelectedProductId] = useState('');
  const [type, setType] = useState<'IN' | 'OUT' | 'ADJUSTMENT'>('IN');
  const [qty, setQty] = useState('');
  const [reason, setReason] = useState('');

  useEffect(() => {
    if (window.innerWidth < 1024) {
      setSidebarOpen(false);
    }
    const user = dbAdapter.auth.getCurrentUser();
    if (!user) {
      router.replace('/login');
      return;
    }
    setCurrentUser(user);
    loadStockData();
  }, [router]);

  const loadStockData = async () => {
    try {
      dbAdapter.initLocalStorageDB();
      const prods = await dbAdapter.products.getAll();
      setProducts(prods);
      
      if (prods.length > 0) setSelectedProductId(prods[0].id);

      const logs = await dbAdapter.stock.getMovements();
      setMovements(logs);

      const val = await dbAdapter.stock.getValuation();
      setValuation(val);
    } catch (e) {
      console.error(e);
    }
  };

  const isAdmin = currentUser?.role === 'admin';

  const handleRecordMovement = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedProductId || Number(qty) <= 0) {
      alert(isRtl ? 'براہ کرم تمام معلومات درست درج کریں!' : 'Please enter valid details!');
      return;
    }

    try {
      await dbAdapter.stock.recordMovement(
        selectedProductId,
        type,
        Number(qty),
        reason
      );
      
      // Reset form
      setQty('');
      setReason('');
      setIsModalOpen(false);
      loadStockData();
      alert(isRtl ? 'اسٹاک لیجر اپ ڈیٹ کر دیا گیا ہے!' : 'Stock movement recorded successfully!');
    } catch (err) {
      console.error(err);
    }
  };

  const lowStockCount = products.filter(p => p.stock_quantity <= p.min_stock_alert).length;

  return (
    <div className="min-h-screen bg-background-gray flex">
      {/* Sidebar navigation */}
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      {/* Content wrapper */}
      <div className={`flex-1 flex flex-col min-w-0 transition-all duration-300 ${sidebarOpen ? (isRtl ? 'lg:mr-72' : 'lg:ml-72') : (isRtl ? 'lg:mr-0' : 'lg:ml-0')}`}>
        <Header onMenuToggle={() => setSidebarOpen(!sidebarOpen)} pageTitleKey="stock" />

        <main className="flex-1 p-4 md:p-6 space-y-6 mobile-page-content">
          
          {/* Desktop KPIs */}
          <div className="hidden md:grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-white border border-gray-200 rounded-xl p-5 shadow-xs flex items-center justify-between">
              <div className={`flex flex-col ${isRtl ? 'text-right' : 'text-left'}`}>
                <span className="text-xs text-gray-500 font-urdu-sans font-medium">{t('valuation')}</span>
                <span className="text-xl font-bold font-english text-primary mt-1">Rs. {valuation.totalValuation.toLocaleString()}</span>
                <span className="text-[10px] text-gray-400 font-urdu-sans mt-0.5">کل خرید قیمت کے تحت مالیت</span>
              </div>
              <div className="w-12 h-12 rounded-xl bg-primary-fixed/40 text-primary flex items-center justify-center border border-primary/10">
                <Coins size={24} />
              </div>
            </div>

            <div className="bg-white border border-gray-200 rounded-xl p-5 shadow-xs flex items-center justify-between">
              <div className={`flex flex-col ${isRtl ? 'text-right' : 'text-left'}`}>
                <span className="text-xs text-gray-500 font-urdu-sans font-medium">{t('availableStock')}</span>
                <span className="text-xl font-bold font-english text-primary mt-1">{valuation.totalItems.toLocaleString()}</span>
                <span className="text-[10px] text-gray-400 font-urdu-sans mt-0.5">کل فیکٹری اور دکان کی اشیاء</span>
              </div>
              <div className="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center border border-emerald-100">
                <Warehouse size={24} />
              </div>
            </div>

            <div className="bg-white border border-gray-200 rounded-xl p-5 shadow-xs flex items-center justify-between">
              <div className={`flex flex-col ${isRtl ? 'text-right' : 'text-left'}`}>
                <span className="text-xs text-red-700 font-urdu-sans font-bold">{t('lowStockAlerts')}</span>
                <span className={`text-xl font-bold font-english mt-1 ${lowStockCount > 0 ? 'text-red-700 animate-pulse' : 'text-gray-900'}`}>
                  {lowStockCount}
                </span>
                <span className="text-[10px] text-gray-400 font-urdu-sans mt-0.5">فوری خریداری درکار ہے</span>
              </div>
              <div className="w-12 h-12 rounded-xl bg-red-50 text-red-700 flex items-center justify-center border border-red-100">
                <AlertTriangle size={24} />
              </div>
            </div>
          </div>

          {/* Mobile Top Controls & Stats */}
          <div className="md:hidden space-y-4">
            <div className="mobile-stats-card">
              <div className="relative z-10 space-y-1 text-right">
                <p className="font-urdu-sans text-xs opacity-80 text-white/80">کل مالیت (خرید قیمت)</p>
                <p className="font-english text-[32px] font-bold tracking-tight">Rs. {valuation.totalValuation.toLocaleString()}</p>
                <div className="flex items-center justify-end gap-1.5 text-emerald-300 mt-2">
                  <span className="font-urdu-sans text-[10px] font-medium">{valuation.totalItems.toLocaleString()} اشیاء موجود ہیں</span>
                  <Warehouse size={14} />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="bg-white p-3 rounded-xl border border-gray-200 shadow-sm flex flex-col justify-center text-center">
                <p className="text-[10px] text-gray-500 font-urdu-sans">دستیاب اسٹاک</p>
                <p className="text-lg font-bold font-english text-primary mt-1">{valuation.totalItems.toLocaleString()}</p>
              </div>
              <div className="bg-white p-3 rounded-xl border border-gray-200 shadow-sm flex flex-col justify-center text-center">
                <p className="text-[10px] text-red-600 font-urdu-sans font-bold">لو اسٹاک الرٹس</p>
                <p className={`text-lg font-bold font-english mt-1 ${lowStockCount > 0 ? 'text-red-700 animate-pulse' : 'text-gray-900'}`}>{lowStockCount}</p>
              </div>
            </div>
          </div>

          {/* Desktop Ledger list card */}
          <div className="hidden md:block bg-white border border-gray-200 rounded-xl p-5 shadow-xs">
            
            <div className={`flex flex-col sm:flex-row gap-3 items-center justify-between pb-4 border-b border-gray-100 ${isRtl ? 'flex-row' : 'flex-row-reverse'}`}>
              <div className={`flex items-center gap-2 ${isRtl ? 'flex-row' : 'flex-row-reverse'}`}>
                <ClipboardList className="text-primary" size={20} />
                <h2 className="text-md font-bold text-primary font-nastaliq">اسٹاک موومنٹ لیجر</h2>
              </div>
              
              {isAdmin && (
                <button onClick={() => setIsModalOpen(true)} className="flex items-center gap-1.5 px-3.5 py-2 bg-primary hover:bg-primary-container text-white text-xs font-bold rounded-lg transition-colors font-urdu-sans active:scale-95 cursor-pointer">
                  <PlusCircle size={14} /> {t('recordStockMovement')}
                </button>
              )}
            </div>

            <div className="overflow-x-auto mt-4">
              <table className="w-full text-right border-collapse divide-y divide-gray-100">
                <thead>
                  <tr className="text-gray-400 text-xs font-bold bg-gray-50/50">
                    <th className="px-4 py-3">{t('prodCode')}</th>
                    <th className="px-4 py-3 text-center">{t('prodName')}</th>
                    <th className="px-4 py-3 text-center">{t('role')} (ٹائپ)</th>
                    <th className="px-4 py-3 text-center">{t('qty')}</th>
                    <th className="px-4 py-3 text-center">{t('expenseNotes')}</th>
                    <th className="px-4 py-3 text-left">{t('expenseDate')}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50 text-xs font-medium">
                  {movements.map((m) => {
                    let typeBadge = "";
                    if (m.type === 'IN') typeBadge = "bg-emerald-100 text-emerald-800";
                    else if (m.type === 'OUT') typeBadge = "bg-red-100 text-red-800";
                    else typeBadge = "bg-blue-100 text-blue-800";
                    
                    const typeLabel = m.type === 'IN' ? 'اسٹاک ان' : m.type === 'OUT' ? 'اسٹاک آؤٹ' : 'ایڈجسٹمنٹ';
                    
                    return (
                      <tr key={m.id} className="hover:bg-gray-50/50 transition-colors">
                        <td className="px-4 py-4 font-english text-primary font-bold">{m.product_code}</td>
                        <td className="px-4 py-4 text-center font-bold text-gray-800 font-urdu-sans">{m.product_name}</td>
                        <td className="px-4 py-4 text-center">
                          <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold font-urdu-sans ${typeBadge}`}>{typeLabel}</span>
                        </td>
                        <td className="px-4 py-4 text-center font-english font-bold text-sm">
                          {m.type === 'IN' ? '+' : m.type === 'OUT' ? '-' : ''} {m.quantity}
                        </td>
                        <td className="px-4 py-4 text-center text-gray-600 font-urdu-sans">{m.reason || '-'}</td>
                        <td className="px-4 py-4 text-left font-english text-gray-400">{new Date(m.created_at).toLocaleString()}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

          </div>

          {/* Mobile Ledger list */}
          <div className="md:hidden space-y-4">
            <h2 className={`mobile-section-title ${isRtl ? 'text-right' : 'text-left'}`}>اسٹاک لیجر</h2>
            {movements.map((m) => {
              let typeBadge = "";
              if (m.type === 'IN') typeBadge = "badge-material";
              else if (m.type === 'OUT') typeBadge = "badge-business";
              else typeBadge = "badge-labor";
              
              const typeLabel = m.type === 'IN' ? 'اسٹاک ان' : m.type === 'OUT' ? 'اسٹاک آؤٹ' : 'ایڈجسٹمنٹ';

              return (
                <div key={m.id} className="mobile-card p-4 relative">
                  <div className={`flex justify-between items-start mb-2 ${isRtl ? 'flex-row' : 'flex-row-reverse'}`}>
                    <span className={`${typeBadge} font-urdu-sans`}>{typeLabel}</span>
                    <span className="font-english text-[11px] text-gray-400">{new Date(m.created_at).toLocaleDateString()}</span>
                  </div>
                  
                  <div className={`flex justify-between items-center ${isRtl ? 'flex-row' : 'flex-row-reverse'}`}>
                    <div className={isRtl ? 'text-right' : 'text-left'}>
                      <p className="font-urdu-sans font-bold text-[14px] text-gray-900 leading-tight">{m.product_name}</p>
                      <p className="font-english text-[10px] text-gray-500 mt-0.5">{m.product_code}</p>
                    </div>
                    <div className={isRtl ? 'text-left' : 'text-right'}>
                      <p className={`font-english text-[18px] font-bold ${m.type === 'IN' ? 'text-emerald-600' : m.type === 'OUT' ? 'text-red-600' : 'text-blue-600'}`}>
                        {m.type === 'IN' ? '+' : m.type === 'OUT' ? '-' : ''}{m.quantity}
                      </p>
                    </div>
                  </div>
                  <p className={`font-urdu-sans text-[11px] text-gray-500 mt-2 border-t border-dashed border-gray-200 pt-2 ${isRtl ? 'text-right' : 'text-left'}`}>{m.reason || '-'}</p>
                </div>
              );
            })}
          </div>

        </main>
      </div>

      {/* Mobile FAB */}
      {isAdmin && (
        <button onClick={() => setIsModalOpen(true)} className="md:hidden mobile-fab">
          <Plus size={28} />
        </button>
      )}

      {/* Bottom Nav */}
      <BottomNav />

      {/* MODAL */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/60 z-[100] flex items-center justify-center p-4 backdrop-blur-xs">
          <div className="bg-white border border-gray-200 rounded-xl shadow-2xl w-full max-w-md overflow-hidden relative">
            <div className="absolute top-0 left-0 right-0 h-1 bg-primary"></div>
            <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
              <span className="font-nastaliq text-md font-bold text-primary">{t('recordStockMovement')}</span>
              <button onClick={() => setIsModalOpen(false)} className="text-gray-400 hover:text-gray-600">
                <X size={20} />
              </button>
            </div>
            
            <form onSubmit={handleRecordMovement} className="p-6 space-y-4 font-urdu-sans">
              <div className="space-y-1 text-right">
                <label className="text-xs font-bold text-gray-700 font-urdu-sans">{t('selectProduct')} *</label>
                <select value={selectedProductId} onChange={e => setSelectedProductId(e.target.value)} className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm text-right">
                  {products.map(p => (
                    <option key={p.id} value={p.id}>{p.name} ({p.product_code}) [موجودہ: {p.stock_quantity}]</option>
                  ))}
                </select>
              </div>

              <div className="space-y-1 text-right">
                <label className="text-xs font-bold text-gray-700 font-urdu-sans">{t('expenseCategory')} (ٹائپ) *</label>
                <div className="grid grid-cols-3 gap-2">
                  <button type="button" onClick={() => setType('IN')} className={`py-2 text-xs rounded-lg font-bold border transition-all ${type === 'IN' ? 'bg-emerald-50 border-emerald-500 text-emerald-800' : 'bg-white border-gray-200 text-gray-700'}`}>اسٹاک ان (+)</button>
                  <button type="button" onClick={() => setType('OUT')} className={`py-2 text-xs rounded-lg font-bold border transition-all ${type === 'OUT' ? 'bg-red-50 border-red-500 text-red-800' : 'bg-white border-gray-200 text-gray-700'}`}>اسٹاک آؤٹ (-)</button>
                  <button type="button" onClick={() => setType('ADJUSTMENT')} className={`py-2 text-xs rounded-lg font-bold border transition-all ${type === 'ADJUSTMENT' ? 'bg-blue-50 border-blue-500 text-blue-800' : 'bg-white border-gray-200 text-gray-700'}`}>ترمیم (مساوی)</button>
                </div>
              </div>

              <div className="space-y-1 text-right">
                <label className="text-xs font-bold text-gray-700 font-urdu-sans">{t('qty')} *</label>
                <input required type="number" min="1" placeholder="مقدار درج کریں" value={qty} onChange={e => setQty(e.target.value)} className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm text-right font-english" />
              </div>

              <div className="space-y-1 text-right">
                <label className="text-xs font-bold text-gray-700 font-urdu-sans">{t('expenseNotes')} *</label>
                <textarea required placeholder="وجہ درج کریں (مثلاً: خریداری، فیکٹری پروڈکشن، نقصان یا سپلائی)" rows={2} value={reason} onChange={e => setReason(e.target.value)} className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm text-right" />
              </div>

              <div className="flex gap-2 justify-end pt-2">
                <button type="button" onClick={() => setIsModalOpen(false)} className="px-4 py-2 border border-gray-300 text-gray-700 text-xs rounded-lg font-urdu-sans">{t('actionCancel')}</button>
                <button type="submit" className="px-4 py-2 bg-primary text-white text-xs rounded-lg font-urdu-sans font-bold">{t('actionSave')}</button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
