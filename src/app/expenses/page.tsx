'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useLanguage } from '@/components/LanguageContext';
import { dbAdapter, DbExpense, EXPENSE_CATEGORIES, getExpenseCategoryGroup } from '@/lib/dbAdapter';
import Sidebar from '@/components/Sidebar';
import Header from '@/components/Header';
import BottomNav from '@/components/BottomNav';
import { 
  CreditCard, 
  Plus, 
  Search, 
  Edit, 
  Trash2, 
  Receipt, 
  TrendingDown, 
  X,
  Filter
} from 'lucide-react';

export default function ExpensesPage() {
  const router = useRouter();
  const { t, isRtl } = useLanguage();

  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [currentUser, setCurrentUser] = useState<any>(null);

  // Data State
  const [expenses, setExpenses] = useState<DbExpense[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');

  // Modals
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<'add' | 'edit'>('add');
  const [editingExpenseId, setEditingExpenseId] = useState<string | null>(null);

  // Form inputs
  const [category, setCategory] = useState(EXPENSE_CATEGORIES.material[0]);
  const [amount, setAmount] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [notes, setNotes] = useState('');

  useEffect(() => {
    if (window.innerWidth < 1024) {
      setSidebarOpen(false);
    }
    const user = dbAdapter.auth.getCurrentUser();
    if (!user) {
      router.replace('/login');
      return;
    }
    if (user.role !== 'admin') {
      router.replace('/dashboard');
      return;
    }
    setCurrentUser(user);
    loadExpenses();
  }, [router]);

  const loadExpenses = async () => {
    try {
      dbAdapter.initLocalStorageDB();
      const data = await dbAdapter.expenses.getAll();
      setExpenses(data.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()));
    } catch (e) {
      console.error(e);
    }
  };

  const handleOpenAddModal = () => {
    setModalMode('add');
    setEditingExpenseId(null);
    setCategory('دیگر اخراجات');
    setAmount('');
    setDate(new Date().toISOString().split('T')[0]);
    setNotes('');
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (exp: DbExpense) => {
    setModalMode('edit');
    setEditingExpenseId(exp.id);
    setCategory(exp.category);
    setAmount(String(exp.amount));
    setDate(exp.date);
    setNotes(exp.notes || '');
    setIsModalOpen(true);
  };

  const handleSaveExpense = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (modalMode === 'add') {
        await dbAdapter.expenses.add({
          category,
          amount: Number(amount),
          date,
          notes,
          created_by: currentUser.id
        });
      } else if (modalMode === 'edit' && editingExpenseId) {
        await dbAdapter.expenses.edit(editingExpenseId, {
          category,
          amount: Number(amount),
          date,
          notes
        });
      }
      setIsModalOpen(false);
      loadExpenses();
      alert(isRtl ? 'اخراجات کامیابی سے محفوظ ہو گئے ہیں!' : 'Expense recorded successfully!');
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteExpense = async (id: string) => {
    if (!confirm(t('confirmDelete'))) return;
    try {
      await dbAdapter.expenses.delete(id);
      loadExpenses();
      alert(isRtl ? 'خرچ کا ریکارڈ کامیابی سے حذف کر دیا گیا ہے!' : 'Expense deleted successfully!');
    } catch (err) {
      console.error(err);
    }
  };

  // Stats Calculations
  const currentMonthStr = new Date().toISOString().substring(0, 7);
  const monthlyExpenses = expenses.filter(e => e.date.startsWith(currentMonthStr));
  const totalMonthlyAmount = monthlyExpenses.reduce((sum, e) => sum + e.amount, 0);

  const categoryTotals: Record<string, number> = {};
  monthlyExpenses.forEach(e => {
    categoryTotals[e.category] = (categoryTotals[e.category] || 0) + e.amount;
  });
  let largestCategoryName = '-';
  let largestCategoryValue = 0;
  Object.keys(categoryTotals).forEach(cat => {
    if (categoryTotals[cat] > largestCategoryValue) {
      largestCategoryName = cat;
      largestCategoryValue = categoryTotals[cat];
    }
  });

  // Filters
  const filteredExpenses = expenses.filter(e => {
    const matchesSearch = e.notes?.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          e.category.toLowerCase().includes(searchQuery.toLowerCase());
    
    let matchesCategory = true;
    if (categoryFilter !== 'all') {
      if (categoryFilter === 'material_group') matchesCategory = getExpenseCategoryGroup(e.category) === 'material';
      else if (categoryFilter === 'business_group') matchesCategory = getExpenseCategoryGroup(e.category) === 'business';
      else if (categoryFilter === 'labor_group') matchesCategory = getExpenseCategoryGroup(e.category) === 'labor';
      else matchesCategory = e.category === categoryFilter;
    }

    return matchesSearch && matchesCategory;
  });

  const totalFilteredAmount = filteredExpenses.reduce((sum, e) => sum + e.amount, 0);

  return (
    <div className="min-h-screen bg-background-gray flex">
      {/* Sidebar (Desktop) */}
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      {/* Wrapper */}
      <div className={`flex-1 flex flex-col min-w-0 transition-all duration-300 ${sidebarOpen ? (isRtl ? 'lg:mr-72' : 'lg:ml-72') : (isRtl ? 'lg:mr-0' : 'lg:ml-0')}`}>
        <Header onMenuToggle={() => setSidebarOpen(!sidebarOpen)} pageTitleKey="expenses" />

        <main className="flex-1 p-4 md:p-6 space-y-6 mobile-page-content">
          
          {/* Desktop KPIs */}
          <div className="hidden md:grid grid-cols-3 gap-4">
            <div className="bg-white border border-gray-200 rounded-xl p-5 shadow-xs flex items-center justify-between">
              <div className={`flex flex-col ${isRtl ? 'text-right' : 'text-left'}`}>
                <span className="text-xs text-gray-500 font-urdu-sans font-medium">اس مہینے کے کل اخراجات</span>
                <span className="text-xl font-bold font-english text-red-700 mt-1">Rs. {totalMonthlyAmount.toLocaleString()}</span>
                <span className="text-[10px] text-gray-400 font-urdu-sans mt-0.5">برائے مہینہ: {new Date().toLocaleString('ur-PK', { month: 'long' })}</span>
              </div>
              <div className="w-12 h-12 rounded-xl bg-red-50 text-red-700 flex items-center justify-center border border-red-100">
                <TrendingDown size={24} />
              </div>
            </div>
            <div className="bg-white border border-gray-200 rounded-xl p-5 shadow-xs flex items-center justify-between">
              <div className={`flex flex-col ${isRtl ? 'text-right' : 'text-left'}`}>
                <span className="text-xs text-gray-500 font-urdu-sans font-medium">سب سے بڑا خرچ</span>
                <span className="text-md font-bold font-urdu-sans text-primary mt-1">{largestCategoryName}</span>
                <span className="text-[10px] text-gray-400 font-english mt-0.5">Rs. {largestCategoryValue.toLocaleString()}</span>
              </div>
              <div className="w-12 h-12 rounded-xl bg-amber-50 text-accent-dark flex items-center justify-center border border-accent/20">
                <CreditCard size={24} />
              </div>
            </div>
            <div className="bg-white border border-gray-200 rounded-xl p-5 shadow-xs flex items-center justify-between">
              <div className={`flex flex-col ${isRtl ? 'text-right' : 'text-left'}`}>
                <span className="text-xs text-gray-500 font-urdu-sans font-medium">کل اخراجات کے اندراج</span>
                <span className="text-xl font-bold font-english text-gray-900 mt-1">{monthlyExpenses.length}</span>
                <span className="text-[10px] text-gray-400 font-urdu-sans mt-0.5">موجودہ مہینے کے بلز و ادائیگی</span>
              </div>
              <div className="w-12 h-12 rounded-xl bg-gray-50 text-gray-600 flex items-center justify-center border border-gray-200">
                <Receipt size={24} />
              </div>
            </div>
          </div>

          {/* Desktop Top Controls */}
          <div className="hidden md:flex bg-white border border-gray-200 rounded-xl p-5 shadow-xs flex-col md:flex-row gap-4 items-center justify-between">
            <div className={`flex items-center gap-2 ${isRtl ? 'flex-row' : 'flex-row-reverse'}`}>
              <CreditCard className="text-primary" size={20} />
              <h2 className="text-md font-bold text-primary font-nastaliq">روزنامہ اخراجات کی تفصیل (لیجر)</h2>
            </div>
            <div className="flex flex-wrap gap-2">
              <button onClick={handleOpenAddModal} className="flex items-center gap-1.5 px-3 py-2 bg-primary hover:bg-primary-container text-white text-xs font-bold rounded-lg transition-colors font-urdu-sans active:scale-95 cursor-pointer">
                <Plus size={14} /> {t('addExpense')}
              </button>
              <select value={categoryFilter} onChange={(e) => setCategoryFilter(e.target.value)} className="py-1.5 px-3 border border-gray-300 rounded-lg text-xs font-urdu-sans">
                <option value="all">{isRtl ? 'تمام اخراجات' : 'All Expenses'}</option>
                <option value="__material__" disabled>── {t('expGroupMaterial')} ──</option>
                {EXPENSE_CATEGORIES.material.map(cat => <option key={cat} value={cat}>{cat}</option>)}
                <option value="__business__" disabled>── {t('expGroupBusiness')} ──</option>
                {EXPENSE_CATEGORIES.business.map(cat => <option key={cat} value={cat}>{cat}</option>)}
                <option value="__labor__" disabled>── {t('expGroupLabor')} ──</option>
                {EXPENSE_CATEGORIES.labor.map(cat => <option key={cat} value={cat}>{cat}</option>)}
              </select>
              <div className="relative">
                <input type="text" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} placeholder="تفصیل تلاش کریں..." className={`w-64 py-1.5 px-3 border border-gray-300 rounded-lg text-xs font-urdu-sans ${isRtl ? 'text-right pr-8' : 'text-left pl-8'}`} />
                <Search size={14} className={`absolute top-1/2 -translate-y-1/2 text-gray-400 ${isRtl ? 'right-2.5' : 'left-2.5'}`} />
              </div>
            </div>
          </div>

          {/* Mobile Top Controls (erp_3 style) */}
          <div className="md:hidden space-y-4">
            <div className="relative group">
              <Search size={20} className={`absolute top-1/2 -translate-y-1/2 text-gray-400 ${isRtl ? 'right-3' : 'left-3'}`} />
              <input type="text" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} placeholder="خرچہ تلاش کریں..." className={`w-full bg-white border border-gray-300 rounded-xl py-3 text-sm font-urdu-sans focus:border-primary focus:ring-1 focus:ring-primary shadow-sm ${isRtl ? 'pr-10 text-right' : 'pl-10 text-left'}`} />
            </div>
            
            <div className={`flex items-center gap-2 overflow-x-auto pb-2 no-scrollbar ${isRtl ? 'flex-row' : 'flex-row-reverse'}`}>
              <button className="flex items-center gap-1.5 px-4 py-2 bg-primary text-white rounded-full whitespace-nowrap shadow-sm text-xs cursor-pointer">
                <Filter size={14} />
                <span className="font-urdu-sans font-bold">فلٹر</span>
              </button>
              <button onClick={() => setCategoryFilter('all')} className={`filter-pill ${categoryFilter === 'all' ? 'filter-pill-active' : 'filter-pill-inactive'} font-urdu-sans`}>تمام</button>
              <button onClick={() => setCategoryFilter('material_group')} className={`filter-pill ${categoryFilter === 'material_group' ? 'filter-pill-active' : 'filter-pill-inactive'} font-urdu-sans`}>خام مال</button>
              <button onClick={() => setCategoryFilter('business_group')} className={`filter-pill ${categoryFilter === 'business_group' ? 'filter-pill-active' : 'filter-pill-inactive'} font-urdu-sans`}>کاروباری</button>
              <button onClick={() => setCategoryFilter('labor_group')} className={`filter-pill ${categoryFilter === 'labor_group' ? 'filter-pill-active' : 'filter-pill-inactive'} font-urdu-sans`}>مزدوری</button>
            </div>
          </div>

          {/* Desktop Table */}
          <div className="hidden md:block bg-white border border-gray-200 rounded-xl p-5 shadow-xs overflow-x-auto">
            <table className="w-full text-right border-collapse divide-y divide-gray-100">
              <thead>
                <tr className="text-gray-400 text-xs font-bold bg-gray-50/50">
                  <th className="px-4 py-3">{t('expenseCategory')}</th>
                  <th className="px-4 py-3 text-center">{t('expenseAmount')}</th>
                  <th className="px-4 py-3 text-center">{t('expenseNotes')}</th>
                  <th className="px-4 py-3 text-center">{t('expenseDate')}</th>
                  <th className="px-4 py-3 text-left">{t('actionActions')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50 text-xs font-medium">
                {filteredExpenses.map((exp) => (
                  <tr key={exp.id} className="hover:bg-gray-50/50 transition-colors">
                    <td className="px-4 py-4">
                      <span className="px-2.5 py-1 bg-amber-50 text-accent-dark border border-accent/20 rounded-full font-urdu-sans text-[10px] font-bold">
                        {exp.category}
                      </span>
                    </td>
                    <td className="px-4 py-4 text-center font-english text-red-700 font-bold text-sm">Rs. {exp.amount.toLocaleString()}</td>
                    <td className="px-4 py-4 text-center text-gray-600 font-urdu-sans">{exp.notes || '-'}</td>
                    <td className="px-4 py-4 text-center font-english text-gray-500">{new Date(exp.date).toLocaleDateString()}</td>
                    <td className="px-4 py-4 text-left">
                      <div className="flex gap-1.5 justify-end">
                        <button onClick={() => handleOpenEditModal(exp)} className="p-1 text-gray-500 hover:text-primary hover:bg-gray-100 rounded"><Edit size={14} /></button>
                        <button onClick={() => handleDeleteExpense(exp.id)} className="p-1 text-gray-500 hover:text-red-600 hover:bg-red-50 rounded"><Trash2 size={14} /></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile Card List */}
          <div className="md:hidden space-y-4">
            <h2 className={`mobile-section-title ${isRtl ? 'text-right' : 'text-left'}`}>حالیہ اخراجات</h2>
            {filteredExpenses.map((exp) => {
              const group = getExpenseCategoryGroup(exp.category);
              let badgeClass = 'badge-pending';
              let badgeText = exp.category;
              if (group === 'material') { badgeClass = 'badge-material'; }
              else if (group === 'labor') { badgeClass = 'badge-labor'; }
              else if (group === 'business') { badgeClass = 'badge-business'; }

              return (
                <div key={exp.id} className="mobile-card p-4 relative">
                  <div className={`flex justify-between items-start mb-2 ${isRtl ? 'flex-row' : 'flex-row-reverse'}`}>
                    <span className={`${badgeClass} font-urdu-sans`}>{badgeText}</span>
                    <div className="flex gap-2">
                      <button onClick={() => handleOpenEditModal(exp)} className="text-gray-400 hover:text-primary"><Edit size={16} /></button>
                      <button onClick={() => handleDeleteExpense(exp.id)} className="text-gray-400 hover:text-red-600"><Trash2 size={16} /></button>
                    </div>
                  </div>
                  <div className={`flex justify-between items-end border-t border-dashed border-gray-200 pt-3 mt-3 ${isRtl ? 'flex-row' : 'flex-row-reverse'}`}>
                    <div className={isRtl ? 'text-right' : 'text-left'}>
                      <p className="text-[11px] text-gray-500 font-urdu-sans">تاریخ</p>
                      <p className="font-urdu-sans text-[13px] text-gray-700 font-medium">
                        {new Date(exp.date).toLocaleDateString('ur-PK', { day: 'numeric', month: 'short', year: 'numeric' })}
                      </p>
                      <p className="font-urdu-sans text-[11px] text-gray-500 mt-1 truncate max-w-[150px]">{exp.notes}</p>
                    </div>
                    <div className={isRtl ? 'text-left' : 'text-right'}>
                      <p className="text-[11px] text-gray-500 font-urdu-sans">رقم</p>
                      <p className="font-english text-[18px] font-bold text-red-700">Rs. {exp.amount.toLocaleString()}</p>
                    </div>
                  </div>
                </div>
              );
            })}
            
            {/* Mobile Summary Widget */}
            <div className="mobile-stats-card mt-6">
              <div className="relative z-10 space-y-1 text-right">
                <p className="font-urdu-sans text-xs opacity-80 text-white/80">فلٹر شدہ مجموعی اخراجات</p>
                <p className="font-english text-[32px] font-bold tracking-tight">Rs. {totalFilteredAmount.toLocaleString()}</p>
                <div className="flex items-center justify-end gap-1.5 text-red-300 mt-2">
                  <span className="font-urdu-sans text-[10px] font-medium">موجودہ فہرست کے مطابق</span>
                  <TrendingDown size={14} />
                </div>
              </div>
            </div>
          </div>

        </main>
      </div>

      {/* Mobile FAB */}
      <button onClick={handleOpenAddModal} className="md:hidden mobile-fab">
        <Plus size={28} />
      </button>

      {/* Bottom Nav */}
      <BottomNav />

      {/* Modal dialogs remain the same, kept outside main content */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/60 z-[100] flex items-center justify-center p-4 backdrop-blur-xs">
          <div className="bg-white border border-gray-200 rounded-xl shadow-2xl w-full max-w-md overflow-hidden relative">
            <div className="absolute top-0 left-0 right-0 h-1 bg-primary"></div>
            <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
              <span className="font-nastaliq text-md font-bold text-primary">
                {modalMode === 'add' ? t('addExpense') : t('editExpense')}
              </span>
              <button onClick={() => setIsModalOpen(false)} className="text-gray-400 hover:text-gray-600">
                <X size={20} />
              </button>
            </div>
            
            <form onSubmit={handleSaveExpense} className="p-6 space-y-4 font-urdu-sans">
              <div className="space-y-1 text-right">
                <label className="text-xs font-bold text-gray-700 font-urdu-sans">{t('expenseCategory')} *</label>
                <select value={category} onChange={e => setCategory(e.target.value)} className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm text-right">
                  <optgroup label={`── ${t('expGroupMaterial')} ──`}>
                    {EXPENSE_CATEGORIES.material.map(cat => <option key={cat} value={cat}>{cat}</option>)}
                  </optgroup>
                  <optgroup label={`── ${t('expGroupBusiness')} ──`}>
                    {EXPENSE_CATEGORIES.business.map(cat => <option key={cat} value={cat}>{cat}</option>)}
                  </optgroup>
                  <optgroup label={`── ${t('expGroupLabor')} ──`}>
                    {EXPENSE_CATEGORIES.labor.map(cat => <option key={cat} value={cat}>{cat}</option>)}
                  </optgroup>
                </select>
              </div>

              <div className="space-y-1 text-right">
                <label className="text-xs font-bold text-gray-700 font-urdu-sans">{t('expenseAmount')} *</label>
                <input required type="number" value={amount} onChange={e => setAmount(e.target.value)} className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm text-right font-english" />
              </div>

              <div className="space-y-1 text-right">
                <label className="text-xs font-bold text-gray-700 font-urdu-sans">{t('expenseDate')} *</label>
                <input required type="date" value={date} onChange={e => setDate(e.target.value)} className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm text-right font-english" />
              </div>

              <div className="space-y-1 text-right">
                <label className="text-xs font-bold text-gray-700 font-urdu-sans">{t('expenseNotes')}</label>
                <textarea rows={2} placeholder="اخراجات کے بارے میں ضروری تفصیل درج کریں..." value={notes} onChange={e => setNotes(e.target.value)} className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm text-right" />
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
