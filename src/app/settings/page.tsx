'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useLanguage } from '@/components/LanguageContext';
import { dbAdapter, DbUser } from '@/lib/dbAdapter';
import Sidebar from '@/components/Sidebar';
import Header from '@/components/Header';
import { 
  Settings, 
  Building, 
  Users, 
  DatabaseBackup, 
  Plus, 
  Save, 
  Download, 
  Upload, 
  UserCheck, 
  ShieldCheck,
  X
} from 'lucide-react';

export default function SettingsPage() {
  const router = useRouter();
  const { t, isRtl } = useLanguage();

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [activeTab, setActiveTab] = useState<'company' | 'users' | 'backup'>('company');

  // Company Settings Inputs
  const [companyName, setCompanyName] = useState('');
  const [companyAddress, setCompanyAddress] = useState('');
  const [companyPhone, setCompanyPhone] = useState('');
  const [companyLogo, setCompanyLogo] = useState('');

  // User list & form
  const [users, setUsers] = useState<DbUser[]>([]);
  const [isUserModalOpen, setIsUserModalOpen] = useState(false);
  const [newUserName, setNewUserName] = useState('');
  const [newUserMobile, setNewUserMobile] = useState('');
  const [newUserPassword, setNewUserPassword] = useState('');
  const [newUserRole, setNewUserRole] = useState<'admin' | 'staff'>('staff');

  // File restore
  const [restoreFile, setRestoreFile] = useState<File | null>(null);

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
    loadSettings();
  }, [router]);

  const loadSettings = async () => {
    try {
      dbAdapter.initLocalStorageDB();
      const settings = await dbAdapter.settings.get();
      setCompanyName(settings.company_name);
      setCompanyAddress(settings.company_address || '');
      setCompanyPhone(settings.company_phone || '');
      setCompanyLogo(settings.company_logo_base64 || '');

      // Load user accounts
      if (typeof window !== 'undefined') {
        const list = JSON.parse(localStorage.getItem('users') || '[]');
        setUsers(list);
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleSaveCompany = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await dbAdapter.settings.save({
        company_name: companyName,
        company_address: companyAddress,
        company_phone: companyPhone,
        company_logo_base64: companyLogo
      });
      alert(isRtl ? 'کمپنی سیٹنگز کامیابی سے محفوظ ہو گئی ہیں!' : 'Company settings saved successfully!');
    } catch (err) {
      console.error(err);
    }
  };

  const handleAddUser = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newUserName || !newUserMobile || !newUserPassword) {
      alert(isRtl ? 'براہ کرم تمام معلومات درج کریں!' : 'Please fill all details!');
      return;
    }

    try {
      const savedUsers = JSON.parse(localStorage.getItem('users') || '[]');
      
      // Check duplicate mobile
      if (savedUsers.find((u: any) => u.mobile_number === newUserMobile)) {
        alert(isRtl ? 'یہ موبائل نمبر پہلے سے موجود ہے!' : 'This mobile number already exists!');
        return;
      }

      const newUser = {
        id: 'u' + (savedUsers.length + 1),
        name: newUserName,
        mobile_number: newUserMobile,
        password: newUserPassword,
        role: newUserRole
      };

      savedUsers.push(newUser);
      localStorage.setItem('users', JSON.stringify(savedUsers));
      
      // Reset
      setNewUserName('');
      setNewUserMobile('');
      setNewUserPassword('');
      setIsUserModalOpen(false);
      loadSettings();
      alert(isRtl ? 'نیا صارف کامیابی سے شامل کر دیا گیا ہے!' : 'New user created successfully!');
    } catch (err) {
      console.error(err);
    }
  };

  // Backup downloader
  const handleExportBackup = () => {
    const backupJson = dbAdapter.settings.exportBackup();
    const blob = new Blob([backupJson], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `tractor_seat_erp_backup_${new Date().toISOString().split('T')[0]}.json`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Restore logic
  const handleImportRestore = (e: React.FormEvent) => {
    e.preventDefault();
    if (!restoreFile) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const jsonString = event.target?.result as string;
        dbAdapter.settings.importRestore(jsonString);
        alert(isRtl ? 'ڈیٹا کامیابی سے بحال (Restore) کر دیا گیا ہے۔ سسٹم اب ری-لوڈ ہوگا!' : 'Data restored successfully. System will reload!');
        window.location.reload();
      } catch (err) {
        alert(isRtl ? 'بیک اپ فائل غیر موزوں ہے!' : 'Invalid backup file format!');
      }
    };
    reader.readAsText(restoreFile);
  };

  const activeTabClasses = "border-primary text-primary font-bold bg-primary/5";
  const inactiveTabClasses = "border-transparent text-gray-500 hover:text-gray-700 hover:bg-gray-50";

  return (
    <div className="min-h-screen bg-background-gray flex">
      {/* Sidebar */}
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      {/* Wrapper */}
      <div className={`flex-1 flex flex-col min-w-0 transition-all duration-300 lg:${isRtl ? 'mr-72' : 'ml-72'}`}>
        <Header onMenuToggle={() => setSidebarOpen(true)} pageTitleKey="settings" />

        <main className="flex-1 p-4 md:p-6 space-y-6">

          {/* Navigation Tabs */}
          <div className="bg-white border border-gray-200 rounded-xl p-2 shadow-xs flex justify-around">
            <button
              onClick={() => setActiveTab('company')}
              className={`flex-1 flex items-center justify-center gap-1.5 py-3 border-b-2 text-xs font-bold rounded-lg transition-all ${activeTab === 'company' ? activeTabClasses : inactiveTabClasses}`}
            >
              <Building size={16} />
              <span className="font-urdu-sans">{t('companySettings')}</span>
            </button>
            <button
              onClick={() => setActiveTab('users')}
              className={`flex-1 flex items-center justify-center gap-1.5 py-3 border-b-2 text-xs font-bold rounded-lg transition-all ${activeTab === 'users' ? activeTabClasses : inactiveTabClasses}`}
            >
              <Users size={16} />
              <span className="font-urdu-sans">{t('userManagement')}</span>
            </button>
            <button
              onClick={() => setActiveTab('backup')}
              className={`flex-1 flex items-center justify-center gap-1.5 py-3 border-b-2 text-xs font-bold rounded-lg transition-all ${activeTab === 'backup' ? activeTabClasses : inactiveTabClasses}`}
            >
              <DatabaseBackup size={16} />
              <span className="font-urdu-sans">{t('backupRestore')}</span>
            </button>
          </div>

          {/* Tab 1: Company Profile Form */}
          {activeTab === 'company' && (
            <div className="bg-white border border-gray-200 rounded-xl p-5 shadow-xs max-w-2xl mx-auto">
              <div className={`flex items-center gap-2 pb-4 border-b border-gray-100 mb-6 ${isRtl ? 'flex-row' : 'flex-row-reverse'}`}>
                <Building className="text-primary" size={20} />
                <h3 className="text-md font-bold text-primary font-nastaliq">{t('companySettings')}</h3>
              </div>

              <form onSubmit={handleSaveCompany} className="space-y-4 font-urdu-sans">
                <div className="space-y-1 text-right">
                  <label className="text-xs font-bold text-gray-700">{t('companyName')} *</label>
                  <input required type="text" value={companyName} onChange={e => setCompanyName(e.target.value)} className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm text-right font-bold" />
                </div>
                <div className="space-y-1 text-right">
                  <label className="text-xs font-bold text-gray-700">{t('companyPhone')} *</label>
                  <input required type="text" value={companyPhone} onChange={e => setCompanyPhone(e.target.value)} className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm text-right font-english" />
                </div>
                <div className="space-y-1 text-right">
                  <label className="text-xs font-bold text-gray-700">{t('companyAddress')} *</label>
                  <textarea required rows={3} value={companyAddress} onChange={e => setCompanyAddress(e.target.value)} className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm text-right" />
                </div>
                <div className="flex justify-end pt-2">
                  <button type="submit" className="flex items-center gap-1.5 px-4 py-2 bg-primary hover:bg-primary-container text-white text-xs font-bold rounded-lg transition-colors cursor-pointer active:scale-95">
                    <Save size={14} /> {t('saveSettings')}
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* Tab 2: User Account roster */}
          {activeTab === 'users' && (
            <div className="bg-white border border-gray-200 rounded-xl p-5 shadow-xs">
              <div className={`flex items-center justify-between pb-4 border-b border-gray-100 mb-4 ${isRtl ? 'flex-row' : 'flex-row-reverse'}`}>
                <div className={`flex items-center gap-2 ${isRtl ? 'flex-row' : 'flex-row-reverse'}`}>
                  <Users className="text-primary" size={20} />
                  <h3 className="text-md font-bold text-primary font-nastaliq">صارفین کی فہرست (Accounts)</h3>
                </div>
                <button
                  onClick={() => setIsUserModalOpen(true)}
                  className="flex items-center gap-1.5 px-3 py-1.5 bg-primary hover:bg-primary-container text-white text-xs font-bold rounded-lg transition-colors font-urdu-sans active:scale-95 cursor-pointer"
                >
                  <Plus size={14} /> {t('addUser')}
                </button>
              </div>

              {/* Roster Grid */}
              <div className="overflow-x-auto">
                <table className="w-full text-right border-collapse divide-y divide-gray-100">
                  <thead>
                    <tr className="text-gray-400 text-xs font-bold bg-gray-50/50">
                      <th className="px-4 py-3">{t('custName')}</th>
                      <th className="px-4 py-3 text-center">{t('custMobile')}</th>
                      <th className="px-4 py-3 text-center">{t('role')}</th>
                      <th className="px-4 py-3 text-left">پاس ورڈ (خفیہ)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-50 text-xs font-medium font-urdu-sans">
                    {users.map(u => (
                      <tr key={u.id} className="hover:bg-gray-50/50 transition-colors">
                        <td className="px-4 py-4 font-bold text-gray-800">{u.name}</td>
                        <td className="px-4 py-4 text-center font-english">{u.mobile_number}</td>
                        <td className="px-4 py-4 text-center">
                          <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold flex items-center justify-center gap-1 mx-auto max-w-[120px] ${u.role === 'admin' ? 'bg-primary/10 text-primary' : 'bg-amber-100 text-accent-dark'}`}>
                            {u.role === 'admin' ? <ShieldCheck size={12} /> : <UserCheck size={12} />}
                            {u.role === 'admin' ? t('adminRole') : t('staffRole')}
                          </span>
                        </td>
                        <td className="px-4 py-4 text-left font-english text-gray-400">••••••••</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Tab 3: Backup & Recovery */}
          {activeTab === 'backup' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              
              {/* Export Panel */}
              <div className="bg-white border border-gray-200 rounded-xl p-5 shadow-xs flex flex-col justify-between">
                <div>
                  <div className={`flex items-center gap-2 pb-4 border-b border-gray-100 mb-4 ${isRtl ? 'flex-row' : 'flex-row-reverse'}`}>
                    <DatabaseBackup className="text-primary" size={20} />
                    <h3 className="text-sm font-bold text-primary font-nastaliq">ڈیٹا بیک اپ حاصل کریں</h3>
                  </div>
                  <p className="text-xs text-gray-500 font-urdu-sans leading-relaxed mb-6">
                    سسٹم کے تمام ڈیٹا کا بیک اپ حاصل کریں۔ یہ فائل آپ کے کسٹمرز، پروڈکٹس، سیلز انوائسز اور اخراجات کا مکمل ریکارڈ محفوظ کرتی ہے۔ اسے کسی بھی وقت واپس بحال کیا جا سکتا ہے۔
                  </p>
                </div>
                <button
                  onClick={handleExportBackup}
                  className="w-full py-3 bg-primary hover:bg-primary-container text-white text-xs font-bold rounded-lg shadow-sm transition-all flex items-center justify-center gap-2 font-urdu-sans active:scale-98 cursor-pointer"
                >
                  <Download size={14} /> {t('backupButton')}
                </button>
              </div>

              {/* Import Panel */}
              <div className="bg-white border border-gray-200 rounded-xl p-5 shadow-xs flex flex-col justify-between">
                <div>
                  <div className={`flex items-center gap-2 pb-4 border-b border-gray-100 mb-4 ${isRtl ? 'flex-row' : 'flex-row-reverse'}`}>
                    <DatabaseBackup className="text-amber-700" size={20} />
                    <h3 className="text-sm font-bold text-amber-800 font-nastaliq">بیک اپ فائل ریسٹور کریں</h3>
                  </div>
                  <p className="text-xs text-gray-500 font-urdu-sans leading-relaxed mb-6">
                    پہلے سے محفوظ کی گئی بیک اپ فائل (JSON) یہاں اپ لوڈ کر کے اپنے تمام کسٹمرز، پروڈکٹس اور سیلز کے پچھلے ڈیٹا کو دوبارہ بحال کریں۔
                  </p>
                </div>
                <form onSubmit={handleImportRestore} className="space-y-4">
                  <input
                    type="file"
                    accept=".json"
                    required
                    onChange={e => setRestoreFile(e.target.files?.[0] || null)}
                    className="w-full text-xs text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-xs file:font-semibold file:bg-primary/5 file:text-primary hover:file:bg-primary/10"
                  />
                  <button
                    type="submit"
                    className="w-full py-3 bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold rounded-lg shadow-sm transition-all flex items-center justify-center gap-2 font-urdu-sans active:scale-98 cursor-pointer"
                  >
                    <Upload size={14} /> {t('restoreButton')}
                  </button>
                </form>
              </div>

            </div>
          )}

        </main>
      </div>

      {/* ==========================================
          ADD NEW USER ACCOUNT MODAL
          ========================================== */}
      {isUserModalOpen && (
        <div className="fixed inset-0 bg-black/60 z-[100] flex items-center justify-center p-4 backdrop-blur-xs">
          <div className="bg-white border border-gray-200 rounded-xl shadow-2xl w-full max-w-md overflow-hidden relative">
            <div className="absolute top-0 left-0 right-0 h-1 bg-primary"></div>
            <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
              <span className="font-nastaliq text-md font-bold text-primary">{t('addUser')}</span>
              <button onClick={() => setIsUserModalOpen(false)} className="text-gray-400 hover:text-gray-600">
                <X size={20} />
              </button>
            </div>
            
            <form onSubmit={handleAddUser} className="p-6 space-y-4 font-urdu-sans">
              <div className="space-y-1 text-right">
                <label className="text-xs font-bold text-gray-700">{t('custName')} *</label>
                <input required type="text" placeholder="صارف کا نام" value={newUserName} onChange={e => setNewUserName(e.target.value)} className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm text-right" />
              </div>
              <div className="space-y-1 text-right">
                <label className="text-xs font-bold text-gray-700">{t('custMobile')} *</label>
                <input required type="text" placeholder="03001234567" value={newUserMobile} onChange={e => setNewUserMobile(e.target.value)} className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm text-right font-english" />
              </div>
              <div className="space-y-1 text-right">
                <label className="text-xs font-bold text-gray-700">{t('password')} *</label>
                <input required type="password" placeholder="پاس ورڈ بنائیں" value={newUserPassword} onChange={e => setNewUserPassword(e.target.value)} className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm text-right font-english" />
              </div>
              <div className="space-y-1 text-right">
                <label className="text-xs font-bold text-gray-700">{t('role')} *</label>
                <select value={newUserRole} onChange={e => setNewUserRole(e.target.value as 'admin' | 'staff')} className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm text-right">
                  <option value="staff">{t('staffRole')}</option>
                  <option value="admin">{t('adminRole')}</option>
                </select>
              </div>

              <div className="flex gap-2 justify-end pt-2">
                <button type="button" onClick={() => setIsUserModalOpen(false)} className="px-4 py-2 border border-gray-300 text-gray-700 text-xs rounded-lg font-urdu-sans">{t('actionCancel')}</button>
                <button type="submit" className="px-4 py-2 bg-primary text-white text-xs rounded-lg font-urdu-sans font-bold">{t('actionSave')}</button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
