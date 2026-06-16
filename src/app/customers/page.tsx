'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useLanguage } from '@/components/LanguageContext';
import { dbAdapter, DbCustomer, DbSale } from '@/lib/dbAdapter';
import Sidebar from '@/components/Sidebar';
import Header from '@/components/Header';
import BottomNav from '@/components/BottomNav';
import { 
  Users, 
  Search, 
  Plus, 
  MapPin, 
  Phone, 
  Calendar, 
  Edit, 
  Trash2, 
  UserCheck, 
  Receipt,
  X,
  ChevronLeft
} from 'lucide-react';

export default function CustomersPage() {
  const router = useRouter();
  const { t, isRtl } = useLanguage();

  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [currentUser, setCurrentUser] = useState<any>(null);
  
  // Data lists
  const [customers, setCustomers] = useState<DbCustomer[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  
  // Active Profile Details Panel State
  const [selectedCustomerId, setSelectedCustomerId] = useState<string | null>(null);
  const [ledgerStats, setLedgerStats] = useState<any>({ totalPurchases: 0, totalPaid: 0, totalOutstanding: 0, sales: [] });

  // Add/Edit Modals State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<'add' | 'edit'>('add');
  const [editingCustomerId, setEditingCustomerId] = useState<string | null>(null);
  
  // Input fields
  const [name, setName] = useState('');
  const [mobile, setMobile] = useState('');
  const [city, setCity] = useState('');
  const [address, setAddress] = useState('');

  // Mobile detail view toggle
  const [showMobileLedger, setShowMobileLedger] = useState(false);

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
    loadCustomers();
  }, [router]);

  const loadCustomers = async () => {
    try {
      dbAdapter.initLocalStorageDB();
      const data = await dbAdapter.customers.getAll();
      setCustomers(data.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()));
      
      if (data.length > 0 && !selectedCustomerId && window.innerWidth >= 1280) {
        handleSelectCustomer(data[0].id);
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleSelectCustomer = async (id: string) => {
    setSelectedCustomerId(id);
    try {
      const ledger = await dbAdapter.customers.getLedger(id);
      setLedgerStats(ledger);
      if (window.innerWidth < 1280) {
        setShowMobileLedger(true);
      }
    } catch (e) {
      console.error(e);
    }
  };

  const isAdmin = currentUser?.role === 'admin';

  const handleOpenAddModal = () => {
    setModalMode('add');
    setEditingCustomerId(null);
    setName('');
    setMobile('');
    setCity('');
    setAddress('');
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (cust: DbCustomer) => {
    setModalMode('edit');
    setEditingCustomerId(cust.id);
    setName(cust.name);
    setMobile(cust.mobile_number);
    setCity(cust.city);
    setAddress(cust.address || '');
    setIsModalOpen(true);
  };

  const handleSaveCustomer = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (modalMode === 'add') {
        await dbAdapter.customers.add({ name, mobile_number: mobile, city, address });
      } else if (modalMode === 'edit' && editingCustomerId) {
        await dbAdapter.customers.edit(editingCustomerId, { name, mobile_number: mobile, city, address });
      }
      setIsModalOpen(false);
      loadCustomers();
      if (selectedCustomerId) {
        handleSelectCustomer(selectedCustomerId);
      }
      alert(isRtl ? 'گاہک کی تفصیلات کامیابی سے محفوظ ہو گئی ہیں!' : 'Customer details saved successfully!');
    } catch (e) {
      console.error(e);
    }
  };

  const handleDeleteCustomer = async (id: string) => {
    if (!confirm(t('confirmDelete'))) return;
    try {
      await dbAdapter.customers.delete(id);
      if (selectedCustomerId === id) {
        setSelectedCustomerId(null);
        setShowMobileLedger(false);
      }
      loadCustomers();
      alert(isRtl ? 'گاہک کامیابی سے حذف کر دیا گیا ہے!' : 'Customer deleted successfully!');
    } catch (e) {
      console.error(e);
    }
  };

  const filteredCustomers = customers.filter(c => 
    c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    c.customer_code.toLowerCase().includes(searchQuery.toLowerCase()) ||
    c.mobile_number.includes(searchQuery) ||
    c.city.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const activeCustomer = customers.find(c => c.id === selectedCustomerId);

  return (
    <div className="min-h-screen bg-background-gray flex">
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <div className={`flex-1 flex flex-col min-w-0 transition-all duration-300 ${sidebarOpen ? (isRtl ? 'lg:mr-72' : 'lg:ml-72') : (isRtl ? 'lg:mr-0' : 'lg:ml-0')}`}>
        <Header onMenuToggle={() => setSidebarOpen(!sidebarOpen)} pageTitleKey="customers" />

        <main className="flex-1 p-4 md:p-6 flex flex-col xl:flex-row gap-6 xl:max-h-[calc(100vh-4rem)] xl:overflow-hidden overflow-y-auto mobile-page-content relative">
          
          {/* LEFT: Customer List Panel */}
          <div className={`flex-1 bg-white border border-gray-200 rounded-xl shadow-xs p-5 flex flex-col min-w-0 xl:h-full xl:overflow-hidden ${showMobileLedger ? 'hidden xl:flex' : 'flex'}`}>
            
            {/* Desktop Top Controls */}
            <div className={`hidden md:flex gap-3 items-center justify-between pb-4 border-b border-gray-100 ${isRtl ? 'flex-row' : 'flex-row-reverse'}`}>
              <div className={`flex items-center gap-2 ${isRtl ? 'flex-row' : 'flex-row-reverse'}`}>
                <Users className="text-primary" size={20} />
                <h2 className="text-md font-bold text-primary font-nastaliq">کسٹمر ڈائریکٹری</h2>
              </div>
              <div className="flex gap-2">
                <button onClick={handleOpenAddModal} className="flex items-center gap-1.5 px-3 py-2 bg-primary hover:bg-primary-container text-white text-xs font-bold rounded-lg transition-colors font-urdu-sans active:scale-95 cursor-pointer whitespace-nowrap">
                  <Plus size={14} /> {t('addCustomer')}
                </button>
                <div className="relative w-64">
                  <input type="text" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} placeholder={t('searchCustomerPlaceholder')} className={`w-full py-1.5 px-3 border border-gray-300 rounded-lg text-xs font-urdu-sans focus:outline-none focus:ring-1 focus:ring-primary focus:border-transparent ${isRtl ? 'text-right pr-8' : 'text-left pl-8'}`} />
                  <Search size={14} className={`absolute top-1/2 -translate-y-1/2 text-gray-400 ${isRtl ? 'right-2.5' : 'left-2.5'}`} />
                </div>
              </div>
            </div>

            {/* Mobile Top Controls */}
            <div className="md:hidden space-y-4 mb-4">
              <div className="relative group">
                <Search size={20} className={`absolute top-1/2 -translate-y-1/2 text-gray-400 ${isRtl ? 'right-3' : 'left-3'}`} />
                <input type="text" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} placeholder="گاہک تلاش کریں..." className={`w-full bg-white border border-gray-300 rounded-xl py-3 text-sm font-urdu-sans focus:border-primary focus:ring-1 focus:ring-primary shadow-sm ${isRtl ? 'pr-10 text-right' : 'pl-10 text-left'}`} />
              </div>
            </div>

            {/* Desktop List Table Container */}
            <div className="hidden md:block flex-1 overflow-y-auto mt-4">
              <table className="w-full text-right border-collapse divide-y divide-gray-100">
                <thead>
                  <tr className="text-gray-400 text-xs font-bold bg-gray-50/50">
                    <th className="px-4 py-3">{t('custCode')}</th>
                    <th className="px-4 py-3 text-center">{t('custName')}</th>
                    <th className="px-4 py-3 text-center">{t('custCity')}</th>
                    <th className="px-4 py-3 text-left">{t('actionActions')}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50 text-xs font-medium">
                  {filteredCustomers.map(c => {
                    const isSelected = selectedCustomerId === c.id;
                    return (
                      <tr key={c.id} className={`hover:bg-primary/5 transition-colors cursor-pointer ${isSelected ? 'bg-primary/5 border-r-4 border-primary' : ''}`} onClick={() => handleSelectCustomer(c.id)}>
                        <td className="px-4 py-4 font-english text-primary font-bold">{c.customer_code}</td>
                        <td className="px-4 py-4 text-center">
                          <div className="flex flex-col items-center">
                            <span className="font-bold text-gray-800 font-urdu-sans">{c.name}</span>
                            <span className="text-[10px] text-gray-400 font-english mt-0.5">{c.mobile_number}</span>
                          </div>
                        </td>
                        <td className="px-4 py-4 text-center font-urdu-sans text-gray-600">{c.city}</td>
                        <td className="px-4 py-4 text-left">
                          <div className="flex gap-1.5 justify-end" onClick={e => e.stopPropagation()}>
                            <button onClick={() => handleOpenEditModal(c)} className="p-1 text-gray-500 hover:text-primary hover:bg-gray-100 rounded"><Edit size={14} /></button>
                            {isAdmin && <button onClick={() => handleDeleteCustomer(c.id)} className="p-1 text-gray-500 hover:text-red-600 hover:bg-red-50 rounded"><Trash2 size={14} /></button>}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Mobile Card List */}
            <div className="md:hidden space-y-4">
              <h2 className={`mobile-section-title ${isRtl ? 'text-right' : 'text-left'}`}>تمام صارفین</h2>
              {filteredCustomers.map((c) => (
                <div key={c.id} onClick={() => handleSelectCustomer(c.id)} className="mobile-card p-4 flex items-center justify-between cursor-pointer">
                  <div className={`flex items-center gap-3 w-full ${isRtl ? 'flex-row' : 'flex-row-reverse'}`}>
                    <div className="w-12 h-12 rounded-full bg-primary/10 text-primary flex items-center justify-center font-bold text-lg font-english flex-shrink-0">
                      {c.name.charAt(0)}
                    </div>
                    <div className={`flex-1 ${isRtl ? 'text-right' : 'text-left'}`}>
                      <p className="font-urdu-sans font-bold text-[15px] text-gray-900 leading-tight">{c.name}</p>
                      <p className="font-english text-[12px] text-gray-500 mt-0.5">{c.mobile_number}</p>
                      <p className="font-urdu-sans text-[11px] text-gray-400 mt-1">{c.city}</p>
                    </div>
                    <ChevronLeft size={20} className="text-gray-300" />
                  </div>
                </div>
              ))}
            </div>

          </div>

          {/* RIGHT/MOBILE: Customer Ledger Split Panel */}
          {activeCustomer && (
            <div className={`w-full xl:w-96 bg-white border border-gray-200 rounded-xl shadow-xs p-5 flex-col xl:h-full xl:overflow-hidden ${showMobileLedger ? 'flex' : 'hidden xl:flex'}`}>
              
              {/* Mobile back button header */}
              <div className="xl:hidden flex justify-between items-center pb-4 mb-2 border-b border-gray-100">
                <button onClick={() => setShowMobileLedger(false)} className="flex items-center gap-1 text-primary text-sm font-urdu-sans">
                  <ChevronLeft size={18} /> واپس
                </button>
                <div className="flex gap-2">
                  <button onClick={() => handleOpenEditModal(activeCustomer)} className="text-gray-400 hover:text-primary"><Edit size={18} /></button>
                  {isAdmin && <button onClick={() => handleDeleteCustomer(activeCustomer.id)} className="text-gray-400 hover:text-red-600"><Trash2 size={18} /></button>}
                </div>
              </div>

              {/* Profile Header */}
              <div className={`pb-4 border-b border-gray-100 flex items-center justify-between ${isRtl ? 'flex-row' : 'flex-row-reverse'}`}>
                <div className={`flex items-center gap-2.5 ${isRtl ? 'flex-row' : 'flex-row-reverse'}`}>
                  <div className="w-12 h-12 rounded-full bg-accent/20 flex items-center justify-center text-accent">
                    <UserCheck size={24} />
                  </div>
                  <div className={isRtl ? 'text-right' : 'text-left'}>
                    <h3 className="text-lg font-bold text-gray-800 font-urdu-sans leading-tight">{activeCustomer.name}</h3>
                    <span className="text-[11px] text-primary font-bold font-english">{activeCustomer.customer_code}</span>
                  </div>
                </div>
              </div>

              {/* Profile Ledger Info */}
              <div className="flex-1 overflow-y-auto py-4 space-y-5">
                
                {/* Contact detail cards */}
                <div className="space-y-2.5 text-right bg-gray-50 p-3 rounded-xl border border-gray-100">
                  <div className={`flex items-center gap-2.5 text-sm text-gray-600 justify-end ${isRtl ? 'flex-row' : 'flex-row-reverse'}`}>
                    <span className="font-english font-medium">{activeCustomer.mobile_number}</span>
                    <Phone size={14} className="text-gray-400" />
                  </div>
                  <div className={`flex items-center gap-2.5 text-sm text-gray-600 justify-end ${isRtl ? 'flex-row' : 'flex-row-reverse'}`}>
                    <span className="font-urdu-sans">{activeCustomer.address ? `${activeCustomer.address}، ${activeCustomer.city}` : activeCustomer.city}</span>
                    <MapPin size={14} className="text-gray-400" />
                  </div>
                  <div className={`flex items-center gap-2.5 text-sm text-gray-600 justify-end ${isRtl ? 'flex-row' : 'flex-row-reverse'}`}>
                    <span className="font-english">{new Date(activeCustomer.created_at).toLocaleDateString()}</span>
                    <Calendar size={14} className="text-gray-400" />
                  </div>
                </div>

                {/* Financial Ledger Mini Cards */}
                <div className="grid grid-cols-3 gap-2">
                  <div className="p-3 bg-gray-50 border border-gray-200 rounded-xl text-center flex flex-col justify-center">
                    <span className="text-[10px] text-gray-500 font-urdu-sans">{t('totalPurchases')}</span>
                    <span className="text-sm font-bold font-english text-primary mt-1">Rs. {ledgerStats.totalPurchases.toLocaleString()}</span>
                  </div>
                  <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-center flex flex-col justify-center">
                    <span className="text-[10px] text-gray-500 font-urdu-sans">{t('totalPaid')}</span>
                    <span className="text-sm font-bold font-english text-emerald-800 mt-1">Rs. {ledgerStats.totalPaid.toLocaleString()}</span>
                  </div>
                  <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-center flex flex-col justify-center shadow-inner">
                    <span className="text-[10px] text-gray-500 font-urdu-sans">{t('totalOutstanding')}</span>
                    <span className="text-sm font-bold font-english text-red-800 mt-1">Rs. {ledgerStats.totalOutstanding.toLocaleString()}</span>
                  </div>
                </div>

                {/* Transaction Ledger Table */}
                <div className="space-y-3 pt-2">
                  <div className={`flex items-center gap-1.5 justify-end ${isRtl ? 'flex-row' : 'flex-row-reverse'}`}>
                    <span className="text-sm font-bold text-primary font-nastaliq">{t('invoiceHistory')}</span>
                    <Receipt size={16} className="text-primary" />
                  </div>

                  <div className="space-y-2">
                    {ledgerStats.sales.length === 0 ? (
                      <p className="text-xs text-center text-gray-400 py-6 font-urdu-sans">خریداری کا کوئی ریکارڈ موجود نہیں ہے۔</p>
                    ) : (
                      ledgerStats.sales.map((sale: DbSale) => (
                        <div key={sale.id} className="mobile-card p-3 flex justify-between items-center cursor-pointer" onClick={() => router.push(`/sales/${sale.id}`)}>
                          <div className="text-left font-english">
                            <p className="font-bold text-[15px] text-gray-900 leading-none">Rs. {sale.total_amount.toLocaleString()}</p>
                            <span className="text-[10px] text-gray-500">{new Date(sale.created_at).toLocaleDateString()}</span>
                          </div>
                          <div className="text-right">
                            <span className="font-bold text-primary text-[11px] font-english block">{sale.invoice_number}</span>
                            <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold mt-1.5 inline-block font-urdu-sans ${sale.due_amount > 0 ? 'bg-amber-100 text-amber-800' : 'bg-emerald-100 text-emerald-800'}`}>
                              {sale.due_amount > 0 ? 'بقایا جات' : 'ادا شدہ'}
                            </span>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>

              </div>
            </div>
          )}

          {!activeCustomer && (
            <div className="hidden xl:flex w-96 bg-gray-50 border border-gray-200 border-dashed rounded-xl items-center justify-center text-gray-400 font-urdu-sans text-xs">
              کسی گاہک پر کلک کر کے اس کا لیجر دیکھیں۔
            </div>
          )}

        </main>
      </div>

      {/* Mobile FAB */}
      {!showMobileLedger && (
        <button onClick={handleOpenAddModal} className="md:hidden mobile-fab">
          <Plus size={28} />
        </button>
      )}

      {/* Bottom Nav */}
      <BottomNav />

      {/* ADD/EDIT MODAL */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/60 z-[100] flex items-center justify-center p-4 backdrop-blur-xs">
          <div className="bg-white border border-gray-200 rounded-xl shadow-2xl w-full max-w-md overflow-hidden relative">
            <div className="absolute top-0 left-0 right-0 h-1 bg-primary"></div>
            <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
              <span className="font-nastaliq text-md font-bold text-primary">
                {modalMode === 'add' ? t('addCustomer') : t('editCustomer')}
              </span>
              <button onClick={() => setIsModalOpen(false)} className="text-gray-400 hover:text-gray-600">
                <X size={20} />
              </button>
            </div>
            
            <form onSubmit={handleSaveCustomer} className="p-6 space-y-4">
              <div className="space-y-1 text-right">
                <label className="text-xs font-bold text-gray-700 font-urdu-sans">{t('custName')} *</label>
                <input required type="text" value={name} onChange={e => setName(e.target.value)} className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm text-right font-urdu-sans" />
              </div>
              <div className="space-y-1 text-right">
                <label className="text-xs font-bold text-gray-700 font-urdu-sans">{t('custMobile')} *</label>
                <input required type="text" placeholder="03001234567" value={mobile} onChange={e => setMobile(e.target.value)} className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm text-right font-english" />
              </div>
              <div className="space-y-1 text-right">
                <label className="text-xs font-bold text-gray-700 font-urdu-sans">{t('custCity')} *</label>
                <input required type="text" value={city} onChange={e => setCity(e.target.value)} className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm text-right font-urdu-sans" />
              </div>
              <div className="space-y-1 text-right">
                <label className="text-xs font-bold text-gray-700 font-urdu-sans">{t('custAddress')}</label>
                <textarea rows={2} value={address} onChange={e => setAddress(e.target.value)} className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm text-right font-urdu-sans" />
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
