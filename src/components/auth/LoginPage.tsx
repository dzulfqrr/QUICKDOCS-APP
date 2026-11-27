import React, { useState } from 'react';
import {
  Zap,
  Lock,
  User,
  ArrowRight,
  AlertCircle,
  Eye,
  EyeOff,
  RefreshCw,
  ShieldCheck,
  FileSpreadsheet,
  Sparkles,
  Globe,
  CheckCircle2,
  Settings,
} from 'lucide-react';
import { UserSession, SpreadsheetConfig } from '../../types';
import { StorageService } from '../../utils/storage';
import { SheetsApi } from '../../utils/sheetsApi';
import { useLanguage } from '../../utils/i18n';

interface LoginPageProps {
  onLogin: (session: UserSession) => void;
  initialBanner?: string;
  onSpreadsheetConnected?: () => Promise<void>;
  onOpenSetupWizard?: () => void;
  onEnterDemoMode?: () => Promise<void>;
  demoModeEnabled?: boolean;
}

export const LoginPage: React.FC<LoginPageProps> = ({
  onLogin,
  initialBanner,
  onSpreadsheetConnected,
  onOpenSetupWizard,
  onEnterDemoMode,
  demoModeEnabled = false,
}) => {
  const { lang, toggleLang } = useLanguage();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [bannerMsg, setBannerMsg] = useState(initialBanner || '');

  const [spreadsheetConfig, setSpreadsheetConfig] = useState<SpreadsheetConfig>(() =>
    StorageService.getSpreadsheetConfig()
  );

  // Team Database URL drawer
  const [showTeamConnect, setShowTeamConnect] = useState(false);
  const [teamUrl, setTeamUrl] = useState(spreadsheetConfig.sheetAppUrl || '');
  const [isConnectingTeam, setIsConnectingTeam] = useState(false);
  const [teamConnectError, setTeamConnectError] = useState('');

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');
    setIsLoading(true);

    try {
      const res = await StorageService.authenticate(username, password);
      if (res.success && res.session) {
        onLogin(res.session);
      } else {
        setErrorMessage(res.message || 'Login gagal. Periksa username dan password.');
      }
    } catch (err: any) {
      setErrorMessage(`Terjadi kesalahan sistem: ${err.message}`);
    } finally {
      setIsLoading(false);
    }
  };

  const handleConnectTeamUrl = async (e: React.FormEvent) => {
    e.preventDefault();
    setTeamConnectError('');
    setIsConnectingTeam(true);
    try {
      const cleanUrl = teamUrl.trim();
      const test = await SheetsApi.testConnection(cleanUrl);
      if (!test.success) {
        setTeamConnectError(test.message);
        return;
      }
      const nextConfig: SpreadsheetConfig = {
        sheetAppUrl: cleanUrl,
        isConnected: true,
        lastSynced: new Date().toISOString(),
      };
      StorageService.saveSpreadsheetConfig(nextConfig);
      setSpreadsheetConfig(nextConfig);
      if (onSpreadsheetConnected) {
        await onSpreadsheetConnected();
      }
      setBannerMsg(
        lang === 'en'
          ? 'Connected to team Google Sheets database! Please sign in.'
          : 'Terhubung ke Database Google Sheets tim! Silakan masuk dengan akun Anda.'
      );
      setShowTeamConnect(false);
    } catch (err: any) {
      setTeamConnectError(err?.message || 'Gagal menghubungkan ke URL Spreadsheet.');
    } finally {
      setIsConnectingTeam(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0e1015] text-slate-100 flex flex-col justify-between relative overflow-hidden font-sans selection:bg-pink-500 selection:text-white">
      {/* Decorative Background Lighting */}
      <div className="absolute -top-40 -left-40 w-96 h-96 bg-pink-600/20 rounded-full blur-[128px] pointer-events-none" />
      <div className="absolute top-1/2 -right-40 w-96 h-96 bg-rose-600/15 rounded-full blur-[128px] pointer-events-none" />
      <div className="absolute -bottom-40 left-1/3 w-96 h-96 bg-blue-600/10 rounded-full blur-[128px] pointer-events-none" />

      {/* Header Bar */}
      <header className="w-full max-w-7xl mx-auto px-4 sm:px-6 py-6 flex items-center justify-between z-10">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-pink-500 to-rose-400 flex items-center justify-center text-white shadow-lg shadow-pink-500/25">
            <Zap className="w-5 h-5 fill-current" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-heading font-black text-xl text-white tracking-tight">QuickDocs</span>
              <span className="text-[10px] uppercase font-bold tracking-widest px-2 py-0.5 rounded-full bg-pink-500/20 text-pink-400 border border-pink-500/30">
                v1.0
              </span>
            </div>
            <p className="text-[11px] text-slate-400">Emergency &amp; Contingency Document System</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={toggleLang}
            className="flex items-center gap-1 px-2.5 py-1.5 rounded-full bg-slate-900/90 border border-slate-800 text-xs text-slate-300 hover:text-white transition-colors"
            title="Switch Language (ID/EN)"
          >
            <Globe className="w-3.5 h-3.5 text-pink-400" />
            <span className="uppercase font-bold">{lang}</span>
          </button>

          {/* Database Status Pill */}
          <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-full bg-slate-900/90 border border-slate-800 text-xs">
            <span
              className={`w-2 h-2 rounded-full ${
                spreadsheetConfig.isConnected ? 'bg-emerald-400 animate-pulse' : 'bg-amber-400'
              }`}
            />
            <span className="text-slate-300 font-medium">
              {spreadsheetConfig.isConnected
                ? 'Google Spreadsheet Database'
                : 'Database Lokal Standalone'}
            </span>
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 flex items-center justify-center p-4 sm:p-6 z-10 my-4">
        <div className="bg-slate-900/80 backdrop-blur-2xl border border-slate-800/80 rounded-3xl shadow-2xl w-full max-w-md p-6 sm:p-9 relative">
          <div className="space-y-5">
            <div className="text-left space-y-1.5">
              <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-pink-500/10 border border-pink-500/20 text-pink-400 text-[10px] font-bold uppercase tracking-wider mb-1">
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>{lang === 'en' ? 'Authenticated Access' : 'Akses Terotentikasi'}</span>
              </div>
              <h1 className="text-xl sm:text-2xl font-black font-heading tracking-tight text-white">
                {lang === 'en' ? 'Sign In to QuickDocs' : 'Masuk ke QuickDocs'}
              </h1>
              <p className="text-xs text-slate-400 leading-relaxed">
                {lang === 'en'
                  ? 'Enter your official User ID and Password to access the document generator.'
                  : 'Masukkan ID Pengguna & Kata Sandi resmi Anda untuk mengakses generator dokumen operasional.'}
              </p>
            </div>

            {bannerMsg && (
              <div className="p-3.5 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-emerald-400" />
                <span className="leading-snug">{bannerMsg}</span>
              </div>
            )}

            {/* Error Alert */}
            {errorMessage && (
              <div className="p-3.5 rounded-2xl bg-rose-500/10 border border-rose-500/30 text-rose-400 text-xs flex items-start gap-2.5">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-400" />
                <span className="leading-snug">{errorMessage}</span>
              </div>
            )}

            {/* Main Login Form */}
            <form onSubmit={handleLoginSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1.5">
                  {lang === 'en' ? 'User ID / Username' : 'Username ID Pengguna'}
                </label>
                <div className="flex items-center bg-slate-950/80 border border-slate-800 rounded-2xl px-3.5 py-3 text-xs text-white focus-within:border-pink-500 focus-within:ring-2 focus-within:ring-pink-500/20 transition-all">
                  <User className="w-4 h-4 text-slate-400 mr-2.5 shrink-0" />
                  <input
                    type="text"
                    required
                    autoComplete="username"
                    placeholder={lang === 'en' ? 'Enter your username' : 'Masukkan username Anda'}
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    className="w-full bg-transparent outline-none font-semibold text-white placeholder-slate-600"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1.5">
                  {lang === 'en' ? 'Password' : 'Kata Sandi Keamanan'}
                </label>
                <div className="flex items-center bg-slate-950/80 border border-slate-800 rounded-2xl px-3.5 py-3 text-xs text-white focus-within:border-pink-500 focus-within:ring-2 focus-within:ring-pink-500/20 transition-all">
                  <Lock className="w-4 h-4 text-slate-400 mr-2.5 shrink-0" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    autoComplete="current-password"
                    placeholder={lang === 'en' ? 'Enter password' : 'Masukkan kata sandi'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full bg-transparent outline-none font-mono text-white placeholder-slate-600"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="text-slate-400 hover:text-white transition-colors ml-1"
                    aria-label={showPassword ? 'Sembunyikan kata sandi' : 'Lihat kata sandi'}
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full py-3.5 px-4 rounded-2xl bg-gradient-to-r from-pink-600 to-rose-600 hover:from-pink-700 hover:to-rose-700 active:scale-[0.99] text-white font-heading font-black text-xs shadow-xl shadow-pink-500/25 transition-all flex items-center justify-center gap-2 disabled:opacity-50"
              >
                {isLoading ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    <span>{lang === 'en' ? 'Verifying...' : 'Memverifikasi Akun...'}</span>
                  </>
                ) : (
                  <>
                    <span>{lang === 'en' ? 'Sign In to Dashboard' : 'Masuk ke Dashboard QuickDocs'}</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>

            {demoModeEnabled && onEnterDemoMode && (
              <button
                type="button"
                onClick={onEnterDemoMode}
                className="w-full py-2.5 px-4 rounded-2xl bg-amber-500/10 hover:bg-amber-500/20 text-amber-300 border border-amber-500/30 font-bold text-xs flex items-center justify-center gap-2 transition-all"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>{lang === 'en' ? 'Try Portfolio Demo Sandbox' : 'Coba Mode Demo Portofolio'}</span>
              </button>
            )}

            {/* Team Database Connect Drawer */}
            <div className="pt-3 border-t border-slate-800/80 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
                <button
                  type="button"
                  onClick={() => setShowTeamConnect(!showTeamConnect)}
                  className="text-emerald-400 hover:text-emerald-300 font-semibold inline-flex items-center gap-1"
                >
                  <FileSpreadsheet className="w-3.5 h-3.5" />
                  <span>{lang === 'en' ? 'Connect Team Database URL' : 'Hubungkan URL Database Tim'}</span>
                </button>

                {onOpenSetupWizard && (
                  <button
                    type="button"
                    onClick={onOpenSetupWizard}
                    className="text-slate-400 hover:text-slate-200 inline-flex items-center gap-1"
                  >
                    <Settings className="w-3 h-3" />
                    <span>Setup Wizard</span>
                  </button>
                )}
              </div>

              {showTeamConnect && (
                <form onSubmit={handleConnectTeamUrl} className="p-3.5 rounded-2xl bg-slate-950/90 border border-slate-800 space-y-2.5">
                  <p className="text-[11px] text-slate-400">
                    Masukkan URL Web App Google Sheets yang dibagikan Administrator untuk menarik data perusahaan &amp; login tim.
                  </p>
                  {teamConnectError && (
                    <p className="text-[11px] text-rose-400">{teamConnectError}</p>
                  )}
                  <input
                    type="url"
                    required
                    value={teamUrl}
                    onChange={(e) => setTeamUrl(e.target.value)}
                    placeholder="https://script.google.com/macros/s/.../exec"
                    className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs font-mono text-white placeholder-slate-600 outline-none focus:border-pink-500"
                  />
                  <button
                    type="submit"
                    disabled={isConnectingTeam}
                    className="w-full py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs flex items-center justify-center gap-1.5 disabled:opacity-50"
                  >
                    {isConnectingTeam ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <CheckCircle2 className="w-3.5 h-3.5" />}
                    <span>{isConnectingTeam ? 'Menghubungkan...' : 'Simpan & Sinkronkan'}</span>
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </main>

      {/* Footer Branding */}
      <footer className="w-full max-w-7xl mx-auto px-4 py-4 text-center text-slate-500 text-xs z-10">
        <p>QuickDocs Legal Document Automation • Dilindungi Timeout Sesi 15-Menit &amp; Hash Verifikasi</p>
      </footer>
    </div>
  );
};
