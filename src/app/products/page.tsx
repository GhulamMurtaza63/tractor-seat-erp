'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useLanguage } from '@/components/LanguageContext';
import { dbAdapter, TRACTOR_MODELS, PRODUCT_TYPES } from '@/lib/dbAdapter';
import Sidebar from '@/components/Sidebar';
import Header from '@/components/Header';
import BottomNav from '@/components/BottomNav';
import {
  Package,
  Search,
  Plus,
  Edit,
  Trash2,
  BadgeAlert,
  X,
  Filter,
  PackageOpen
} from 'lucide-react';

export default function ProductsPage() {
  const router = useRouter();
  const { t, isRtl } = useLanguage();

  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [currentUser, setCurrentUser] = useState<any>(null);

  // Data State
  const [products, setProducts] = useState<any[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [tractorFilter, setTractorFilter] = useState('all');
  const [typeFilter, setTypeFilter] = useState('all');

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<'add' | 'edit'>('add');
  const [editingProductId, setEditingProductId] = useState<string | null>(null);

  // Form Fields
  const [name, setName] = useState('');
  const [tractorModel, setTractorModel] = useState(TRACTOR_MODELS[0]);
  const [productType, setProductType] = useState(PRODUCT_TYPES[0]);
  const [purchasePrice, setPurchasePrice] = useState('');
  const [salePrice, setSalePrice] = useState('');
  const [stockQty, setStockQty] = useState('');
  const [minAlert, setMinAlert] = useState('20');

  useEffect(() => {
    if (window.innerWidth < 1024) setSidebarOpen(false);
    const user = dbAdapter.auth.getCurrentUser();
    if (!user) { router.replace('/login'); return; }
    setCurrentUser(user);
    loadProducts();
  }, [router]);

  const loadProducts = async () => {
    try {
      dbAdapter.initLocalStorageDB();
      const data = await dbAdapter.products.getAll();
      setProducts(data as any[]);
    } catch (e) { console.error(e); }
  };

  const isAdmin = currentUser?.role === 'admin';

  const handleOpenAddModal = () => {
    setModalMode('add');
    setEditingProductId(null);
    setName(''); setTractorModel(TRACTOR_MODELS[0]); setProductType(PRODUCT_TYPES[0]);
    setPurchasePrice(''); setSalePrice(''); setStockQty(''); setMinAlert('20');
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (prod: any) => {
    setModalMode('edit');
    setEditingProductId(prod.id);
    setName(prod.name);
    setTractorModel(prod.tractor_model || TRACTOR_MODELS[0]);
    setProductType(prod.product_type || PRODUCT_TYPES[0]);
    setPurchasePrice(String(prod.purchase_price));
    setSalePrice(String(prod.sale_price));
    setStockQty(String(prod.stock_quantity));
    setMinAlert(String(prod.min_stock_alert));
    setIsModalOpen(true);
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const autoName = name || `${tractorModel} ${productType}`;
      const payload = {
        name: autoName,
        category: 'ٹریکٹر سیٹ کور',
        tractor_model: tractorModel,
        product_type: productType,
        purchase_price: Number(purchasePrice),
        sale_price: Number(salePrice),
        stock_quantity: Number(stockQty),
        min_stock_alert: Number(minAlert)
      };
      if (modalMode === 'add') {
        await dbAdapter.products.add(payload);
      } else if (editingProductId) {
        await dbAdapter.products.edit(editingProductId, payload);
      }
      setIsModalOpen(false);
      loadProducts();
      alert(isRtl ? 'مصنوعات کامیابی سے محفوظ ہو گئی ہیں!' : 'Product saved successfully!');
    } catch (e) { console.error(e); }
  };

  const handleDeleteProduct = async (id: string) => {
    if (!confirm(t('confirmDelete'))) return;
    try {
      await dbAdapter.products.delete(id);
      loadProducts();
    } catch (e) { console.error(e); }
  };

  const filteredProducts = products.filter((p: any) => {
    const matchSearch = p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.product_code.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (p.tractor_model || '').includes(searchQuery) ||
      (p.product_type || '').includes(searchQuery);
    const matchTractor = tractorFilter === 'all' || (p.tractor_model || '') === tractorFilter;
    const matchType = typeFilter === 'all' || (p.product_type || '') === typeFilter;
    return matchSearch && matchTractor && matchType;
  });

  return (
    <div className="min-h-screen bg-background-gray flex">
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <div className={`flex-1 flex flex-col min-w-0 transition-all duration-300 ${sidebarOpen ? (isRtl ? 'lg:mr-72' : 'lg:ml-72') : (isRtl ? 'lg:mr-0' : 'lg:ml-0')}`}>
        <Header onMenuToggle={() => setSidebarOpen(!sidebarOpen)} pageTitleKey="products" />

        <main className="flex-1 p-4 md:p-6 space-y-6 mobile-page-content">

          {/* Desktop Top Controls */}
          <div className="hidden md:flex bg-white border border-gray-200 rounded-xl shadow-xs p-5 flex-col md:flex-row gap-4 items-center justify-between">
            <div className={`flex items-center gap-2 ${isRtl ? 'flex-row' : 'flex-row-reverse'}`}>
              <Package className="text-primary" size={20} />
              <h2 className="text-md font-bold text-primary font-nastaliq">پروڈکٹس مینیجر</h2>
            </div>

            <div className="flex flex-wrap gap-2 w-full md:w-auto">
              {isAdmin && (
                <button onClick={handleOpenAddModal} className="flex items-center gap-1.5 px-3 py-2 bg-primary hover:bg-primary-container text-white text-xs font-bold rounded-lg transition-colors font-urdu-sans active:scale-95 cursor-pointer">
                  <Plus size={14} /> {t('addProduct')}
                </button>
              )}
              <select value={tractorFilter} onChange={e => setTractorFilter(e.target.value)} className="py-1.5 px-3 border border-gray-300 rounded-lg text-xs font-urdu-sans">
                <option value="all">{isRtl ? 'تمام ٹریکٹر ماڈل' : 'All Models'}</option>
                {TRACTOR_MODELS.map(m => <option key={m} value={m}>{m}</option>)}
              </select>
              <select value={typeFilter} onChange={e => setTypeFilter(e.target.value)} className="py-1.5 px-3 border border-gray-300 rounded-lg text-xs font-urdu-sans">
                <option value="all">{isRtl ? 'تمام اقسام' : 'All Types'}</option>
                {PRODUCT_TYPES.map(tp => <option key={tp} value={tp}>{tp}</option>)}
              </select>
              <div className="relative md:w-56">
                <input type="text" value={searchQuery} onChange={e => setSearchQuery(e.target.value)} placeholder={t('searchProductPlaceholder')} className={`w-full py-1.5 px-3 border border-gray-300 rounded-lg text-xs font-urdu-sans ${isRtl ? 'text-right pr-8' : 'text-left pl-8'}`} />
                <Search size={14} className={`absolute top-1/2 -translate-y-1/2 text-gray-400 ${isRtl ? 'right-2.5' : 'left-2.5'}`} />
              </div>
            </div>
          </div>

          {/* Mobile Top Controls (erp_3 style) */}
          <div className="md:hidden space-y-4">
            <div className="relative group">
              <Search size={20} className={`absolute top-1/2 -translate-y-1/2 text-gray-400 ${isRtl ? 'right-3' : 'left-3'}`} />
              <input type="text" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} placeholder="پروڈکٹ تلاش کریں..." className={`w-full bg-white border border-gray-300 rounded-xl py-3 text-sm font-urdu-sans focus:border-primary focus:ring-1 focus:ring-primary shadow-sm ${isRtl ? 'pr-10 text-right' : 'pl-10 text-left'}`} />
            </div>
            
            <div className={`flex items-center gap-2 overflow-x-auto pb-2 no-scrollbar ${isRtl ? 'flex-row' : 'flex-row-reverse'}`}>
              <button className="flex items-center gap-1.5 px-4 py-2 bg-primary text-white rounded-full whitespace-nowrap shadow-sm text-xs cursor-pointer">
                <Filter size={14} />
                <span className="font-urdu-sans font-bold">فلٹر</span>
              </button>
              <button onClick={() => setTractorFilter('all')} className={`filter-pill ${tractorFilter === 'all' ? 'filter-pill-active' : 'filter-pill-inactive'} font-urdu-sans`}>تمام</button>
              {TRACTOR_MODELS.slice(0, 3).map(m => (
                <button key={m} onClick={() => setTractorFilter(m)} className={`filter-pill ${tractorFilter === m ? 'filter-pill-active' : 'filter-pill-inactive'} font-urdu-sans`}>{m}</button>
              ))}
            </div>
          </div>

          {/* Desktop Product Grid Table */}
          <div className="hidden md:block bg-white border border-gray-200 rounded-xl shadow-xs p-5 overflow-x-auto mt-4">
            <table className="w-full text-right border-collapse divide-y divide-gray-100">
              <thead>
                <tr className="text-gray-400 text-xs font-bold bg-gray-50/50">
                  <th className="px-3 py-3">{t('prodCode')}</th>
                  <th className="px-3 py-3 text-center">{t('prodName')}</th>
                  <th className="px-3 py-3 text-center">{t('tractorModel')}</th>
                  <th className="px-3 py-3 text-center">{t('productType')}</th>
                  {isAdmin && <th className="px-3 py-3 text-center">{t('purchasePrice')}</th>}
                  <th className="px-3 py-3 text-center">{t('salePrice')}</th>
                  <th className="px-3 py-3 text-center">{t('currentStock')}</th>
                  {isAdmin && <th className="px-3 py-3 text-left">{t('actionActions')}</th>}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50 text-xs font-medium">
                {filteredProducts.map(p => {
                  const isLowStock = p.stock_quantity <= p.min_stock_alert;
                  return (
                    <tr key={p.id} className={`hover:bg-primary/5 transition-colors ${isLowStock ? 'bg-red-50/30' : ''}`}>
                      <td className="px-3 py-4 font-english text-primary font-bold">{p.product_code}</td>
                      <td className="px-3 py-4 text-center font-bold text-gray-800 font-urdu-sans">{p.name}</td>
                      <td className="px-3 py-4 text-center font-urdu-sans text-gray-600">{p.tractor_model || '—'}</td>
                      <td className="px-3 py-4 text-center font-urdu-sans">
                        <span className="px-2 py-0.5 bg-gray-100 text-gray-600 rounded text-[10px]">{p.product_type || '—'}</span>
                      </td>
                      {isAdmin && <td className="px-3 py-4 text-center font-english text-gray-500">Rs. {p.purchase_price.toLocaleString()}</td>}
                      <td className="px-3 py-4 text-center font-english text-emerald-700 font-bold">Rs. {p.sale_price.toLocaleString()}</td>
                      <td className="px-3 py-4 text-center">
                        <div className={`flex items-center justify-center gap-1 font-english font-bold ${isLowStock ? 'text-red-600' : 'text-gray-700'}`}>
                          {p.stock_quantity}
                          {isLowStock && <BadgeAlert size={14} className="text-red-500 animate-pulse" />}
                        </div>
                      </td>
                      {isAdmin && (
                        <td className="px-3 py-4 text-left">
                          <div className="flex gap-1.5 justify-end">
                            <button onClick={() => handleOpenEditModal(p)} className="p-1 text-gray-500 hover:text-primary hover:bg-gray-100 rounded"><Edit size={14} /></button>
                            <button onClick={() => handleDeleteProduct(p.id)} className="p-1 text-gray-500 hover:text-red-600 hover:bg-red-50 rounded"><Trash2 size={14} /></button>
                          </div>
                        </td>
                      )}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Mobile Card List */}
          <div className="md:hidden space-y-4">
            <h2 className={`mobile-section-title ${isRtl ? 'text-right' : 'text-left'}`}>پروڈکٹس اور اسٹاک</h2>
            {filteredProducts.map((p) => {
              const isLowStock = p.stock_quantity <= p.min_stock_alert;
              let badgeClass = 'badge-paid';
              let badgeText = `${p.stock_quantity} اسٹاک میں`;
              
              if (isLowStock) {
                badgeClass = 'badge-unpaid';
                badgeText = `${p.stock_quantity} کم اسٹاک`;
              }

              return (
                <div key={p.id} className="mobile-card p-4">
                  <div className={`flex justify-between items-start mb-2 ${isRtl ? 'flex-row' : 'flex-row-reverse'}`}>
                    <div className={isRtl ? 'text-right' : 'text-left'}>
                      <p className="font-urdu-sans font-bold text-[15px] text-gray-900 leading-tight">{p.name}</p>
                      <p className="font-english text-[11px] text-gray-500 mt-0.5">{p.product_code}</p>
                    </div>
                    <span className={`${badgeClass} font-urdu-sans whitespace-nowrap`}>{badgeText}</span>
                  </div>
                  
                  <div className="flex gap-2 my-2">
                    <span className="px-2 py-0.5 bg-gray-100 text-gray-600 rounded text-[10px] font-urdu-sans">{p.tractor_model || 'کوئی ماڈل نہیں'}</span>
                    <span className="px-2 py-0.5 bg-gray-100 text-gray-600 rounded text-[10px] font-urdu-sans">{p.product_type || 'متفرق'}</span>
                  </div>

                  <div className={`flex justify-between items-end border-t border-dashed border-gray-200 pt-3 mt-2 ${isRtl ? 'flex-row' : 'flex-row-reverse'}`}>
                    <div className="flex gap-2">
                      {isAdmin && (
                        <>
                          <button onClick={() => handleOpenEditModal(p)} className="p-1.5 text-gray-500 bg-gray-100 rounded-lg"><Edit size={14} /></button>
                          <button onClick={() => handleDeleteProduct(p.id)} className="p-1.5 text-red-500 bg-red-50 rounded-lg"><Trash2 size={14} /></button>
                        </>
                      )}
                    </div>
                    <div className={isRtl ? 'text-left' : 'text-right'}>
                      <p className="text-[11px] text-gray-500 font-urdu-sans">قیمت فروخت</p>
                      <p className="font-english text-[18px] font-bold text-primary">Rs. {p.sale_price.toLocaleString()}</p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

        </main>
      </div>

      {/* Mobile FAB */}
      {isAdmin && (
        <button onClick={handleOpenAddModal} className="md:hidden mobile-fab">
          <Plus size={28} />
        </button>
      )}

      {/* Bottom Nav */}
      <BottomNav />

      {/* ADD/EDIT MODAL */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/60 z-[100] flex items-center justify-center p-4 backdrop-blur-xs">
          <div className="bg-white border border-gray-200 rounded-xl shadow-2xl w-full max-w-lg overflow-hidden relative">
            <div className="absolute top-0 left-0 right-0 h-1 bg-primary"></div>
            <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
              <span className="font-nastaliq text-md font-bold text-primary">
                {modalMode === 'add' ? t('newProduct') : t('editProduct')}
              </span>
              <button onClick={() => setIsModalOpen(false)} className="text-gray-400 hover:text-gray-600">
                <X size={20} />
              </button>
            </div>
            <form onSubmit={handleSaveProduct} className="p-6 space-y-4 font-urdu-sans">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1 text-right">
                  <label className="text-xs font-bold text-gray-700 font-urdu-sans">{t('tractorModel')} *</label>
                  <select value={tractorModel} onChange={e => setTractorModel(e.target.value)} className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm text-right">
                    {TRACTOR_MODELS.map(m => <option key={m} value={m}>{m}</option>)}
                  </select>
                </div>
                <div className="space-y-1 text-right">
                  <label className="text-xs font-bold text-gray-700 font-urdu-sans">{t('productType')} *</label>
                  <select value={productType} onChange={e => setProductType(e.target.value)} className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm text-right">
                    {PRODUCT_TYPES.map(tp => <option key={tp} value={tp}>{tp}</option>)}
                  </select>
                </div>
              </div>
              <div className="space-y-1 text-right">
                <label className="text-xs font-bold text-gray-700 font-urdu-sans">{t('prodName')} (اختیاری)</label>
                <input type="text" placeholder={`مثال: ${tractorModel} ${productType}`} value={name} onChange={e => setName(e.target.value)} className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm text-right font-urdu-sans" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1 text-right">
                  <label className="text-xs font-bold text-gray-700 font-urdu-sans">{t('purchasePrice')} *</label>
                  <input required type="number" value={purchasePrice} onChange={e => setPurchasePrice(e.target.value)} className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm text-right font-english" />
                </div>
                <div className="space-y-1 text-right">
                  <label className="text-xs font-bold text-gray-700 font-urdu-sans">{t('salePrice')} *</label>
                  <input required type="number" value={salePrice} onChange={e => setSalePrice(e.target.value)} className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm text-right font-english" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1 text-right">
                  <label className="text-xs font-bold text-gray-700 font-urdu-sans">{t('currentStock')} *</label>
                  <input required type="number" value={stockQty} onChange={e => setStockQty(e.target.value)} className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm text-right font-english" />
                </div>
                <div className="space-y-1 text-right">
                  <label className="text-xs font-bold text-gray-700 font-urdu-sans">{t('minStock')} *</label>
                  <input required type="number" value={minAlert} onChange={e => setMinAlert(e.target.value)} className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm text-right font-english" />
                </div>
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
