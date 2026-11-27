import React, { useState } from 'react';
import {
  Zap,
  Building2,
  UserPlus,
  FileSpreadsheet,
  ArrowRight,
  ArrowLeft,
  CheckCircle2,
  Copy,
  Check,
  RefreshCw,
  Plus,
  Sparkles,
  Users,
  ShieldCheck,
  AlertCircle,
} from 'lucide-react';
import { CompanyProfile, UserAccount, UserSession } from '../../types';
import { DEFAULT_COMPANY, INITIAL_CUSTOMERS, INITIAL_DOCUMENTS, INITIAL_VENDORS, StorageService } from '../../utils/storage';
import { hashPassword } from '../../utils/crypto';
import { compressImageFile } from '../../utils/imageCompress';
import { SheetsApi } from '../../utils/sheetsApi';

interface SetupWizardProps {
  onCompleteSetup: (payload: {
    company: CompanyProfile;
    adminSession: UserSession | null;
    includeSampleData: boolean;
    pulledFromSheets?: boolean;
  }) => void;
  onEnterDemoMode?: () => Promise<void>;
  demoModeEnabled?: boolean;
}

export const SetupWizard: React.FC<SetupWizardProps> = ({
  onCompleteSetup,
  onEnterDemoMode,
  demoModeEnabled = false,
}) => {
  const [mode, setMode] = useState<'wizard' | 'join_team'>('wizard');
  const [step, setStep] = useState<1 | 2 | 3>(1);

  // Step 1: Company Profile
  const [companyForm, setCompanyForm] = useState<CompanyProfile>({
    ...DEFAULT_COMPANY,
    name: '',
    legalName: '',
    address: '',
    branchAddress: '',
    npwp: '',
    phone: '',
    email: '',
    bankName: '',
    bankAccount: '',
    bankAccountName: '',
    signatoryName: '',
    signatoryRole: 'Direktur Utama',
    logoUrl: '',
    signatureBarcodeUrl: '',
  });

  // Step 2: Admin Account
  const [adminName, setAdminName] = useState('');
  const [adminUsername, setAdminUsername] = useState('');
  const [adminDivision, setAdminDivision] = useState('Direksi & Operasional Pusat');
  const [adminDivCode, setAdminDivCode] = useState('DIR');
  const [adminPassword, setAdminPassword] = useState('');
  const [adminPasswordConfirm, setAdminPasswordConfirm] = useState('');
  const [includeSampleData, setIncludeSampleData] = useState(true);

  // Step 3: Google Sheets
  const [sheetUrl, setSheetUrl] = useState('');
  const [isTestingSheet, setIsTestingSheet] = useState(false);
  const [sheetTestedOk, setSheetTestedOk] = useState(false);
  const [sheetStatusMsg, setSheetStatusMsg] = useState('');
  const [copiedScript, setCopiedScript] = useState(false);

  // Join existing team mode
  const [teamSheetUrl, setTeamSheetUrl] = useState('');
  const [isJoiningTeam, setIsJoiningTeam] = useState(false);
  const [joinError, setJoinError] = useState('');

  // General state
  const [errorMsg, setErrorMsg] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleStep1Next = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    if (!companyForm.legalName.trim() || !companyForm.address.trim()) {
      setErrorMsg('Nama resmi perusahaan dan alamat kantor utama wajib diisi.');
      return;
    }
    setStep(2);
  };

  const handleStep2Next = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    if (!adminName.trim() || !adminUsername.trim() || adminPassword.length < 6) {
      setErrorMsg('Lengkapi nama lengkap, username, dan kata sandi (minimal 6 karakter).');
      return;
    }
    if (adminPassword !== adminPasswordConfirm) {
      setErrorMsg('Konfirmasi kata sandi tidak cocok.');
      return;
    }
    setStep(3);
  };

  const handleCopyScript = () => {
    navigator.clipboard.writeText(StorageService.getGoogleAppsScriptCode());
    setCopiedScript(true);
    setTimeout(() => setCopiedScript(false), 3000);
  };

  const handleTestSheet = async () => {
    setIsTestingSheet(true);
    setSheetStatusMsg('');
    const res = await SheetsApi.testConnection(sheetUrl);
    setSheetTestedOk(res.success);
    setSheetStatusMsg(res.message);
    setIsTestingSheet(false);
  };

  const handleFinishSetup = async (connectSheets: boolean) => {
    setIsSubmitting(true);
    setErrorMsg('');
    try {
      const normalizedCompany: CompanyProfile = {
        ...companyForm,
        id: 'comp-1',
        name: companyForm.legalName.toUpperCase(),
        bankAccountName: companyForm.bankAccountName || companyForm.legalName.toUpperCase(),
      };

      const passwordHash = await hashPassword(adminPassword);
      const adminUser: UserAccount = {
        id: `usr-${Date.now()}`,
        username: adminUsername.trim().toLowerCase(),
        password: passwordHash,
        name: adminName.trim(),
        role: 'admin',
        division: adminDivision.trim() || 'Direksi & Operasional',
        divisionCode: (adminDivCode.trim() || 'DIR').toUpperCase(),
        createdAt: new Date().toISOString(),
        status: 'active',
      };

      StorageService.saveCompany(normalizedCompany);
      StorageService.saveUsers([adminUser]);

      if (includeSampleData) {
        StorageService.saveCustomers(INITIAL_CUSTOMERS);
        StorageService.saveVendors(INITIAL_VENDORS);
        StorageService.saveDocuments(INITIAL_DOCUMENTS);
      } else {
        StorageService.saveCustomers([]);
        StorageService.saveVendors([]);
        StorageService.saveDocuments([]);
      }

      if (connectSheets && sheetUrl.trim()) {
        const cleanUrl = sheetUrl.trim();
        StorageService.saveSpreadsheetConfig({
          sheetAppUrl: cleanUrl,
          isConnected: true,
          lastSynced: new Date().toISOString(),
        });
        await SheetsApi.saveCompany(cleanUrl, normalizedCompany);
        await SheetsApi.upsertUser(cleanUrl, adminUser);
        if (includeSampleData) {
          await Promise.all([
            ...INITIAL_CUSTOMERS.map((c) => SheetsApi.upsertCustomer(cleanUrl, c)),
            ...INITIAL_VENDORS.map((v) => SheetsApi.upsertVendor(cleanUrl, v)),
            ...INITIAL_DOCUMENTS.map((d) => SheetsApi.upsertDocument(cleanUrl, d)),
          ]);
        }
      } else {
        StorageService.saveSpreadsheetConfig({
          sheetAppUrl: '',
          isConnected: false,
        });
      }

      const session: UserSession = {
        username: adminUser.username,
        name: adminUser.name,
        role: adminUser.role,
        division: adminUser.division,
        divisionCode: adminUser.divisionCode,
        lastActive: Date.now(),
      };
      StorageService.saveSession(session);
      StorageService.markSetupCompleted();

      onCompleteSetup({
        company: normalizedCompany,
        adminSession: session,
        includeSampleData,
        pulledFromSheets: false,
      });
    } catch (err: any) {
      setErrorMsg(`Gagal menyelesaikan setup: ${err?.message || 'Error'}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleJoinTeam = async (e: React.FormEvent) => {
    e.preventDefault();
    setJoinError('');
    setIsJoiningTeam(true);
    try {
      const cleanUrl = teamSheetUrl.trim();
      const test = await SheetsApi.testConnection(cleanUrl);
      if (!test.success) {
        setJoinError(test.message);
        return;
      }

      const pull = await SheetsApi.pullAll(cleanUrl, 'karyawan');
      if (!pull.success) {
        setJoinError(pull.message || 'Gagal menarik data perusahaan dari Google Sheets.');
        return;
      }

      StorageService.saveSpreadsheetConfig({
        sheetAppUrl: cleanUrl,
        isConnected: true,
        lastSynced: new Date().toISOString(),
      });
      if (pull.company) StorageService.saveCompany(pull.company);
      if (Array.isArray(pull.customers)) StorageService.saveCustomers(pull.customers);
      if (Array.isArray(pull.vendors)) StorageService.saveVendors(pull.vendors);
      if (Array.isArray(pull.documents)) StorageService.saveDocuments(pull.documents);
      StorageService.markSetupCompleted();

      onCompleteSetup({
        company: pull.company || StorageService.getCompany(),
        adminSession: null,
        includeSampleData: false,
        pulledFromSheets: true,
      });
    } catch (err: any) {
      setJoinError(err?.message || 'Gagal menghubungkan ke database tim.');
    } finally {
      setIsJoiningTeam(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0e1015] text-slate-100 flex flex-col justify-between relative overflow-hidden font-sans selection:bg-pink-500 selection:text-white">
      {/* Decorative Glows */}
      <div className="absolute -top-40 -left-40 w-96 h-96 bg-pink-600/20 rounded-full blur-[128px] pointer-events-none" />
      <div className="absolute top-1/2 -right-40 w-96 h-96 bg-rose-600/15 rounded-full blur-[128px] pointer-events-none" />

      {/* Header */}
      <header className="w-full max-w-5xl mx-auto px-4 sm:px-6 py-5 flex flex-wrap items-center justify-between gap-3 z-10">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-pink-500 to-rose-400 flex items-center justify-center text-white shadow-lg shadow-pink-500/25">
            <Zap className="w-5 h-5 fill-current" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-heading font-black text-xl text-white tracking-tight">QuickDocs</span>
              <span className="text-[10px] uppercase font-bold tracking-widest px-2 py-0.5 rounded-full bg-pink-500/20 text-pink-400 border border-pink-500/30">
                Setup Wizard
              </span>
            </div>
            <p className="text-[11px] text-slate-400">Open-Source Instant Business Document Generator</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {demoModeEnabled && onEnterDemoMode && (
            <button
              type="button"
              onClick={onEnterDemoMode}
              className="px-3.5 py-2 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 text-amber-300 border border-amber-500/30 text-xs font-bold flex items-center gap-1.5 transition-all"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Coba Mode Demo</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => setMode(mode === 'wizard' ? 'join_team' : 'wizard')}
            className="px-3.5 py-2 rounded-xl bg-slate-800/80 hover:bg-slate-800 text-slate-200 border border-slate-700 text-xs font-bold flex items-center gap-1.5 transition-all"
          >
            <Users className="w-3.5 h-3.5 text-pink-400" />
            <span>{mode === 'wizard' ? 'Sudah punya Database Tim?' : 'Kembali ke Setup Baru'}</span>
          </button>
        </div>
      </header>

      {/* Main Container */}
      <main className="flex-1 flex items-center justify-center p-4 sm:p-6 z-10">
        {mode === 'join_team' ? (
          <div className="bg-slate-900/85 backdrop-blur-2xl border border-slate-800 rounded-3xl shadow-2xl w-full max-w-lg p-6 sm:p-8 space-y-5">
            <div className="space-y-1">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-[10px] font-bold uppercase tracking-wider">
                <Users className="w-3 h-3" /> Onboarding Karyawan / Tim
              </span>
              <h1 className="text-xl font-black font-heading text-white">Gabung ke Database Perusahaan</h1>
              <p className="text-xs text-slate-400">
                Tempelkan URL Google Apps Script Web App yang dibagikan oleh Administrator perusahaan Anda.
              </p>
            </div>

            {joinError && (
              <div className="p-3 rounded-2xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs flex items-start gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{joinError}</span>
              </div>
            )}

            <form onSubmit={handleJoinTeam} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1.5">
                  URL Web App Google Sheets Tim
                </label>
                <input
                  type="url"
                  required
                  value={teamSheetUrl}
                  onChange={(e) => setTeamSheetUrl(e.target.value)}
                  placeholder="https://script.google.com/macros/s/.../exec"
                  className="w-full bg-slate-950 border border-slate-700 rounded-2xl px-3.5 py-3 text-xs font-mono text-white placeholder-slate-600 outline-none focus:border-pink-500"
                />
              </div>

              <button
                type="submit"
                disabled={isJoiningTeam}
                className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-pink-600 to-rose-600 hover:from-pink-700 hover:to-rose-700 text-white font-heading font-black text-xs shadow-lg flex items-center justify-center gap-2 disabled:opacity-50"
              >
                {isJoiningTeam ? <RefreshCw className="w-4 h-4 animate-spin" /> : <CheckCircle2 className="w-4 h-4" />}
                <span>{isJoiningTeam ? 'Menghubungkan & Menarik Data...' : 'Hubungkan & Lanjut ke Login'}</span>
              </button>
            </form>
          </div>
        ) : (
          <div className="bg-slate-900/85 backdrop-blur-2xl border border-slate-800 rounded-3xl shadow-2xl w-full max-w-2xl p-6 sm:p-8 space-y-6">
            {/* Step Progress Indicator */}
            <div className="flex items-center justify-between gap-2 pb-4 border-b border-slate-800">
              {[
                { num: 1, title: 'Profil Perusahaan', icon: Building2 },
                { num: 2, title: 'Akun Admin Pertama', icon: UserPlus },
                { num: 3, title: 'Database Spreadsheet', icon: FileSpreadsheet },
              ].map((s) => {
                const Icon = s.icon;
                const active = step === s.num;
                const completed = step > s.num;
                return (
                  <div
                    key={s.num}
                    className={`flex-1 flex items-center gap-2 p-2.5 rounded-2xl border text-xs transition-all ${
                      active
                        ? 'bg-pink-500/15 border-pink-500/40 text-white'
                        : completed
                        ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300'
                        : 'bg-slate-950/50 border-slate-800 text-slate-500'
                    }`}
                  >
                    <div
                      className={`w-6 h-6 rounded-lg flex items-center justify-center font-bold text-[11px] shrink-0 ${
                        active ? 'bg-pink-600 text-white' : completed ? 'bg-emerald-600 text-white' : 'bg-slate-800 text-slate-400'
                      }`}
                    >
                      {completed ? '✓' : s.num}
                    </div>
                    <div className="hidden sm:block truncate">
                      <p className="font-bold truncate">{s.title}</p>
                    </div>
                    <Icon className="w-3.5 h-3.5 sm:hidden mx-auto" />
                  </div>
                );
              })}
            </div>

            {errorMsg && (
              <div className="p-3 rounded-2xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs flex items-start gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{errorMsg}</span>
              </div>
            )}

            {/* STEP 1: COMPANY PROFILE */}
            {step === 1 && (
              <form onSubmit={handleStep1Next} className="space-y-4">
                <div>
                  <h2 className="text-lg font-black font-heading text-white">1. Isi Profil Perusahaan Anda</h2>
                  <p className="text-xs text-slate-400">
                    Data ini otomatis tampil di kop surat PO, DO, Invoice, Kwitansi, dan SPH Anda. Bisa diubah kapan saja.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-300 mb-1">
                      Nama Resmi Perusahaan (PT/CV) <span className="text-pink-400">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="Contoh: PT Maju Jaya Teknologi"
                      value={companyForm.legalName}
                      onChange={(e) => setCompanyForm({ ...companyForm, legalName: e.target.value })}
                      className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white outline-none focus:border-pink-500"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-300 mb-1">NPWP Perusahaan</label>
                    <input
                      type="text"
                      placeholder="01.234.567.8-000.000"
                      value={companyForm.npwp}
                      onChange={(e) => setCompanyForm({ ...companyForm, npwp: e.target.value })}
                      className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs font-mono text-white outline-none focus:border-pink-500"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label className="block text-[11px] font-bold text-slate-300 mb-1">
                      Alamat Kantor Utama <span className="text-pink-400">*</span>
                    </label>
                    <textarea
                      rows={2}
                      required
                      placeholder="Jl. Jenderal Sudirman No. 1, Jakarta"
                      value={companyForm.address}
                      onChange={(e) => setCompanyForm({ ...companyForm, address: e.target.value })}
                      className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white outline-none focus:border-pink-500"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-300 mb-1">No. Telepon / Hotline</label>
                    <input
                      type="text"
                      placeholder="(021) 555-0199"
                      value={companyForm.phone}
                      onChange={(e) => setCompanyForm({ ...companyForm, phone: e.target.value })}
                      className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white outline-none focus:border-pink-500"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-300 mb-1">Email Resmi</label>
                    <input
                      type="email"
                      placeholder="finance@perusahaan.co.id"
                      value={companyForm.email}
                      onChange={(e) => setCompanyForm({ ...companyForm, email: e.target.value })}
                      className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white outline-none focus:border-pink-500"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-300 mb-1">Nama Bank &amp; No. Rekening</label>
                    <div className="grid grid-cols-2 gap-2">
                      <input
                        type="text"
                        placeholder="Bank Mandiri"
                        value={companyForm.bankName}
                        onChange={(e) => setCompanyForm({ ...companyForm, bankName: e.target.value })}
                        className="w-full bg-slate-950 border border-slate-700 rounded-xl px-2.5 py-2 text-xs text-white outline-none focus:border-pink-500"
                      />
                      <input
                        type="text"
                        placeholder="124-00-xxxxx"
                        value={companyForm.bankAccount}
                        onChange={(e) => setCompanyForm({ ...companyForm, bankAccount: e.target.value })}
                        className="w-full bg-slate-950 border border-slate-700 rounded-xl px-2.5 py-2 text-xs font-mono text-white outline-none focus:border-pink-500"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-300 mb-1">Penandatangan &amp; Jabatan</label>
                    <div className="grid grid-cols-2 gap-2">
                      <input
                        type="text"
                        placeholder="Nama Pejabat"
                        value={companyForm.signatoryName}
                        onChange={(e) => setCompanyForm({ ...companyForm, signatoryName: e.target.value })}
                        className="w-full bg-slate-950 border border-slate-700 rounded-xl px-2.5 py-2 text-xs text-white outline-none focus:border-pink-500"
                      />
                      <input
                        type="text"
                        placeholder="Direktur Utama"
                        value={companyForm.signatoryRole}
                        onChange={(e) => setCompanyForm({ ...companyForm, signatoryRole: e.target.value })}
                        className="w-full bg-slate-950 border border-slate-700 rounded-xl px-2.5 py-2 text-xs text-white outline-none focus:border-pink-500"
                      />
                    </div>
                  </div>

                  {/* Optional Logo Upload */}
                  <div className="sm:col-span-2 flex flex-wrap items-center gap-3 p-3 rounded-2xl bg-slate-950/70 border border-slate-800">
                    {companyForm.logoUrl && (
                      <img src={companyForm.logoUrl} alt="Logo" className="h-10 w-auto bg-white rounded-lg p-1 object-contain" />
                    )}
                    <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-bold text-slate-200 cursor-pointer">
                      <Plus className="w-3.5 h-3.5 text-pink-400" />
                      <span>{companyForm.logoUrl ? 'Ganti Logo Perusahaan' : 'Unggah Logo Perusahaan (Opsional)'}</span>
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={async (e) => {
                          const file = e.target.files?.[0];
                          if (file) {
                            const compressed = await compressImageFile(file, {
                              maxWidth: 480,
                              maxHeight: 240,
                            });
                            setCompanyForm({ ...companyForm, logoUrl: compressed });
                          }
                        }}
                      />
                    </label>
                  </div>
                </div>

                <div className="flex justify-end pt-2">
                  <button
                    type="submit"
                    className="px-6 py-3 rounded-2xl bg-gradient-to-r from-pink-600 to-rose-600 hover:from-pink-700 hover:to-rose-700 text-white font-heading font-black text-xs flex items-center gap-2 shadow-lg"
                  >
                    <span>Lanjut ke Akun Admin</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </form>
            )}

            {/* STEP 2: FIRST ADMIN ACCOUNT */}
            {step === 2 && (
              <form onSubmit={handleStep2Next} className="space-y-4">
                <div>
                  <h2 className="text-lg font-black font-heading text-white">2. Buat Akun Administrator Pertama</h2>
                  <p className="text-xs text-slate-400">
                    Akun ini memiliki kontrol penuh atas Master Data, pengelolaan user karyawan, dan sinkronisasi database.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-300 mb-1">
                      Nama Lengkap <span className="text-pink-400">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="Nama Lengkap Admin"
                      value={adminName}
                      onChange={(e) => setAdminName(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white outline-none focus:border-pink-500"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-300 mb-1">
                      Username Login <span className="text-pink-400">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="contoh: admin.perusahaan"
                      value={adminUsername}
                      onChange={(e) => setAdminUsername(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs font-mono text-white outline-none focus:border-pink-500"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-300 mb-1">Divisi</label>
                    <input
                      type="text"
                      value={adminDivision}
                      onChange={(e) => setAdminDivision(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white outline-none focus:border-pink-500"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-300 mb-1">Kode Sandi Surat (Divisi)</label>
                    <input
                      type="text"
                      maxLength={6}
                      value={adminDivCode}
                      onChange={(e) => setAdminDivCode(e.target.value.toUpperCase())}
                      className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs font-mono text-white outline-none focus:border-pink-500"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-300 mb-1">
                      Kata Sandi (Min. 6 Karakter) <span className="text-pink-400">*</span>
                    </label>
                    <input
                      type="password"
                      required
                      minLength={6}
                      value={adminPassword}
                      onChange={(e) => setAdminPassword(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs font-mono text-white outline-none focus:border-pink-500"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-300 mb-1">
                      Ulangi Kata Sandi <span className="text-pink-400">*</span>
                    </label>
                    <input
                      type="password"
                      required
                      minLength={6}
                      value={adminPasswordConfirm}
                      onChange={(e) => setAdminPasswordConfirm(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs font-mono text-white outline-none focus:border-pink-500"
                    />
                  </div>
                </div>

                <label className="flex items-center gap-2.5 p-3 rounded-2xl bg-slate-950/70 border border-slate-800 cursor-pointer text-xs text-slate-300">
                  <input
                    type="checkbox"
                    checked={includeSampleData}
                    onChange={(e) => setIncludeSampleData(e.target.checked)}
                    className="rounded accent-pink-600"
                  />
                  <span>Sertakan data contoh awal (2 Customer, 2 Vendor &amp; 2 Dokumen contoh) agar mudah dipelajari</span>
                </label>

                <div className="flex items-center justify-between pt-2">
                  <button
                    type="button"
                    onClick={() => setStep(1)}
                    className="px-4 py-2.5 rounded-2xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-xs flex items-center gap-1.5"
                  >
                    <ArrowLeft className="w-4 h-4" />
                    <span>Kembali</span>
                  </button>
                  <button
                    type="submit"
                    className="px-6 py-3 rounded-2xl bg-gradient-to-r from-pink-600 to-rose-600 hover:from-pink-700 hover:to-rose-700 text-white font-heading font-black text-xs flex items-center gap-2 shadow-lg"
                  >
                    <span>Lanjut ke Database</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </form>
            )}

            {/* STEP 3: OPTIONAL GOOGLE SHEETS */}
            {step === 3 && (
              <div className="space-y-4">
                <div>
                  <h2 className="text-lg font-black font-heading text-white">3. Hubungkan Google Spreadsheet (Opsional)</h2>
                  <p className="text-xs text-slate-400">
                    Agar dokumen &amp; master data tersinkron antar HP sales dan PC admin secara gratis tanpa server berbayar.
                  </p>
                </div>

                <div className="bg-slate-950/80 border border-slate-800 rounded-2xl p-4 space-y-2 text-[11px] text-slate-300">
                  <p className="font-bold text-white flex items-center gap-1.5">
                    <ShieldCheck className="w-4 h-4 text-emerald-400" /> Panduan Setup 2 Menit:
                  </p>
                  <ol className="list-decimal list-inside space-y-1 text-slate-400">
                    <li>Buat Google Sheet baru, lalu buka <strong className="text-slate-200">Extensions &gt; Apps Script</strong>.</li>
                    <li>Klik tombol <strong className="text-pink-400">Salin Script Code.gs</strong> di bawah dan paste ke editor Apps Script.</li>
                    <li>Klik <strong className="text-slate-200">Deploy &gt; New deployment &gt; Web app</strong> (Execute as: <em>Me</em>, Access: <em>Anyone</em>).</li>
                    <li>Salin URL Web App (<code className="text-emerald-300">.../exec</code>) ke kolom di bawah lalu klik Tes Koneksi.</li>
                  </ol>
                  <div className="pt-1">
                    <button
                      type="button"
                      onClick={handleCopyScript}
                      className="px-3.5 py-1.5 rounded-xl bg-pink-500/15 hover:bg-pink-500/25 text-pink-300 border border-pink-500/30 font-bold text-xs inline-flex items-center gap-1.5"
                    >
                      {copiedScript ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                      <span>{copiedScript ? 'Script 5-Sheet Tersalin!' : 'Salin Script Code.gs'}</span>
                    </button>
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="block text-xs font-bold text-slate-300">URL Web App Google Apps Script</label>
                  <div className="flex flex-col sm:flex-row gap-2">
                    <input
                      type="url"
                      value={sheetUrl}
                      onChange={(e) => {
                        setSheetUrl(e.target.value);
                        setSheetTestedOk(false);
                      }}
                      placeholder="https://script.google.com/macros/s/.../exec"
                      className="flex-1 bg-slate-950 border border-slate-700 rounded-xl px-3.5 py-2.5 text-xs font-mono text-white placeholder-slate-600 outline-none focus:border-pink-500"
                    />
                    <button
                      type="button"
                      onClick={handleTestSheet}
                      disabled={isTestingSheet || !sheetUrl.trim()}
                      className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs flex items-center justify-center gap-1.5 disabled:opacity-50"
                    >
                      {isTestingSheet ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />}
                      <span>Tes Koneksi</span>
                    </button>
                  </div>

                  {sheetStatusMsg && (
                    <div
                      className={`p-3 rounded-xl text-xs border ${
                        sheetTestedOk
                          ? 'bg-emerald-500/10 text-emerald-300 border-emerald-500/30'
                          : 'bg-rose-500/10 text-rose-300 border-rose-500/30'
                      }`}
                    >
                      {sheetStatusMsg}
                    </div>
                  )}
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-slate-800">
                  <button
                    type="button"
                    onClick={() => setStep(2)}
                    className="px-4 py-2.5 rounded-2xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-xs flex items-center gap-1.5"
                  >
                    <ArrowLeft className="w-4 h-4" />
                    <span>Kembali</span>
                  </button>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      disabled={isSubmitting}
                      onClick={() => handleFinishSetup(false)}
                      className="px-4 py-2.5 rounded-2xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs transition-all disabled:opacity-50"
                    >
                      Lewati &amp; Pakai Lokal
                    </button>
                    {sheetTestedOk && (
                      <button
                        type="button"
                        disabled={isSubmitting}
                        onClick={() => handleFinishSetup(true)}
                        className="px-5 py-2.5 rounded-2xl bg-gradient-to-r from-pink-600 to-rose-600 hover:from-pink-700 hover:to-rose-700 text-white font-heading font-black text-xs shadow-lg flex items-center gap-2 disabled:opacity-50"
                      >
                        {isSubmitting ? <RefreshCw className="w-4 h-4 animate-spin" /> : <CheckCircle2 className="w-4 h-4" />}
                        <span>Selesaikan &amp; Sinkronkan</span>
                      </button>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </main>

      <footer className="w-full max-w-5xl mx-auto px-4 py-4 text-center text-slate-500 text-xs z-10">
        <p>QuickDocs Open-Source • Setup instan tanpa backend rumit</p>
      </footer>
    </div>
  );
};
