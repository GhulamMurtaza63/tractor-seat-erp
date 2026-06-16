'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useLanguage } from '@/components/LanguageContext';
import { dbAdapter, DbProduct, DbCustomer, DbSale, DbExpense, EXPENSE_CATEGORIES } from '@/lib/dbAdapter';
import Sidebar from '@/components/Sidebar';
import Header from '@/components/Header';
import BottomNav from '@/components/BottomNav';
import { 
  TrendingUp, 
  TrendingDown, 
  Users, 
  Package, 
  Warehouse, 
  PlusCircle, 
  Receipt, 
  AlertTriangle,
  History,
  Coins,
  DollarSign,
  Plus,
  Trash2,
  X
} from 'lucide-react';

// Recharts dynamically imported on client to prevent SSR errors
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  AreaChart,
  Area,
  PieChart,
  Pie,
  Cell
} from 'recharts';

export default function DashboardPage() {
  const router = useRouter();
  const { t, isRtl, locale } = useLanguage();
  
  // Navigation Shell State
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [mounted, setMounted] = useState(false);

  // Financial Stats & Lists
  const [kpis, setKpis] = useState<any>({});
  const [recentSales, setRecentSales] = useState<DbSale[]>([]);
  const [lowStockProducts, setLowStockProducts] = useState<DbProduct[]>([]);
  const [outstandingSales, setOutstandingSales] = useState<DbSale[]>([]);

  // Modals Toggles State
  const [isCustomerModalOpen, setIsCustomerModalOpen] = useState(false);
  const [isProductModalOpen, setIsProductModalOpen] = useState(false);
  const [isExpenseModalOpen, setIsExpenseModalOpen] = useState(false);
  const [isSaleModalOpen, setIsSaleModalOpen] = useState(false);

  // Modal Form Inputs State
  // 1. Customer Form
  const [custName, setCustName] = useState('');
  const [custMobile, setCustMobile] = useState('');
  const [custCity, setCustCity] = useState('');
  const [custAddress, setCustAddress] = useState('');

  // 2. Product Form
  const [prodName, setProdName] = useState('');
  const [prodCat, setProdCat] = useState('categoryTractorCover');
  const [prodPurchase, setProdPurchase] = useState('');
  const [prodSale, setProdSale] = useState('');
  const [prodStock, setProdStock] = useState('');
  const [prodMinStock, setProdMinStock] = useState('10');

  // 3. Expense Form
  const [expCat, setExpCat] = useState(EXPENSE_CATEGORIES.material[0]);
  const [expAmount, setExpAmount] = useState('');
  const [expDate, setExpDate] = useState(new Date().toISOString().split('T')[0]);
  const [expNotes, setExpNotes] = useState('');

  // 4. Sale Form
  const [customers, setCustomers] = useState<DbCustomer[]>([]);
  const [products, setProducts] = useState<DbProduct[]>([]);
  const [selectedCustomerId, setSelectedCustomerId] = useState('');
  const [saleItems, setSaleItems] = useState<{ productId: string; quantity: number; salePrice: number }[]>([
    { productId: '', quantity: 1, salePrice: 0 }
  ]);
  const [salePaidAmount, setSalePaidAmount] = useState('');

  // Check auth and load dashboard data
  useEffect(() => {
    if (window.innerWidth < 1024) {
      setSidebarOpen(false);
    }
    setMounted(true);
    const user = dbAdapter.auth.getCurrentUser();
    if (!user) {
      router.replace('/login');
      return;
    }
    setCurrentUser(user);
    loadDashboardData();
  }, [router]);

  const loadDashboardData = async () => {
    try {
      dbAdapter.initLocalStorageDB();
      const stats = await dbAdapter.reports.getDashboardStats();
      setKpis(stats);

      const sales = await dbAdapter.sales.getAll();
      setRecentSales(sales.slice(0, 5));
      setOutstandingSales(sales.filter(s => s.due_amount > 0).slice(0, 5));

      const prods = await dbAdapter.products.getAll();
      setProducts(prods);
      setLowStockProducts(prods.filter(p => p.stock_quantity <= p.min_stock_alert));

      const custs = await dbAdapter.customers.getAll();
      setCustomers(custs);
      if (custs.length > 0) setSelectedCustomerId(custs[0].id);
    } catch (e) {
      console.error(e);
    }
  };

  const isAdmin = currentUser?.role === 'admin';

  // ==========================================
  // QUICK ACTIONS SUBMIT HANDLERS
  // ==========================================
  
  // 1. Submit Customer
  const handleAddCustomer = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await dbAdapter.customers.add({
        name: custName,
        mobile_number: custMobile,
        city: custCity,
        address: custAddress
      });
      // Reset & Reload
      setCustName('');
      setCustMobile('');
      setCustCity('');
      setCustAddress('');
      setIsCustomerModalOpen(false);
      loadDashboardData();
      alert(isRtl ? 'گاہک کامیابی سے شامل کر دیا گیا ہے!' : 'Customer added successfully!');
    } catch (err) {
      console.error(err);
    }
  };

  // 2. Submit Product
  const handleAddProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await dbAdapter.products.add({
        name: prodName,
        category: t(prodCat),
        purchase_price: Number(prodPurchase),
        sale_price: Number(prodSale),
        stock_quantity: Number(prodStock),
        min_stock_alert: Number(prodMinStock)
      });
      setProdName('');
      setProdPurchase('');
      setProdSale('');
      setProdStock('');
      setIsProductModalOpen(false);
      loadDashboardData();
      alert(isRtl ? 'پروڈکٹ کامیابی سے شامل کر دی گئی ہے!' : 'Product added successfully!');
    } catch (err) {
      console.error(err);
    }
  };

  // 3. Submit Expense
  const handleAddExpense = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await dbAdapter.expenses.add({
        category: expCat,
        amount: Number(expAmount),
        date: expDate,
        notes: expNotes,
        created_by: currentUser.id
      });
      setExpAmount('');
      setExpNotes('');
      setIsExpenseModalOpen(false);
      loadDashboardData();
      alert(isRtl ? 'اخراجات کامیابی سے درج کر لیے گئے ہیں!' : 'Expense recorded successfully!');
    } catch (err) {
      console.error(err);
    }
  };

  // 4. Submit Sale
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
    
    // Validation
    const invalidItem = saleItems.find(item => item.productId === '' || item.quantity <= 0);
    if (invalidItem || !selectedCustomerId) {
      alert(isRtl ? 'براہ کرم تمام معلومات درست درج کریں!' : 'Please fill all details correctly!');
      return;
    }

    try {
      await dbAdapter.sales.create(
        selectedCustomerId,
        saleItems,
        Number(salePaidAmount || 0),
        currentUser.id
      );

      // Reset Form & Close Modal
      setSelectedCustomerId(customers[0]?.id || '');
      setSaleItems([{ productId: products[0]?.id || '', quantity: 1, salePrice: products[0]?.sale_price || 0 }]);
      setSalePaidAmount('');
      setIsSaleModalOpen(false);
      loadDashboardData();
      alert(isRtl ? 'سیلز انوائس کامیابی سے بنا دی گئی ہے!' : 'Sales invoice created successfully!');
    } catch (err) {
      console.error(err);
    }
  };

  // Load product initial values if modal is opened
  useEffect(() => {
    if (products.length > 0 && saleItems.length === 1 && saleItems[0].productId === '') {
      setSaleItems([{ productId: products[0].id, quantity: 1, salePrice: products[0].sale_price }]);
    }
  }, [products, isSaleModalOpen]);

  if (!mounted || !currentUser) return null;

  // Chart Mocks Data
  const dailyChartData = [
    { name: isRtl ? 'پیر' : 'Mon', [t('sales')]: 45000, [t('expenses')]: 35000 },
    { name: isRtl ? 'منگل' : 'Tue', [t('sales')]: 68000, [t('expenses')]: 12000 },
    { name: isRtl ? 'بدھ' : 'Wed', [t('sales')]: 52000, [t('expenses')]: 15000 },
    { name: isRtl ? 'جمعرات' : 'Thu', [t('sales')]: 94000, [t('expenses')]: 65000 },
    { name: isRtl ? 'جمعہ' : 'Fri', [t('sales')]: 120000, [t('expenses')]: 28000 },
    { name: isRtl ? 'ہفتہ' : 'Sat', [t('sales')]: 85000, [t('expenses')]: 10000 },
    { name: isRtl ? 'اتوار' : 'Sun', [t('sales')]: 110000, [t('expenses')]: 18000 }
  ];

  const profitTrendData = [
    { name: isRtl ? 'جنوری' : 'Jan', [t('profitLoss')]: 120000 },
    { name: isRtl ? 'فروری' : 'Feb', [t('profitLoss')]: 150000 },
    { name: isRtl ? 'مارچ' : 'Mar', [t('profitLoss')]: 110000 },
    { name: isRtl ? 'اپریل' : 'Apr', [t('profitLoss')]: 240000 },
    { name: isRtl ? 'مئی' : 'May', [t('profitLoss')]: 320000 },
    { name: isRtl ? 'جون' : 'Jun', [t('profitLoss')]: 330000 }
  ];

  const pieData = [
    { name: t('catSalary'), value: 35000 },
    { name: t('catRent'), value: 35000 },
    { name: t('catElectricity'), value: 18500 },
    { name: t('catRawMaterial'), value: 65000 },
    { name: t('catFuel'), value: 3200 }
  ];
  const COLORS = ['#012d1d', '#1b4332', '#c5a85c', '#e4d5a3', '#ba1a1a'];

  return (
    <div className="min-h-screen bg-background-gray flex">
      {/* Sidebar Navigation */}
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      {/* Main Content Area */}
      <div className={`flex-1 flex flex-col min-w-0 transition-all duration-300 ${sidebarOpen ? (isRtl ? 'lg:mr-72' : 'lg:ml-72') : (isRtl ? 'lg:mr-0' : 'lg:ml-0')}`}>
        <Header onMenuToggle={() => setSidebarOpen(!sidebarOpen)} pageTitleKey="dashboard" />

        <main className="flex-1 p-4 md:p-6 space-y-6 mobile-page-content">
          
          {/* Executive Welcome & Quick Action Buttons */}
          <div className={`flex flex-col lg:flex-row gap-4 items-start lg:items-center justify-between ${isRtl ? 'lg:flex-row' : 'lg:flex-row-reverse'}`}>
            <div className={`text-right ${isRtl ? 'text-right' : 'text-left'}`}>
              <h1 className="font-nastaliq text-2xl font-bold text-primary leading-tight">خوش آمدید، {currentUser.name}!</h1>
              <p className="text-xs text-gray-500 font-urdu-sans mt-1">آج کی کاروباری تفصیلات اور کارکردگی کا خلاصہ درج ذیل ہے۔</p>
            </div>
            
            {/* Quick Actions Panel */}
            <div className={`flex flex-wrap gap-2 w-full lg:w-auto ${isRtl ? 'justify-start' : 'justify-end'}`}>
              <button 
                onClick={() => setIsSaleModalOpen(true)}
                className="flex items-center gap-1.5 px-3 py-2 bg-primary hover:bg-primary-container text-white text-xs font-bold rounded-lg transition-all shadow-xs font-urdu-sans active:scale-95 cursor-pointer"
              >
                <Plus size={14} /> {t('newSale')}
              </button>
              <button 
                onClick={() => setIsCustomerModalOpen(true)}
                className="flex items-center gap-1.5 px-3 py-2 bg-primary-fixed hover:bg-primary-fixed/85 border border-primary/20 text-primary text-xs font-bold rounded-lg transition-all shadow-xs font-urdu-sans active:scale-95 cursor-pointer"
              >
                <Plus size={14} /> {t('newCustomer')}
              </button>
              {isAdmin && (
                <>
                  <button 
                    onClick={() => setIsProductModalOpen(true)}
                    className="flex items-center gap-1.5 px-3 py-2 bg-white hover:bg-gray-50 border border-gray-300 text-gray-700 text-xs font-bold rounded-lg transition-all shadow-xs font-urdu-sans active:scale-95 cursor-pointer"
                  >
                    <Plus size={14} /> {t('newProduct')}
                  </button>
                  <button 
                    onClick={() => setIsExpenseModalOpen(true)}
                    className="flex items-center gap-1.5 px-3 py-2 bg-amber-50 hover:bg-amber-100 border border-accent/20 text-accent-dark text-xs font-bold rounded-lg transition-all shadow-xs font-urdu-sans active:scale-95 cursor-pointer"
                  >
                    <Plus size={14} /> {t('newExpense')}
                  </button>
                </>
              )}
            </div>
          </div>

          {/* KPI Dashboard Cards - Bento Grid Layout */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            
            {/* KPI 1: Today's Sales */}
            <div className="bg-white border border-gray-200 rounded-xl p-5 shadow-xs flex items-center justify-between">
              <div className={`flex flex-col ${isRtl ? 'text-right' : 'text-left'}`}>
                <span className="text-xs text-gray-500 font-urdu-sans font-medium">{t('kpiTodaySales')}</span>
                <span className="text-xl font-bold font-english text-primary mt-1">Rs. {Number(kpis.todaySales || 0).toLocaleString()}</span>
              </div>
              <div className="w-12 h-12 rounded-xl bg-primary-fixed/40 text-primary flex items-center justify-center border border-primary/10">
                <TrendingUp size={24} />
              </div>
            </div>

            {/* KPI 2: Today's Expenses (Admin Only) */}
            {isAdmin && (
              <div className="bg-white border border-gray-200 rounded-xl p-5 shadow-xs flex items-center justify-between">
                <div className={`flex flex-col ${isRtl ? 'text-right' : 'text-left'}`}>
                  <span className="text-xs text-gray-500 font-urdu-sans font-medium">{t('kpiTodayExpenses')}</span>
                  <span className="text-xl font-bold font-english text-red-700 mt-1">Rs. {Number(kpis.todayExpenses || 0).toLocaleString()}</span>
                </div>
                <div className="w-12 h-12 rounded-xl bg-red-50 text-red-700 flex items-center justify-center border border-red-100">
                  <TrendingDown size={24} />
                </div>
              </div>
            )}

            {/* KPI 3: Today's Profit (Admin Only) */}
            {isAdmin && (
              <div className="bg-white border border-gray-200 rounded-xl p-5 shadow-xs flex items-center justify-between">
                <div className={`flex flex-col ${isRtl ? 'text-right' : 'text-left'}`}>
                  <span className="text-xs text-gray-500 font-urdu-sans font-medium">{t('kpiTodayProfit')}</span>
                  <span className="text-xl font-bold font-english text-emerald-700 mt-1">Rs. {Number(kpis.todayProfit || 0).toLocaleString()}</span>
                </div>
                <div className="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center border border-emerald-100">
                  <Coins size={24} />
                </div>
              </div>
            )}

            {/* KPI 4: Monthly Sales */}
            <div className="bg-white border border-gray-200 rounded-xl p-5 shadow-xs flex items-center justify-between">
              <div className={`flex flex-col ${isRtl ? 'text-right' : 'text-left'}`}>
                <span className="text-xs text-gray-500 font-urdu-sans font-medium">{t('kpiMonthlySales')}</span>
                <span className="text-xl font-bold font-english text-primary mt-1">Rs. {Number(kpis.monthlySales || 0).toLocaleString()}</span>
              </div>
              <div className="w-12 h-12 rounded-xl bg-primary-fixed/40 text-primary flex items-center justify-center border border-primary/10">
                <TrendingUp size={24} />
              </div>
            </div>

            {/* KPI 5: Monthly Profit (Admin Only) */}
            {isAdmin && (
              <div className="bg-white border border-gray-200 rounded-xl p-5 shadow-xs flex items-center justify-between">
                <div className={`flex flex-col ${isRtl ? 'text-right' : 'text-left'}`}>
                  <span className="text-xs text-gray-500 font-urdu-sans font-medium">{t('kpiMonthlyProfit')}</span>
                  <span className="text-xl font-bold font-english text-accent-dark mt-1">Rs. {Number(kpis.monthlyProfit || 0).toLocaleString()}</span>
                </div>
                <div className="w-12 h-12 rounded-xl bg-accent-light/30 text-accent-dark flex items-center justify-center border border-accent/20">
                  <DollarSign size={24} />
                </div>
              </div>
            )}

            {/* KPI 6: Outstanding Amount */}
            <div className="bg-white border border-gray-200 rounded-xl p-5 shadow-xs flex items-center justify-between">
              <div className={`flex flex-col ${isRtl ? 'text-right' : 'text-left'}`}>
                <span className="text-xs text-gray-500 font-urdu-sans font-medium">{t('kpiTotalDues')}</span>
                <span className="text-xl font-bold font-english text-amber-700 mt-1">Rs. {Number(kpis.totalOutstanding || 0).toLocaleString()}</span>
              </div>
              <div className="w-12 h-12 rounded-xl bg-amber-50 text-amber-700 flex items-center justify-center border border-amber-100">
                <Receipt size={24} />
              </div>
            </div>

            {/* KPI 7: Total Customers */}
            <div className="bg-white border border-gray-200 rounded-xl p-5 shadow-xs flex items-center justify-between">
              <div className={`flex flex-col ${isRtl ? 'text-right' : 'text-left'}`}>
                <span className="text-xs text-gray-500 font-urdu-sans font-medium">{t('kpiTotalCustomers')}</span>
                <span className="text-xl font-bold font-english text-gray-900 mt-1">{kpis.totalCustomers || 0}</span>
              </div>
              <div className="w-12 h-12 rounded-xl bg-gray-50 text-gray-600 flex items-center justify-center border border-gray-200">
                <Users size={24} />
              </div>
            </div>

            {/* KPI 8: Total Products (Admin Only) */}
            {isAdmin && (
              <div className="bg-white border border-gray-200 rounded-xl p-5 shadow-xs flex items-center justify-between">
                <div className={`flex flex-col ${isRtl ? 'text-right' : 'text-left'}`}>
                  <span className="text-xs text-gray-500 font-urdu-sans font-medium">{t('kpiTotalProducts')}</span>
                  <span className="text-xl font-bold font-english text-gray-900 mt-1">{kpis.totalProducts || 0}</span>
                </div>
                <div className="w-12 h-12 rounded-xl bg-gray-50 text-gray-600 flex items-center justify-center border border-gray-200">
                  <Package size={24} />
                </div>
              </div>
            )}

            {/* KPI 9: Current Stock Value */}
            <div className="bg-white border border-gray-200 rounded-xl p-5 shadow-xs flex items-center justify-between col-span-1 sm:col-span-2 lg:col-span-1">
              <div className={`flex flex-col ${isRtl ? 'text-right' : 'text-left'}`}>
                <span className="text-xs text-gray-500 font-urdu-sans font-medium">{t('kpiCurrentStockValue')}</span>
                <span className="text-xl font-bold font-english text-primary mt-1">Rs. {Number(kpis.currentStockValue || 0).toLocaleString()}</span>
              </div>
              <div className="w-12 h-12 rounded-xl bg-primary-fixed/40 text-primary flex items-center justify-center border border-primary/10">
                <Warehouse size={24} />
              </div>
            </div>

          </div>

          {/* ====== NEW ANALYTICS CARDS ROW ====== */}
          {isAdmin && (
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">

              {/* KPI A: Top Selling Product */}
              <div className="bg-gradient-to-br from-primary to-primary-container rounded-xl p-5 shadow-sm flex items-center justify-between">
                <div className={`flex flex-col ${isRtl ? 'text-right' : 'text-left'} min-w-0`}>
                  <span className="text-[11px] text-white/70 font-urdu-sans font-medium">{t('kpiTopSellingProduct')}</span>
                  <span className="text-sm font-bold text-white mt-1 font-urdu-sans leading-snug truncate max-w-[140px]">{kpis.topSellingProduct || '—'}</span>
                  <span className="text-[10px] text-white/50 font-urdu-sans mt-0.5">ماہانہ فروخت کی بنیاد پر</span>
                </div>
                <div className="w-12 h-12 rounded-xl bg-white/20 text-white flex items-center justify-center flex-shrink-0">
                  <TrendingUp size={22} />
                </div>
              </div>

              {/* KPI B: Most Profitable Product */}
              <div className="bg-gradient-to-br from-emerald-800 to-emerald-600 rounded-xl p-5 shadow-sm flex items-center justify-between">
                <div className={`flex flex-col ${isRtl ? 'text-right' : 'text-left'} min-w-0`}>
                  <span className="text-[11px] text-white/70 font-urdu-sans font-medium">{t('kpiTopProfitProduct')}</span>
                  <span className="text-sm font-bold text-white mt-1 font-urdu-sans leading-snug truncate max-w-[140px]">{kpis.topProfitProduct || '—'}</span>
                  <span className="text-[10px] text-white/50 font-english mt-0.5">Margin: Rs. {Number(kpis.topProfitMargin || 0).toLocaleString()}</span>
                </div>
                <div className="w-12 h-12 rounded-xl bg-white/20 text-white flex items-center justify-center flex-shrink-0">
                  <Coins size={22} />
                </div>
              </div>

              {/* KPI C: Most Used Raw Material */}
              <div className="bg-gradient-to-br from-amber-700 to-amber-500 rounded-xl p-5 shadow-sm flex items-center justify-between">
                <div className={`flex flex-col ${isRtl ? 'text-right' : 'text-left'} min-w-0`}>
                  <span className="text-[11px] text-white/70 font-urdu-sans font-medium">{t('kpiTopMaterial')}</span>
                  <span className="text-sm font-bold text-white mt-1 font-urdu-sans leading-snug truncate max-w-[140px]">{kpis.topMaterial || '—'}</span>
                  <span className="text-[10px] text-white/50 font-english mt-0.5">Rs. {Number(kpis.topMaterialAmount || 0).toLocaleString()}</span>
                </div>
                <div className="w-12 h-12 rounded-xl bg-white/20 text-white flex items-center justify-center flex-shrink-0">
                  <Package size={22} />
                </div>
              </div>

              {/* KPI D: Monthly Production Cost */}
              <div className="bg-gradient-to-br from-red-800 to-red-600 rounded-xl p-5 shadow-sm flex items-center justify-between">
                <div className={`flex flex-col ${isRtl ? 'text-right' : 'text-left'} min-w-0`}>
                  <span className="text-[11px] text-white/70 font-urdu-sans font-medium">{t('kpiMonthlyProductionCost')}</span>
                  <span className="text-xl font-bold text-white mt-1 font-english">Rs. {Number(kpis.monthlyProductionCost || 0).toLocaleString()}</span>
                  <span className="text-[10px] text-white/50 font-urdu-sans mt-0.5">مواد + مزدوری</span>
                </div>
                <div className="w-12 h-12 rounded-xl bg-white/20 text-white flex items-center justify-center flex-shrink-0">
                  <TrendingDown size={22} />
                </div>
              </div>

            </div>
          )}

          {/* Visual Business Charts (Admin Only) */}
          {isAdmin && (
            <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
              
              {/* Daily Sales Bar Chart */}
              <div className="bg-white border border-gray-200 rounded-xl p-5 shadow-xs xl:col-span-8">
                <h3 className={`text-md font-bold text-primary font-nastaliq mb-4 ${isRtl ? 'text-right' : 'text-left'}`}>
                  {t('dailySalesChart')}
                </h3>
                <div className="h-64 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={dailyChartData} margin={{ top: 10, right: 10, left: 10, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="name" />
                      <YAxis />
                      <Tooltip formatter={(value) => `Rs. ${value}`} />
                      <Legend />
                      <Bar dataKey={t('sales')} fill="#012d1d" radius={[4, 4, 0, 0]} />
                      <Bar dataKey={t('expenses')} fill="#ba1a1a" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Expense Breakdown Pie Chart */}
              <div className="bg-white border border-gray-200 rounded-xl p-5 shadow-xs xl:col-span-4">
                <h3 className={`text-md font-bold text-primary font-nastaliq mb-4 ${isRtl ? 'text-right' : 'text-left'}`}>
                  {t('expenseBreakdownChart')}
                </h3>
                <div className="h-64 w-full flex items-center justify-center">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={pieData}
                        cx="50%"
                        cy="50%"
                        innerRadius={60}
                        outerRadius={80}
                        paddingAngle={5}
                        dataKey="value"
                      >
                        {pieData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip formatter={(value) => `Rs. ${value}`} />
                      <Legend iconSize={8} iconType="circle" />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Monthly Profit Trend (Area Chart) */}
              <div className="bg-white border border-gray-200 rounded-xl p-5 shadow-xs xl:col-span-12">
                <h3 className={`text-md font-bold text-primary font-nastaliq mb-4 ${isRtl ? 'text-right' : 'text-left'}`}>
                  {t('monthlyProfitChart')}
                </h3>
                <div className="h-64 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={profitTrendData} margin={{ top: 10, right: 10, left: 10, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                      <XAxis dataKey="name" />
                      <YAxis />
                      <Tooltip formatter={(value) => `Rs. ${value}`} />
                      <Area type="monotone" dataKey={t('profitLoss')} stroke="#c5a85c" fill="#e4d5a3" fillOpacity={0.4} />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>

            </div>
          )}

          {/* Tables and Info Lists Bento Section */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            
            {/* Widget: Recent Sales */}
            <div className="bg-white border border-gray-200 rounded-xl p-5 shadow-xs lg:col-span-6 flex flex-col justify-between">
              <div>
                <div className={`flex items-center gap-2 mb-4 ${isRtl ? 'flex-row' : 'flex-row-reverse'}`}>
                  <History size={18} className="text-primary" />
                  <h3 className="text-md font-bold text-primary font-nastaliq">{t('recentSales')}</h3>
                </div>
                
                <div className="overflow-x-auto">
                  <table className="w-full text-right divide-y divide-gray-100">
                    <thead>
                      <tr className="text-gray-400 text-xs font-semibold">
                        <th className="py-2.5">{t('invoiceNum')}</th>
                        <th className="py-2.5 text-center">{t('custName')}</th>
                        <th className="py-2.5 text-left">{t('totalAmount')}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-50 text-xs font-medium">
                      {recentSales.map((sale) => (
                        <tr 
                          key={sale.id} 
                          className="hover:bg-gray-50 transition-colors cursor-pointer"
                          onClick={() => router.push(`/sales/${sale.id}`)}
                        >
                          <td className="py-3 font-english text-primary font-bold">{sale.invoice_number}</td>
                          <td className="py-3 text-center text-gray-700 font-urdu-sans">{sale.customer_name}</td>
                          <td className="py-3 text-left font-english text-gray-900 font-bold">Rs. {sale.total_amount.toLocaleString()}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
              <button 
                onClick={() => router.push('/sales')}
                className="w-full mt-4 py-2 border border-gray-200 hover:bg-gray-50 text-xs text-primary font-bold font-urdu-sans rounded-lg transition-colors cursor-pointer"
              >
                تمام انوائسز دیکھیں
              </button>
            </div>

            {/* Widget: Low Stock Alerts */}
            <div className="bg-white border border-gray-200 rounded-xl p-5 shadow-xs lg:col-span-6 flex flex-col justify-between">
              <div>
                <div className={`flex items-center gap-2 mb-4 ${isRtl ? 'flex-row' : 'flex-row-reverse'}`}>
                  <AlertTriangle size={18} className="text-red-600" />
                  <h3 className="text-md font-bold text-red-700 font-nastaliq">{t('lowStockAlerts')}</h3>
                </div>

                <div className="space-y-2.5">
                  {lowStockProducts.length === 0 ? (
                    <p className="text-xs text-center text-gray-400 py-6">{isRtl ? 'تمام اشیاء کا اسٹاک تسلی بخش ہے!' : 'All stock is satisfactory!'}</p>
                  ) : (
                    lowStockProducts.map(p => (
                      <div 
                        key={p.id} 
                        className="p-3 bg-red-50/50 border border-red-100 rounded-lg flex items-center justify-between text-xs cursor-pointer hover:bg-red-50 transition-colors"
                        onClick={() => router.push('/products')}
                      >
                        <div className={`flex flex-col ${isRtl ? 'text-right' : 'text-left'}`}>
                          <span className="font-bold text-gray-800 font-urdu-sans">{p.name}</span>
                          <span className="text-[10px] text-gray-400 font-english mt-0.5">{p.product_code}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="px-2.5 py-1 bg-red-600 text-white font-bold rounded-full font-english text-[10px]">{p.stock_quantity} باقی</span>
                          <span className="text-gray-400 font-urdu-sans text-[10px]">کم از کم: {p.min_stock_alert}</span>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
              <button 
                onClick={() => router.push('/products')}
                className="w-full mt-4 py-2 border border-red-200 hover:bg-red-50 text-xs text-red-700 font-bold font-urdu-sans rounded-lg transition-colors cursor-pointer"
              >
                تمام اسٹاک آڈٹ کریں
              </button>
            </div>

          </div>

        </main>
      </div>

      {/* ==========================================
          MODALS & QUICK ACTIONS IMPLEMENTATION
          ========================================== */}
      
      {/* 1. Modal: New Customer */}
      {isCustomerModalOpen && (
        <div className="fixed inset-0 bg-black/60 z-[100] flex items-center justify-center p-4 backdrop-blur-xs">
          <div className="bg-white border border-gray-200 rounded-xl shadow-2xl w-full max-w-md overflow-hidden relative">
            <div className="absolute top-0 left-0 right-0 h-1 bg-primary"></div>
            <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
              <span className="font-nastaliq text-md font-bold text-primary">{t('newCustomer')}</span>
              <button onClick={() => setIsCustomerModalOpen(false)} className="text-gray-400 hover:text-gray-600">
                <X size={20} />
              </button>
            </div>
            <form onSubmit={handleAddCustomer} className="p-6 space-y-4">
              <div className="space-y-1 text-right">
                <label className="text-xs font-bold text-gray-700 font-urdu-sans">{t('custName')} *</label>
                <input required type="text" value={custName} onChange={e => setCustName(e.target.value)} className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm text-right" />
              </div>
              <div className="space-y-1 text-right">
                <label className="text-xs font-bold text-gray-700 font-urdu-sans">{t('custMobile')} *</label>
                <input required type="text" placeholder="03001234567" value={custMobile} onChange={e => setCustMobile(e.target.value)} className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm text-right font-english" />
              </div>
              <div className="space-y-1 text-right">
                <label className="text-xs font-bold text-gray-700 font-urdu-sans">{t('custCity')} *</label>
                <input required type="text" value={custCity} onChange={e => setCustCity(e.target.value)} className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm text-right" />
              </div>
              <div className="space-y-1 text-right">
                <label className="text-xs font-bold text-gray-700 font-urdu-sans">{t('custAddress')}</label>
                <textarea rows={2} value={custAddress} onChange={e => setCustAddress(e.target.value)} className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm text-right" />
              </div>
              <div className="flex gap-2 justify-end pt-2">
                <button type="button" onClick={() => setIsCustomerModalOpen(false)} className="px-4 py-2 border border-gray-300 text-gray-700 text-xs rounded-lg font-urdu-sans">{t('actionCancel')}</button>
                <button type="submit" className="px-4 py-2 bg-primary text-white text-xs rounded-lg font-urdu-sans font-bold">{t('actionSave')}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 2. Modal: New Product */}
      {isProductModalOpen && (
        <div className="fixed inset-0 bg-black/60 z-[100] flex items-center justify-center p-4 backdrop-blur-xs">
          <div className="bg-white border border-gray-200 rounded-xl shadow-2xl w-full max-w-md overflow-hidden relative">
            <div className="absolute top-0 left-0 right-0 h-1 bg-primary"></div>
            <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
              <span className="font-nastaliq text-md font-bold text-primary">{t('newProduct')}</span>
              <button onClick={() => setIsProductModalOpen(false)} className="text-gray-400 hover:text-gray-600">
                <X size={20} />
              </button>
            </div>
            <form onSubmit={handleAddProduct} className="p-6 space-y-4">
              <div className="space-y-1 text-right">
                <label className="text-xs font-bold text-gray-700 font-urdu-sans">{t('prodName')} *</label>
                <input required type="text" value={prodName} onChange={e => setProdName(e.target.value)} className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm text-right font-urdu-sans" />
              </div>
              <div className="space-y-1 text-right">
                <label className="text-xs font-bold text-gray-700 font-urdu-sans">{t('prodCategory')} *</label>
                <select value={prodCat} onChange={e => setProdCat(e.target.value)} className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm text-right">
                  <option value="categoryTractorCover">{t('categoryTractorCover')}</option>
                  <option value="categoryPremiumCushion">{t('categoryPremiumCushion')}</option>
                  <option value="categoryUniversalCover">{t('categoryUniversalCover')}</option>
                  <option value="categoryAccessories">{t('categoryAccessories')}</option>
                </select>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1 text-right">
                  <label className="text-xs font-bold text-gray-700 font-urdu-sans">{t('purchasePrice')} *</label>
                  <input required type="number" value={prodPurchase} onChange={e => setProdPurchase(e.target.value)} className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm text-right font-english" />
                </div>
                <div className="space-y-1 text-right">
                  <label className="text-xs font-bold text-gray-700 font-urdu-sans">{t('salePrice')} *</label>
                  <input required type="number" value={prodSale} onChange={e => setProdSale(e.target.value)} className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm text-right font-english" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1 text-right">
                  <label className="text-xs font-bold text-gray-700 font-urdu-sans">{t('currentStock')} *</label>
                  <input required type="number" value={prodStock} onChange={e => setProdStock(e.target.value)} className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm text-right font-english" />
                </div>
                <div className="space-y-1 text-right">
                  <label className="text-xs font-bold text-gray-700 font-urdu-sans">{t('minStock')} *</label>
                  <input required type="number" value={prodMinStock} onChange={e => setProdMinStock(e.target.value)} className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm text-right font-english" />
                </div>
              </div>
              <div className="flex gap-2 justify-end pt-2">
                <button type="button" onClick={() => setIsProductModalOpen(false)} className="px-4 py-2 border border-gray-300 text-gray-700 text-xs rounded-lg font-urdu-sans">{t('actionCancel')}</button>
                <button type="submit" className="px-4 py-2 bg-primary text-white text-xs rounded-lg font-urdu-sans font-bold">{t('actionSave')}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 3. Modal: New Expense */}
      {isExpenseModalOpen && (
        <div className="fixed inset-0 bg-black/60 z-[100] flex items-center justify-center p-4 backdrop-blur-xs">
          <div className="bg-white border border-gray-200 rounded-xl shadow-2xl w-full max-w-md overflow-hidden relative">
            <div className="absolute top-0 left-0 right-0 h-1 bg-primary"></div>
            <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
              <span className="font-nastaliq text-md font-bold text-primary">{t('newExpense')}</span>
              <button onClick={() => setIsExpenseModalOpen(false)} className="text-gray-400 hover:text-gray-600">
                <X size={20} />
              </button>
            </div>
            <form onSubmit={handleAddExpense} className="p-6 space-y-4">
              <div className="space-y-1 text-right">
                <label className="text-xs font-bold text-gray-700 font-urdu-sans">{t('expenseCategory')} *</label>
                <select value={expCat} onChange={e => setExpCat(e.target.value)} className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm text-right font-urdu-sans">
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
                <input required type="number" value={expAmount} onChange={e => setExpAmount(e.target.value)} className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm text-right font-english" />
              </div>
              <div className="space-y-1 text-right">
                <label className="text-xs font-bold text-gray-700 font-urdu-sans">{t('expenseDate')} *</label>
                <input required type="date" value={expDate} onChange={e => setExpDate(e.target.value)} className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm text-right font-english" />
              </div>
              <div className="space-y-1 text-right">
                <label className="text-xs font-bold text-gray-700 font-urdu-sans">{t('expenseNotes')}</label>
                <textarea rows={2} value={expNotes} onChange={e => setExpNotes(e.target.value)} className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm text-right font-urdu-sans" />
              </div>
              <div className="flex gap-2 justify-end pt-2">
                <button type="button" onClick={() => setIsExpenseModalOpen(false)} className="px-4 py-2 border border-gray-300 text-gray-700 text-xs rounded-lg font-urdu-sans">{t('actionCancel')}</button>
                <button type="submit" className="px-4 py-2 bg-primary text-white text-xs rounded-lg font-urdu-sans font-bold">{t('actionSave')}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 4. Modal: New Sale & Invoice Creator */}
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
              
              {/* Customer selection */}
              <div className="space-y-1 text-right">
                <label className="text-xs font-bold text-gray-700 font-urdu-sans">{t('selectCustomer')} *</label>
                <select value={selectedCustomerId} onChange={e => setSelectedCustomerId(e.target.value)} className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm text-right">
                  {customers.map(c => (
                    <option key={c.id} value={c.id}>{c.name} ({c.city}) - {c.mobile_number}</option>
                  ))}
                </select>
              </div>

              {/* Items Panel */}
              <div className="space-y-3 pt-2">
                <div className="flex items-center justify-between">
                  <button type="button" onClick={handleAddSaleItem} className="text-xs font-bold text-primary hover:text-primary-light flex items-center gap-1 font-urdu-sans">
                    <PlusCircle size={14} /> پروڈکٹ شامل کریں
                  </button>
                  <span className="text-xs font-bold text-gray-700 font-urdu-sans">آئٹم کی تفصیلات</span>
                </div>

                {saleItems.map((item, index) => (
                  <div key={index} className="p-3 bg-gray-50 border border-gray-200 rounded-lg flex flex-col md:flex-row gap-3 items-end">
                    
                    {/* Remove button */}
                    {saleItems.length > 1 && (
                      <button type="button" onClick={() => handleRemoveSaleItem(index)} className="p-2 text-red-600 hover:bg-red-50 rounded-lg mb-1">
                        <Trash2 size={16} />
                      </button>
                    )}

                    {/* Quantity */}
                    <div className="w-full md:w-24 space-y-1 text-right">
                      <label className="text-[10px] font-bold text-gray-500 font-urdu-sans">{t('qty')}</label>
                      <input 
                        type="number" 
                        min="1"
                        required
                        value={item.quantity} 
                        onChange={e => handleSaleItemChange(index, 'quantity', e.target.value)} 
                        className="w-full px-2.5 py-1.5 border border-gray-300 rounded-md text-sm text-center font-english" 
                      />
                    </div>

                    {/* Unit Price */}
                    <div className="w-full md:w-32 space-y-1 text-right">
                      <label className="text-[10px] font-bold text-gray-500 font-urdu-sans">{t('unitPrice')}</label>
                      <input 
                        type="number" 
                        required
                        value={item.salePrice} 
                        onChange={e => handleSaleItemChange(index, 'salePrice', e.target.value)} 
                        className="w-full px-2.5 py-1.5 border border-gray-300 rounded-md text-sm text-center font-english" 
                      />
                    </div>

                    {/* Product Selection */}
                    <div className="flex-1 space-y-1 text-right w-full">
                      <label className="text-[10px] font-bold text-gray-500 font-urdu-sans">{t('selectProduct')}</label>
                      <select 
                        value={item.productId} 
                        onChange={e => handleSaleItemChange(index, 'productId', e.target.value)} 
                        className="w-full px-2.5 py-1.5 border border-gray-300 rounded-md text-sm text-right"
                      >
                        {products.map(p => (
                          <option key={p.id} value={p.id}>
                            {p.name} (Rs. {p.sale_price}) [موجودہ اسٹاک: {p.stock_quantity}]
                          </option>
                        ))}
                      </select>
                    </div>

                  </div>
                ))}
              </div>

              {/* Summary Calculations */}
              <div className="bg-primary/5 border border-primary/10 rounded-xl p-4 flex flex-col md:flex-row gap-4 justify-between items-center text-right">
                
                {/* Due amount */}
                <div className="flex flex-col">
                  <span className="text-[10px] text-gray-500 font-urdu-sans">{t('dueAmount')}</span>
                  <span className="text-lg font-bold text-red-700 font-english">
                    Rs. {(calculateSaleTotal() - Number(salePaidAmount || 0)).toLocaleString()}
                  </span>
                </div>

                {/* Paid amount input */}
                <div className="space-y-1 w-full md:w-40">
                  <label className="text-[10px] font-bold text-gray-500 font-urdu-sans">{t('paidAmount')}</label>
                  <input 
                    type="number" 
                    placeholder="0"
                    value={salePaidAmount} 
                    onChange={e => setSalePaidAmount(e.target.value)} 
                    className="w-full px-3 py-1.5 border border-gray-300 rounded-md text-sm text-center font-english" 
                  />
                </div>

                {/* Grand total */}
                <div className="flex flex-col">
                  <span className="text-[10px] text-gray-500 font-urdu-sans">{t('totalAmount')}</span>
                  <span className="text-lg font-bold text-primary font-english">
                    Rs. {calculateSaleTotal().toLocaleString()}
                  </span>
                </div>

              </div>

              {/* Action Buttons */}
              <div className="flex gap-2 justify-end pt-2">
                <button type="button" onClick={() => setIsSaleModalOpen(false)} className="px-4 py-2 border border-gray-300 text-gray-700 text-xs rounded-lg font-urdu-sans">{t('actionCancel')}</button>
                <button type="submit" className="px-5 py-2.5 bg-primary hover:bg-primary-container text-white text-xs rounded-lg font-urdu-sans font-bold shadow-md active:scale-97 cursor-pointer">{t('newInvoice')}</button>
              </div>

            </form>
          </div>
        </div>
      )}

      {/* Bottom Nav */}
      <BottomNav />

    </div>
  );
}
