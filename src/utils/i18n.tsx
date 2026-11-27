import React, { createContext, useContext, useState } from 'react';

export type Language = 'id' | 'en';

const STORAGE_LANG_KEY = 'quickdocs_lang';

const TRANSLATIONS: Record<Language, Record<string, string>> = {
  id: {
    // Navigation & Sidebar
    mainSection: 'Utama',
    dashboard: 'Dashboard',
    quickDocs: 'Quick Dokumen',
    historyArchive: 'Riwayat & Arsip Dokumen',
    quickCount: 'QuickCount (Finansial)',
    masterData: 'Master Data',
    customers: 'Daftar Customer',
    vendors: 'Daftar Vendor',
    companyData: 'Data Perusahaan',
    userManagement: 'Kelola User',
    logout: 'Keluar Sesi',
    adminRole: 'Administrator',
    staffRole: 'Karyawan',
    syncNow: 'Sinkronkan',
    syncing: 'Menyinkronkan...',
    synced: 'Tersinkron',
    syncError: 'Gagal Sinkron',
    offline: 'Lokal',

    // Navbar
    searchPlaceholder: 'Cari nomor dokumen, customer, subject...',
    session: 'Sesi:',
    searchResults: 'Hasil Pencarian',
    noSearchResults: 'Tidak ada dokumen ditemukan untuk',

    // Dashboard
    bypassActive: 'Bypass Operasional Aktif',
    welcome: 'Selamat Bertugas',
    dashboardSubtitle:
      'QuickDocs siap menerbitkan dokumen legal sah & kalkulasi pajak instan saat ERP utama offline atau di luar jam kerja.',
    chainedFlow: 'Alur Berantai (DO ➔ INV ➔ KW)',
    docsIssued: 'Dokumen Terbit',
    filesUnit: 'Berkas',
    ttdLabel: 'Time-to-Document (TTD)',
    ttdTarget: 'Target KPI < 2 menit tercapai optimal',
    systemLegality: 'Sistem & Legalitas',
    validStatus: 'Valid',
    qrActive: 'Barcode QR Verifikasi Aktif',
    totalInvoiceValue: 'Total Nilai Invoice',
    activeInvoicesSuffix: 'Invoice Aktif • Auto PPN 11%',
    quickIssue: 'Penerbitan Dokumen Cepat',
    quickIssueSub: 'Pilih jenis dokumen standar untuk langsung dibuat',
    createNew: 'Buat Baru',
    companyIssuer: 'Profil Penerbit Dokumen',
    companyNpwp: 'NPWP Perusahaan:',
    officialBank: 'Rekening Resmi:',
    recentDocs: 'Dokumen Diterbitkan Terbaru',
    recentDocsSub: 'Daftar dokumen terkini yang tersimpan di sistem',
    viewAll: 'Lihat Semua Dokumen',
    noDocsYet: 'Belum ada dokumen yang dibuat.',
    open: 'Buka',

    // Document Labels & Preview
    docTitle_SPH: 'SURAT PENAWARAN HARGA (QUOTATION)',
    docTitle_PO: 'PURCHASE ORDER (PESANAN PEMBELIAN)',
    docTitle_DO: 'DELIVERY ORDER (SURAT JALAN PENGIRIMAN)',
    docTitle_INV: 'FAKTUR PENJUALAN / INVOICE',
    docTitle_KW: 'KWITANSI PEMBAYARAN RESMI',
    docTitle_TT: 'TANDA TERIMA BERKAS / BARANG',
    back: 'Kembali',
    editDoc: 'Edit Dokumen',
    printA4: 'Cetak A4',
    downloadPdf: 'Download PDF',
    downloadDocx: 'Word (.DOCX)',
    to: 'Kepada Yth:',
    issueDate: 'Tanggal Terbit:',
    dueDate: 'Jatuh Tempo:',
    refPoNo: 'No. PO / Ref:',
    subject: 'Perihal:',
    itemNo: 'No',
    itemDesc: 'Deskripsi Barang / Jasa',
    qty: 'Qty',
    unit: 'Satuan',
    unitPrice: 'Harga Satuan',
    total: 'Total (IDR)',
    subtotal: 'Subtotal:',
    discount: 'Diskon:',
    dpp: 'Dasar Pengenaan Pajak (DPP):',
    ppn: 'PPN',
    pph: 'Potongan PPh',
    grandTotal: 'TOTAL AKHIR:',
    paidTotal: 'TOTAL PEMBAYARAN DITERIMA:',
    paidNote: '✓ Sah & Diterima Lunas Tanpa Potongan',
    inWords: 'Terbilang:',
    paymentInfo: 'Rekening Pembayaran Resmi:',
    notes: 'Catatan / Keterangan:',
    recipientSign: 'Penerima / Pemesan:',
    wetSignHint: 'Tanda Tangan & Cap Basah',
    bestRegards: 'Hormat Kami,',

    // History, Master Data & QuickCount
    historyTitle: 'Riwayat Dokumen Terbit',
    historySub: 'Daftar seluruh arsip PO, DO, INV, KW, SPH, dan Tanda Terima yang tersimpan di sistem.',
    createNewDoc: 'Buat Dokumen Baru',
    status: 'Status',
    actions: 'Aksi',
    masterTitle: 'Pusat Basis Data Master',
    masterSub: 'Basis data instan pelanggan, mitra vendor, profil perusahaan, dan akses pengguna.',
    useInInvoice: 'Gunakan ke Invoice (INV)',
  },
  en: {
    // Navigation & Sidebar
    mainSection: 'Main',
    dashboard: 'Dashboard',
    quickDocs: 'Quick Documents',
    historyArchive: 'Document Archive & Logs',
    quickCount: 'QuickCount (Financial)',
    masterData: 'Master Data',
    customers: 'Customer Directory',
    vendors: 'Vendor Directory',
    companyData: 'Company Profile',
    userManagement: 'User Management',
    logout: 'Sign Out',
    adminRole: 'Administrator',
    staffRole: 'Staff',
    syncNow: 'Sync Now',
    syncing: 'Syncing...',
    synced: 'Synced',
    syncError: 'Sync Failed',
    offline: 'Local',

    // Navbar
    searchPlaceholder: 'Search doc number, customer, subject...',
    session: 'Session:',
    searchResults: 'Search Results',
    noSearchResults: 'No documents found for',

    // Dashboard
    bypassActive: 'Operational Bypass Active',
    welcome: 'Welcome Back',
    dashboardSubtitle:
      'QuickDocs is ready to issue legally valid documents & instant tax calculations while your primary ERP is offline or after hours.',
    chainedFlow: 'Chained Flow (DO ➔ INV ➔ KW)',
    docsIssued: 'Documents Issued',
    filesUnit: 'Files',
    ttdLabel: 'Time-to-Document (TTD)',
    ttdTarget: 'KPI target < 2 mins achieved',
    systemLegality: 'System & Legality',
    validStatus: 'Valid',
    qrActive: 'QR Verification Active',
    totalInvoiceValue: 'Total Invoice Value',
    activeInvoicesSuffix: 'Active Invoices • Auto VAT 11%',
    quickIssue: 'Quick Document Issuance',
    quickIssueSub: 'Select a standard document type to generate immediately',
    createNew: 'Create New',
    companyIssuer: 'Issuing Company Profile',
    companyNpwp: 'Company Tax ID (NPWP):',
    officialBank: 'Official Bank:',
    recentDocs: 'Recently Issued Documents',
    recentDocsSub: 'Latest documents stored in the system',
    viewAll: 'View All Documents',
    noDocsYet: 'No documents created yet.',
    open: 'Open',

    // Document Labels & Preview
    docTitle_SPH: 'PRICE QUOTATION LETTER (SPH)',
    docTitle_PO: 'PURCHASE ORDER',
    docTitle_DO: 'DELIVERY ORDER',
    docTitle_INV: 'COMMERCIAL INVOICE',
    docTitle_KW: 'OFFICIAL PAYMENT RECEIPT',
    docTitle_TT: 'HANDOVER RECEIPT',
    back: 'Back',
    editDoc: 'Edit Document',
    printA4: 'Print A4',
    downloadPdf: 'Download PDF',
    downloadDocx: 'Word (.DOCX)',
    to: 'To:',
    issueDate: 'Issue Date:',
    dueDate: 'Due Date:',
    refPoNo: 'PO / Ref No:',
    subject: 'Subject:',
    itemNo: 'No',
    itemDesc: 'Item / Service Description',
    qty: 'Qty',
    unit: 'Unit',
    unitPrice: 'Unit Price',
    total: 'Total (IDR)',
    subtotal: 'Subtotal:',
    discount: 'Discount:',
    dpp: 'Tax Base (DPP):',
    ppn: 'VAT',
    pph: 'Withholding Tax (PPh)',
    grandTotal: 'GRAND TOTAL:',
    paidTotal: 'TOTAL AMOUNT RECEIVED:',
    paidNote: '✓ Valid & Paid in Full',
    inWords: 'Amount in Words:',
    paymentInfo: 'Official Payment Account:',
    notes: 'Notes / Terms:',
    recipientSign: 'Recipient / Buyer:',
    wetSignHint: 'Signature & Company Stamp',
    bestRegards: 'Sincerely,',

    // History, Master Data & QuickCount
    historyTitle: 'Issued Document History',
    historySub: 'Archive of all PO, DO, INV, KW, SPH, and Handover Receipts saved in the system.',
    createNewDoc: 'Create New Document',
    status: 'Status',
    actions: 'Actions',
    masterTitle: 'Master Data Center',
    masterSub: 'Instant database for customers, vendors, company profile, and user access.',
    useInInvoice: 'Use in Invoice (INV)',
  },
};

interface LanguageContextValue {
  lang: Language;
  setLang: (lang: Language) => void;
  toggleLang: () => void;
  t: (key: string) => string;
}

const LanguageContext = createContext<LanguageContextValue>({
  lang: 'id',
  setLang: () => {},
  toggleLang: () => {},
  t: (key: string) => key,
});

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [lang, setLangState] = useState<Language>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_LANG_KEY);
      return saved === 'en' ? 'en' : 'id';
    } catch {
      return 'id';
    }
  });

  const setLang = (next: Language) => {
    setLangState(next);
    try {
      localStorage.setItem(STORAGE_LANG_KEY, next);
    } catch {
      // ignore
    }
  };

  const toggleLang = () => {
    setLang(lang === 'id' ? 'en' : 'id');
  };

  const t = (key: string): string => {
    return TRANSLATIONS[lang]?.[key] ?? TRANSLATIONS.id[key] ?? key;
  };

  return (
    <LanguageContext.Provider value={{ lang, setLang, toggleLang, t }}>
      {children}
    </LanguageContext.Provider>
  );
};

export function useLanguage(): LanguageContextValue {
  return useContext(LanguageContext);
}
