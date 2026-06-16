'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useLanguage } from '@/components/LanguageContext';
import { dbAdapter, DbSale, DbCustomer, DbProduct } from '@/lib/dbAdapter';
import Sidebar from '@/components/Sidebar';
import Header from '@/components/Header';
import BottomNav from '@/components/BottomNav';
import {
  Receipt,
  Search,
  Plus,
  Eye,
  Ban,
  TrendingUp,
  PlusCircle,
  Trash2,
  X,
  Filter
} from 'lucide-react';

export default function SalesPage() {
  const router = useRouter();
  const { t, isRtl } = useLanguage();

  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [currentUser, setCurrentUser] = useState<any>(null);

  // Lists
  const [sales, setSales] = useState<DbSale[]>([]);
  const [customers, setCustomers] = useState<DbCustomer[]>([]);
  const [products, setProducts] = useState<DbProduct[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  // Sales modal
  const [isSaleModalOpen, setIsSaleModalOpen] = useState(false);
  const [selectedCustomerId, setSelectedCustomerId] = useState('');
  const [saleItems, setSaleItems] = useState<{ productId: string; quantity: number; salePrice: number }[]>([
    { productId: '', quantity: 1, salePrice: 0 }
  ]);
  const [salePaidAmount, setSalePaidAmount] = useState('');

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
    loadSalesData();
  }, [router]);

  const loadSalesData = async () => {
    try {
      dbAdapter.initLocalStorageDB();
      const list = await dbAdapter.sales.getAll();
      setSales(list.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()));

      const custs = await dbAdapter.customers.getAll();
      setCustomers(custs);
      if (custs.length > 0) setSelectedCustomerId(custs[0].id);

      const prods = await dbAdapter.products.getAll();
      setProducts(prods);
    } catch (e) {
      console.error(e);
    }
  };

  const handleCancelSale = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!confirm(isRtl ? 'کیا آپ واقعی یہ سیل منسوخ کرنا چاہتے ہیں؟ اس سے اسٹاک واپس ہو جائے گا۔' : 'Are you sure you want to cancel this sale? Stock will be restored.')) return;
    try {
      await dbAdapter.sales.cancel(id);
      loadSalesData();
      alert(isRtl ? 'سیل منسوخ کر دی گئی ہے اور اسٹاک بحال کر دیا گیا ہے!' : 'Sale cancelled and stock restored!');
    } catch (err) {
      console.error(err);
    }
  };

  const handleAddSaleItem = () => {
    setSaleItems([...saleItems, { productId: products[0]?.id || '', quantity: 1, salePrice: products[0]?.sale_price || 0 }]);
  };

  const handleRemoveSaleItem = (index: number) => {
    const updated = saleItems.filter((_, i) => i !== index);
    setSaleItems(updated);
  };

  const handleSaleItemChange = (index: number, field: string, value: any) => {
    const updated = [...saleItems];
    if (field === 'productId') {
      const prod = products.find(p => p.id === value);
      updated[index].productId = value;
      updated[index].salePrice = prod ? prod.sale_price : 0;
    } else if (field === 'quantity') {
      updated[index].quantity = Number(value);
    } else if (field === 'salePrice') {
      updated[index].salePrice = Number(value);
    }
    setSaleItems(updated);
  };

  const calculateSaleTotal = () => {
    return saleItems.reduce((sum, item) => sum + (item.quantity * item.salePrice), 0);
  };

  const handleCreateSale = async (e: React.FormEvent) => {
    e.preventDefault();
    const invalidItem = saleItems.find(item => item.productId === '' || item.quantity <= 0);
    if (invalidItem || !selectedCustomerId) {
      alert(isRtl ? 'براہ کرم تمام معلومات درست درج کریں!' : 'Please enter valid details!');
      return;
    }

    try {
      await dbAdapter.sales.create(
        selectedCustomerId,
        saleItems,
        Number(salePaidAmount || 0),
        currentUser.id
      );

      setSelectedCustomerId(customers[0]?.id || '');
      setSaleItems([{ productId: products[0]?.id || '', quantity: 1, salePrice: products[0]?.sale_price || 0 }]);
      setSalePaidAmount('');
      setIsSaleModalOpen(false);
      loadSalesData();
      alert(isRtl ? 'انوائس کامیابی سے بنا دی گئی ہے!' : 'Invoice created successfully!');
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    if (products.length > 0 && saleItems.length === 1 && saleItems[0].productId === '') {
      setSaleItems([{ productId: products[0].id, quantity: 1, salePrice: products[0].sale_price }]);
    }
  }, [products, isSaleModalOpen]);

  // Filters
  const filteredSales = sales.filter(s => {
    const matchesSearch = s.invoice_number.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          s.customer_name?.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesStatus = statusFilter === 'all' || 
                          (statusFilter === 'due' && s.due_amount > 0 && s.status === 'COMPLETED') ||
                          (statusFilter === 'paid' && s.due_amount === 0 && s.status === 'COMPLETED') ||
                          (statusFilter === 'cancelled' && s.status === 'CANCELLED');
    
    return matchesSearch && matchesStatus;
  });

  const isAdmin = currentUser?.role === 'admin';
  const totalSalesAmount = filteredSales.filter(s => s.status !== 'CANCELLED').reduce((sum, s) => sum + s.total_amount, 0);

  return (
    <div className="min-h-screen bg-background-gray flex">
      {/* Sidebar (Desktop) */}
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      {/* Wrapper */}
      <div className={`flex-1 flex flex-col min-w-0 transition-all duration-300 ${sidebarOpen ? (isRtl ? 'lg:mr-72' : 'lg:ml-72') : (isRtl ? 'lg:mr-0' : 'lg:ml-0')}`}>
        <Header onMenuToggle={() => setSidebarOpen(!sidebarOpen)} pageTitleKey="sales" />

        <main className="flex-1 p-4 md:p-6 space-y-6 mobile-page-content">

          {/* Desktop Top Controls */}
          <div className="hidden md:flex bg-white border border-gray-200 rounded-xl p-5 shadow-xs flex-col md:flex-row gap-4 items-center justify-between">
            <div className={`flex items-center gap-2 ${isRtl ? 'flex-row' : 'flex-row-reverse'}`}>
              <Receipt className="text-primary" size={20} />
              <h2 className="text-md font-bold text-primary font-nastaliq">سیلز اور انوائسز ہسٹری</h2>
            </div>
            <div className="flex flex-wrap gap-2">
              <button onClick={() => setIsSaleModalOpen(true)} className="flex items-center gap-1.5 px-3 py-2 bg-primary hover:bg-primary-container text-white text-xs font-bold rounded-lg transition-colors font-urdu-sans active:scale-95 cursor-pointer">
                <Plus size={14} /> {t('newSale')}
              </button>
              <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="py-1.5 px-3 border border-gray-300 rounded-lg text-xs font-urdu-sans">
                <option value="all">{isRtl ? 'تمام انوائسز' : 'All Invoices'}</option>
                <option value="paid">{isRtl ? 'ادا شدہ' : 'Paid'}</option>
                <option value="due">{isRtl ? 'بقایا جات' : 'Outstanding'}</option>
                <option value="cancelled">{isRtl ? 'منسوخ شدہ' : 'Cancelled'}</option>
              </select>
              <div className="relative">
                <input type="text" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} placeholder="تلاش کریں..." className={`w-64 py-1.5 px-3 border border-gray-300 rounded-lg text-xs font-urdu-sans ${isRtl ? 'text-right pr-8' : 'text-left pl-8'}`} />
                <Search size={14} className={`absolute top-1/2 -translate-y-1/2 text-gray-400 ${isRtl ? 'right-2.5' : 'left-2.5'}`} />
              </div>
            </div>
          </div>

          {/* Mobile Top Controls (erp_3 style) */}
          <div className="md:hidden space-y-4">
            <div className="relative group">
              <Search size={20} className={`absolute top-1/2 -translate-y-1/2 text-gray-400 ${isRtl ? 'right-3' : 'left-3'}`} />
              <input type="text" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} placeholder="انوائس تلاش کریں..." className={`w-full bg-white border border-gray-300 rounded-xl py-3 text-sm font-urdu-sans focus:border-primary focus:ring-1 focus:ring-primary shadow-sm ${isRtl ? 'pr-10 text-right' : 'pl-10 text-left'}`} />
            </div>
            
            <div className={`flex items-center gap-2 overflow-x-auto pb-2 no-scrollbar ${isRtl ? 'flex-row' : 'flex-row-reverse'}`}>
              <button className="flex items-center gap-1.5 px-4 py-2 bg-primary text-white rounded-full whitespace-nowrap shadow-sm text-xs cursor-pointer">
                <Filter size={14} />
                <span className="font-urdu-sans font-bold">فلٹر</span>
              </button>
              <button onClick={() => setStatusFilter('all')} className={`filter-pill ${statusFilter === 'all' ? 'filter-pill-active' : 'filter-pill-inactive'} font-urdu-sans`}>تمام</button>
              <button onClick={() => setStatusFilter('paid')} className={`filter-pill ${statusFilter === 'paid' ? 'filter-pill-active' : 'filter-pill-inactive'} font-urdu-sans`}>ادا شدہ</button>
              <button onClick={() => setStatusFilter('due')} className={`filter-pill ${statusFilter === 'due' ? 'filter-pill-active' : 'filter-pill-inactive'} font-urdu-sans`}>زیر التواء</button>
              <button onClick={() => setStatusFilter('cancelled')} className={`filter-pill ${statusFilter === 'cancelled' ? 'filter-pill-active' : 'filter-pill-inactive'} font-urdu-sans`}>منسوخ</button>
            </div>
          </div>

          {/* Desktop Table */}
          <div className="hidden md:block bg-white border border-gray-200 rounded-xl p-5 shadow-xs overflow-x-auto">
            <table className="w-full text-right border-collapse divide-y divide-gray-100">
              <thead>
                <tr className="text-gray-400 text-xs font-bold bg-gray-50/50">
                  <th className="px-4 py-3">{t('invoiceNum')}</th>
                  <th className="px-4 py-3 text-center">{t('custName')}</th>
                  <th className="px-4 py-3 text-center">{t('totalAmount')}</th>
                  <th className="px-4 py-3 text-center">{t('paidAmount')}</th>
                  <th className="px-4 py-3 text-center">{t('dueAmount')}</th>
                  <th className="px-4 py-3 text-center">عہدہ (اسٹیٹس)</th>
                  <th className="px-4 py-3 text-left">{t('actionActions')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50 text-xs font-medium">
                {filteredSales.map((sale) => {
                  const isCancelled = sale.status === 'CANCELLED';
                  const hasDues = sale.due_amount > 0 && !isCancelled;
                  return (
                    <tr key={sale.id} className={`hover:bg-gray-50/50 transition-colors cursor-pointer ${isCancelled ? 'opacity-55 bg-gray-50/20' : ''}`} onClick={() => router.push(`/sales/${sale.id}`)}>
                      <td className="px-4 py-4 font-english text-primary font-bold">{sale.invoice_number}</td>
                      <td className="px-4 py-4 text-center font-bold text-gray-800 font-urdu-sans">{sale.customer_name}</td>
                      <td className="px-4 py-4 text-center font-english text-gray-900">Rs. {sale.total_amount.toLocaleString()}</td>
                      <td className="px-4 py-4 text-center font-english text-emerald-700">Rs. {sale.paid_amount.toLocaleString()}</td>
                      <td className="px-4 py-4 text-center font-english text-red-700 font-bold">{sale.due_amount > 0 ? `Rs. ${sale.due_amount.toLocaleString()}` : '-'}</td>
                      <td className="px-4 py-4 text-center">
                        <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold font-urdu-sans ${isCancelled ? 'bg-gray-100 text-gray-600' : hasDues ? 'bg-amber-100 text-amber-800' : 'bg-emerald-100 text-emerald-800'}`}>
                          {isCancelled ? 'منسوخ شدہ' : hasDues ? 'بقایا رقم' : 'مکمل ادا شدہ'}
                        </span>
                      </td>
                      <td className="px-4 py-4 text-left">
                        <div className="flex gap-2 justify-end" onClick={e => e.stopPropagation()}>
                          <button onClick={() => router.push(`/sales/${sale.id}`)} className="p-1 text-gray-500 hover:text-primary hover:bg-gray-100 rounded"><Eye size={14} /></button>
                          {!isCancelled && isAdmin && (
                            <button onClick={(e) => handleCancelSale(sale.id, e)} className="p-1 text-gray-500 hover:text-red-600 hover:bg-red-50 rounded"><Ban size={14} /></button>
                          )}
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
            <h2 className={`mobile-section-title ${isRtl ? 'text-right' : 'text-left'}`}>حالیہ انوائسز</h2>
            {filteredSales.map((sale) => {
              const isCancelled = sale.status === 'CANCELLED';
              const hasDues = sale.due_amount > 0 && !isCancelled;
              
              let badgeClass = 'badge-paid';
              let badgeText = 'ادا شدہ';
              if (isCancelled) { badgeClass = 'badge-cancelled'; badgeText = 'منسوخ'; }
              else if (hasDues) { badgeClass = 'badge-pending'; badgeText = 'زیر التواء'; }

              return (
                <div key={sale.id} onClick={() => router.push(`/sales/${sale.id}`)} className="mobile-card p-4 cursor-pointer">
                  <div className={`flex justify-between items-start mb-3 ${isRtl ? 'flex-row' : 'flex-row-reverse'}`}>
                    <div className={isRtl ? 'text-right' : 'text-left'}>
                      <p className="font-urdu-sans font-bold text-[15px] text-gray-900 leading-tight">{sale.customer_name}</p>
                      <p className="font-english text-[11px] text-gray-500 mt-0.5">{sale.invoice_number}</p>
                    </div>
                    <span className={`${badgeClass} font-urdu-sans`}>{badgeText}</span>
                  </div>
                  <div className={`flex justify-between items-end border-t border-dashed border-gray-200 pt-3 mt-3 ${isRtl ? 'flex-row' : 'flex-row-reverse'}`}>
                    <div className={isRtl ? 'text-right' : 'text-left'}>
                      <p className="text-[11px] text-gray-500 font-urdu-sans">تاریخ</p>
                      <p className="font-urdu-sans text-[13px] text-gray-700 font-medium">
                        {new Date(sale.created_at).toLocaleDateString('ur-PK', { day: 'numeric', month: 'long', year: 'numeric' })}
                      </p>
                    </div>
                    <div className={isRtl ? 'text-left' : 'text-right'}>
                      <p className="text-[11px] text-gray-500 font-urdu-sans">کل رقم</p>
                      <p className="font-english text-[18px] font-bold text-primary">Rs. {sale.total_amount.toLocaleString()}</p>
                    </div>
                  </div>
                </div>
              );
            })}
            
            {/* Mobile Summary Widget */}
            <div className="mobile-stats-card mt-6">
              <div className="relative z-10 space-y-1 text-right">
                <p className="font-urdu-sans text-xs opacity-80 text-white/80">فلٹر شدہ مجموعی فروخت</p>
                <p className="font-english text-[32px] font-bold tracking-tight">Rs. {totalSalesAmount.toLocaleString()}</p>
                <div className="flex items-center justify-end gap-1.5 text-emerald-300 mt-2">
                  <span className="font-urdu-sans text-[10px] font-medium">موجودہ فہرست کے مطابق</span>
                  <TrendingUp size={14} />
                </div>
              </div>
            </div>
          </div>

        </main>
      </div>

      {/* Mobile FAB */}
      <button onClick={() => setIsSaleModalOpen(true)} className="md:hidden mobile-fab">
        <Plus size={28} />
      </button>

      {/* Bottom Nav */}
      <BottomNav />

      {/* NEW SALE MODAL */}
      {isSaleModalOpen && (
        <div className="fixed inset-0 bg-black/60 z-[100] flex items-center justify-center p-4 backdrop-blur-xs">
          <div className="bg-white border border-gray-200 rounded-xl shadow-2xl w-full max-w-2xl overflow-hidden relative">
            <div className="absolute top-0 left-0 right-0 h-1.5 bg-primary"></div>
            <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
              <span className="font-nastaliq text-md font-bold text-primary">{t('newSale')}</span>
              <button onClick={() => setIsSaleModalOpen(false)} className="text-gray-400 hover:text-gray-600">
                <X size={20} />
              </button>
            </div>
            
            <form onSubmit={handleCreateSale} className="p-6 space-y-4 max-h-[80vh] overflow-y-auto">
              <div className="space-y-1 text-right">
                <label className="text-xs font-bold text-gray-700 font-urdu-sans">{t('selectCustomer')} *</label>
                <select value={selectedCustomerId} onChange={e => setSelectedCustomerId(e.target.value)} className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm text-right">
                  {customers.map(c => (
                    <option key={c.id} value={c.id}>{c.name} ({c.city}) - {c.mobile_number}</option>
                  ))}
                </select>
              </div>

              <div className="space-y-3 pt-2">
                <div className="flex items-center justify-between">
                  <button type="button" onClick={handleAddSaleItem} className="text-xs font-bold text-primary hover:text-primary-light flex items-center gap-1 font-urdu-sans">
                    <PlusCircle size={14} /> پروڈکٹ شامل کریں
                  </button>
                  <span className="text-xs font-bold text-gray-700 font-urdu-sans">آئٹم کی تفصیلات</span>
                </div>

                {saleItems.map((item, index) => (
                  <div key={index} className="p-3 bg-gray-50 border border-gray-200 rounded-lg flex flex-col md:flex-row gap-3 items-end">
                    {saleItems.length > 1 && (
                      <button type="button" onClick={() => handleRemoveSaleItem(index)} className="p-2 text-red-600 hover:bg-red-50 rounded-lg mb-1">
                        <Trash2 size={16} />
                      </button>
                    )}
                    <div className="w-full md:w-24 space-y-1 text-right">
                      <label className="text-[10px] font-bold text-gray-500 font-urdu-sans">{t('qty')}</label>
                      <input type="number" min="1" required value={item.quantity} onChange={e => handleSaleItemChange(index, 'quantity', e.target.value)} className="w-full px-2.5 py-1.5 border border-gray-300 rounded-md text-sm text-center font-english" />
                    </div>
                    <div className="w-full md:w-32 space-y-1 text-right">
                      <label className="text-[10px] font-bold text-gray-500 font-urdu-sans">{t('unitPrice')}</label>
                      <input type="number" required value={item.salePrice} onChange={e => handleSaleItemChange(index, 'salePrice', e.target.value)} className="w-full px-2.5 py-1.5 border border-gray-300 rounded-md text-sm text-center font-english" />
                    </div>
                    <div className="flex-1 space-y-1 text-right w-full">
                      <label className="text-[10px] font-bold text-gray-500 font-urdu-sans">{t('selectProduct')}</label>
                      <select value={item.productId} onChange={e => handleSaleItemChange(index, 'productId', e.target.value)} className="w-full px-2.5 py-1.5 border border-gray-300 rounded-md text-sm text-right">
                        {products.map(p => (
                          <option key={p.id} value={p.id}>{p.name} (Rs. {p.sale_price}) [اسٹاک: {p.stock_quantity}]</option>
                        ))}
                      </select>
                    </div>
                  </div>
                ))}
              </div>

              <div className="bg-primary/5 border border-primary/10 rounded-xl p-4 flex flex-col md:flex-row gap-4 justify-between items-center text-right">
                <div className="flex flex-col">
                  <span className="text-[10px] text-gray-500 font-urdu-sans">{t('dueAmount')}</span>
                  <span className="text-lg font-bold text-red-700 font-english">Rs. {(calculateSaleTotal() - Number(salePaidAmount || 0)).toLocaleString()}</span>
                </div>
                <div className="space-y-1 w-full md:w-40">
                  <label className="text-[10px] font-bold text-gray-500 font-urdu-sans">{t('paidAmount')}</label>
                  <input type="number" placeholder="0" value={salePaidAmount} onChange={e => setSalePaidAmount(e.target.value)} className="w-full px-3 py-1.5 border border-gray-300 rounded-md text-sm text-center font-english" />
                </div>
                <div className="flex flex-col">
                  <span className="text-[10px] text-gray-500 font-urdu-sans">{t('totalAmount')}</span>
                  <span className="text-lg font-bold text-primary font-english">Rs. {calculateSaleTotal().toLocaleString()}</span>
                </div>
              </div>

              <div className="flex gap-2 justify-end pt-2">
                <button type="button" onClick={() => setIsSaleModalOpen(false)} className="px-4 py-2 border border-gray-300 text-gray-700 text-xs rounded-lg font-urdu-sans">{t('actionCancel')}</button>
                <button type="submit" className="px-5 py-2.5 bg-primary hover:bg-primary-container text-white text-xs rounded-lg font-urdu-sans font-bold shadow-md active:scale-97 cursor-pointer">{t('newInvoice')}</button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
