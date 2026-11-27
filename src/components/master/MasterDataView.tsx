import React, { useState, useEffect } from 'react';
import {
  Users,
  Truck,
  Building2,
  Plus,
  Edit2,
  Trash2,
  Search,
  Save,
  X,
  Phone,
  MapPin,
  CreditCard,
  FileText,
  ShieldAlert,
  FileSpreadsheet,
  CheckCircle2,
  Copy,
  Check,
  RefreshCw,
  UserPlus,
  Share2,
  Ban,
  CheckCircle,
} from 'lucide-react';
import {
  Customer,
  Vendor,
  CompanyProfile,
  UserSession,
  SpreadsheetConfig,
  UserAccount,
  UserRole,
  SyncStatus,
} from '../../types';
import { StorageService } from '../../utils/storage';
import { SheetsApi } from '../../utils/sheetsApi';
import { hashPassword } from '../../utils/crypto';
import { compressImageFile } from '../../utils/imageCompress';
import { useLanguage } from '../../utils/i18n';

interface MasterDataViewProps {
  initialTab?: 'customers' | 'vendors' | 'company' | 'users';
  user: UserSession;
  customers: Customer[];
  vendors: Vendor[];
  company: CompanyProfile;
  users: UserAccount[];
  onSaveCustomer: (customer: Customer) => void;
  onDeleteCustomer: (id: string) => void;
  onSaveVendor: (vendor: Vendor) => void;
  onDeleteVendor: (id: string) => void;
  onSaveCompany: (company: CompanyProfile) => void;
  onSaveUser: (userAcc: UserAccount) => void;
  onDeleteUser: (id: string) => void;
  onSyncNow?: () => Promise<void>;
  syncStatus?: SyncStatus;
}

export const MasterDataView: React.FC<MasterDataViewProps> = ({
  initialTab = 'customers',
  user,
  customers,
  vendors,
  company,
  users,
  onSaveCustomer,
  onDeleteCustomer,
  onSaveVendor,
  onDeleteVendor,
  onSaveCompany,
  onSaveUser,
  onDeleteUser,
  onSyncNow,
  syncStatus = 'idle',
}) => {
  const { t } = useLanguage();
  const [activeTab, setActiveTab] = useState<'customers' | 'vendors' | 'company' | 'users'>(initialTab);
  const [searchQuery, setSearchQuery] = useState('');

  // Customer Edit Modal State
  const [isEditingCustomer, setIsEditingCustomer] = useState<boolean>(false);
  const [isNewCustomer, setIsNewCustomer] = useState<boolean>(false);
  const [currentCustomer, setCurrentCustomer] = useState<Customer>({
    id: '',
    code: '',
    name: '',
    companyName: '',
    address: '',
    deliveryAddress: '',
    npwp: '',
    pic: '',
    phone: '',
    email: '',
  });

  // Vendor Edit Modal State
  const [isEditingVendor, setIsEditingVendor] = useState<boolean>(false);
  const [isNewVendor, setIsNewVendor] = useState<boolean>(false);
  const [currentVendor, setCurrentVendor] = useState<Vendor>({
    id: '',
    code: '',
    name: '',
    companyName: '',
    address: '',
    phone: '',
    pic: '',
    bankName: '',
    bankAccount: '',
    bankAccountName: '',
  });

  // Company Profile Form State
  const [companyForm, setCompanyForm] = useState<CompanyProfile>(company);
  const [companySavedSuccess, setCompanySavedSuccess] = useState<boolean>(false);

  // Google Spreadsheet Integration State (Admin Only)
  const [spreadsheetConfig, setSpreadsheetConfig] = useState<SpreadsheetConfig>(() =>
    StorageService.getSpreadsheetConfig()
  );
  const [sheetUrlInput, setSheetUrlInput] = useState<string>(spreadsheetConfig.sheetAppUrl || '');
  const [isTestingSheet, setIsTestingSheet] = useState<boolean>(false);
  const [sheetTestStatus, setSheetTestStatus] = useState<{
    tested: boolean;
    success: boolean;
    message: string;
  }>({ tested: false, success: false, message: '' });
  const [copiedScript, setCopiedScript] = useState<boolean>(false);
  const [copiedTeamLink, setCopiedTeamLink] = useState<boolean>(false);

  // User Management Modal State (Admin Only)
  const [isEditingUser, setIsEditingUser] = useState<boolean>(false);
  const [isNewUser, setIsNewUser] = useState<boolean>(false);
  const [userPasswordInput, setUserPasswordInput] = useState<string>('');
  const [currentUserForm, setCurrentUserForm] = useState<UserAccount>({
    id: '',
    username: '',
    password: '',
    name: '',
    role: 'karyawan',
    division: 'Sales & Operasional Lapangan',
    divisionCode: 'SLS',
    createdAt: '',
    status: 'active',
  });

  useEffect(() => {
    setActiveTab(initialTab);
  }, [initialTab]);

  useEffect(() => {
    setCompanyForm(company);
  }, [company]);

  const isAdmin = user.role === 'admin';

  // Customer Handlers
  const handleOpenNewCustomer = () => {
    if (!isAdmin) {
      alert('Hanya Administrator yang memiliki akses untuk menambah Master Data Customer.');
      return;
    }
    const nextCode = `CUST-${String(customers.length + 1).padStart(3, '0')}`;
    setCurrentCustomer({
      id: `cust-${Date.now()}`,
      code: nextCode,
      name: '',
      companyName: '',
      address: '',
      deliveryAddress: '',
      npwp: '',
      pic: '',
      phone: '',
      email: '',
    });
    setIsNewCustomer(true);
    setIsEditingCustomer(true);
  };

  const handleEditCustomer = (cust: Customer) => {
    if (!isAdmin) {
      alert('Hanya Administrator yang memiliki akses untuk mengedit Master Data Customer.');
      return;
    }
    setCurrentCustomer({ ...cust });
    setIsNewCustomer(false);
    setIsEditingCustomer(true);
  };

  const handleSaveCustomerSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveCustomer(currentCustomer);
    setIsEditingCustomer(false);
  };

  // Vendor Handlers
  const handleOpenNewVendor = () => {
    if (!isAdmin) {
      alert('Hanya Administrator yang memiliki akses untuk menambah Master Data Vendor.');
      return;
    }
    const nextCode = `VEND-${String(vendors.length + 1).padStart(3, '0')}`;
    setCurrentVendor({
      id: `vend-${Date.now()}`,
      code: nextCode,
      name: '',
      companyName: '',
      address: '',
      phone: '',
      pic: '',
      bankName: 'BCA',
      bankAccount: '',
      bankAccountName: '',
    });
    setIsNewVendor(true);
    setIsEditingVendor(true);
  };

  const handleEditVendor = (vend: Vendor) => {
    if (!isAdmin) {
      alert('Hanya Administrator yang memiliki akses untuk mengedit Master Data Vendor.');
      return;
    }
    setCurrentVendor({ ...vend });
    setIsNewVendor(false);
    setIsEditingVendor(true);
  };

  const handleSaveVendorSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveVendor(currentVendor);
    setIsEditingVendor(false);
  };

  // Google Sheets Connection Handlers
  const handleTestSpreadsheet = async () => {
    const trimmedUrl = sheetUrlInput.trim();
    if (!trimmedUrl) {
      setSheetTestStatus({
        tested: true,
        success: false,
        message: 'Masukkan URL Google Apps Script Web App terlebih dahulu.',
      });
      return;
    }

    setIsTestingSheet(true);
    setSheetTestStatus({ tested: false, success: false, message: '' });

    try {
      const res = await SheetsApi.testConnection(trimmedUrl);
      if (!res.success) {
        throw new Error(res.message);
      }

      const updatedConfig: SpreadsheetConfig = {
        sheetAppUrl: trimmedUrl,
        isConnected: true,
        lastSynced: new Date().toISOString(),
      };
      StorageService.saveSpreadsheetConfig(updatedConfig);
      setSpreadsheetConfig(updatedConfig);
      if (onSyncNow) {
        await onSyncNow();
      }
      setSheetTestStatus({
        tested: true,
        success: true,
        message: res.message,
      });
    } catch (err: any) {
      const failedConfig: SpreadsheetConfig = {
        sheetAppUrl: trimmedUrl,
        isConnected: false,
      };
      StorageService.saveSpreadsheetConfig(failedConfig);
      setSpreadsheetConfig(failedConfig);
      setSheetTestStatus({
        tested: true,
        success: false,
        message: `Gagal terhubung ke Google Sheets (${err?.message || 'CORS / jaringan gagal'}). Pastikan deployment Apps Script diatur ke "Anyone" (Siapa saja).`,
      });
    } finally {
      setIsTestingSheet(false);
    }
  };

  const handleDisconnectSpreadsheet = () => {
    const clearedConfig: SpreadsheetConfig = {
      sheetAppUrl: '',
      isConnected: false,
    };
    StorageService.saveSpreadsheetConfig(clearedConfig);
    setSpreadsheetConfig(clearedConfig);
    setSheetUrlInput('');
    setSheetTestStatus({
      tested: true,
      success: false,
      message: 'Koneksi Google Sheets diputuskan. Aplikasi kembali menggunakan database lokal.',
    });
  };

  const handleCopyScript = () => {
    const code = StorageService.getGoogleAppsScriptCode();
    navigator.clipboard.writeText(code);
    setCopiedScript(true);
    setTimeout(() => setCopiedScript(false), 3000);
  };

  const handleCopyTeamLink = () => {
    if (!spreadsheetConfig.sheetAppUrl) return;
    const encoded = btoa(spreadsheetConfig.sheetAppUrl.trim());
    const link = `${window.location.origin}${window.location.pathname}#connect=${encoded}`;
    navigator.clipboard.writeText(link);
    setCopiedTeamLink(true);
    setTimeout(() => setCopiedTeamLink(false), 3000);
  };

  // User CRUD Handlers
  const handleOpenNewUser = () => {
    if (!isAdmin) return;
    setCurrentUserForm({
      id: `usr-${Date.now()}`,
      username: '',
      password: '',
      name: '',
      role: 'karyawan',
      division: 'Sales & Operasional Lapangan',
      divisionCode: 'SLS',
      createdAt: new Date().toISOString(),
      status: 'active',
    });
    setUserPasswordInput('');
    setIsNewUser(true);
    setIsEditingUser(true);
  };

  const handleEditUserModal = (acc: UserAccount) => {
    if (!isAdmin) return;
    setCurrentUserForm({ ...acc });
    setUserPasswordInput('');
    setIsNewUser(false);
    setIsEditingUser(true);
  };

  const handleSaveUserSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAdmin) return;
    if (isNewUser && userPasswordInput.trim().length < 6) {
      alert('Kata sandi untuk user baru minimal 6 karakter.');
      return;
    }
    const finalPassword = userPasswordInput.trim()
      ? await hashPassword(userPasswordInput.trim())
      : currentUserForm.password;

    onSaveUser({
      ...currentUserForm,
      username: currentUserForm.username.trim().toLowerCase(),
      divisionCode: (currentUserForm.divisionCode || 'OPS').toUpperCase(),
      password: finalPassword,
    });
    setIsEditingUser(false);
  };

  // Company Form Save
  const handleSaveCompanySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAdmin) {
      alert('Hanya Administrator yang dapat mengubah data profil perusahaan.');
      return;
    }
    onSaveCompany(companyForm);
    setCompanySavedSuccess(true);
    setTimeout(() => setCompanySavedSuccess(false), 2500);
  };

  const filteredCustomers = customers.filter(
    (c) =>
      c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (c.companyName && c.companyName.toLowerCase().includes(searchQuery.toLowerCase())) ||
      c.pic.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.code.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const filteredVendors = vendors.filter(
    (v) =>
      v.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (v.companyName && v.companyName.toLowerCase().includes(searchQuery.toLowerCase())) ||
      v.pic.toLowerCase().includes(searchQuery.toLowerCase()) ||
      v.code.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-6 max-w-5xl mx-auto pb-12 animate-in fade-in duration-300">
      {/* Header */}
      <div className="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-soft">
        <div className="flex items-center gap-2">
          <span className="px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700 text-xs font-bold flex items-center gap-1">
            <Building2 className="w-3 h-3 text-slate-500" /> Master Data Central
          </span>
          {!isAdmin && (
            <span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 text-[10px] font-bold flex items-center gap-1">
              <ShieldAlert className="w-3 h-3" /> Akses Baca (Karyawan)
            </span>
          )}
        </div>
        <h1 className="text-2xl font-black text-slate-900 mt-1">
          {t('masterTitle')}
        </h1>
        <p className="text-xs text-slate-500 mt-0.5">
          {t('masterSub')}
        </p>

        {/* Tab Controls */}
        <div className="flex flex-wrap items-center gap-2 mt-6">
          <button
            onClick={() => setActiveTab('customers')}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-2xl text-xs font-extrabold transition-all ${activeTab === 'customers'
              ? 'bg-slate-900 text-white shadow-md'
              : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
              }`}
          >
            <Users className="w-4 h-4" />
            <span>{t('customers')} ({customers.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('vendors')}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-2xl text-xs font-extrabold transition-all ${activeTab === 'vendors'
              ? 'bg-slate-900 text-white shadow-md'
              : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
              }`}
          >
            <Truck className="w-4 h-4" />
            <span>{t('vendors')} ({vendors.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('company')}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-2xl text-xs font-extrabold transition-all ${activeTab === 'company'
              ? 'bg-slate-900 text-white shadow-md'
              : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
              }`}
          >
            <Building2 className="w-4 h-4" />
            <span>{t('companyData')}</span>
          </button>

          {isAdmin && (
            <button
              onClick={() => setActiveTab('users')}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-2xl text-xs font-extrabold transition-all ${activeTab === 'users'
                ? 'bg-slate-900 text-white shadow-md'
                : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                }`}
            >
              <UserPlus className="w-4 h-4 text-pink-500" />
              <span>{t('userManagement')} ({users.length})</span>
            </button>
          )}
        </div>
      </div>

      {/* 1. Customers Tab */}
      {activeTab === 'customers' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between gap-4 bg-white p-4 rounded-2xl border border-slate-200/80 shadow-sm">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Cari nama pelanggan, instansi, PIC, atau kode..."
                className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-10 pr-4 py-2 text-xs text-slate-800 focus:bg-white outline-none"
              />
            </div>

            {isAdmin && (
              <button
                onClick={handleOpenNewCustomer}
                className="flex items-center gap-2 px-4 py-2 rounded-xl bg-pink-600 hover:bg-pink-700 text-white text-xs font-bold shadow-md transition-all shrink-0"
              >
                <Plus className="w-4 h-4" />
                <span>Tambah Customer</span>
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredCustomers.map((c) => (
              <div
                key={c.id}
                className="bg-white p-5 rounded-3xl border border-slate-200/80 shadow-soft hover:border-pink-300 transition-all flex flex-col justify-between"
              >
                <div className="space-y-2">
                  <div className="flex items-start justify-between">
                    <div>
                      <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-slate-100 text-slate-600">
                        {c.code}
                      </span>
                      <h3 className="font-extrabold text-sm text-slate-900 mt-1">{c.name}</h3>
                      {c.companyName && <p className="text-xs text-slate-500">{c.companyName}</p>}
                    </div>

                    {isAdmin && (
                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => handleEditCustomer(c)}
                          className="p-1.5 rounded-lg bg-slate-100 hover:bg-pink-50 hover:text-pink-600 text-slate-500 transition-colors"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => {
                            if (window.confirm(`Hapus customer ${c.name}?`)) onDeleteCustomer(c.id);
                          }}
                          className="p-1.5 rounded-lg bg-slate-100 hover:bg-red-50 hover:text-red-600 text-slate-400 transition-colors"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    )}
                  </div>

                  <div className="space-y-1 text-xs text-slate-600 pt-2 border-t border-slate-100">
                    <p className="flex items-start gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0 mt-0.5" />
                      <span className="line-clamp-2">{c.address}</span>
                    </p>
                    <p className="flex items-center gap-1.5">
                      <Users className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      <span>PIC: {c.pic}</span>
                    </p>
                    <p className="flex items-center gap-1.5">
                      <Phone className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      <span className="font-mono">{c.phone}</span>
                    </p>
                    {c.npwp && (
                      <p className="flex items-center gap-1.5 text-slate-500 font-mono text-[11px]">
                        <FileText className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                        <span>NPWP: {c.npwp}</span>
                      </p>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 2. Vendors Tab */}
      {activeTab === 'vendors' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between gap-4 bg-white p-4 rounded-2xl border border-slate-200/80 shadow-sm">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Cari nama vendor, PIC, atau rekening..."
                className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-10 pr-4 py-2 text-xs text-slate-800 focus:bg-white outline-none"
              />
            </div>

            {isAdmin && (
              <button
                onClick={handleOpenNewVendor}
                className="flex items-center gap-2 px-4 py-2 rounded-xl bg-pink-600 hover:bg-pink-700 text-white text-xs font-bold shadow-md transition-all shrink-0"
              >
                <Plus className="w-4 h-4" />
                <span>Tambah Vendor</span>
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredVendors.map((v) => (
              <div
                key={v.id}
                className="bg-white p-5 rounded-3xl border border-slate-200/80 shadow-soft hover:border-pink-300 transition-all flex flex-col justify-between"
              >
                <div className="space-y-2">
                  <div className="flex items-start justify-between">
                    <div>
                      <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-slate-100 text-slate-600">
                        {v.code}
                      </span>
                      <h3 className="font-extrabold text-sm text-slate-900 mt-1">{v.name}</h3>
                      {v.companyName && <p className="text-xs text-slate-500">{v.companyName}</p>}
                    </div>

                    {isAdmin && (
                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => handleEditVendor(v)}
                          className="p-1.5 rounded-lg bg-slate-100 hover:bg-pink-50 hover:text-pink-600 text-slate-500 transition-colors"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => {
                            if (window.confirm(`Hapus vendor ${v.name}?`)) onDeleteVendor(v.id);
                          }}
                          className="p-1.5 rounded-lg bg-slate-100 hover:bg-red-50 hover:text-red-600 text-slate-400 transition-colors"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    )}
                  </div>

                  <div className="space-y-1 text-xs text-slate-600 pt-2 border-t border-slate-100">
                    <p className="flex items-start gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0 mt-0.5" />
                      <span className="line-clamp-2">{v.address}</span>
                    </p>
                    <p className="flex items-center gap-1.5">
                      <Users className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      <span>PIC: {v.pic} • {v.phone}</span>
                    </p>
                    <p className="flex items-center gap-1.5 font-mono text-[11px] text-amber-900 bg-amber-50 p-2 rounded-xl border border-amber-200">
                      <CreditCard className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                      <span>{v.bankName}: {v.bankAccount} (A.N. {v.bankAccountName})</span>
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 3. Company Profile Tab */}
      {activeTab === 'company' && (
        <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200/80 shadow-soft">
          <div className="flex items-center justify-between mb-6 border-b border-slate-100 pb-4">
            <div>
              <h2 className="text-lg font-black text-slate-900">
                Profil Perusahaan Penerbit Dokumen
              </h2>
              <p className="text-xs text-slate-500">
                Data ini dicetak otomatis pada kop surat seluruh PO, DO, Invoice, dan Kwitansi resmi.
              </p>
            </div>
            {companySavedSuccess && (
              <span className="px-3 py-1 bg-emerald-100 text-emerald-800 text-xs font-bold rounded-xl animate-in fade-in">
                ✓ Profil Berhasil Disimpan!
              </span>
            )}
          </div>

          <form onSubmit={handleSaveCompanySubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Nama Legal PT</label>
                <input
                  type="text"
                  disabled={!isAdmin}
                  value={companyForm.legalName}
                  onChange={(e) => setCompanyForm({ ...companyForm, legalName: e.target.value })}
                  className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-3.5 py-2.5 text-xs font-bold text-slate-900 focus:bg-white outline-none disabled:opacity-70"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">NPWP Perusahaan</label>
                <input
                  type="text"
                  disabled={!isAdmin}
                  value={companyForm.npwp}
                  onChange={(e) => setCompanyForm({ ...companyForm, npwp: e.target.value })}
                  className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-3.5 py-2.5 text-xs font-mono text-slate-900 focus:bg-white outline-none disabled:opacity-70"
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-xs font-bold text-slate-700 mb-1">Alamat Kantor Utama</label>
                <textarea
                  rows={2}
                  disabled={!isAdmin}
                  value={companyForm.address}
                  onChange={(e) => setCompanyForm({ ...companyForm, address: e.target.value })}
                  className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-3.5 py-2.5 text-xs text-slate-800 focus:bg-white outline-none disabled:opacity-70"
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-xs font-bold text-slate-700 mb-1">Alamat Gudang / Cabang (Opsional)</label>
                <textarea
                  rows={2}
                  disabled={!isAdmin}
                  value={companyForm.branchAddress || ''}
                  onChange={(e) => setCompanyForm({ ...companyForm, branchAddress: e.target.value })}
                  className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-3.5 py-2.5 text-xs text-slate-800 focus:bg-white outline-none disabled:opacity-70"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">No. Telepon / Hotline</label>
                <input
                  type="text"
                  disabled={!isAdmin}
                  value={companyForm.phone}
                  onChange={(e) => setCompanyForm({ ...companyForm, phone: e.target.value })}
                  className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-3.5 py-2.5 text-xs text-slate-800 focus:bg-white outline-none disabled:opacity-70"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Email Resmi</label>
                <input
                  type="email"
                  disabled={!isAdmin}
                  value={companyForm.email}
                  onChange={(e) => setCompanyForm({ ...companyForm, email: e.target.value })}
                  className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-3.5 py-2.5 text-xs text-slate-800 focus:bg-white outline-none disabled:opacity-70"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Nama Bank Pembayaran</label>
                <input
                  type="text"
                  disabled={!isAdmin}
                  value={companyForm.bankName}
                  onChange={(e) => setCompanyForm({ ...companyForm, bankName: e.target.value })}
                  className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-3.5 py-2.5 text-xs font-bold text-slate-800 focus:bg-white outline-none disabled:opacity-70"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Nomor Rekening</label>
                <input
                  type="text"
                  disabled={!isAdmin}
                  value={companyForm.bankAccount}
                  onChange={(e) => setCompanyForm({ ...companyForm, bankAccount: e.target.value })}
                  className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-3.5 py-2.5 text-xs font-mono font-bold text-slate-800 focus:bg-white outline-none disabled:opacity-70"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Atas Nama Rekening (A.N)</label>
                <input
                  type="text"
                  disabled={!isAdmin}
                  value={companyForm.bankAccountName}
                  onChange={(e) => setCompanyForm({ ...companyForm, bankAccountName: e.target.value })}
                  className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-3.5 py-2.5 text-xs font-bold text-slate-800 focus:bg-white outline-none disabled:opacity-70"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Nama Penandatangan Surat</label>
                <input
                  type="text"
                  disabled={!isAdmin}
                  value={companyForm.signatoryName}
                  onChange={(e) => setCompanyForm({ ...companyForm, signatoryName: e.target.value })}
                  className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-3.5 py-2.5 text-xs font-bold text-slate-800 focus:bg-white outline-none disabled:opacity-70"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Jabatan Penandatangan</label>
                <input
                  type="text"
                  disabled={!isAdmin}
                  value={companyForm.signatoryRole}
                  onChange={(e) => setCompanyForm({ ...companyForm, signatoryRole: e.target.value })}
                  className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-3.5 py-2.5 text-xs font-bold text-slate-800 focus:bg-white outline-none disabled:opacity-70"
                />
              </div>

              {/* Logo Perusahaan (Kop Surat Dokumen) Section */}
              <div className="md:col-span-2 p-5 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-xs font-extrabold text-slate-900 flex items-center gap-1.5 font-heading">
                      <Building2 className="w-4 h-4 text-pink-600" />
                      <span>Logo Resmi Perusahaan (Kop Surat Header Dokumen)</span>
                    </h3>
                    <p className="text-[11px] text-slate-500">
                      Jika diunggah, logo ini otomatis tampil di bagian header / kop surat dokumen. Jika dikosongkan, tata letak kop surat tetap menggunakan teks standar QD.
                    </p>
                  </div>

                  {companyForm.logoUrl && (
                    <button
                      type="button"
                      disabled={!isAdmin}
                      onClick={() => setCompanyForm({ ...companyForm, logoUrl: '' })}
                      className="px-2.5 py-1 rounded-lg bg-rose-50 text-rose-700 text-[10px] font-bold border border-rose-200 hover:bg-rose-100 disabled:opacity-50"
                    >
                      Hapus Logo
                    </button>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-4">
                  {companyForm.logoUrl ? (
                    <div className="p-2.5 bg-white rounded-xl border border-slate-300 shadow-sm shrink-0 flex items-center justify-center min-w-[120px] h-20">
                      <img
                        src={companyForm.logoUrl}
                        alt="Logo Perusahaan"
                        className="max-h-16 max-w-[140px] object-contain"
                      />
                    </div>
                  ) : (
                    <div className="w-28 h-20 rounded-xl border-2 border-dashed border-slate-300 flex flex-col items-center justify-center text-slate-400 text-[10px] text-center p-2 shrink-0">
                      <span className="font-bold">Tanpa Logo</span>
                      <span className="text-[9px] text-slate-400">(Kop Standar)</span>
                    </div>
                  )}

                  {isAdmin && (
                    <div className="flex-1 space-y-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <input
                          type="file"
                          accept="image/*"
                          id="logo-file-upload"
                          className="hidden"
                          onChange={async (e) => {
                            const file = e.target.files?.[0];
                            if (file) {
                              const compressed = await compressImageFile(file, {
                                maxWidth: 480,
                                maxHeight: 240,
                              });
                              setCompanyForm({
                                ...companyForm,
                                logoUrl: compressed,
                              });
                            }
                          }}
                        />
                        <label
                          htmlFor="logo-file-upload"
                          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white border border-slate-300 hover:border-pink-500 text-slate-700 hover:text-pink-600 text-xs font-bold font-heading cursor-pointer shadow-sm transition-all"
                        >
                          <Plus className="w-3.5 h-3.5" />
                          <span>Pilih & Unggah File Logo Image</span>
                        </label>
                      </div>
                      <p className="text-[10px] text-slate-400">
                        Mendukung format PNG / JPG / SVG dengan latar belakang transparan atau putih (Rekomendasi rasio lebar 2:1 atau 3:1).
                      </p>
                    </div>
                  )}
                </div>
              </div>

              {/* Custom Barcode / Stempel Upload Section */}
              <div className="md:col-span-2 p-5 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-xs font-extrabold text-slate-900 flex items-center gap-1.5 font-heading">
                      <CreditCard className="w-4 h-4 text-pink-600" />
                      <span>Upload File Gambar Barcode External / Stempel Digital</span>
                    </h3>
                    <p className="text-[11px] text-slate-500">
                      Unggah file gambar barcode external (.PNG, .JPG, .SVG, .WEBP) untuk digunakan sebagai tanda tangan digital resmi.
                    </p>
                  </div>

                  {companyForm.signatureBarcodeUrl && (
                    <button
                      type="button"
                      disabled={!isAdmin}
                      onClick={() => setCompanyForm({ ...companyForm, signatureBarcodeUrl: '' })}
                      className="px-2.5 py-1 rounded-lg bg-rose-50 text-rose-700 text-[10px] font-bold border border-rose-200 hover:bg-rose-100 disabled:opacity-50"
                    >
                      Hapus Barcode External
                    </button>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-4">
                  {companyForm.signatureBarcodeUrl ? (
                    <div className="p-2 bg-white rounded-xl border border-slate-300 shadow-sm shrink-0">
                      <img
                        src={companyForm.signatureBarcodeUrl}
                        alt="Custom Signature Barcode"
                        className="w-20 h-20 object-contain"
                      />
                      <p className="text-[9px] text-center font-bold text-emerald-600 mt-1">Barcode Aktif</p>
                    </div>
                  ) : (
                    <div className="w-20 h-20 rounded-xl border-2 border-dashed border-slate-300 flex flex-col items-center justify-center text-slate-400 text-[10px] text-center p-1 shrink-0">
                      <span>QR Standar Digunakan</span>
                    </div>
                  )}

                  {isAdmin && (
                    <div className="flex-1 space-y-2">
                      <input
                        type="file"
                        accept="image/*"
                        id="barcode-file-upload"
                        className="hidden"
                        onChange={async (e) => {
                          const file = e.target.files?.[0];
                          if (file) {
                            const compressed = await compressImageFile(file, {
                              maxWidth: 360,
                              maxHeight: 360,
                            });
                            setCompanyForm({
                              ...companyForm,
                              signatureBarcodeUrl: compressed,
                            });
                          }
                        }}
                      />
                      <label
                        htmlFor="barcode-file-upload"
                        className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white border border-slate-300 hover:border-pink-500 text-slate-700 hover:text-pink-600 text-xs font-bold font-heading cursor-pointer shadow-sm transition-all"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>Pilih & Unggah File Barcode Image External</span>
                      </label>
                      <p className="text-[10px] text-slate-400">
                        Mendukung semua file gambar barcode/QR eksternal (.PNG, .JPG, .WEBP) dengan latar transparan atau putih.
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {isAdmin && (
              <div className="flex justify-end pt-4">
                <button
                  type="submit"
                  className="flex items-center gap-2 px-6 py-3 rounded-2xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs font-heading shadow-lg transition-all"
                >
                  <Save className="w-4 h-4" />
                  <span>Simpan Perubahan Profil & Barcode</span>
                </button>
              </div>
            )}
          </form>

          {/* Database Backup & Restore + Google Sheets Integration (Khusus Administrator) */}
          {isAdmin && (
            <>
              <div className="mt-8 pt-6 border-t border-slate-200 space-y-3">
                <div>
                  <h3 className="text-xs font-extrabold text-slate-900 font-heading uppercase tracking-wider">
                    Penyimpanan &amp; Cadangan Database (Backup &amp; Restore)
                  </h3>
                  <p className="text-xs text-slate-500">
                    Data aplikasi tersimpan di penyimpanan browser lokal perangkat ini. Anda dapat mengunduh salinan cadangan (*backup JSON*) atau memulihkan data ke perangkat lain.
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      StorageService.exportAllDataJson();
                    }}
                    className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold font-heading transition-colors"
                  >
                    <FileText className="w-3.5 h-3.5 text-pink-600" />
                    <span>Download Backup Database (.JSON)</span>
                  </button>

                  <label className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold font-heading cursor-pointer transition-colors">
                    <Plus className="w-3.5 h-3.5 text-emerald-600" />
                    <span>Restore Data dari File JSON</span>
                    <input
                      type="file"
                      accept=".json,application/json"
                      className="hidden"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) {
                          const reader = new FileReader();
                          reader.onload = () => {
                            if (typeof reader.result === 'string') {
                              const res = StorageService.importDataJson(reader.result);
                              alert(res.message);
                              if (res.success) {
                                window.location.reload();
                              }
                            }
                          };
                          reader.readAsText(file);
                        }
                      }}
                    />
                  </label>
                </div>
              </div>

              {/* Google Sheets Integration Panel */}
              <div className="mt-6 pt-6 border-t border-slate-200 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <FileSpreadsheet className="w-4 h-4 text-emerald-600" />
                    <h3 className="text-xs font-extrabold text-slate-900 font-heading uppercase tracking-wider">
                      Integrasi Database Google Sheets (Apps Script API)
                    </h3>
                  </div>
                  <span
                    className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full border ${spreadsheetConfig.isConnected
                      ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                      : 'bg-slate-100 text-slate-500 border-slate-200'
                      }`}
                  >
                    {spreadsheetConfig.isConnected ? 'Terhubung' : 'Lokal Standalone'}
                  </span>
                </div>

                <p className="text-xs text-slate-500 leading-relaxed">
                  Hubungkan URL Web App hasil deployment Google Apps Script untuk autentikasi user terpusat.
                </p>

                <div className="space-y-2.5">
                  <input
                    type="url"
                    value={sheetUrlInput}
                    onChange={(e) => setSheetUrlInput(e.target.value)}
                    placeholder="https://script.google.com/macros/s/.../exec"
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs font-mono text-slate-900 placeholder-slate-400 outline-none focus:bg-white focus:border-pink-500"
                  />

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={handleTestSpreadsheet}
                      disabled={isTestingSheet}
                      className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs flex items-center gap-1.5 transition-all disabled:opacity-50"
                    >
                      {isTestingSheet ? (
                        <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                      )}
                      <span>Simpan &amp; Tes Koneksi</span>
                    </button>

                    <button
                      type="button"
                      onClick={handleCopyScript}
                      className="px-4 py-2 rounded-xl bg-pink-50 hover:bg-pink-100 text-pink-700 border border-pink-200 font-bold text-xs flex items-center gap-1.5 transition-all"
                    >
                      {copiedScript ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                      <span>{copiedScript ? 'Kode Tersalin!' : 'Salin Script Google Sheet'}</span>
                    </button>

                    {spreadsheetConfig.isConnected && (
                      <>
                        {onSyncNow && (
                          <button
                            type="button"
                            onClick={onSyncNow}
                            disabled={syncStatus === 'syncing'}
                            className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs flex items-center gap-1.5 transition-all disabled:opacity-50"
                          >
                            <RefreshCw className={`w-3.5 h-3.5 ${syncStatus === 'syncing' ? 'animate-spin' : ''}`} />
                            <span>{syncStatus === 'syncing' ? 'Menyinkronkan...' : 'Sinkronkan Data Sekarang'}</span>
                          </button>
                        )}

                        <button
                          type="button"
                          onClick={handleCopyTeamLink}
                          className="px-4 py-2 rounded-xl bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-200 font-bold text-xs flex items-center gap-1.5 transition-all"
                        >
                          {copiedTeamLink ? <Check className="w-3.5 h-3.5" /> : <Share2 className="w-3.5 h-3.5" />}
                          <span>{copiedTeamLink ? 'Link Tim Tersalin!' : 'Salin Link Akses Tim'}</span>
                        </button>

                        <button
                          type="button"
                          onClick={handleDisconnectSpreadsheet}
                          className="px-3.5 py-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 font-bold text-xs transition-all"
                        >
                          Putuskan Koneksi
                        </button>
                      </>
                    )}
                  </div>

                  {sheetTestStatus.tested && (
                    <div
                      className={`p-3 rounded-xl text-xs font-medium border ${sheetTestStatus.success
                        ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                        : 'bg-rose-50 text-rose-800 border-rose-200'
                        }`}
                    >
                      {sheetTestStatus.message}
                    </div>
                  )}
                </div>
              </div>
            </>
          )}
        </div>
      )}

      {/* 4. Users Management Tab (Admin Only) */}
      {activeTab === 'users' && isAdmin && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-4 bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm">
            <div>
              <h2 className="text-sm font-extrabold text-slate-900">Kelola Akun Pengguna &amp; Hak Akses</h2>
              <p className="text-xs text-slate-500">
                Tambah akun Sales/Logistik/Admin, reset kata sandi, atau nonaktifkan akses karyawan.
              </p>
            </div>
            <button
              onClick={handleOpenNewUser}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-pink-600 hover:bg-pink-700 text-white text-xs font-bold shadow-md transition-all"
            >
              <UserPlus className="w-4 h-4" />
              <span>Tambah User Baru</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {users.map((u) => {
              const isSelf = u.username.toLowerCase() === user.username.toLowerCase();
              const isSuspended = u.status === 'suspended';
              return (
                <div
                  key={u.id}
                  className={`bg-white p-5 rounded-3xl border shadow-soft flex flex-col justify-between space-y-3 ${isSuspended ? 'border-rose-200 bg-rose-50/20 opacity-75' : 'border-slate-200/80'
                    }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-10 h-10 rounded-2xl bg-slate-900 text-white flex items-center justify-center font-black text-sm shrink-0">
                        {u.name.charAt(0).toUpperCase()}
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <h3 className="font-extrabold text-sm text-slate-900 truncate">{u.name}</h3>
                          {isSelf && (
                            <span className="text-[9px] px-1.5 py-0.5 rounded bg-pink-100 text-pink-700 font-bold">
                              Anda
                            </span>
                          )}
                        </div>
                        <p className="text-xs font-mono text-slate-500">@{u.username}</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        onClick={() => handleEditUserModal(u)}
                        className="p-1.5 rounded-lg bg-slate-100 hover:bg-pink-50 hover:text-pink-600 text-slate-600"
                        title="Edit User / Reset Sandi"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      {!isSelf && (
                        <>
                          <button
                            onClick={() =>
                              onSaveUser({
                                ...u,
                                status: isSuspended ? 'active' : 'suspended',
                              })
                            }
                            className={`p-1.5 rounded-lg ${isSuspended
                              ? 'bg-emerald-100 text-emerald-700 hover:bg-emerald-200'
                              : 'bg-slate-100 text-amber-700 hover:bg-amber-100'
                              }`}
                            title={isSuspended ? 'Aktifkan Akun' : 'Nonaktifkan (Suspend)'}
                          >
                            {isSuspended ? <CheckCircle className="w-3.5 h-3.5" /> : <Ban className="w-3.5 h-3.5" />}
                          </button>
                          <button
                            onClick={() => {
                              if (window.confirm(`Hapus user ${u.username}?`)) onDeleteUser(u.id);
                            }}
                            className="p-1.5 rounded-lg bg-slate-100 hover:bg-red-50 hover:text-red-600 text-slate-400"
                            title="Hapus User"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </>
                      )}
                    </div>
                  </div>

                  <div className="pt-2 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span className="text-slate-600">
                      {u.division} (<strong className="font-mono">{u.divisionCode}</strong>)
                    </span>
                    <div className="flex items-center gap-1.5">
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${u.role === 'admin'
                          ? 'bg-amber-100 text-amber-800'
                          : 'bg-blue-100 text-blue-800'
                          }`}
                      >
                        {u.role}
                      </span>
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${isSuspended ? 'bg-rose-100 text-rose-700' : 'bg-emerald-100 text-emerald-700'
                          }`}
                      >
                        {u.status}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Customer Modal Form */}
      {isEditingCustomer && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in">
          <div className="bg-white w-full max-w-lg rounded-3xl shadow-2xl p-6 space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center border-b border-slate-100 pb-3">
              <h3 className="font-extrabold text-sm text-slate-900">
                {isNewCustomer ? 'Tambah Customer Baru' : 'Edit Customer'}
              </h3>
              <button onClick={() => setIsEditingCustomer(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveCustomerSubmit} className="space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Nama Pelanggan / Singkat</label>
                  <input
                    type="text"
                    required
                    value={currentCustomer.name}
                    onChange={(e) => setCurrentCustomer({ ...currentCustomer, name: e.target.value })}
                    placeholder="Contoh: PT Nusantara Mega"
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-bold text-slate-900 outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Nama Resmi PT / Instansi</label>
                  <input
                    type="text"
                    value={currentCustomer.companyName || ''}
                    onChange={(e) => setCurrentCustomer({ ...currentCustomer, companyName: e.target.value })}
                    placeholder="Contoh: PT Nusantara Mega Prima Tbk"
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-800 outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Alamat Penagihan (Billing)</label>
                <textarea
                  rows={2}
                  value={currentCustomer.address}
                  onChange={(e) => setCurrentCustomer({ ...currentCustomer, address: e.target.value })}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-800 outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Alamat Pengiriman (Gudang / DO - Opsional)</label>
                <textarea
                  rows={2}
                  value={currentCustomer.deliveryAddress || ''}
                  onChange={(e) => setCurrentCustomer({ ...currentCustomer, deliveryAddress: e.target.value })}
                  placeholder="Kosongkan jika sama dengan alamat penagihan"
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-800 outline-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">NPWP Customer</label>
                  <input
                    type="text"
                    value={currentCustomer.npwp || ''}
                    onChange={(e) => setCurrentCustomer({ ...currentCustomer, npwp: e.target.value })}
                    placeholder="00.000.000.0-000.000"
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-mono text-slate-800 outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Email</label>
                  <input
                    type="email"
                    value={currentCustomer.email}
                    onChange={(e) => setCurrentCustomer({ ...currentCustomer, email: e.target.value })}
                    placeholder="purchasing@customer.co.id"
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-800 outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">PIC (Kontak Person)</label>
                  <input
                    type="text"
                    value={currentCustomer.pic}
                    onChange={(e) => setCurrentCustomer({ ...currentCustomer, pic: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-800 outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">No. HP / Telp</label>
                  <input
                    type="text"
                    value={currentCustomer.phone}
                    onChange={(e) => setCurrentCustomer({ ...currentCustomer, phone: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-800 outline-none"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-3">
                <button
                  type="button"
                  onClick={() => setIsEditingCustomer(false)}
                  className="px-4 py-2 rounded-xl bg-slate-100 text-slate-700 text-xs font-bold"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-pink-600 text-white text-xs font-bold shadow-md"
                >
                  Simpan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Vendor Modal Form */}
      {isEditingVendor && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in">
          <div className="bg-white w-full max-w-lg rounded-3xl shadow-2xl p-6 space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center border-b border-slate-100 pb-3">
              <h3 className="font-extrabold text-sm text-slate-900">
                {isNewVendor ? 'Tambah Vendor Baru' : 'Edit Vendor'}
              </h3>
              <button onClick={() => setIsEditingVendor(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveVendorSubmit} className="space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Nama Vendor / Supplier</label>
                  <input
                    type="text"
                    required
                    value={currentVendor.name}
                    onChange={(e) => setCurrentVendor({ ...currentVendor, name: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-bold text-slate-900 outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Nama Resmi PT / Instansi</label>
                  <input
                    type="text"
                    value={currentVendor.companyName || ''}
                    onChange={(e) => setCurrentVendor({ ...currentVendor, companyName: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-800 outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Alamat Lengkap</label>
                <textarea
                  rows={2}
                  value={currentVendor.address}
                  onChange={(e) => setCurrentVendor({ ...currentVendor, address: e.target.value })}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-800 outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">PIC (Kontak Person)</label>
                  <input
                    type="text"
                    value={currentVendor.pic}
                    onChange={(e) => setCurrentVendor({ ...currentVendor, pic: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-800 outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">No. Telepon / HP</label>
                  <input
                    type="text"
                    value={currentVendor.phone}
                    onChange={(e) => setCurrentVendor({ ...currentVendor, phone: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-800 outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Nama Bank</label>
                  <input
                    type="text"
                    value={currentVendor.bankName}
                    onChange={(e) => setCurrentVendor({ ...currentVendor, bankName: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-800 outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Nomor Rekening</label>
                  <input
                    type="text"
                    value={currentVendor.bankAccount}
                    onChange={(e) => setCurrentVendor({ ...currentVendor, bankAccount: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-mono font-bold text-slate-800 outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Atas Nama Rekening (A.N.)</label>
                <input
                  type="text"
                  value={currentVendor.bankAccountName}
                  onChange={(e) => setCurrentVendor({ ...currentVendor, bankAccountName: e.target.value })}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-800 outline-none"
                />
              </div>

              <div className="flex justify-end gap-2 pt-3">
                <button
                  type="button"
                  onClick={() => setIsEditingVendor(false)}
                  className="px-4 py-2 rounded-xl bg-slate-100 text-slate-700 text-xs font-bold"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-pink-600 text-white text-xs font-bold shadow-md"
                >
                  Simpan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* User Modal Form (Admin Only) */}
      {isEditingUser && isAdmin && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in">
          <div className="bg-white w-full max-w-lg rounded-3xl shadow-2xl p-6 space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center border-b border-slate-100 pb-3">
              <h3 className="font-extrabold text-sm text-slate-900">
                {isNewUser ? 'Tambah User Baru' : `Edit User: @${currentUserForm.username}`}
              </h3>
              <button onClick={() => setIsEditingUser(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveUserSubmit} className="space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Username ID</label>
                  <input
                    type="text"
                    required
                    disabled={!isNewUser}
                    value={currentUserForm.username}
                    onChange={(e) => setCurrentUserForm({ ...currentUserForm, username: e.target.value })}
                    placeholder="contoh: budi.sales"
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-mono font-bold text-slate-900 outline-none disabled:opacity-60"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    {isNewUser ? 'Kata Sandi (Min. 6 Karakter)' : 'Kata Sandi Baru (Kosongkan jika tetap)'}
                  </label>
                  <input
                    type="password"
                    required={isNewUser}
                    value={userPasswordInput}
                    onChange={(e) => setUserPasswordInput(e.target.value)}
                    placeholder={isNewUser ? 'Minimal 6 karakter' : '••••••••'}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-mono text-slate-900 outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Nama Lengkap</label>
                <input
                  type="text"
                  required
                  value={currentUserForm.name}
                  onChange={(e) => setCurrentUserForm({ ...currentUserForm, name: e.target.value })}
                  placeholder="Nama Lengkap Staf / Pejabat"
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-bold text-slate-900 outline-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Hak Akses</label>
                  <select
                    value={currentUserForm.role}
                    onChange={(e) => {
                      const nextRole = e.target.value as UserRole;
                      setCurrentUserForm({
                        ...currentUserForm,
                        role: nextRole,
                        divisionCode: nextRole === 'admin' ? 'DIR' : 'SLS',
                      });
                    }}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-900 outline-none"
                  >
                    <option value="karyawan">Karyawan</option>
                    <option value="admin">Administrator</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Divisi</label>
                  <input
                    type="text"
                    value={currentUserForm.division}
                    onChange={(e) => setCurrentUserForm({ ...currentUserForm, division: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-900 outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Kode Sandi Surat</label>
                  <input
                    type="text"
                    maxLength={6}
                    value={currentUserForm.divisionCode}
                    onChange={(e) =>
                      setCurrentUserForm({ ...currentUserForm, divisionCode: e.target.value.toUpperCase() })
                    }
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-mono font-bold text-slate-900 outline-none"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-3">
                <button
                  type="button"
                  onClick={() => setIsEditingUser(false)}
                  className="px-4 py-2 rounded-xl bg-slate-100 text-slate-700 text-xs font-bold"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-pink-600 text-white text-xs font-bold shadow-md"
                >
                  Simpan User
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
