import React, { useState, useEffect, useRef } from 'react';
import {
  Menu,
  Search,
  Clock,
  Globe,
  Shield,
  ChevronRight,
  RefreshCw,
} from 'lucide-react';
import { UserSession, QuickDocument, SyncStatus } from '../../types';
import { useLanguage } from '../../utils/i18n';

interface NavbarProps {
  onOpenMobileSidebar: () => void;
  user: UserSession;
  documents: QuickDocument[];
  secondsRemaining: number;
  onExtendSession: () => void;
  onSelectDocument?: (doc: QuickDocument) => void;
  onNavigate: (view: string) => void;
  syncStatus?: SyncStatus;
  isSheetConnected?: boolean;
  onSyncNow?: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  onOpenMobileSidebar,
  user,
  documents,
  secondsRemaining,
  onExtendSession,
  onSelectDocument,
  syncStatus = 'idle',
  isSheetConnected = false,
  onSyncNow,
}) => {
  const { lang, toggleLang, t } = useLanguage();
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<QuickDocument[]>([]);
  const [showSearchResults, setShowSearchResults] = useState(false);
  const searchContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (searchContainerRef.current && !searchContainerRef.current.contains(e.target as Node)) {
        setShowSearchResults(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setShowSearchResults(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  const handleSearch = (q: string) => {
    setSearchQuery(q);
    if (!q.trim()) {
      setSearchResults([]);
      setShowSearchResults(false);
      return;
    }

    const filtered = documents.filter(
      (d) =>
        d.docNumber.toLowerCase().includes(q.toLowerCase()) ||
        d.recipientName.toLowerCase().includes(q.toLowerCase()) ||
        (d.recipientCompany && d.recipientCompany.toLowerCase().includes(q.toLowerCase())) ||
        (d.subject && d.subject.toLowerCase().includes(q.toLowerCase()))
    );
    setSearchResults(filtered.slice(0, 5));
    setShowSearchResults(true);
  };

  const formatTimer = (sec: number) => {
    const mins = Math.floor(sec / 60);
    const secs = sec % 60;
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  };

  return (
    <header className="sticky top-0 z-30 bg-white/80 backdrop-blur-md border-b border-slate-200/80 px-4 lg:px-8 py-3.5 flex items-center justify-between transition-all">
      {/* Left: Mobile Hamburger & Search Bar */}
      <div className="flex items-center gap-3 flex-1 max-w-xl">
        <button
          onClick={onOpenMobileSidebar}
          className="lg:hidden p-2 rounded-xl text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-colors"
          aria-label="Buka Menu"
        >
          <Menu className="w-5 h-5" />
        </button>

        {/* Global Search Input */}
        <div ref={searchContainerRef} className="relative w-full">
          <div className="flex items-center bg-slate-100/90 rounded-2xl px-3.5 py-2 text-sm text-slate-700 border border-slate-200/60 focus-within:border-pink-400 focus-within:ring-2 focus-within:ring-pink-100 focus-within:bg-white transition-all">
            <Search className="w-4 h-4 text-slate-400 mr-2.5 shrink-0" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => handleSearch(e.target.value)}
              onFocus={() => searchQuery.trim() && setShowSearchResults(true)}
              placeholder={t('searchPlaceholder')}
              className="w-full bg-transparent border-none outline-none text-xs sm:text-sm placeholder:text-slate-400"
            />
            {searchQuery && (
              <button
                onClick={() => {
                  setSearchQuery('');
                  setShowSearchResults(false);
                }}
                className="text-xs text-slate-400 hover:text-slate-600 ml-1"
              >
                ✕
              </button>
            )}
          </div>

          {/* Search Dropdown Results */}
          {showSearchResults && (
            <div className="absolute top-full left-0 right-0 mt-2 bg-white rounded-2xl shadow-xl border border-slate-100 p-2 z-50 animate-in fade-in slide-in-from-top-2">
              <p className="px-3 py-1 text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
                Hasil Pencarian ({searchResults.length})
              </p>
              {searchResults.length === 0 ? (
                <p className="px-3 py-3 text-xs text-slate-500 text-center">
                  Tidak ada dokumen ditemukan untuk "{searchQuery}".
                </p>
              ) : (
                <div className="space-y-1">
                  {searchResults.map((doc) => (
                    <div
                      key={doc.id}
                      onClick={() => {
                        if (onSelectDocument) onSelectDocument(doc);
                        setShowSearchResults(false);
                      }}
                      className="flex items-center justify-between p-2.5 rounded-xl hover:bg-slate-50 cursor-pointer transition-colors"
                    >
                      <div className="space-y-0.5">
                        <div className="flex items-center gap-2">
                          <span className="px-1.5 py-0.5 rounded bg-slate-100 text-[10px] font-bold text-slate-700">
                            {doc.docType}
                          </span>
                          <span className="text-xs font-semibold text-slate-800">
                            {doc.docNumber}
                          </span>
                        </div>
                        <p className="text-xs text-slate-500 truncate max-w-xs sm:max-w-md">
                          {doc.recipientCompany || doc.recipientName} {doc.subject ? `• ${doc.subject}` : ''}
                        </p>
                      </div>
                      <ChevronRight className="w-4 h-4 text-slate-400" />
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Right Controls: Sync, Idle Timer, Role, Lang, User */}
      <div className="flex items-center gap-2 sm:gap-3 ml-3">
        {isSheetConnected && onSyncNow && (
          <button
            onClick={onSyncNow}
            disabled={syncStatus === 'syncing'}
            title="Sinkronkan data dengan Google Sheets"
            className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-xs font-semibold border transition-all ${
              syncStatus === 'error'
                ? 'bg-rose-50 border-rose-200 text-rose-700'
                : 'bg-slate-50 hover:bg-slate-100 border-slate-200 text-slate-700'
            }`}
          >
            <RefreshCw className={`w-3.5 h-3.5 text-emerald-600 ${syncStatus === 'syncing' ? 'animate-spin' : ''}`} />
            <span className="hidden md:inline">
              {syncStatus === 'syncing' ? t('syncing') : syncStatus === 'error' ? t('syncError') : t('syncNow')}
            </span>
          </button>
        )}

        {/* 15-Minute Session Timer Pill */}
        <button
          onClick={onExtendSession}
          title="Klik untuk memperpanjang sesi aktif"
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium border transition-all ${
            secondsRemaining < 120
              ? 'bg-rose-50 border-rose-200 text-rose-700 animate-pulse'
              : 'bg-emerald-50/80 border-emerald-200/80 text-emerald-800 hover:bg-emerald-100'
          }`}
        >
          <Clock className={`w-3.5 h-3.5 ${secondsRemaining < 120 ? 'text-rose-600' : 'text-emerald-600'}`} />
          <span className="hidden sm:inline">{t('session')}</span>
          <span className="font-mono font-bold">{formatTimer(secondsRemaining)}</span>
        </button>

        {/* Language Switcher */}
        <button
          onClick={toggleLang}
          className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-medium transition-colors"
          title="Ganti Bahasa (ID/EN)"
        >
          <Globe className="w-3.5 h-3.5 text-slate-500" />
          <span className="uppercase font-bold">{lang}</span>
        </button>

        {/* Role Indicator Badge (Read-only) */}
        <div
          className="hidden md:flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-900 text-white shadow-sm"
          title={`Mode Akses: ${user.role === 'admin' ? t('adminRole') : t('staffRole')}`}
        >
          <Shield className={`w-3.5 h-3.5 ${user.role === 'admin' ? 'text-amber-400' : 'text-emerald-400'}`} />
          <span className="text-xs font-semibold">
            {user.role === 'admin' ? t('adminRole') : t('staffRole')}
          </span>
        </div>

        {/* User Mini Avatar */}
        <div className="flex items-center gap-2">
          <div className="w-9 h-9 rounded-2xl bg-gradient-to-br from-pink-500 to-rose-500 flex items-center justify-center text-white font-bold text-xs shadow-md shadow-pink-500/20">
            {user.name.charAt(0)}
          </div>
        </div>
      </div>
    </header>
  );
};
