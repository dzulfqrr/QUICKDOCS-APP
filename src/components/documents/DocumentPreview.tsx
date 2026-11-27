import React, { useState } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import {
  Download,
  Printer,
  FileSpreadsheet,
  ArrowLeft,
  Sparkles,
  ShieldCheck,
  Layers,
  Edit3,
} from 'lucide-react';
import { LineItem, QuickDocument } from '../../types';
import { formatRupiah, terbilangEn } from '../../utils/terbilang';
import { useLanguage } from '../../utils/i18n';

interface DocumentPreviewProps {
  document: QuickDocument;
  onBack: () => void;
  onEditDocument?: (doc: QuickDocument) => void;
  onContinueChained?: (doc: QuickDocument) => void;
  onOpenVerification?: (hash: string) => void;
}

export const DocumentPreview: React.FC<DocumentPreviewProps> = ({
  document: doc,
  onBack,
  onEditDocument,
  onContinueChained,
  onOpenVerification,
}) => {
  const { lang, t } = useLanguage();
  const [isExportingPdf, setIsExportingPdf] = useState<boolean>(false);
  const [isExportingDocx, setIsExportingDocx] = useState<boolean>(false);
  const [pageMode, setPageMode] = useState<'auto' | 'single' | 'double' | 'triple'>('auto');

  const isPricedDoc = doc.docType !== 'DO' && doc.docType !== 'TT';
  const itemsCount = doc.items.length;
  const hasLongNotes = (doc.notes && doc.notes.length > 140) || false;
  const hasLongDescriptions = doc.items.some((it) => (it.description && it.description.length > 35));

  // Otomatis deteksi jika dokumen "terlalu padat" untuk 1 halaman
  const calculatedAutoPages = React.useMemo(() => {
    if (itemsCount > 13) return 3;
    if (itemsCount > 6) return 2;
    if (itemsCount >= 4 && (hasLongNotes || hasLongDescriptions)) return 2;
    return 1;
  }, [itemsCount, hasLongNotes, hasLongDescriptions]);

  const totalPages = React.useMemo(() => {
    if (pageMode === 'single') return 1;
    if (pageMode === 'double') return 2;
    if (pageMode === 'triple') return Math.max(3, calculatedAutoPages);
    return calculatedAutoPages;
  }, [pageMode, calculatedAutoPages]);

  // Pembagian item per halaman secara dinamis & proporsional
  const pagesItems = React.useMemo(() => {
    if (totalPages === 1) {
      return [doc.items];
    }
    if (totalPages === 2) {
      const splitIndex = itemsCount <= 6 ? Math.max(1, Math.ceil(itemsCount / 2)) : Math.min(8, Math.ceil(itemsCount / 2));
      return [
        doc.items.slice(0, splitIndex),
        doc.items.slice(splitIndex),
      ];
    }
    // 3 halaman
    const p1 = 6;
    const p2 = 7;
    return [
      doc.items.slice(0, p1),
      doc.items.slice(p1, p1 + p2),
      doc.items.slice(p1 + p2),
    ];
  }, [doc.items, totalPages, itemsCount]);

  const handleDownloadPdf = async () => {
    try {
      setIsExportingPdf(true);
      const { exportElementToPdf } = await import('../../utils/exportPdf');
      const filename = `${doc.docNumber.replace(/[\/\\]/g, '_')}.pdf`;
      await exportElementToPdf('printable-document', filename);
    } catch (err) {
      console.error(err);
      alert('Gagal mengekspor PDF. Membuka dialog print browser...');
      window.print();
    } finally {
      setIsExportingPdf(false);
    }
  };

  const handleDownloadDocx = async () => {
    try {
      setIsExportingDocx(true);
      const { exportDocumentToDocx } = await import('../../utils/exportDocx');
      await exportDocumentToDocx(doc, lang);
    } catch (err) {
      console.error(err);
      alert('Gagal mengekspor DOCX.');
    } finally {
      setIsExportingDocx(false);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const getDocFullTitle = () => {
    return t(`docTitle_${doc.docType}`);
  };

  const displayTerbilang =
    lang === 'en' ? doc.terbilangEn || terbilangEn(doc.grandTotal) : doc.terbilang;

  const formatDate = (isoStr: string) => {
    try {
      return new Intl.DateTimeFormat(lang === 'en' ? 'en-US' : 'id-ID', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      }).format(new Date(isoStr));
    } catch {
      return isoStr;
    }
  };

  // Render tabel barang/jasa untuk setiap halaman
  const renderItemsTable = (
    items: LineItem[],
    startIndex: number = 0,
    showContinuationNotice: boolean = false
  ) => {
    if (items.length === 0) return null;
    return (
      <div className="mb-4">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-900 text-white text-[9.5px] font-heading font-bold uppercase tracking-wider">
              <th className="py-2 px-2.5 rounded-l-lg w-8 text-center">{t('itemNo')}</th>
              <th className="py-2 px-2.5">{t('itemDesc')}</th>
              <th className="py-2 px-2.5 w-14 text-center">{t('qty')}</th>
              <th className="py-2 px-2.5 w-16 text-center">{t('unit')}</th>
              {isPricedDoc && (
                <>
                  <th className="py-2 px-2.5 w-28 text-right">{t('unitPrice')}</th>
                  <th className="py-2 px-2.5 rounded-r-lg w-28 text-right">{t('total')}</th>
                </>
              )}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200 text-[11px]">
            {items.map((item, idx) => (
              <tr key={item.id || idx} className="hover:bg-slate-50/50">
                <td className="py-2 px-2.5 text-center font-mono text-slate-400">
                  {startIndex + idx + 1}
                </td>
                <td className="py-2 px-2.5">
                  <p className="font-bold text-slate-900">{item.name}</p>
                  {item.description && (
                    <p className="text-[10px] text-slate-500 mt-0.5 leading-tight italic">
                      {item.description}
                    </p>
                  )}
                </td>
                <td className="py-2 px-2.5 text-center font-mono font-bold text-slate-800">
                  {item.qty}
                </td>
                <td className="py-2 px-2.5 text-center text-slate-600">
                  {item.unit || 'Unit'}
                </td>
                {isPricedDoc && (
                  <>
                    <td className="py-2 px-2.5 text-right font-mono text-slate-700">
                      {formatRupiah(item.unitPrice)}
                    </td>
                    <td className="py-2 px-2.5 text-right font-mono font-bold text-slate-900">
                      {formatRupiah(item.totalPrice)}
                    </td>
                  </>
                )}
              </tr>
            ))}
          </tbody>
        </table>
        {showContinuationNotice && (
          <div className="text-right text-[10px] text-slate-500 italic pt-2">
            *(Rincian barang/jasa bersambung ke halaman berikutnya...)*
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6 pb-16 animate-in fade-in duration-300">
      {/* Top Action Bar (No-Print) */}
      <div className="no-print bg-white p-4 sm:p-5 rounded-3xl border border-slate-200/80 shadow-soft flex flex-wrap items-center justify-between gap-3">
        <button
          onClick={onBack}
          className="flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold font-heading transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>{t('back')}</span>
        </button>

        <div className="flex flex-wrap items-center gap-2">
          {onEditDocument && doc.status !== 'voided' && (
            <button
              onClick={() => onEditDocument(doc)}
              className="flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-amber-50 hover:bg-amber-100 text-amber-800 font-extrabold text-xs font-heading border border-amber-200 transition-all"
            >
              <Edit3 className="w-3.5 h-3.5" />
              <span>{t('editDoc')}</span>
            </button>
          )}
          {/* Chained next action */}
          {doc.docType === 'DO' && onContinueChained && (
            <button
              onClick={() => onContinueChained(doc)}
              className="flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-pink-50 hover:bg-pink-100 text-pink-700 font-extrabold text-xs font-heading border border-pink-200 transition-all"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Tarik Buat Invoice (INV)</span>
            </button>
          )}

          {doc.docType === 'INV' && onContinueChained && (
            <button
              onClick={() => onContinueChained(doc)}
              className="flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-purple-50 hover:bg-purple-100 text-purple-700 font-extrabold text-xs font-heading border border-purple-200 transition-all"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Tarik Buat Kwitansi (KW)</span>
            </button>
          )}

          {/* Pengatur Format Halaman Dinamis (1 Halaman / 2 Halaman / Otomatis) */}
          <div className="flex items-center gap-1.5 bg-slate-50 p-1 rounded-2xl border border-slate-200 text-xs">
            <span className="font-bold text-slate-600 pl-2 hidden sm:flex items-center gap-1">
              <Layers className="w-3.5 h-3.5 text-pink-600" />
              <span>Format:</span>
            </span>
            <select
              value={pageMode}
              onChange={(e) => setPageMode(e.target.value as any)}
              className="bg-white border border-slate-200 rounded-xl px-2.5 py-1 text-xs font-semibold text-slate-800 outline-none focus:border-pink-500 shadow-xs cursor-pointer"
              title="Atur tata letak dokumen (1 halaman, 2 halaman, atau dinamis otomatis)"
            >
              <option value="auto">
                Otomatis ({calculatedAutoPages} Hal {calculatedAutoPages > 1 ? '- Lega' : '- Ringkas'})
              </option>
              <option value="single">1 Halaman (Padat / Ringkas)</option>
              <option value="double">2 Halaman (Renggang & Lega)</option>
              {itemsCount >= 8 && <option value="triple">3 Halaman</option>}
            </select>
            <span className="px-2 py-0.5 rounded-xl bg-pink-100 text-pink-700 text-[10.5px] font-mono font-black">
              {totalPages} Hal
            </span>
          </div>

          {/* Print Button */}
          <button
            onClick={handlePrint}
            className="flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs font-heading transition-colors"
          >
            <Printer className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">{t('printA4')}</span>
          </button>

          {/* Export DOCX Button */}
          <button
            onClick={handleDownloadDocx}
            disabled={isExportingDocx}
            className="flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-blue-50 hover:bg-blue-100 text-blue-700 font-bold text-xs font-heading border border-blue-200 disabled:opacity-50 transition-all"
          >
            <FileSpreadsheet className="w-3.5 h-3.5" />
            <span>{isExportingDocx ? 'Generating DOCX...' : t('downloadDocx')}</span>
          </button>

          {/* Export PDF Button */}
          <button
            onClick={handleDownloadPdf}
            disabled={isExportingPdf}
            className="flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-gradient-to-r from-pink-600 to-rose-600 hover:from-pink-700 hover:to-rose-700 text-white font-extrabold text-xs font-heading shadow-lg shadow-pink-500/25 disabled:opacity-50 transition-all"
          >
            <Download className="w-3.5 h-3.5" />
            <span>{isExportingPdf ? 'Memproses PDF...' : `${t('downloadPdf')} (${totalPages} Hal)`}</span>
          </button>
        </div>
      </div>

      {/* A4 Multi-Page Container */}
      <div className="w-full overflow-x-auto pb-6 flex flex-col items-center">
        <div id="printable-document" className="w-full max-w-[794px] min-w-[680px] sm:min-w-0 space-y-6">
          {pagesItems.map((pageItems, pageIndex) => {
            const isFirstPage = pageIndex === 0;
            const isLastPage = pageIndex === totalPages - 1;

            // Hitung startIndex untuk penomoran nomor urut baris item
            let startIndex = 0;
            for (let i = 0; i < pageIndex; i++) {
              startIndex += pagesItems[i].length;
            }

            return (
              <React.Fragment key={`page-${pageIndex}`}>
                {/* Visual Separator di Tampilan Layar (Disembunyikan saat dicetak) */}
                {pageIndex > 0 && (
                  <div className="no-print page-separator my-4 flex items-center justify-center gap-3 text-xs text-slate-400 font-medium">
                    <div className="h-px bg-slate-300 w-20 sm:w-40" />
                    <span className="px-3 py-1 bg-white rounded-full border border-slate-200 shadow-sm text-slate-700 font-mono text-[11px] flex items-center gap-1.5 font-bold">
                      <span>📄</span> Halaman {pageIndex + 1} dari {totalPages}
                    </span>
                    <div className="h-px bg-slate-300 w-20 sm:w-40" />
                  </div>
                )}

                <div
                  className="a4-sheet w-full bg-white p-8 sm:p-10 rounded-2xl shadow-a4 border border-slate-200/90 text-slate-900 leading-relaxed font-sans text-xs flex flex-col justify-between"
                  style={{ minHeight: '1123px' }}
                  data-page-index={pageIndex}
                >
                  <div>
                    {/* Header: Kop Lengkap di Halaman 1, atau Mini Continuation Header di Halaman Lanjutan */}
                    {isFirstPage ? (
                      <div>
                        {/* Header Kop Surat Perusahaan */}
                        <div className="flex items-start justify-between border-b-2 border-slate-900 pb-4 mb-5">
                          <div className="flex-1 space-y-1">
                            {/* Logo Perusahaan (Jika Ada) atau Teks Standar QD */}
                            {doc.company.logoUrl ? (
                              <div className="flex items-center gap-3">
                                <img
                                  src={doc.company.logoUrl}
                                  alt={doc.company.legalName}
                                  className="max-h-16 max-w-[150px] object-contain rounded-md"
                                />
                                <div>
                                  <h1 className="text-lg font-heading font-black tracking-tight text-slate-900 uppercase">
                                    {doc.company.legalName}
                                  </h1>
                                  <p className="text-[10px] text-pink-600 font-heading font-bold tracking-wider">
                                    OFFICIAL OPERATIONAL CONTINGENCY DOCUMENT
                                  </p>
                                </div>
                              </div>
                            ) : (
                              <div className="flex items-center gap-2.5">
                                <div className="w-9 h-9 rounded-xl bg-slate-900 text-white flex items-center justify-center font-heading font-black text-sm tracking-wider">
                                  QD
                                </div>
                                <div>
                                  <h1 className="text-lg font-heading font-black tracking-tight text-slate-900 uppercase">
                                    {doc.company.legalName}
                                  </h1>
                                  <p className="text-[10px] text-pink-600 font-heading font-bold tracking-wider">
                                    OFFICIAL OPERATIONAL CONTINGENCY DOCUMENT
                                  </p>
                                </div>
                              </div>
                            )}

                            <p className="text-[11px] text-slate-600 max-w-xl leading-snug pt-0.5">
                              {doc.company.address}
                            </p>
                            <div className="flex flex-wrap items-center gap-x-4 gap-y-0.5 text-[10px] text-slate-500 pt-0.5 font-mono">
                              <span>NPWP: <strong className="text-slate-700 font-bold">{doc.company.npwp}</strong></span>
                              <span>Telp: <strong className="text-slate-700 font-bold">{doc.company.phone}</strong></span>
                              <span>Email: <strong className="text-slate-700 font-bold">{doc.company.email}</strong></span>
                            </div>
                          </div>

                          {/* Document Type Badge & Watermark */}
                          <div className="text-right pl-4 shrink-0">
                            <span className="inline-block px-3 py-1 bg-slate-900 text-white font-heading font-black text-sm rounded-lg tracking-wider">
                              {doc.docType}
                            </span>
                            <p className="text-[9px] text-slate-400 mt-1 font-mono font-bold">
                              ORIGINAL COPY
                            </p>
                          </div>
                        </div>

                        {/* Document Title & Reference Box */}
                        <div className="text-center my-4 space-y-0.5">
                          <h2 className="text-base font-heading font-extrabold tracking-wide text-slate-900 uppercase">
                            {getDocFullTitle()}
                          </h2>
                          <p className="text-xs sm:text-sm font-mono font-extrabold text-pink-700">
                            NOMOR: {doc.docNumber}
                          </p>
                          {doc.sourceDocNumber && (
                            <p className="text-[10px] text-slate-500 font-medium">
                              (Referensi Rujukan: {doc.sourceDocType || 'DO'} No. {doc.sourceDocNumber})
                            </p>
                          )}
                        </div>

                        {/* Recipient & Meta Details Grid */}
                        <div className="grid grid-cols-2 gap-4 bg-slate-50/90 p-3.5 rounded-xl border border-slate-200 mb-5">
                          {/* Left: Recipient */}
                          <div className="space-y-0.5">
                            <p className="text-[9px] font-heading font-extrabold text-slate-400 uppercase tracking-wider">
                              {t('to')}
                            </p>
                            <p className="font-heading font-extrabold text-xs text-slate-900">
                              {doc.recipientCompany || doc.recipientName}
                            </p>
                            <p className="text-slate-600 text-[10.5px] leading-relaxed whitespace-pre-line">
                              {doc.recipientAddress || '-'}
                            </p>
                            {doc.recipientPhone && (
                              <p className="text-[10px] text-slate-500 pt-0.5">
                                Telp/HP: <span className="font-mono font-semibold text-slate-700">{doc.recipientPhone}</span>
                              </p>
                            )}
                            {doc.recipientNpwp && (
                              <p className="text-[10px] text-slate-500 font-mono">
                                NPWP: {doc.recipientNpwp}
                              </p>
                            )}
                          </div>

                          {/* Right: Meta Details */}
                          <div className="space-y-1 text-[10.5px]">
                            <div className="flex justify-between border-b border-slate-200/70 pb-0.5">
                              <span className="text-slate-500">{t('issueDate')}</span>
                              <span className="font-bold text-slate-800">{formatDate(doc.createdAt)}</span>
                            </div>
                            {/* Jatuh tempo dihapus pada SPH sesuai revisi */}
                            {doc.dueDate && doc.docType !== 'SPH' && (
                              <div className="flex justify-between border-b border-slate-200/70 pb-0.5">
                                <span className="text-slate-500">{t('dueDate')}</span>
                                <span className="font-bold text-rose-700">{formatDate(doc.dueDate)}</span>
                              </div>
                            )}
                            {doc.referenceNo && (
                              <div className="flex justify-between border-b border-slate-200/70 pb-0.5">
                                <span className="text-slate-500">{t('refPoNo')}</span>
                                <span className="font-mono font-bold text-slate-800">{doc.referenceNo}</span>
                              </div>
                            )}
                            <div className="flex justify-between">
                              <span className="text-slate-500">{t('subject')}</span>
                              <span className="font-semibold text-slate-800 truncate max-w-[190px]">
                                {doc.subject || '-'}
                              </span>
                            </div>
                          </div>
                        </div>

                        {/* Kalimat Pengantar Formal Khusus Tanda Terima */}
                        {doc.docType === 'TT' && (
                          <div className="bg-slate-50/70 p-3 rounded-xl border border-slate-200 mb-4 text-[10.5px] text-slate-700 italic leading-relaxed">
                            "Bersama ini telah diserahterimakan dokumen / berkas resmi dari pihak pertama kepada pihak kedua dengan rincian kelengkapan sebagaimana tercantum pada daftar di bawah ini:"
                          </div>
                        )}
                      </div>
                    ) : (
                      /* Mini Continuation Header pada Halaman Lanjutan */
                      <div className="flex items-center justify-between border-b-2 border-slate-900 pb-3 mb-5">
                        <div className="flex items-center gap-3">
                          {doc.company.logoUrl ? (
                            <img
                              src={doc.company.logoUrl}
                              alt={doc.company.legalName}
                              className="max-h-9 max-w-[100px] object-contain rounded"
                            />
                          ) : (
                            <div className="w-8 h-8 rounded-lg bg-slate-900 text-white flex items-center justify-center font-heading font-black text-xs">
                              QD
                            </div>
                          )}
                          <div>
                            <h2 className="text-xs font-heading font-black text-slate-900 uppercase">
                              {doc.company.legalName}
                            </h2>
                            <p className="text-[10px] text-pink-700 font-mono font-bold">
                              {doc.docNumber} • (LANJUTAN HALAMAN {pageIndex + 1})
                            </p>
                          </div>
                        </div>

                        <div className="text-right">
                          <span className="text-[9.5px] font-mono font-bold bg-slate-100 text-slate-700 px-2 py-0.5 rounded-md border border-slate-200">
                            HALAMAN {pageIndex + 1} DARI {totalPages}
                          </span>
                          <p className="text-[9px] text-slate-400 mt-0.5 font-mono">{formatDate(doc.createdAt)}</p>
                        </div>
                      </div>
                    )}

                    {/* Tabel Item untuk Halaman Ini */}
                    {pageItems.length > 0 ? (
                      renderItemsTable(pageItems, startIndex, !isLastPage)
                    ) : (
                      <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 text-slate-500 italic text-xs mb-4 text-center">
                        *(Lanjutan rincian finansial, catatan operasional & pengesahan tanda tangan)*
                      </div>
                    )}

                    {/* Komponen Finansial, Catatan & Tanda Tangan HANYA Muncul di Halaman Terakhir */}
                    {isLastPage && (
                      <>
                        {/* Financial Calculation & Terbilang (untuk dokumen bertarif) */}
                        {isPricedDoc && (
                          <div className="page-break-avoid grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1 mb-4 border-t border-slate-200">
                            {/* Terbilang & Bank Info */}
                            <div className="space-y-2.5">
                              <div className="bg-slate-50 p-3 rounded-xl border border-slate-200 space-y-0.5">
                                <p className="text-[9px] font-heading font-extrabold text-slate-400 uppercase tracking-wider">
                                  {t('inWords')}
                                </p>
                                <p className="font-semibold text-[11px] text-slate-800 italic leading-snug">
                                  "{displayTerbilang}"
                                </p>
                              </div>

                              <div className="text-[10.5px] text-slate-600 space-y-0.5 bg-slate-50/50 p-2.5 rounded-xl border border-slate-100">
                                <p className="font-heading font-bold text-slate-800 text-[11px]">{t('paymentInfo')}</p>
                                <p>Bank: <strong className="text-slate-900">{doc.company.bankName}</strong></p>
                                <p className="font-mono text-[10px]">No. Rek: <strong className="text-slate-900 font-bold">{doc.company.bankAccount}</strong></p>
                                <p>A.N: <strong className="text-slate-800">{doc.company.bankAccountName}</strong></p>
                                {doc.paymentTerms && <p className="text-[9.5px] text-pink-700 pt-0.5 font-semibold">Ketentuan: {doc.paymentTerms}</p>}
                              </div>
                            </div>

                            {/* Total Figures: Kwitansi vs Standard Invoicing */}
                            {doc.docType === 'KW' ? (
                              <div className="space-y-3 flex flex-col justify-center">
                                <div className="p-4 rounded-2xl bg-slate-900 text-white space-y-1">
                                  <span className="text-[10px] font-heading uppercase tracking-wider text-slate-400">
                                    {t('paidTotal')}
                                  </span>
                                  <p className="text-xl sm:text-2xl font-heading font-black font-mono text-pink-400">
                                    {formatRupiah(doc.grandTotal)}
                                  </p>
                                  <p className="text-[10px] text-emerald-400 font-semibold pt-1">
                                    {t('paidNote')}
                                  </p>
                                </div>
                              </div>
                            ) : (
                              <div className="space-y-1 text-xs">
                                <div className="flex justify-between py-0.5 border-b border-slate-100 text-slate-600">
                                  <span>{t('subtotal')}</span>
                                  <span className="font-mono font-semibold">{formatRupiah(doc.subtotal)}</span>
                                </div>

                                {doc.discountTotal > 0 && (
                                  <div className="flex justify-between py-0.5 border-b border-slate-100 text-amber-700">
                                    <span>{t('discount')}</span>
                                    <span className="font-mono font-semibold">-{formatRupiah(doc.discountTotal)}</span>
                                  </div>
                                )}

                                <div className="flex justify-between py-0.5 border-b border-slate-100 text-slate-700">
                                  <span className="font-semibold">{t('dpp')}</span>
                                  <span className="font-mono font-bold">{formatRupiah(doc.dpp)}</span>
                                </div>

                                {doc.hasPpn && (
                                  <div className="flex justify-between py-0.5 border-b border-slate-100 text-emerald-800">
                                    <span>{t('ppn')} ({doc.ppnPercent}%):</span>
                                    <span className="font-mono font-semibold">+{formatRupiah(doc.ppnTotal)}</span>
                                  </div>
                                )}

                                {doc.hasPph && (
                                  <div className="flex justify-between py-0.5 border-b border-slate-100 text-rose-700">
                                    <span>{t('pph')} ({doc.pphPercent}%):</span>
                                    <span className="font-mono font-semibold">-{formatRupiah(doc.pphTotal)}</span>
                                  </div>
                                )}

                                <div className="flex justify-between items-center py-2 px-3 rounded-xl bg-slate-900 text-white font-bold mt-1.5">
                                  <span className="text-[10.5px] font-heading uppercase tracking-wider">{t('grandTotal')}</span>
                                  <span className="text-sm sm:text-base font-heading font-black font-mono text-pink-400">
                                    {formatRupiah(doc.grandTotal)}
                                  </span>
                                </div>
                              </div>
                            )}
                          </div>
                        )}

                        {/* Kalimat Penutup Khusus Tanda Terima */}
                        {doc.docType === 'TT' && (
                          <div className="bg-slate-50/70 p-3 rounded-xl border border-slate-200 text-slate-700 text-[10.5px] italic mb-4 leading-relaxed">
                            "Demikian surat tanda terima ini dibuat dan disepakati oleh kedua belah pihak dengan sebenarnya dalam kondisi baik, lengkap, dan sah untuk dipergunakan sebagaimana mestinya."
                          </div>
                        )}

                        {/* Catatan / Keterangan Dokumen */}
                        {doc.notes && (
                          <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-200 text-slate-600 text-[10px] mb-4">
                            <span className="font-heading font-bold text-slate-800 block mb-0.5">Catatan / Keterangan:</span>
                            <p className="whitespace-pre-line leading-relaxed">{doc.notes}</p>
                          </div>
                        )}
                      </>
                    )}
                  </div>

                  {/* Bagian Bawah: Tanda Tangan (HANYA di Halaman Terakhir) & Watermark Halaman */}
                  <div>
                    {isLastPage ? (
                      <div className="page-break-avoid pt-3 mt-4 border-t border-slate-200">
                        <div className="grid grid-cols-2 gap-8 text-center">
                          {/* Recipient Signature Box */}
                          <div className="flex flex-col justify-between items-center text-center h-48 py-1">
                            <div>
                              <p className="text-[11px] font-heading font-bold text-slate-600">
                                Penerima / Pemesan:
                              </p>
                              <p className="text-[10px] text-slate-500 font-semibold mt-0.5">
                                {doc.recipientCompany || doc.recipientName}
                              </p>
                            </div>

                            {/* Middle Blank Space for Wet Signature & Stamp */}
                            <div className="h-20 flex items-center justify-center">
                              <span className="text-[9px] text-slate-300 italic tracking-wider">
                                Cap Perusahaan & Tanda Tangan
                              </span>
                            </div>

                            {/* Signature Line with Non-Breaking Symmetrical Brackets */}
                            <div className="space-y-1 w-full flex flex-col items-center">
                              <div className="flex items-center justify-center font-mono text-slate-400 text-xs whitespace-nowrap">
                                <span>(</span>
                                <span className="w-44 sm:w-56 border-b border-dotted border-slate-400 mx-1.5 inline-block"></span>
                                <span>)</span>
                              </div>
                              <p className="text-[9.5px] text-slate-500 font-medium">Tanda Tangan & Cap Basah</p>
                            </div>
                          </div>

                          {/* Company Signature Box */}
                          <div className="flex flex-col justify-between items-center text-center h-48 py-1">
                            <div>
                              <p className="text-[11px] font-heading font-bold text-slate-600">
                                Hormat Kami,
                              </p>
                              <p className="text-[10px] text-slate-900 font-extrabold mt-0.5">
                                {doc.company.legalName}
                              </p>
                            </div>

                            {/* Middle Barcode or Digital Stamp Area */}
                            <div className="h-20 flex items-center justify-center">
                              {doc.useBarcodeSignature ? (
                                <div className="flex flex-col items-center gap-1">
                                  <div
                                    onClick={() => onOpenVerification && onOpenVerification(doc.verificationHash)}
                                    className="p-1 bg-white rounded-xl border border-slate-300 shadow-sm cursor-pointer hover:border-pink-500 transition-colors group flex items-center justify-center min-w-[64px] min-h-[64px]"
                                    title="Klik untuk membuka verifikasi keabsahan digital"
                                  >
                                    {doc.customBarcodeUrl || doc.company.signatureBarcodeUrl ? (
                                      <img
                                        src={doc.customBarcodeUrl || doc.company.signatureBarcodeUrl}
                                        alt="Official Signature Barcode"
                                        className="w-16 h-16 object-contain rounded-lg"
                                      />
                                    ) : (
                                      <QRCodeSVG
                                        id="doc-qr-svg"
                                        value={`${window.location.origin}${window.location.pathname}#verify-${doc.verificationHash}`}
                                        size={60}
                                        level="M"
                                      />
                                    )}
                                  </div>
                                  <span className="text-[8px] font-mono text-slate-500 flex items-center gap-1 font-bold">
                                    <ShieldCheck className="w-3 h-3 text-emerald-600" />
                                    DIGITALLY VERIFIED
                                  </span>
                                </div>
                              ) : (
                                <span className="text-[9px] text-slate-300 italic tracking-wider">
                                  Tanda Tangan Pejabat Resmi
                                </span>
                              )}
                            </div>

                            {/* Signatory Name with Symmetrical Protected Brackets */}
                            <div className="space-y-1 w-full flex flex-col items-center">
                              <div className="flex items-center justify-center font-mono text-slate-800 text-xs whitespace-nowrap">
                                <span>(</span>
                                <span className="font-heading font-extrabold text-[11px] text-slate-900 px-2 border-b border-slate-900 inline-block min-w-[180px]">
                                  {doc.company.signatoryName}
                                </span>
                                <span>)</span>
                              </div>
                              <p className="text-[9.5px] text-slate-500 font-medium">
                                {doc.company.signatoryRole}
                              </p>
                            </div>
                          </div>
                        </div>

                        {/* Footer Security Watermark */}
                        <div className="mt-4 pt-2 border-t border-slate-100 flex items-center justify-between text-[8.5px] text-slate-400 font-mono">
                          <span>QuickDocs Contingency System • Hash: {doc.verificationHash}</span>
                          <span className="font-bold text-slate-600 bg-slate-100 px-2 py-0.5 rounded">
                            Halaman {pageIndex + 1} dari {totalPages}
                          </span>
                          <span>Diterbitkan oleh: {doc.createdByName}</span>
                        </div>
                      </div>
                    ) : (
                      /* Footer Watermark untuk Halaman Antara / Pertama pada Dokumen Multi-Halaman */
                      <div className="mt-4 pt-2 border-t border-slate-100 flex items-center justify-between text-[8.5px] text-slate-400 font-mono">
                        <span>QuickDocs Contingency System • Hash: {doc.verificationHash}</span>
                        <span className="font-bold text-slate-600 bg-slate-100 px-2 py-0.5 rounded">
                          Halaman {pageIndex + 1} dari {totalPages} (Bersambung...)
                        </span>
                        <span>Diterbitkan oleh: {doc.createdByName}</span>
                      </div>
                    )}
                  </div>
                </div>
              </React.Fragment>
            );
          })}
        </div>
      </div>
    </div>
  );
};
