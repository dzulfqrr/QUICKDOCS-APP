import React, { useState } from 'react';
import {
  LayoutDashboard,
  FileText,
  Calculator,
  Database,
  Users,
  Building2,
  Truck,
  History,
  ChevronDown,
  ChevronRight,
  LogOut,
  ShieldCheck,
  Zap,
} from 'lucide-react';
import { DocumentType, UserSession } from '../../types';
import { useLanguage } from '../../utils/i18n';

interface SidebarProps {
  currentView: string;
  selectedDocType: DocumentType;
  activeCalcTab: string;
  onNavigate: (view: string, docType?: DocumentType) => void;
  onNavigateCalc: (tab: string) => void;
  user: UserSession;
  onLogout: () => void;
  isOpenMobile: boolean;
  onCloseMobile: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  currentView,
  selectedDocType,
  activeCalcTab,
  onNavigate,
  onNavigateCalc,
  user,
  onLogout,
  isOpenMobile,
  onCloseMobile,
}) => {
  const { t } = useLanguage();
  const [docsExpanded, setDocsExpanded] = useState<boolean>(true);
  const [calcExpanded, setCalcExpanded] = useState<boolean>(true);
  const [masterExpanded, setMasterExpanded] = useState<boolean>(true);

  const handleNav = (view: string, docType?: DocumentType) => {
    onNavigate(view, docType);
    onCloseMobile();
  };

  const docMenuItems: { type: DocumentType; label: string; sub: string; badgeColor: string }[] = [
    { type: 'SPH', label: 'SPH', sub: 'Surat Penawaran', badgeColor: 'bg-pastel-yellow-bg text-stone-900' },
    { type: 'PO', label: 'PO', sub: 'Purchase Order', badgeColor: 'bg-pastel-blue-bg text-stone-900' },
    { type: 'DO', label: 'DO', sub: 'Delivery Order / Surat Jalan', badgeColor: 'bg-pastel-green-bg text-stone-900' },
    { type: 'INV', label: 'INV', sub: 'Invoice & Faktur', badgeColor: 'bg-pastel-pink-bg text-stone-900' },
    { type: 'KW', label: 'KW', sub: 'Kwitansi Resmi', badgeColor: 'bg-pastel-purple-bg text-stone-900' },
    { type: 'TT', label: 'Tanda Terima', sub: 'Tanda Terima Berkas', badgeColor: 'bg-amber-100 text-stone-900' },
  ];

  return (
    <>
      {/* Mobile Backdrop */}
      {isOpenMobile && (
        <div
          className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 lg:hidden transition-opacity"
          onClick={onCloseMobile}
        />
      )}

      {/* Sidebar Container */}
      <aside
        className={`fixed top-0 bottom-0 left-0 z-50 w-72 bg-[#141518] text-slate-300 flex flex-col transition-transform duration-300 ease-in-out lg:translate-x-0 ${isOpenMobile ? 'translate-x-0 shadow-2xl' : '-translate-x-full'
          } border-r border-white/5`}
      >
        {/* Brand Header */}
        <div className="p-6 flex items-center justify-between border-b border-white/10">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-pink-500 to-rose-400 flex items-center justify-center text-white shadow-lg shadow-pink-500/25">
              <Zap className="w-5 h-5 fill-current" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="font-extrabold text-xl text-white tracking-tight">QuickDocs</span>
                <span className="text-[10px] uppercase font-bold tracking-widest px-1.5 py-0.5 rounded bg-pink-500/20 text-pink-400 border border-pink-500/30">
                  v1.0
                </span>
              </div>
              <p className="text-xs text-slate-400">Emergency Doc Ops</p>
            </div>
          </div>
        </div>

        {/* Navigation Links Scrollable */}
        <div className="flex-1 overflow-y-auto px-4 py-5 space-y-6 scrollbar-thin">
          {/* Main Dashboard */}
          <div>
            <p className="px-3 text-[11px] font-semibold text-slate-400 uppercase tracking-wider mb-2">
              {t('mainSection')}
            </p>
            <button
              onClick={() => handleNav('dashboard')}
              className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-2xl font-medium text-sm transition-all ${currentView === 'dashboard'
                ? 'bg-gradient-to-r from-pink-500/20 to-rose-500/10 text-white border border-pink-500/30 shadow-sm'
                : 'hover:bg-white/5 text-slate-300 hover:text-white'
                }`}
            >
              <LayoutDashboard className={`w-4 h-4 ${currentView === 'dashboard' ? 'text-pink-400' : 'text-slate-400'}`} />
              <span>{t('dashboard')}</span>
              {currentView === 'dashboard' && (
                <span className="ml-auto w-1.5 h-1.5 rounded-full bg-pink-500 animate-pulse" />
              )}
            </button>
          </div>

          {/* Quick Dokumen Section */}
          <div>
            <div
              onClick={() => setDocsExpanded(!docsExpanded)}
              className="flex items-center justify-between px-3 text-[11px] font-semibold text-slate-400 uppercase tracking-wider mb-2 cursor-pointer hover:text-slate-300"
            >
              <span>{t('quickDocs')}</span>
              {docsExpanded ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronRight className="w-3.5 h-3.5" />}
            </div>

            {docsExpanded && (
              <div className="space-y-1 pl-1">
                {docMenuItems.map((item) => {
                  const isActive = currentView === 'generator' && selectedDocType === item.type;
                  return (
                    <button
                      key={item.type}
                      onClick={() => handleNav('generator', item.type)}
                      className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-medium transition-all ${isActive
                        ? 'bg-white/10 text-white font-semibold shadow-inner'
                        : 'hover:bg-white/5 text-slate-300 hover:text-white'
                        }`}
                    >
                      <div className="flex items-center gap-2.5">
                        <span className={`px-1.5 py-0.5 rounded-md font-bold text-[10px] ${item.badgeColor}`}>
                          {item.label}
                        </span>
                        <span className="truncate">{item.sub}</span>
                      </div>
                      {isActive && <div className="w-1.5 h-1.5 rounded-full bg-pink-400" />}
                    </button>
                  );
                })}

                {/* Riwayat Dokumen */}
                <button
                  onClick={() => handleNav('history')}
                  className={`w-full flex items-center gap-2.5 px-3 py-2 mt-1 rounded-xl text-xs font-medium transition-all ${currentView === 'history'
                    ? 'bg-pink-500/20 text-pink-300 border border-pink-500/30'
                    : 'hover:bg-white/5 text-slate-300 hover:text-white'
                    }`}
                >
                  <History className="w-3.5 h-3.5 text-slate-400" />
                  <span>{t('historyArchive')}</span>
                </button>
              </div>
            )}
          </div>

          {/* QuickCount Calculators */}
          <div>
            <div
              onClick={() => setCalcExpanded(!calcExpanded)}
              className="flex items-center justify-between px-3 text-[11px] font-semibold text-slate-400 uppercase tracking-wider mb-2 cursor-pointer hover:text-slate-300"
            >
              <span>{t('quickCount')}</span>
              {calcExpanded ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronRight className="w-3.5 h-3.5" />}
            </div>

            {calcExpanded && (
              <div className="space-y-1 pl-1">
                {[
                  { tab: 'quick_all', label: 'Quick All (Gross Breakdown)', badge: 'All-in-1' },
                  { tab: 'reverse_ppn', label: 'Inc. PPN (Reverse Calc)', badge: 'Gross/1.11' },
                  { tab: 'ppn', label: 'Hitung PPN (11%)', badge: '11%' },
                  { tab: 'pph', label: 'Hitung PPh (21/23/Final)', badge: 'PPH' },
                  { tab: 'discount', label: 'Hitung Diskon (% & Rp)', badge: '%' },
                ].map((c) => {
                  const isActive = currentView === 'calculators' && activeCalcTab === c.tab;
                  return (
                    <button
                      key={c.tab}
                      onClick={() => {
                        onNavigateCalc(c.tab);
                        onCloseMobile();
                      }}
                      className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-medium transition-all ${isActive
                        ? 'bg-white/10 text-white font-semibold shadow-inner'
                        : 'hover:bg-white/5 text-slate-300 hover:text-white'
                        }`}
                    >
                      <div className="flex items-center gap-2">
                        <Calculator className={`w-3.5 h-3.5 ${isActive ? 'text-pink-400' : 'text-slate-400'}`} />
                        <span>{c.label}</span>
                      </div>
                      {isActive && <div className="w-1.5 h-1.5 rounded-full bg-pink-400" />}
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Master Data */}
          <div>
            <div
              onClick={() => setMasterExpanded(!masterExpanded)}
              className="flex items-center justify-between px-3 text-[11px] font-semibold text-slate-400 uppercase tracking-wider mb-2 cursor-pointer hover:text-slate-300"
            >
              <span>Master Data</span>
              {masterExpanded ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronRight className="w-3.5 h-3.5" />}
            </div>

            {masterExpanded && (
              <div className="space-y-1 pl-1">
                <button
                  onClick={() => handleNav('master_customers')}
                  className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium transition-all ${currentView === 'master_customers'
                    ? 'bg-white/10 text-white'
                    : 'hover:bg-white/5 text-slate-300 hover:text-white'
                    }`}
                >
                  <Users className="w-3.5 h-3.5 text-slate-400" />
                  <span>{t('customers')}</span>
                </button>

                <button
                  onClick={() => handleNav('master_vendors')}
                  className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium transition-all ${currentView === 'master_vendors'
                    ? 'bg-white/10 text-white'
                    : 'hover:bg-white/5 text-slate-300 hover:text-white'
                    }`}
                >
                  <Truck className="w-3.5 h-3.5 text-slate-400" />
                  <span>{t('vendors')}</span>
                </button>

                <button
                  onClick={() => handleNav('master_company')}
                  className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium transition-all ${currentView === 'master_company'
                    ? 'bg-white/10 text-white'
                    : 'hover:bg-white/5 text-slate-300 hover:text-white'
                    }`}
                >
                  <Building2 className="w-3.5 h-3.5 text-slate-400" />
                  <span>{t('companyData')}</span>
                </button>

                {user.role === 'admin' && (
                  <button
                    onClick={() => handleNav('master_users')}
                    className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium transition-all ${currentView === 'master_users'
                      ? 'bg-white/10 text-white'
                      : 'hover:bg-white/5 text-slate-300 hover:text-white'
                      }`}
                  >
                    <ShieldCheck className="w-3.5 h-3.5 text-pink-400" />
                    <span>{t('userManagement')}</span>
                  </button>
                )}
              </div>
            )}
          </div>
        </div>

        {/* User Session & Role Toggle Footer */}
        <div className="p-4 border-t border-white/10 bg-[#0f1012] space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5 overflow-hidden">
              <div className="w-8 h-8 rounded-full bg-slate-700 flex items-center justify-center text-xs font-bold text-white uppercase shrink-0">
                {user.name.charAt(0)}
              </div>
              <div className="truncate">
                <p className="text-xs font-semibold text-white truncate">{user.name}</p>
                <div className="flex items-center gap-1">
                  <span
                    className={`inline-block w-1.5 h-1.5 rounded-full ${user.role === 'admin' ? 'bg-amber-400' : 'bg-emerald-400'
                      }`}
                  />
                  <span className="text-[10px] text-slate-400 capitalize">{user.role}</span>
                </div>
              </div>
            </div>

            <span
              className={`px-2 py-1 rounded-lg text-[10px] font-semibold border ${user.role === 'admin'
                ? 'bg-amber-500/10 text-amber-300 border-amber-500/30'
                : 'bg-emerald-500/10 text-emerald-300 border-emerald-500/30'
                }`}
            >
              {user.role === 'admin' ? 'Admin' : 'Karyawan'}
            </span>
          </div>

          <button
            onClick={onLogout}
            className="w-full flex items-center justify-center gap-2 py-2 px-3 rounded-xl bg-red-500/10 hover:bg-red-500/20 text-red-400 text-xs font-medium border border-red-500/20 transition-all"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>{t('logout')}</span>
          </button>
        </div>
      </aside>
    </>
  );
};
