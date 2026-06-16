'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useLanguage } from '@/components/LanguageContext';
import { dbAdapter } from '@/lib/dbAdapter';
import Sidebar from '@/components/Sidebar';
import Header from '@/components/Header';
import { 
  TrendingUp, 
  TrendingDown, 
  Coins, 
  Calendar,
  BarChart3,
  Percent,
  Receipt,
  Download
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  AreaChart,
  Area,
  PieChart,
  Pie,
  Cell
} from 'recharts';

export default function ProfitLossPage() {
  const router = useRouter();
  const { t, isRtl } = useLanguage();

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [currentUser, setCurrentUser] = useState<any>(null);

  // Date Filters (Default to past 30 days)
  const defaultStartDate = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
  const defaultEndDate = new Date().toISOString().split('T')[0];
  const [startDate, setStartDate] = useState(defaultStartDate);
  const [endDate, setEndDate] = useState(defaultEndDate);

  // Report States
  const [report, setReport] = useState<any>({
    totalSales: 0,
    totalExpenses: 0,
    materialExpenses: 0,
    laborExpenses: 0,
    businessExpenses: 0,
    otherExpenses: 0,
    netProfit: 0,
    expenseBreakdown: [],
    salesCount: 0,
    expensesCount: 0
  });

  useEffect(() => {
    const user = dbAdapter.auth.getCurrentUser();
    if (!user) {
      router.replace('/login');
      return;
    }
    // Admin checking
    if (user.role !== 'admin') {
      router.replace('/dashboard');
      return;
    }
    setCurrentUser(user);
    generateReport();
  }, [router]);

  const generateReport = async () => {
    try {
      dbAdapter.initLocalStorageDB();
      const data = await dbAdapter.reports.getProfitAndLoss(startDate, endDate);
      setReport(data);
    } catch (e) {
      console.error(e);
    }
  };

  const calculateMargin = () => {
    if (report.totalSales === 0) return 0;
    return ((report.netProfit / report.totalSales) * 100);
  };

  // Pre-configured ranges helpers
  const applyRange = (type: 'today' | 'week' | 'month' | 'year') => {
    const end = new Date();
    let start = new Date();
    
    if (type === 'today') {
      start = new Date();
    } else if (type === 'week') {
      start.setDate(end.getDate() - 7);
    } else if (type === 'month') {
      start.setMonth(end.getMonth() - 1);
    } else if (type === 'year') {
      start.setFullYear(end.getFullYear() - 1);
    }

    const startStr = start.toISOString().split('T')[0];
    const endStr = end.toISOString().split('T')[0];
    
    setStartDate(startStr);
    setEndDate(endStr);
  };

  // Re-generate report when dates change manually
  useEffect(() => {
    if (currentUser) {
      generateReport();
    }
  }, [startDate, endDate]);

  // Comparative charts mock data
  const comparisonData = [
    { name: isRtl ? 'مجموعہ' : 'Overall', [t('sales')]: report.totalSales, [t('expenses')]: report.totalExpenses }
  ];

  const COLORS = ['#012d1d', '#1b4332', '#c5a85c', '#e4d5a3', '#ba1a1a', '#854d0e', '#5a302f'];

  return (
    <div className="min-h-screen bg-background-gray flex">
      {/* Navigation menu */}
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      {/* Wrapper */}
      <div className={`flex-1 flex flex-col min-w-0 transition-all duration-300 ${sidebarOpen ? (isRtl ? 'lg:mr-72' : 'lg:ml-72') : (isRtl ? 'lg:mr-0' : 'lg:ml-0')}`}>
        <Header onMenuToggle={() => setSidebarOpen(!sidebarOpen)} pageTitleKey="profitLoss" />

        <main className="flex-1 p-4 md:p-6 space-y-6">

          {/* Date range filters controller */}
          <div className="bg-white border border-gray-200 rounded-xl p-5 shadow-xs flex flex-col lg:flex-row gap-4 justify-between items-center">
            
            {/* Quick buttons */}
            <div className={`flex flex-wrap gap-1.5 w-full lg:w-auto ${isRtl ? 'justify-start' : 'justify-end'}`}>
              <button onClick={() => applyRange('today')} className="px-3.5 py-1.5 bg-gray-50 hover:bg-gray-100 text-gray-700 text-xs font-bold rounded-lg border border-gray-200 font-urdu-sans active:scale-95 cursor-pointer">آج کی رپورٹ</button>
              <button onClick={() => applyRange('week')} className="px-3.5 py-1.5 bg-gray-50 hover:bg-gray-100 text-gray-700 text-xs font-bold rounded-lg border border-gray-200 font-urdu-sans active:scale-95 cursor-pointer">ہفتہ وار</button>
              <button onClick={() => applyRange('month')} className="px-3.5 py-1.5 bg-gray-50 hover:bg-gray-100 text-gray-700 text-xs font-bold rounded-lg border border-gray-200 font-urdu-sans active:scale-95 cursor-pointer">ماہانہ خلاصہ</button>
              <button onClick={() => applyRange('year')} className="px-3.5 py-1.5 bg-gray-50 hover:bg-gray-100 text-gray-700 text-xs font-bold rounded-lg border border-gray-200 font-urdu-sans active:scale-95 cursor-pointer">سالانہ جائزہ</button>
            </div>

            {/* Custom Dates Inputs */}
            <div className={`flex flex-col sm:flex-row items-center gap-3 w-full lg:w-auto ${isRtl ? 'flex-row' : 'flex-row-reverse'}`}>
              <div className="flex items-center gap-2">
                <input 
                  type="date" 
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  className="py-1.5 px-3 border border-gray-300 rounded-lg text-xs font-english" 
                />
                <span className="text-xs text-gray-400 font-urdu-sans">تا</span>
              </div>
              <div className="flex items-center gap-2">
                <input 
                  type="date" 
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  className="py-1.5 px-3 border border-gray-300 rounded-lg text-xs font-english" 
                />
                <span className="text-xs text-gray-500 font-urdu-sans">تاریخ شروع:</span>
              </div>
            </div>

          </div>

          {/* Financial summary blocks */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            
            {/* Total Sales */}
            <div className="bg-white border border-gray-200 rounded-xl p-5 shadow-xs flex items-center justify-between">
              <div className={`flex flex-col ${isRtl ? 'text-right' : 'text-left'}`}>
                <span className="text-xs text-gray-500 font-urdu-sans font-medium">کل فروخت (آمدنی)</span>
                <span className="text-xl font-bold font-english text-primary mt-1">Rs. {report.totalSales.toLocaleString()}</span>
                <span className="text-[10px] text-gray-400 font-urdu-sans mt-0.5">کل انوائسز: {report.salesCount}</span>
              </div>
              <div className="w-12 h-12 rounded-xl bg-primary-fixed/40 text-primary flex items-center justify-center border border-primary/10">
                <TrendingUp size={24} />
              </div>
            </div>

            {/* Total Expenses */}
            <div className="bg-white border border-gray-200 rounded-xl p-5 shadow-xs flex items-center justify-between">
              <div className={`flex flex-col ${isRtl ? 'text-right' : 'text-left'}`}>
                <span className="text-xs text-gray-500 font-urdu-sans font-medium">کل اخراجات</span>
                <span className="text-xl font-bold font-english text-red-700 mt-1">Rs. {report.totalExpenses.toLocaleString()}</span>
                <span className="text-[10px] text-gray-400 font-urdu-sans mt-0.5">کل بلز و بلنگز: {report.expensesCount}</span>
              </div>
              <div className="w-12 h-12 rounded-xl bg-red-50 text-red-700 flex items-center justify-center border border-red-100">
                <TrendingDown size={24} />
              </div>
            </div>

            {/* Net Profit */}
            <div className="bg-white border border-gray-200 rounded-xl p-5 shadow-xs flex items-center justify-between col-span-1 sm:col-span-2 lg:col-span-1">
              <div className={`flex flex-col ${isRtl ? 'text-right' : 'text-left'}`}>
                <span className="text-xs text-gray-500 font-urdu-sans font-medium">خالص منافع</span>
                <span className={`text-xl font-bold font-english mt-1 ${report.netProfit >= 0 ? 'text-emerald-700' : 'text-red-700'}`}>
                  Rs. {report.netProfit.toLocaleString()}
                </span>
                <span className="text-[10px] text-gray-400 font-urdu-sans mt-0.5">آمدنی منفی اخراجات</span>
              </div>
              <div className="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center border border-emerald-100">
                <Coins size={24} />
              </div>
            </div>

            {/* Profit Margin */}
            <div className="bg-white border border-gray-200 rounded-xl p-5 shadow-xs flex items-center justify-between col-span-1 sm:col-span-2 lg:col-span-1">
              <div className={`flex flex-col ${isRtl ? 'text-right' : 'text-left'}`}>
                <span className="text-xs text-gray-500 font-urdu-sans font-medium">منافع کا تناسب (مارجن)</span>
                <span className="text-xl font-bold font-english text-accent-dark mt-1">
                  {calculateMargin().toFixed(1)}%
                </span>
                <span className="text-[10px] text-gray-400 font-urdu-sans mt-0.5">بزنس گروتھ انڈیکس</span>
              </div>
              <div className="w-12 h-12 rounded-xl bg-accent-light/30 text-accent-dark flex items-center justify-center border border-accent/20">
                <Percent size={24} />
              </div>
            </div>

          </div>

          {/* ====== PROFIT ANALYSIS WATERFALL ====== */}
          <div className={`bg-white border border-gray-200 rounded-xl p-5 shadow-xs ${isRtl ? 'text-right' : 'text-left'}`}>
            <h3 className="text-md font-bold text-primary font-nastaliq mb-5">{t('profitAnalysis')} — آمدنی سے خالص منافع تک</h3>
            <div className="space-y-0 divide-y divide-dashed divide-gray-200">

              {/* Revenue */}
              <div className="flex items-center justify-between py-3">
                <div className="flex items-center gap-2">
                  <span className="w-3 h-3 rounded-full bg-emerald-600 inline-block" />
                  <span className="text-sm font-urdu-sans font-bold text-gray-800">{t('revenue')}</span>
                </div>
                <span className="font-english font-bold text-emerald-700 text-base">+ Rs. {report.totalSales.toLocaleString()}</span>
              </div>

              {/* Minus Material */}
              <div className="flex items-center justify-between py-3">
                <div className="flex items-center gap-2">
                  <span className="w-3 h-3 rounded-full bg-amber-500 inline-block" />
                  <span className="text-sm font-urdu-sans text-gray-700">{t('materialExpenses')}</span>
                </div>
                <span className="font-english font-bold text-amber-700 text-base">− Rs. {(report.materialExpenses || 0).toLocaleString()}</span>
              </div>

              {/* Minus Labor */}
              <div className="flex items-center justify-between py-3">
                <div className="flex items-center gap-2">
                  <span className="w-3 h-3 rounded-full bg-orange-500 inline-block" />
                  <span className="text-sm font-urdu-sans text-gray-700">{t('laborExpenses')}</span>
                </div>
                <span className="font-english font-bold text-orange-700 text-base">− Rs. {(report.laborExpenses || 0).toLocaleString()}</span>
              </div>

              {/* Minus Business */}
              <div className="flex items-center justify-between py-3">
                <div className="flex items-center gap-2">
                  <span className="w-3 h-3 rounded-full bg-red-500 inline-block" />
                  <span className="text-sm font-urdu-sans text-gray-700">{t('businessExpenses')}</span>
                </div>
                <span className="font-english font-bold text-red-700 text-base">− Rs. {(report.businessExpenses || 0).toLocaleString()}</span>
              </div>

              {/* Minus Other */}
              {(report.otherExpenses || 0) > 0 && (
                <div className="flex items-center justify-between py-3">
                  <div className="flex items-center gap-2">
                    <span className="w-3 h-3 rounded-full bg-gray-400 inline-block" />
                    <span className="text-sm font-urdu-sans text-gray-700">{t('otherExpenses')}</span>
                  </div>
                  <span className="font-english font-bold text-gray-600 text-base">− Rs. {(report.otherExpenses || 0).toLocaleString()}</span>
                </div>
              )}

              {/* Net Profit */}
              <div className={`flex items-center justify-between py-4 mt-1 rounded-lg px-3 ${report.netProfit >= 0 ? 'bg-emerald-50' : 'bg-red-50'}`}>
                <div className="flex items-center gap-2">
                  <span className={`w-4 h-4 rounded-full inline-block ${report.netProfit >= 0 ? 'bg-emerald-600' : 'bg-red-600'}`} />
                  <span className={`text-base font-urdu-sans font-bold ${report.netProfit >= 0 ? 'text-emerald-800' : 'text-red-800'}`}>{t('netProfit')} = آمدنی − کل اخراجات</span>
                </div>
                <span className={`font-english font-bold text-xl ${report.netProfit >= 0 ? 'text-emerald-700' : 'text-red-700'}`}>
                  Rs. {report.netProfit.toLocaleString()}
                </span>
              </div>

            </div>
          </div>

          {/* Charts details */}
          <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
            
            {/* Sales vs Expenses Comparative Chart */}
            <div className="bg-white border border-gray-200 rounded-xl p-5 shadow-xs xl:col-span-8">
              <h3 className={`text-md font-bold text-primary font-nastaliq mb-4 ${isRtl ? 'text-right' : 'text-left'}`}>
                فروخت بمقابلہ اخراجات کا تقابل
              </h3>
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={comparisonData}>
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

            {/* Expense breakdown pie */}
            <div className="bg-white border border-gray-200 rounded-xl p-5 shadow-xs xl:col-span-4">
              <h3 className={`text-md font-bold text-primary font-nastaliq mb-4 ${isRtl ? 'text-right' : 'text-left'}`}>
                اخراجات کے ذرائع (کیٹیگریز)
              </h3>
              <div className="h-64 w-full flex items-center justify-center">
                {report.expenseBreakdown.length === 0 ? (
                  <p className="text-xs text-center text-gray-400 font-urdu-sans">اس مدت میں کوئی خرچ درج نہیں ہوا۔</p>
                ) : (
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={report.expenseBreakdown}
                        cx="50%"
                        cy="50%"
                        innerRadius={60}
                        outerRadius={80}
                        paddingAngle={5}
                        dataKey="value"
                      >
                        {report.expenseBreakdown.map((entry: any, index: number) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip formatter={(value) => `Rs. ${value}`} />
                      <Legend iconSize={8} iconType="circle" />
                    </PieChart>
                  </ResponsiveContainer>
                )}
              </div>
            </div>

          </div>

        </main>
      </div>
    </div>
  );
}
