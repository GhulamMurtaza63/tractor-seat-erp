'use client';

import React, { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { useLanguage } from '@/components/LanguageContext';
import { dbAdapter } from '@/lib/dbAdapter';
import Sidebar from '@/components/Sidebar';
import Header from '@/components/Header';
import { 
  ArrowRight, 
  Printer, 
  Download, 
  Share2, 
  MessageSquare, 
  Mail, 
  QrCode,
  CheckCircle,
  XCircle
} from 'lucide-react';

export default function SaleDetailsPage() {
  const router = useRouter();
  const params = useParams();
  const id = params?.id as string;
  const { t, isRtl, locale } = useLanguage();

  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [sale, setSale] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (window.innerWidth < 1024) {
      setSidebarOpen(false);
    }
    const user = dbAdapter.auth.getCurrentUser();
    if (!user) {
      router.replace('/login');
      return;
    }
    loadSaleDetails();
  }, [id, router]);

  const loadSaleDetails = async () => {
    if (!id) return;
    try {
      const data = await dbAdapter.sales.getDetails(id);
      setSale(data);
      setLoading(false);
    } catch (e) {
      console.error(e);
      setLoading(false);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const handleWhatsAppShare = () => {
    if (!sale) return;
    const phone = sale.customer?.mobile_number || '';
    const formattedPhone = phone.startsWith('0') ? '92' + phone.substring(1) : phone;
    
    // Draft Urdu billing template
    const textUr = `السلام علیکم! ٹریکٹر سیٹ کور مینوفیکچرنگ کمپنی کی طرف سے انوائس خلاصہ:\n\n` +
                   `انوائس نمبر: ${sale.invoice_number}\n` +
                   `تاریخ: ${new Date(sale.created_at).toLocaleDateString()}\n` +
                   `گاہک: ${sale.customer?.name}\n` +
                   `کل رقم: Rs. ${sale.total_amount.toLocaleString()}\n` +
                   `وصول شدہ رقم: Rs. ${sale.paid_amount.toLocaleString()}\n` +
                   `بقایا رقم: Rs. ${sale.due_amount.toLocaleString()}\n\n` +
                   `شکریہ!`;

    const textEn = `Tractor Seat Cover Mfg. Co. Invoice Summary:\n\n` +
                   `Invoice: ${sale.invoice_number}\n` +
                   `Date: ${new Date(sale.created_at).toLocaleDateString()}\n` +
                   `Customer: ${sale.customer?.name}\n` +
                   `Total: Rs. ${sale.total_amount.toLocaleString()}\n` +
                   `Paid: Rs. ${sale.paid_amount.toLocaleString()}\n` +
                   `Due: Rs. ${sale.due_amount.toLocaleString()}\n\n` +
                   `Thank you for your business!`;

    const text = encodeURIComponent(locale === 'ur' ? textUr : textEn);
    window.open(`https://api.whatsapp.com/send?phone=${formattedPhone}&text=${text}`, '_blank');
  };

  const handleEmailShare = () => {
    if (!sale) return;
    const email = '';
    const subject = encodeURIComponent(`Invoice ${sale.invoice_number} - Tractor Seat Cover ERP`);
    const body = encodeURIComponent(
      `Dear ${sale.customer?.name},\n\n` +
      `Here is a summary of your invoice ${sale.invoice_number} dated ${new Date(sale.created_at).toLocaleDateString()}:\n\n` +
      `- Total Amount: Rs. ${sale.total_amount.toLocaleString()}\n` +
      `- Paid Amount: Rs. ${sale.paid_amount.toLocaleString()}\n` +
      `- Outstanding Due: Rs. ${sale.due_amount.toLocaleString()}\n\n` +
      `Thank you,\nTractor Seat Cover Manufacturing Company`
    );
    window.open(`mailto:${email}?subject=${subject}&body=${body}`, '_blank');
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background-gray flex items-center justify-center">
        <div className="text-center font-urdu-sans text-sm text-gray-500">لوڈ ہو رہا ہے...</div>
      </div>
    );
  }

  if (!sale) {
    return (
      <div className="min-h-screen bg-background-gray flex items-center justify-center">
        <div className="text-center font-urdu-sans text-sm text-red-600">انوائس ریکارڈ نہیں ملا!</div>
      </div>
    );
  }

  const isCancelled = sale.status === 'CANCELLED';

  return (
    <div className="min-h-screen bg-background-gray flex">
      {/* Sidebar navigation */}
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      {/* ContentWrapper */}
      <div className={`flex-1 flex flex-col min-w-0 transition-all duration-300 ${sidebarOpen ? (isRtl ? 'lg:mr-72' : 'lg:ml-72') : (isRtl ? 'lg:mr-0' : 'lg:ml-0')}`}>
        <Header onMenuToggle={() => setSidebarOpen(true)} pageTitleKey="invoiceDetails" />

        <main className="flex-1 p-4 md:p-6 space-y-6">
          
          {/* Top Actions Panel */}
          <div className={`no-print flex flex-col sm:flex-row gap-3 items-center justify-between ${isRtl ? 'flex-row' : 'flex-row-reverse'}`}>
            <button
              onClick={() => router.push('/sales')}
              className={`flex items-center gap-1.5 text-xs text-primary hover:text-primary-light font-bold font-urdu-sans ${isRtl ? 'flex-row' : 'flex-row-reverse'}`}
            >
              <ArrowRight size={16} className={isRtl ? '' : 'rotate-180'} />
              <span>فروخت کی فہرست میں واپس جائیں</span>
            </button>

            {/* Quick Actions for Invoice printing */}
            <div className="flex gap-2">
              <button 
                onClick={handlePrint}
                className="flex items-center gap-1.5 px-3.5 py-2 bg-primary hover:bg-primary-container text-white text-xs font-bold rounded-lg transition-colors font-urdu-sans cursor-pointer shadow-xs active:scale-95"
              >
                <Printer size={14} /> {t('printInvoice')}
              </button>
              <button 
                onClick={handleWhatsAppShare}
                className="flex items-center gap-1.5 px-3.5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-lg transition-colors font-urdu-sans cursor-pointer shadow-xs active:scale-95"
              >
                <MessageSquare size={14} /> {t('shareWhatsApp')}
              </button>
              <button 
                onClick={handleEmailShare}
                className="flex items-center gap-1.5 px-3.5 py-2 bg-white hover:bg-gray-50 border border-gray-300 text-gray-700 text-xs font-bold rounded-lg transition-colors font-urdu-sans cursor-pointer shadow-xs active:scale-95"
              >
                <Mail size={14} /> {t('shareEmail')}
              </button>
            </div>
          </div>

          {/* Invoice Layout Sheet (Print Area) */}
          <div className="bg-white border border-gray-200 rounded-xl shadow-lg max-w-4xl mx-auto p-8 relative overflow-hidden print-area">
            
            {/* Cancelled watermark */}
            {isCancelled && (
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 border-4 border-red-600/30 text-red-600/30 text-6xl font-bold uppercase py-4 px-8 tracking-widest rotate-12 rounded-xl select-none z-10 font-nastaliq">
                منسوخ شدہ
              </div>
            )}

            {/* Company Info Header */}
            <div className={`flex flex-col md:flex-row gap-6 justify-between pb-8 border-b-2 border-primary/20 items-center md:items-start ${isRtl ? 'md:flex-row' : 'md:flex-row-reverse'}`}>
              <div className={`text-center md:text-right ${isRtl ? 'md:text-right' : 'md:text-left'}`}>
                <h1 className="font-nastaliq text-2xl font-bold text-primary">{t('invoiceHeaderCompany')}</h1>
                <p className="text-xs text-gray-500 font-urdu-sans mt-2">{t('invoiceHeaderAddress')}</p>
                <p className="text-xs text-gray-500 font-english mt-1">{t('invoiceHeaderPhone')}</p>
              </div>
              <div className="w-16 h-16 bg-primary-fixed/20 border border-primary/20 rounded-full flex items-center justify-center text-primary text-3xl shadow-xs">
                🚜
              </div>
            </div>

            {/* Bill Info Grid (Customer & Invoice metadata) */}
            <div className={`grid grid-cols-1 md:grid-cols-2 gap-6 py-6 text-xs text-right border-b border-gray-100 ${isRtl ? '' : 'text-left'}`}>
              
              {/* Customer Section */}
              <div className="space-y-1.5">
                <p className="text-[10px] text-gray-400 font-bold uppercase font-urdu-sans">بل بنام (گاہک کی تفصیل):</p>
                <h4 className="text-sm font-bold text-gray-900 font-urdu-sans">{sale.customer?.name}</h4>
                <p className="text-gray-500 font-english">{sale.customer?.mobile_number}</p>
                <p className="text-gray-500 font-urdu-sans">{sale.customer?.address}, {sale.customer?.city}</p>
              </div>

              {/* Invoice Section */}
              <div className="space-y-1.5">
                <p className="text-[10px] text-gray-400 font-bold uppercase font-urdu-sans">انوائس کی معلومات:</p>
                <div className={`flex items-center gap-1.5 justify-end ${isRtl ? 'flex-row' : 'flex-row-reverse'}`}>
                  <span className="font-bold font-english text-sm text-primary">{sale.invoice_number}</span>
                  <span className="text-gray-500 font-urdu-sans">{t('invoiceNum')}:</span>
                </div>
                <div className={`flex items-center gap-1.5 justify-end ${isRtl ? 'flex-row' : 'flex-row-reverse'}`}>
                  <span className="font-english text-gray-700">{new Date(sale.created_at).toLocaleDateString()}</span>
                  <span className="text-gray-500 font-urdu-sans">{t('expenseDate')}:</span>
                </div>
                <div className={`flex items-center gap-1.5 justify-end ${isRtl ? 'flex-row' : 'flex-row-reverse'}`}>
                  <span className="px-2 py-0.5 rounded-full bg-primary/10 text-primary text-[9px] font-bold font-urdu-sans">
                    {isCancelled ? 'منسوخ شدہ' : sale.due_amount > 0 ? 'بقایا واجب الادا' : 'مکمل وصولی'}
                  </span>
                  <span className="text-gray-500 font-urdu-sans">ادائیگی اسٹیٹس:</span>
                </div>
              </div>

            </div>

            {/* Products Invoice Table */}
            <div className="py-6 overflow-x-auto">
              <table className="w-full text-right border-collapse divide-y divide-gray-200">
                <thead>
                  <tr className="text-primary text-xs font-bold font-urdu-sans bg-primary/5">
                    <th className="px-4 py-2">{t('prodCode')}</th>
                    <th className="px-4 py-2 text-center">{t('prodName')}</th>
                    <th className="px-4 py-2 text-center">{t('qty')}</th>
                    <th className="px-4 py-2 text-center">{t('unitPrice')}</th>
                    <th className="px-4 py-2 text-left">{t('totalAmount')}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 text-xs font-medium font-english">
                  {sale.items.map((item: any, idx: number) => (
                    <tr key={idx} className="hover:bg-gray-50/40">
                      <td className="px-4 py-3 text-gray-500 font-bold">{item.product_code}</td>
                      <td className="px-4 py-3 text-center text-gray-800 font-bold font-urdu-sans">{item.product_name}</td>
                      <td className="px-4 py-3 text-center">{item.quantity}</td>
                      <td className="px-4 py-3 text-center">Rs. {item.unit_price.toLocaleString()}</td>
                      <td className="px-4 py-3 text-left font-bold text-gray-900">Rs. {item.total_price.toLocaleString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Summary calculations grid */}
            <div className={`grid grid-cols-1 md:grid-cols-2 gap-6 py-6 border-t border-gray-100 items-end ${isRtl ? 'text-right' : 'text-left'}`}>
              
              {/* QR Verification & Signature Area */}
              <div className="flex flex-col gap-4 items-center md:items-start text-center md:text-right">
                {/* QR Code generator placeholder */}
                <div className="flex items-center gap-2 border border-gray-100 p-2.5 rounded-lg bg-gray-50">
                  <div className="p-1 bg-white border border-gray-200 rounded">
                    <QrCode size={40} className="text-primary" />
                  </div>
                  <div className="text-right">
                    <p className="text-[9px] font-bold text-primary font-urdu-sans">{t('qrVerification')}</p>
                    <p className="text-[8px] text-gray-400 font-english mt-0.5">Stitch-ERP-Auth-Check</p>
                  </div>
                </div>
                
                {/* Signature line */}
                <div className="pt-6 border-t border-gray-200 w-48 text-center">
                  <p className="text-[10px] font-bold text-gray-600 font-urdu-sans">{t('signatureArea')}</p>
                </div>
              </div>

              {/* Financial Math */}
              <div className="space-y-2.5 max-w-xs ml-auto rtl:ml-auto ltr:mr-auto font-english text-sm font-semibold">
                <div className="flex justify-between border-b border-gray-50 pb-1.5">
                  <span className="text-gray-900">Rs. {sale.total_amount.toLocaleString()}</span>
                  <span className="text-gray-500 font-urdu-sans text-xs">{t('totalAmount')}:</span>
                </div>
                <div className="flex justify-between border-b border-gray-50 pb-1.5 text-emerald-800 bg-emerald-50/30 px-1">
                  <span>Rs. {sale.paid_amount.toLocaleString()}</span>
                  <span className="font-urdu-sans text-xs">{t('paidAmount')}:</span>
                </div>
                <div className="flex justify-between text-lg font-bold text-red-700 bg-red-50/20 px-1 pt-1">
                  <span>Rs. {sale.due_amount.toLocaleString()}</span>
                  <span className="font-urdu-sans text-xs">{t('dueAmount')}:</span>
                </div>
              </div>

            </div>

            {/* Footer Message */}
            <div className="pt-8 border-t border-dashed border-gray-200 text-center space-y-2">
              <p className="font-nastaliq text-xs text-primary font-bold">{t('thankYouMessage')}</p>
              <p className="text-[9px] text-gray-400 font-english">© 2026 Stitch Tractor Seat Covers - Generated via Stitch ERP</p>
            </div>

          </div>

        </main>
      </div>
    </div>
  );
}
