'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useLanguage } from '@/components/LanguageContext';
import { dbAdapter, EXPENSE_CATEGORIES, getExpenseCategoryGroup } from '@/lib/dbAdapter';
import Sidebar from '@/components/Sidebar';
import Header from '@/components/Header';
import BottomNav from '@/components/BottomNav';
import {
  BarChart3,
  FileSpreadsheet,
  Printer,
  TrendingUp,
  TrendingDown,
  Package,
  Wrench,
  Tractor,
  DollarSign
} from 'lucide-react';

type ReportType =
  | 'sales'
  | 'expenses'
  | 'stock'
  | 'outstanding'
  | 'product_wise'
  | 'tractor_model'
  | 'material_expense'
  | 'labor_expense'
  | 'production_cost'
  | 'profitability';

export default function ReportsPage() {
  const router = useRouter();
  const { t, isRtl } = useLanguage();

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [currentUser, setCurrentUser] = useState<any>(null);

  const [reportType, setReportType] = useState<ReportType>('sales');
  const [startDate, setStartDate] = useState(new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]);
  const [endDate, setEndDate] = useState(new Date().toISOString().split('T')[0]);

  const [previewData, setPreviewData] = useState<any[]>([]);
  const [columns, setColumns] = useState<string[]>([]);
  const [summaryStats, setSummaryStats] = useState<{ label: string; value: string; color?: string }[]>([]);

  useEffect(() => {
    const user = dbAdapter.auth.getCurrentUser();
    if (!user) { router.replace('/login'); return; }
    if (user.role !== 'admin') { router.replace('/dashboard'); return; }
    setCurrentUser(user);
  }, [router]);

  useEffect(() => {
    if (currentUser) generateReportPreview();
  }, [reportType, startDate, endDate, currentUser]);

  const generateReportPreview = async () => {
    dbAdapter.initLocalStorageDB();
    setSummaryStats([]);

    // ── 1. Sales ──
    if (reportType === 'sales') {
      const sales = await dbAdapter.sales.getAll();
      const filtered = sales.filter(s => {
        const d = s.created_at.split('T')[0];
        return d >= startDate && d <= endDate;
      });
      const totalRev = filtered.reduce((s, r) => s + r.total_amount, 0);
      const totalDue = filtered.reduce((s, r) => s + r.due_amount, 0);
      setSummaryStats([
        { label: isRtl ? 'کل فروخت' : 'Total Sales', value: `Rs. ${totalRev.toLocaleString()}`, color: 'text-primary' },
        { label: isRtl ? 'کل بقایا' : 'Total Outstanding', value: `Rs. ${totalDue.toLocaleString()}`, color: 'text-red-600' },
        { label: isRtl ? 'کل انوائسز' : 'Total Invoices', value: String(filtered.length) },
      ]);
      setColumns(isRtl
        ? ['انوائس نمبر', 'گاہک', 'کل رقم', 'وصول شدہ', 'بقایا رقم', 'اسٹیٹس', 'تاریخ']
        : ['Invoice #', 'Customer', 'Total Amount', 'Paid Amount', 'Due Amount', 'Status', 'Date']);
      setPreviewData(filtered.map(s => [
        s.invoice_number, s.customer_name,
        `Rs. ${s.total_amount.toLocaleString()}`,
        `Rs. ${s.paid_amount.toLocaleString()}`,
        `Rs. ${s.due_amount.toLocaleString()}`,
        s.status === 'COMPLETED' ? (isRtl ? 'مکمل' : 'Completed') : (isRtl ? 'منسوخ' : 'Cancelled'),
        new Date(s.created_at).toLocaleDateString()
      ]));
    }

    // ── 2. Expenses ──
    else if (reportType === 'expenses') {
      const expenses = await dbAdapter.expenses.getAll();
      const filtered = expenses.filter(e => e.date >= startDate && e.date <= endDate);
      const total = filtered.reduce((s, e) => s + e.amount, 0);
      setSummaryStats([
        { label: isRtl ? 'کل اخراجات' : 'Total Expenses', value: `Rs. ${total.toLocaleString()}`, color: 'text-red-600' },
        { label: isRtl ? 'کل اندراج' : 'Total Entries', value: String(filtered.length) },
      ]);
      setColumns(isRtl
        ? ['کیٹیگری', 'گروپ', 'رقم', 'تفصیل', 'تاریخ']
        : ['Category', 'Group', 'Amount', 'Notes', 'Date']);
      setPreviewData(filtered.map(e => [
        e.category,
        isRtl ? {
          material: 'خام مال', business: 'کاروباری', labor: 'مزدوری', other: 'دیگر'
        }[getExpenseCategoryGroup(e.category)] : getExpenseCategoryGroup(e.category),
        `Rs. ${e.amount.toLocaleString()}`,
        e.notes || '-',
        new Date(e.date).toLocaleDateString()
      ]));
    }

    // ── 3. Stock ──
    else if (reportType === 'stock') {
      const products = await dbAdapter.products.getAll();
      const totalVal = (products as any[]).reduce((s: number, p: any) => s + (p.purchase_price * p.stock_quantity), 0);
      setSummaryStats([
        { label: isRtl ? 'کل اسٹاک ویلیو' : 'Total Stock Value', value: `Rs. ${totalVal.toLocaleString()}`, color: 'text-primary' },
        { label: isRtl ? 'کل پروڈکٹس' : 'Total Products', value: String(products.length) },
      ]);
      setColumns(isRtl
        ? ['کوڈ', 'نام', 'ٹریکٹر ماڈل', 'قسم', 'خرید قیمت', 'فروخت قیمت', 'اسٹاک', 'کل مالیت']
        : ['Code', 'Product', 'Tractor Model', 'Type', 'Purchase', 'Sale Price', 'Stock', 'Valuation']);
      setPreviewData((products as any[]).map(p => [
        p.product_code, p.name,
        p.tractor_model || '—', p.product_type || '—',
        `Rs. ${p.purchase_price.toLocaleString()}`,
        `Rs. ${p.sale_price.toLocaleString()}`,
        p.stock_quantity.toLocaleString(),
        `Rs. ${(p.purchase_price * p.stock_quantity).toLocaleString()}`
      ]));
    }

    // ── 4. Outstanding ──
    else if (reportType === 'outstanding') {
      const sales = await dbAdapter.sales.getAll();
      const filtered = sales.filter(s => s.due_amount > 0 && s.status === 'COMPLETED');
      const totalDue = filtered.reduce((s, r) => s + r.due_amount, 0);
      setSummaryStats([
        { label: isRtl ? 'کل بقایا' : 'Total Outstanding', value: `Rs. ${totalDue.toLocaleString()}`, color: 'text-red-600' },
        { label: isRtl ? 'کل کسٹمرز' : 'Customers with Due', value: String(new Set(filtered.map(s => s.customer_id)).size) },
      ]);
      setColumns(isRtl
        ? ['انوائس نمبر', 'گاہک', 'کل رقم', 'وصول شدہ', 'بقایا واجب الادا', 'تاریخ']
        : ['Invoice #', 'Customer', 'Total', 'Paid', 'Outstanding Due', 'Date']);
      setPreviewData(filtered.map(s => [
        s.invoice_number, s.customer_name,
        `Rs. ${s.total_amount.toLocaleString()}`,
        `Rs. ${s.paid_amount.toLocaleString()}`,
        `Rs. ${s.due_amount.toLocaleString()}`,
        new Date(s.created_at).toLocaleDateString()
      ]));
    }

    // ── 5. Product Wise Sales ──
    else if (reportType === 'product_wise') {
      const data = await dbAdapter.reports.getProductSalesReport(startDate, endDate);
      const totalRev = data.reduce((s, r) => s + r.revenue, 0);
      const totalProfit = data.reduce((s, r) => s + r.profit, 0);
      setSummaryStats([
        { label: isRtl ? 'کل آمدنی' : 'Total Revenue', value: `Rs. ${totalRev.toLocaleString()}`, color: 'text-primary' },
        { label: isRtl ? 'کل منافع' : 'Total Profit', value: `Rs. ${totalProfit.toLocaleString()}`, color: 'text-emerald-700' },
        { label: isRtl ? 'کل پروڈکٹس' : 'Products Sold', value: String(data.length) },
      ]);
      setColumns(isRtl
        ? ['پروڈکٹ', 'ٹریکٹر ماڈل', 'قسم', 'تعداد', 'آمدنی', 'منافع']
        : ['Product', 'Tractor Model', 'Type', 'Qty Sold', 'Revenue', 'Profit']);
      setPreviewData(data.map(r => [
        r.name, r.tractor_model || '—', r.product_type || '—',
        r.qty.toLocaleString(),
        `Rs. ${r.revenue.toLocaleString()}`,
        `Rs. ${r.profit.toLocaleString()}`
      ]));
    }

    // ── 6. Tractor Model Wise ──
    else if (reportType === 'tractor_model') {
      const data = await dbAdapter.reports.getTractorModelSalesReport(startDate, endDate);
      setSummaryStats([
        { label: isRtl ? 'کل ماڈلز' : 'Tractor Models', value: String(data.length) },
        { label: isRtl ? 'کل فروخت' : 'Total Revenue', value: `Rs. ${data.reduce((s, r) => s + r.revenue, 0).toLocaleString()}`, color: 'text-primary' },
      ]);
      setColumns(isRtl
        ? ['ٹریکٹر ماڈل', 'تعداد فروخت', 'کل آمدنی', 'کل منافع']
        : ['Tractor Model', 'Qty Sold', 'Total Revenue', 'Total Profit']);
      setPreviewData(data.map(r => [
        r.model,
        r.qty.toLocaleString(),
        `Rs. ${r.revenue.toLocaleString()}`,
        `Rs. ${r.profit.toLocaleString()}`
      ]));
    }

    // ── 7. Material Expense ──
    else if (reportType === 'material_expense') {
      const expenses = await dbAdapter.expenses.getAll();
      const filtered = expenses.filter(e => e.date >= startDate && e.date <= endDate && getExpenseCategoryGroup(e.category) === 'material');
      const total = filtered.reduce((s, e) => s + e.amount, 0);
      const catMap: Record<string, number> = {};
      filtered.forEach(e => { catMap[e.category] = (catMap[e.category] || 0) + e.amount; });
      setSummaryStats([
        { label: isRtl ? 'کل خام مال خرچ' : 'Total Material Cost', value: `Rs. ${total.toLocaleString()}`, color: 'text-amber-700' },
        { label: isRtl ? 'اقسام' : 'Material Types', value: String(Object.keys(catMap).length) },
      ]);
      setColumns(isRtl
        ? ['خام مال', 'رقم', 'تفصیل', 'تاریخ']
        : ['Material', 'Amount', 'Notes', 'Date']);
      setPreviewData(filtered.map(e => [
        e.category, `Rs. ${e.amount.toLocaleString()}`, e.notes || '-', new Date(e.date).toLocaleDateString()
      ]));
    }

    // ── 8. Labor Expense ──
    else if (reportType === 'labor_expense') {
      const expenses = await dbAdapter.expenses.getAll();
      const filtered = expenses.filter(e => e.date >= startDate && e.date <= endDate && getExpenseCategoryGroup(e.category) === 'labor');
      const total = filtered.reduce((s, e) => s + e.amount, 0);
      setSummaryStats([
        { label: isRtl ? 'کل مزدوری' : 'Total Labor Cost', value: `Rs. ${total.toLocaleString()}`, color: 'text-orange-700' },
        { label: isRtl ? 'کل اندراج' : 'Entries', value: String(filtered.length) },
      ]);
      setColumns(isRtl
        ? ['مزدوری کی قسم', 'رقم', 'تفصیل', 'تاریخ']
        : ['Labor Type', 'Amount', 'Notes', 'Date']);
      setPreviewData(filtered.map(e => [
        e.category, `Rs. ${e.amount.toLocaleString()}`, e.notes || '-', new Date(e.date).toLocaleDateString()
      ]));
    }

    // ── 9. Monthly Production Cost ──
    else if (reportType === 'production_cost') {
      const expenses = await dbAdapter.expenses.getAll();
      const filtered = expenses.filter(e => e.date >= startDate && e.date <= endDate);
      const materialTotal = filtered.filter(e => getExpenseCategoryGroup(e.category) === 'material').reduce((s, e) => s + e.amount, 0);
      const laborTotal = filtered.filter(e => getExpenseCategoryGroup(e.category) === 'labor').reduce((s, e) => s + e.amount, 0);
      const productionCost = materialTotal + laborTotal;
      setSummaryStats([
        { label: isRtl ? 'خام مال لاگت' : 'Material Cost', value: `Rs. ${materialTotal.toLocaleString()}`, color: 'text-amber-700' },
        { label: isRtl ? 'مزدوری لاگت' : 'Labor Cost', value: `Rs. ${laborTotal.toLocaleString()}`, color: 'text-orange-700' },
        { label: isRtl ? 'کل پروڈکشن لاگت' : 'Total Production Cost', value: `Rs. ${productionCost.toLocaleString()}`, color: 'text-red-700' },
      ]);
      setColumns(isRtl
        ? ['گروپ', 'کیٹیگری', 'رقم', 'تاریخ']
        : ['Group', 'Category', 'Amount', 'Date']);
      setPreviewData(
        filtered
          .filter(e => ['material', 'labor'].includes(getExpenseCategoryGroup(e.category)))
          .map(e => [
            isRtl ? { material: 'خام مال', labor: 'مزدوری' }[getExpenseCategoryGroup(e.category) as 'material'|'labor'] : getExpenseCategoryGroup(e.category),
            e.category,
            `Rs. ${e.amount.toLocaleString()}`,
            new Date(e.date).toLocaleDateString()
          ])
      );
    }

    // ── 10. Product Profitability ──
    else if (reportType === 'profitability') {
      const data = await dbAdapter.reports.getProductSalesReport(startDate, endDate);
      const sorted = [...data].sort((a, b) => b.profit - a.profit);
      setSummaryStats([
        { label: isRtl ? 'سب سے زیادہ منافع' : 'Most Profitable', value: sorted[0]?.name || '—' },
        { label: isRtl ? 'کل منافع' : 'Total Profit', value: `Rs. ${sorted.reduce((s, r) => s + r.profit, 0).toLocaleString()}`, color: 'text-emerald-700' },
      ]);
      setColumns(isRtl
        ? ['پروڈکٹ', 'ٹریکٹر ماڈل', 'تعداد', 'آمدنی', 'منافع', 'فی یونٹ منافع']
        : ['Product', 'Tractor Model', 'Qty', 'Revenue', 'Profit', 'Per Unit Profit']);
      setPreviewData(sorted.map(r => [
        r.name, r.tractor_model || '—',
        r.qty.toLocaleString(),
        `Rs. ${r.revenue.toLocaleString()}`,
        `Rs. ${r.profit.toLocaleString()}`,
        `Rs. ${r.qty > 0 ? Math.round(r.profit / r.qty).toLocaleString() : '0'}`
      ]));
    }
  };

  const handleExportCSV = () => {
    if (previewData.length === 0) return;
    let csv = '\uFEFF' + columns.join(',') + '\n';
    previewData.forEach(row => {
      csv += row.map((v: any) => `"${String(v).replace(/"/g, '""')}"`).join(',') + '\n';
    });
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = `${reportType}_${startDate}_${endDate}.csv`;
    document.body.appendChild(a); a.click(); document.body.removeChild(a);
  };

  // Report type metadata
  const reportOptions: { value: ReportType; labelKey: string; icon: React.ReactNode; group: string }[] = [
    { value: 'sales', labelKey: 'salesReport', icon: <TrendingUp size={14} />, group: isRtl ? 'فروخت' : 'Sales' },
    { value: 'outstanding', labelKey: 'outstandingReport', icon: <DollarSign size={14} />, group: isRtl ? 'فروخت' : 'Sales' },
    { value: 'product_wise', labelKey: 'productWiseReport', icon: <Package size={14} />, group: isRtl ? 'فروخت' : 'Sales' },
    { value: 'tractor_model', labelKey: 'tractorModelReport', icon: <Tractor size={14} />, group: isRtl ? 'فروخت' : 'Sales' },
    { value: 'profitability', labelKey: 'profitabilityReport', icon: <BarChart3 size={14} />, group: isRtl ? 'فروخت' : 'Sales' },
    { value: 'expenses', labelKey: 'expensesReport', icon: <TrendingDown size={14} />, group: isRtl ? 'اخراجات' : 'Expenses' },
    { value: 'material_expense', labelKey: 'materialExpenseReport', icon: <Wrench size={14} />, group: isRtl ? 'اخراجات' : 'Expenses' },
    { value: 'labor_expense', labelKey: 'laborExpenseReport', icon: <Wrench size={14} />, group: isRtl ? 'اخراجات' : 'Expenses' },
    { value: 'production_cost', labelKey: 'productionCostReport', icon: <Wrench size={14} />, group: isRtl ? 'اخراجات' : 'Expenses' },
    { value: 'stock', labelKey: 'stockReport', icon: <Package size={14} />, group: isRtl ? 'اسٹاک' : 'Stock' },
  ];

  const noDateFilter = reportType === 'stock';

  return (
    <div className="min-h-screen bg-background-gray flex">
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      {/* Content wrapper */}
      <div className={`flex-1 flex flex-col min-w-0 transition-all duration-300 ${sidebarOpen ? (isRtl ? 'lg:mr-72' : 'lg:ml-72') : (isRtl ? 'lg:mr-0' : 'lg:ml-0')}`}>
        <Header onMenuToggle={() => setSidebarOpen(!sidebarOpen)} pageTitleKey="reports" />

        <main className="flex-1 p-4 md:p-6 space-y-6 mobile-page-content">

          {/* Report Type Selector Tabs */}
          <div className="bg-white border border-gray-200 rounded-xl p-4 shadow-xs no-print">
            <p className="text-[11px] text-gray-500 font-urdu-sans font-bold mb-3 text-right">رپورٹ کی قسم منتخب کریں:</p>
            <div className="flex flex-wrap gap-2">
              {reportOptions.map(opt => (
                <button
                  key={opt.value}
                  onClick={() => setReportType(opt.value)}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-urdu-sans font-bold transition-all border cursor-pointer ${
                    reportType === opt.value
                      ? 'bg-primary text-white border-primary shadow-sm'
                      : 'bg-gray-50 text-gray-700 border-gray-200 hover:bg-gray-100'
                  }`}
                >
                  {opt.icon}
                  {t(opt.labelKey as any)}
                </button>
              ))}
            </div>
          </div>

          {/* Date Range & Export Controls */}
          <div className="bg-white border border-gray-200 rounded-xl p-4 shadow-xs flex flex-col lg:flex-row gap-4 items-center justify-between no-print">
            {/* Date inputs */}
            {!noDateFilter && (
              <div className={`flex flex-col sm:flex-row items-center gap-3 w-full lg:w-auto ${isRtl ? '' : 'flex-row-reverse'}`}>
                <div className="flex flex-col text-right w-full sm:w-auto">
                  <label className="text-[10px] text-gray-500 font-urdu-sans font-bold mb-1">سے (شروع):</label>
                  <input type="date" value={startDate} onChange={e => setStartDate(e.target.value)} className="py-1.5 px-3 border border-gray-300 rounded-lg text-xs font-english" />
                </div>
                <div className="flex flex-col text-right w-full sm:w-auto">
                  <label className="text-[10px] text-gray-500 font-urdu-sans font-bold mb-1">تا (آخر):</label>
                  <input type="date" value={endDate} onChange={e => setEndDate(e.target.value)} className="py-1.5 px-3 border border-gray-300 rounded-lg text-xs font-english" />
                </div>
              </div>
            )}
            {noDateFilter && <div />}

            {/* Export buttons */}
            <div className="flex gap-2 w-full lg:w-auto justify-end">
              <button
                onClick={() => window.print()}
                className="flex items-center gap-1.5 px-3.5 py-2 bg-primary hover:bg-primary-container text-white text-xs font-bold rounded-lg transition-all font-urdu-sans active:scale-95 cursor-pointer"
              >
                <Printer size={14} /> {t('printInvoice')}
              </button>
              <button
                onClick={handleExportCSV}
                className="flex items-center gap-1.5 px-3.5 py-2 bg-white hover:bg-gray-50 border border-gray-300 text-gray-700 text-xs font-bold rounded-lg transition-all font-urdu-sans active:scale-95 cursor-pointer"
              >
                <FileSpreadsheet size={14} className="text-emerald-700" /> {t('exportExcel')}
              </button>
            </div>
          </div>

          {/* Summary Stats Cards */}
          {summaryStats.length > 0 && (
            <div className={`grid gap-4 no-print ${summaryStats.length === 2 ? 'grid-cols-2' : 'grid-cols-1 sm:grid-cols-3'}`}>
              {summaryStats.map((stat, idx) => (
                <div key={idx} className="bg-white border border-gray-200 rounded-xl p-4 shadow-xs text-right">
                  <p className="text-[11px] text-gray-500 font-urdu-sans">{stat.label}</p>
                  <p className={`text-lg font-bold font-english mt-1 ${stat.color || 'text-gray-900'}`}>{stat.value}</p>
                </div>
              ))}
            </div>
          )}

          {/* Report Table */}
          <div className="bg-white border border-gray-200 rounded-xl p-6 shadow-md print-area">
            {/* Print header */}
            <div className="text-center pb-5 border-b-2 border-primary/20">
              <h2 className="font-nastaliq text-2xl font-bold text-primary">{t('invoiceHeaderCompany')}</h2>
              <p className="text-[10px] text-gray-500 font-urdu-sans mt-2">
                {t(reportOptions.find(r => r.value === reportType)?.labelKey as any)}
              </p>
              <div className="flex justify-between items-center text-[10px] text-gray-400 font-english mt-3 px-2">
                <span>Print: {new Date().toLocaleString()}</span>
                {!noDateFilter ? <span>{startDate} — {endDate}</span> : <span>Full Stock Audit</span>}
              </div>
            </div>

            <div className="overflow-x-auto mt-5">
              <table className="w-full text-right border-collapse divide-y divide-gray-200">
                <thead>
                  <tr className="text-primary text-xs font-bold font-urdu-sans bg-primary/5">
                    {columns.map((col, i) => (
                      <th key={i} className="px-4 py-2.5 text-right">{col}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 text-xs font-medium font-urdu-sans text-gray-700">
                  {previewData.length === 0 ? (
                    <tr>
                      <td colSpan={columns.length} className="text-center text-gray-400 py-12">
                        {isRtl ? 'منتخب مدت میں کوئی ریکارڈ نہیں ملا۔' : 'No records found for the selected period.'}
                      </td>
                    </tr>
                  ) : (
                    previewData.map((row, ri) => (
                      <tr key={ri} className="hover:bg-gray-50/50">
                        {row.map((cell: any, ci: number) => (
                          <td key={ci} className="px-4 py-3 text-right">
                            {typeof cell === 'string' && cell.startsWith('Rs.') ? (
                              <span className="font-english font-bold text-gray-900">{cell}</span>
                            ) : cell}
                          </td>
                        ))}
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            {/* Print footer */}
            <div className="hidden print:block pt-16 text-center space-y-4">
              <div className="flex justify-between px-20">
                <div className="border-t border-gray-300 w-40 pt-2 text-[10px] font-bold text-gray-500 font-urdu-sans text-center">دستخط مینیجر</div>
                <div className="border-t border-gray-300 w-40 pt-2 text-[10px] font-bold text-gray-500 font-urdu-sans text-center">دستخط آڈیٹر</div>
              </div>
              <p className="text-[8px] text-gray-400 font-english pt-4">© 2026 ٹریکٹر سیٹ کور مینوفیکچرنگ ای آر پی سسٹم</p>
            </div>
          </div>

        </main>
      </div>

      {/* Bottom Nav */}
      <BottomNav />
    </div>
  );
}
