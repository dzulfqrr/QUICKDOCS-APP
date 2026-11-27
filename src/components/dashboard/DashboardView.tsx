import React from 'react';
import {
  FileText,
  TrendingUp,
  Clock,
  ShieldCheck,
  Building2,
  CreditCard,
  PlusCircle,
  ArrowRight,
  Calculator,
  Zap,
  CheckCircle2,
  FileCheck,
  Receipt,
  Truck,
  Sparkles,
  QrCode,
  Download,
  Eye,
  FileSpreadsheet,
  PackageCheck,
} from 'lucide-react';
import { CompanyProfile, QuickDocument, UserSession, DocumentType } from '../../types';
import { formatRupiah } from '../../utils/terbilang';
import { useLanguage } from '../../utils/i18n';

interface DashboardViewProps {
  user: UserSession;
  company: CompanyProfile;
  documents: QuickDocument[];
  onNavigate: (view: string, docType?: DocumentType) => void;
  onSelectDocument: (doc: QuickDocument) => void;
  onOpenChainedModal: () => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  user,
  company,
  documents,
  onNavigate,
  onSelectDocument,
  onOpenChainedModal,
}) => {
  const { lang, t } = useLanguage();
  const currentDateFormatted = new Intl.DateTimeFormat(lang === 'en' ? 'en-US' : 'id-ID', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(new Date());

  // Statistics calculation
  const totalDocs = documents.length;
  const countSPH = documents.filter((d) => d.docType === 'SPH').length;
  const countPO = documents.filter((d) => d.docType === 'PO').length;
  const countDO = documents.filter((d) => d.docType === 'DO').length;
  const countINV = documents.filter((d) => d.docType === 'INV').length;
  const countKW = documents.filter((d) => d.docType === 'KW').length;
  const countTT = documents.filter((d) => d.docType === 'TT').length;

  const activeInvoices = documents.filter((d) => d.docType === 'INV' && d.status !== 'voided');
  const totalInvoiceValue = activeInvoices.reduce((sum, d) => sum + (d.grandTotal || 0), 0);

  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      {/* Top Welcome Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 bg-white/60 backdrop-blur-md p-6 rounded-3xl border border-slate-200/60 shadow-sm">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="px-2.5 py-0.5 rounded-full bg-pink-100 text-pink-700 text-xs font-bold flex items-center gap-1">
              <Zap className="w-3 h-3 fill-current" /> {t('bypassActive')}
            </span>
            <span className="text-xs text-slate-400">• {currentDateFormatted}</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            {t('welcome')}, {user.name} 👋
          </h1>
          <p className="text-sm text-slate-500 mt-1 max-w-2xl">
            {t('dashboardSubtitle')}
          </p>
        </div>

        {/* Chained Workflow Quick Launcher Button */}
        <div className="flex items-center gap-2.5">
          <button
            onClick={onOpenChainedModal}
            className="flex items-center gap-2 px-5 py-3 rounded-2xl bg-gradient-to-r from-pink-600 via-rose-500 to-amber-500 text-white font-bold text-sm shadow-lg shadow-pink-500/25 hover:shadow-pink-500/40 hover:scale-[1.02] active:scale-[0.98] transition-all"
          >
            <Sparkles className="w-4 h-4" />
            <span>{t('chainedFlow')}</span>
          </button>
        </div>
      </div>

      {/* Rev Design 2 Pastel Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
        {/* Card 1: Pastel Yellow - Total Dokumen */}
        <div className="rev-card bg-[#FEEF72] text-stone-900 p-6 rounded-3xl shadow-soft relative overflow-hidden flex flex-col justify-between min-h-[170px]">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-xs font-extrabold tracking-wider uppercase opacity-70">
                {t('docsIssued')}
              </p>
              <h3 className="text-3xl font-black mt-1">{totalDocs} <span className="text-base font-semibold">{t('filesUnit')}</span></h3>
            </div>
            <div className="w-10 h-10 rounded-2xl bg-stone-900/10 flex items-center justify-center font-bold">
              <FileText className="w-5 h-5 text-stone-900" />
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-stone-900/10 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[11px] font-semibold">
            <span>SPH: {countSPH}</span>
            <span>PO: {countPO}</span>
            <span>DO: {countDO}</span>
            <span>INV: {countINV}</span>
            <span>KW: {countKW}</span>
            <span>TT: {countTT}</span>
          </div>

          {/* Decorative geometric star / shape */}
          <div className="absolute -right-6 -bottom-6 w-24 h-24 bg-stone-900/5 rounded-full blur-xl pointer-events-none" />
        </div>

        {/* Card 2: Pastel Pink - Time-to-Document KPI */}
        <div className="rev-card bg-[#F7C6D9] text-stone-900 p-6 rounded-3xl shadow-soft relative overflow-hidden flex flex-col justify-between min-h-[170px]">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-xs font-extrabold tracking-wider uppercase opacity-70">
                Time-to-Document (TTD)
              </p>
              <h3 className="text-3xl font-black mt-1">1.2 <span className="text-base font-semibold">Menit</span></h3>
            </div>
            <div className="w-10 h-10 rounded-2xl bg-stone-900/10 flex items-center justify-center font-bold">
              <Clock className="w-5 h-5 text-stone-900" />
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-stone-900/10 flex items-center gap-1.5 text-xs font-medium">
            <CheckCircle2 className="w-4 h-4 text-pink-700" />
            <span>Target KPI &lt; 2 menit tercapai optimal</span>
          </div>
        </div>

        {/* Card 3: Pastel Green - Keabsahan & Uptime */}
        <div className="rev-card bg-[#C1E788] text-stone-900 p-6 rounded-3xl shadow-soft relative overflow-hidden flex flex-col justify-between min-h-[170px]">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-xs font-extrabold tracking-wider uppercase opacity-70">
                Sistem & Legalitas
              </p>
              <h3 className="text-3xl font-black mt-1">100% <span className="text-base font-semibold">Valid</span></h3>
            </div>
            <div className="w-10 h-10 rounded-2xl bg-stone-900/10 flex items-center justify-center font-bold">
              <ShieldCheck className="w-5 h-5 text-stone-900" />
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-stone-900/10 flex items-center gap-1.5 text-xs font-medium">
            <QrCode className="w-4 h-4 text-lime-900" />
            <span>Barcode QR Verifikasi Aktif</span>
          </div>
        </div>

        {/* Card 4: Pastel Lavender / Blue - Total Nilai Invoice Aktif */}
        <div className="rev-card bg-[#B8D8F8] text-stone-900 p-6 rounded-3xl shadow-soft relative overflow-hidden flex flex-col justify-between min-h-[170px]">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-xs font-extrabold tracking-wider uppercase opacity-70">
                {t('totalInvoiceValue')}
              </p>
              <h3 className="text-2xl font-black mt-1 truncate">{formatRupiah(totalInvoiceValue)}</h3>
            </div>
            <div className="w-10 h-10 rounded-2xl bg-stone-900/10 flex items-center justify-center font-bold">
              <Calculator className="w-5 h-5 text-stone-900" />
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-stone-900/10 flex items-center gap-1.5 text-xs font-medium">
            <TrendingUp className="w-4 h-4 text-blue-900" />
            <span>{activeInvoices.length} {t('activeInvoicesSuffix')}</span>
          </div>
        </div>
      </div>

      {/* Middle Section: Quick Action Buttons & Company Header Bar */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Quick Document Action Buttons */}
        <div className="lg:col-span-2 bg-white rounded-3xl p-6 border border-slate-200/80 shadow-soft">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-lg font-bold text-slate-900">{t('quickIssue')}</h2>
              <p className="text-xs text-slate-500">{t('quickIssueSub')}</p>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {[
              { type: 'SPH' as DocumentType, label: 'SPH', name: 'Penawaran Harga', color: 'hover:border-amber-300 hover:bg-amber-50/50', icon: FileSpreadsheet, badge: 'bg-[#FEEF72]' },
              { type: 'PO' as DocumentType, label: 'PO', name: 'Purchase Order', color: 'hover:border-blue-300 hover:bg-blue-50/50', icon: FileText, badge: 'bg-[#B8D8F8]' },
              { type: 'DO' as DocumentType, label: 'DO', name: 'Delivery Order', color: 'hover:border-emerald-300 hover:bg-emerald-50/50', icon: Truck, badge: 'bg-[#C1E788]' },
              { type: 'INV' as DocumentType, label: 'INV', name: 'Invoice / Faktur', color: 'hover:border-pink-300 hover:bg-pink-50/50', icon: Receipt, badge: 'bg-[#F7C6D9]' },
              { type: 'KW' as DocumentType, label: 'KW', name: 'Kwitansi Resmi', color: 'hover:border-purple-300 hover:bg-purple-50/50', icon: CheckCircle2, badge: 'bg-[#DDC9F9]' },
              { type: 'TT' as DocumentType, label: 'Tanda Terima', name: 'Serah Terima Berkas', color: 'hover:border-slate-300 hover:bg-slate-50/50', icon: PackageCheck, badge: 'bg-stone-200' },
            ].map((btn) => {
              const Icon = btn.icon;
              return (
                <button
                  key={btn.type}
                  onClick={() => onNavigate('generator', btn.type)}
                  className={`flex flex-col items-start p-4 rounded-2xl border border-slate-200/80 bg-white transition-all text-left group ${btn.color} hover:shadow-md`}
                >
                  <div className="flex items-center justify-between w-full mb-3">
                    <span className={`px-2 py-0.5 rounded-lg text-xs font-black ${btn.badge}`}>
                      {btn.label}
                    </span>
                    <Icon className="w-4 h-4 text-slate-400 group-hover:text-slate-700 transition-colors" />
                  </div>
                  <span className="text-xs font-bold text-slate-800 group-hover:text-pink-600 transition-colors">
                    {btn.name}
                  </span>
                  <span className="text-[10px] text-slate-400 mt-0.5 flex items-center gap-1">
                    Buat Baru <ArrowRight className="w-2.5 h-2.5 opacity-0 group-hover:opacity-100 group-hover:translate-x-0.5 transition-all" />
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Company Profile Quick Reference Card (Crucial for field staff per PRD 3.2) */}
        <div className="bg-slate-900 text-white rounded-3xl p-6 shadow-soft flex flex-col justify-between relative overflow-hidden border border-slate-800">
          <div>
            <div className="flex items-center gap-2 mb-3">
              <Building2 className="w-4 h-4 text-pink-400" />
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                Profil Penerbit Dokumen
              </span>
            </div>
            <div className="flex items-start gap-3">
              {company.logoUrl && (
                <div className="p-1.5 bg-white rounded-xl shrink-0">
                  <img
                    src={company.logoUrl}
                    alt={company.legalName}
                    className="w-10 h-10 object-contain"
                  />
                </div>
              )}
              <div className="min-w-0">
                <h3 className="text-base font-extrabold text-white leading-snug">
                  {company.legalName}
                </h3>
                <p className="text-xs text-slate-400 mt-1.5 line-clamp-2 leading-relaxed">
                  {company.address}
                </p>
                {company.branchAddress && (
                  <p className="text-[11px] text-slate-400/90 mt-1 line-clamp-1">
                    Cabang/Gudang: {company.branchAddress}
                  </p>
                )}
              </div>
            </div>
          </div>

          <div className="mt-5 pt-4 border-t border-slate-800 space-y-2.5 text-xs">
            <div className="flex items-center justify-between">
              <span className="text-slate-400">NPWP Perusahaan:</span>
              <span className="font-mono font-semibold text-slate-200">{company.npwp}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-slate-400">Rekening Resmi:</span>
              <span className="font-mono font-semibold text-amber-300">{company.bankName}</span>
            </div>
            <div className="bg-slate-800/80 rounded-xl p-2.5 border border-slate-700/50 flex items-center justify-between">
              <div>
                <p className="font-mono text-xs font-bold text-white">{company.bankAccount}</p>
                <p className="text-[10px] text-slate-400">A.N. {company.bankAccountName}</p>
              </div>
              <CreditCard className="w-4 h-4 text-amber-400" />
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Section: Recent Documents List */}
      <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-soft">
        <div className="flex items-center justify-between mb-5">
          <div>
            <h2 className="text-lg font-bold text-slate-900">{t('recentDocs')}</h2>
            <p className="text-xs text-slate-500">{t('recentDocsSub')}</p>
          </div>
          <button
            onClick={() => onNavigate('history')}
            className="text-xs font-bold text-pink-600 hover:text-pink-700 flex items-center gap-1 hover:underline"
          >
            {t('viewAll')} <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {documents.length === 0 ? (
          <div className="text-center py-12 text-slate-400">
            <FileText className="w-12 h-12 mx-auto mb-2 opacity-30" />
            <p className="text-sm font-medium">Belum ada dokumen yang dibuat.</p>
            <p className="text-xs">Klik salah satu tombol di atas untuk menerbitkan dokumen baru.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-100 text-slate-400 font-semibold uppercase tracking-wider text-[10px]">
                  <th className="pb-3 px-3">Jenis & No. Dokumen</th>
                  <th className="pb-3 px-3">Kepada / Customer</th>
                  <th className="pb-3 px-3">Tanggal</th>
                  <th className="pb-3 px-3">Total Nominal</th>
                  <th className="pb-3 px-3 text-center">Status</th>
                  <th className="pb-3 px-3 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {documents.slice(0, 6).map((doc) => {
                  const badgeColor =
                    doc.docType === 'INV'
                      ? 'bg-pink-100 text-pink-800'
                      : doc.docType === 'DO'
                        ? 'bg-emerald-100 text-emerald-800'
                        : doc.docType === 'KW'
                          ? 'bg-purple-100 text-purple-800'
                          : 'bg-amber-100 text-amber-800';

                  return (
                    <tr key={doc.id} className="hover:bg-slate-50/80 transition-colors group">
                      <td className="py-3.5 px-3">
                        <div className="flex items-center gap-2">
                          <span className={`px-2 py-0.5 rounded-md font-extrabold text-[10px] ${badgeColor}`}>
                            {doc.docType}
                          </span>
                          <div>
                            <p className="font-bold text-slate-800">{doc.docNumber}</p>
                            {doc.sourceDocNumber && (
                              <p className="text-[10px] text-pink-600 font-medium">
                                Ref: {doc.sourceDocNumber}
                              </p>
                            )}
                          </div>
                        </div>
                      </td>
                      <td className="py-3.5 px-3">
                        <p className="font-semibold text-slate-800">{doc.recipientCompany || doc.recipientName}</p>
                        <p className="text-[10px] text-slate-400 truncate max-w-[200px]">{doc.subject || '-'}</p>
                      </td>
                      <td className="py-3.5 px-3 text-slate-500 font-mono">
                        {new Date(doc.createdAt).toLocaleDateString('id-ID', {
                          day: '2-digit',
                          month: 'short',
                          year: 'numeric',
                        })}
                      </td>
                      <td className="py-3.5 px-3 font-semibold text-slate-900 font-mono">
                        {formatRupiah(doc.grandTotal)}
                      </td>
                      <td className="py-3.5 px-3 text-center">
                        <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-slate-100 text-slate-700 capitalize">
                          {doc.status}
                        </span>
                      </td>
                      <td className="py-3.5 px-3 text-right">
                        <button
                          onClick={() => onSelectDocument(doc)}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-pink-50 hover:text-pink-600 text-slate-700 text-xs font-semibold transition-all"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          <span>Buka</span>
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
