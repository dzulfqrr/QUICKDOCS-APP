import { CompanyProfile, Customer, Vendor, QuickDocument, UserSession, UserAccount, SpreadsheetConfig } from '../types';
import { hashPassword, verifyPassword } from './crypto';
import { SheetsApi } from './sheetsApi';

export const INITIAL_USERS: UserAccount[] = [
  {
    id: 'usr-admin-1',
    username: 'admin.utama',
    password: 'admin123',
    name: 'Administrator Utama',
    role: 'admin',
    division: 'Direksi & Operasional Pusat',
    divisionCode: 'DIR',
    createdAt: new Date().toISOString(),
    status: 'active',
  },
  {
    id: 'usr-staff-1',
    username: 'karyawan.sales',
    password: 'sales123',
    name: 'Staff Sales & Logistik',
    role: 'karyawan',
    division: 'Sales & Operasional Lapangan',
    divisionCode: 'SLS',
    createdAt: new Date().toISOString(),
    status: 'active',
  },
];

export const DEFAULT_SPREADSHEET_CONFIG: SpreadsheetConfig = {
  sheetAppUrl: '',
  isConnected: false,
};

export const DEFAULT_COMPANY: CompanyProfile = {
  id: 'comp-1',
  name: 'PT CONTOH SOLUSI NUSANTARA',
  legalName: 'PT Contoh Solusi Nusantara',
  address: 'Gedung Perkantoran Nusantara Lantai 12, Jl. Jenderal Sudirman Kav. 10, Jakarta Selatan 12950',
  branchAddress: 'Kawasan Industri Jababeka II, Blok C-3 No. 8, Cikarang, Bekasi 17530',
  npwp: '01.234.567.8-000.000',
  phone: '(021) 5000-8800 / +62 811-0000-1234',
  email: 'operasional@perusahaan-anda.co.id',
  website: 'https://perusahaan-anda.co.id',
  logoUrl: '',
  bankName: 'Bank Mandiri',
  bankAccount: '124-00-0000000-1',
  bankAccountName: 'PT CONTOH SOLUSI NUSANTARA',
  signatoryName: 'Direktur Operasional',
  signatoryRole: 'Direktur Utama & Operasional',
};

export const INITIAL_CUSTOMERS: Customer[] = [
  {
    id: 'cust-1',
    code: 'CUST-001',
    name: 'PT Nusantara Mega Prima',
    companyName: 'PT Nusantara Mega Prima Tbk',
    address: 'Jl. Jenderal Sudirman Kav. 52-53, SCBD Lot 8, Jakarta Selatan 12190',
    deliveryAddress: 'Gudang Logistik Cakung, Jl. Raya Penggilingan No. 88, Jakarta Timur',
    npwp: '02.455.789.1-015.000',
    pic: 'Budi Santoso',
    phone: '0812-8877-6655',
    email: 'procurement@nusantaraprima.co.id',
  },
  {
    id: 'cust-2',
    code: 'CUST-002',
    name: 'CV Berkah Sentosa Jaya',
    companyName: 'CV Berkah Sentosa Jaya',
    address: 'Jl. Rungkut Industri III No. 45, Kompleks SIER, Surabaya 60293',
    deliveryAddress: 'Jl. Rungkut Industri III No. 45, Kompleks SIER, Surabaya 60293',
    npwp: '31.890.123.4-604.000',
    pic: 'Ratna Dewi',
    phone: '0813-3344-5566',
    email: 'purchasing@berkahsentosa.id',
  },
];

export const INITIAL_VENDORS: Vendor[] = [
  {
    id: 'vend-1',
    code: 'VEND-001',
    name: 'PT Sinar Kencana Abadi',
    companyName: 'PT Sinar Kencana Abadi Supply',
    address: 'Jl. Daan Mogot Km. 14 No. 128, Jakarta Barat 11840',
    phone: '021-5436-7788',
    pic: 'Dedi Kurniawan',
    bankName: 'BCA',
    bankAccount: '527-189-9901',
    bankAccountName: 'PT SINAR KENCANA ABADI',
  },
  {
    id: 'vend-2',
    code: 'VEND-002',
    name: 'CV Tirta Anugerah Logistik',
    companyName: 'CV Tirta Anugerah Logistik',
    address: 'Jl. Soekarno-Hatta No. 412, Bandung 40266',
    phone: '022-7561-234',
    pic: 'Agus Setiawan',
    bankName: 'Bank BNI',
    bankAccount: '098-7654-321',
    bankAccountName: 'CV TIRTA ANUGERAH LOGISTIK',
  },
];

export const INITIAL_DOCUMENTS: QuickDocument[] = [
  {
    id: 'doc-do-1',
    docNumber: '071/SLS/DO/VIII/2026',
    docType: 'DO',
    docSequence: 71,
    divisionCode: 'SLS',
    monthRoman: 'VIII',
    monthCode: 'AGS',
    year: 2026,
    createdAt: new Date().toISOString(),
    company: DEFAULT_COMPANY,
    recipientType: 'customer',
    customer: INITIAL_CUSTOMERS[0],
    recipientName: INITIAL_CUSTOMERS[0].name,
    recipientCompany: INITIAL_CUSTOMERS[0].companyName,
    recipientAddress: INITIAL_CUSTOMERS[0].deliveryAddress || INITIAL_CUSTOMERS[0].address,
    recipientPhone: INITIAL_CUSTOMERS[0].phone,
    recipientEmail: INITIAL_CUSTOMERS[0].email,
    recipientNpwp: INITIAL_CUSTOMERS[0].npwp,
    subject: 'Pengiriman Komponen Industrial & Server Storage Modul',
    notes: 'Barang diterima dalam kondisi segel utuh dan lengkap. Wajib periksa kelengkapan saat serah terima.',
    items: [
      {
        id: 'item-1',
        name: 'Enterprise Rack Server Module 2U (Gen-11)',
        description: 'Dual Xeon Gold, 128GB ECC RAM, 4x 1.92TB NVMe SSD',
        qty: 2,
        unit: 'Unit',
        unitPrice: 62500000,
        totalPrice: 125000000,
      },
      {
        id: 'item-2',
        name: 'Industrial Managed Switch 48-Port PoE+ 10GbE',
        description: 'Managed Layer 3 Switch with Redundant Power Supply',
        qty: 4,
        unit: 'Unit',
        unitPrice: 14500000,
        totalPrice: 58000000,
      },
    ],
    subtotal: 183000000,
    discountTotal: 0,
    dpp: 183000000,
    hasPpn: false,
    ppnPercent: 11,
    ppnTotal: 0,
    hasPph: false,
    pphTotal: 0,
    grandTotal: 183000000,
    terbilang: 'Seratus Delapan Puluh Tiga Juta Rupiah',
    terbilangEn: 'One Hundred Eighty Three Million Rupiah',
    useBarcodeSignature: true,
    verificationHash: 'QD-VERIFY-DO-71-2026',
    status: 'settled',
    createdBy: 'karyawan.sales',
    createdByName: 'Staff Sales & Logistik',
    createdByRole: 'karyawan',
  },
  {
    id: 'doc-inv-1',
    docNumber: '072/SLS/INV/VIII/2026',
    docType: 'INV',
    docSequence: 72,
    divisionCode: 'SLS',
    monthRoman: 'VIII',
    monthCode: 'AGS',
    year: 2026,
    createdAt: new Date().toISOString(),
    dueDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString(),
    sourceDocId: 'doc-do-1',
    sourceDocNumber: '071/SLS/DO/VIII/2026',
    sourceDocType: 'DO',
    company: DEFAULT_COMPANY,
    recipientType: 'customer',
    customer: INITIAL_CUSTOMERS[0],
    recipientName: INITIAL_CUSTOMERS[0].name,
    recipientCompany: INITIAL_CUSTOMERS[0].companyName,
    recipientAddress: INITIAL_CUSTOMERS[0].address,
    recipientPhone: INITIAL_CUSTOMERS[0].phone,
    recipientEmail: INITIAL_CUSTOMERS[0].email,
    recipientNpwp: INITIAL_CUSTOMERS[0].npwp,
    subject: 'Tagihan Pengadaan Komponen Server & Switch (Ref: DO 071/SLS/DO/VIII/2026)',
    paymentTerms: 'Tempo 14 Hari Kalender via Transfer Bank',
    notes: 'Mohon cantumkan nomor Invoice pada bukti transfer.',
    items: [
      {
        id: 'item-1',
        name: 'Enterprise Rack Server Module 2U (Gen-11)',
        description: 'Dual Xeon Gold, 128GB ECC RAM, 4x 1.92TB NVMe SSD',
        qty: 2,
        unit: 'Unit',
        unitPrice: 62500000,
        totalPrice: 125000000,
      },
      {
        id: 'item-2',
        name: 'Industrial Managed Switch 48-Port PoE+ 10GbE',
        description: 'Managed Layer 3 Switch with Redundant Power Supply',
        qty: 4,
        unit: 'Unit',
        unitPrice: 14500000,
        totalPrice: 58000000,
      },
    ],
    subtotal: 183000000,
    discountTotal: 0,
    dpp: 183000000,
    hasPpn: true,
    ppnPercent: 11,
    ppnTotal: 20130000,
    hasPph: false,
    pphTotal: 0,
    grandTotal: 203130000,
    terbilang: 'Dua Ratus Tiga Juta Seratus Tiga Puluh Ribu Rupiah',
    terbilangEn: 'Two Hundred Three Million One Hundred Thirty Thousand Rupiah',
    useBarcodeSignature: true,
    verificationHash: 'QD-VERIFY-INV-72-2026',
    status: 'published',
    createdBy: 'karyawan.sales',
    createdByName: 'Staff Sales & Logistik',
    createdByRole: 'karyawan',
  },
];

const SESSION_TIMEOUT_MS = 15 * 60 * 1000;

function safeSetItem(key: string, value: string): boolean {
  try {
    localStorage.setItem(key, value);
    return true;
  } catch (err) {
    console.warn(`Storage quota exceeded or failed when writing key "${key}":`, err);
    return false;
  }
}

const STORAGE_KEYS = {
  COMPANY: 'quickdocs_company_profile',
  CUSTOMERS: 'quickdocs_customers',
  VENDORS: 'quickdocs_vendors',
  DOCUMENTS: 'quickdocs_documents',
  SESSION: 'quickdocs_user_session',
  SEQ_PREFIX: 'quickdocs_seq_',
  LANG: 'quickdocs_lang',
  USERS: 'quickdocs_users_v1',
  SPREADSHEET: 'quickdocs_spreadsheet_config_v1',
  SETUP_COMPLETED: 'quickdocs_setup_completed_v1',
};

export const StorageService = {
  isSetupCompleted(): boolean {
    if (localStorage.getItem(STORAGE_KEYS.SETUP_COMPLETED) === 'true') {
      return true;
    }
    if (import.meta.env.VITE_DEFAULT_SHEET_URL) {
      return true;
    }
    // Backward compatibility: if existing install already saved company, users, or spreadsheet config
    if (
      localStorage.getItem(STORAGE_KEYS.COMPANY) ||
      localStorage.getItem(STORAGE_KEYS.USERS) ||
      localStorage.getItem(STORAGE_KEYS.SPREADSHEET)
    ) {
      return true;
    }
    return false;
  },

  markSetupCompleted(): void {
    localStorage.setItem(STORAGE_KEYS.SETUP_COMPLETED, 'true');
  },

  resetSetup(): void {
    localStorage.removeItem(STORAGE_KEYS.SETUP_COMPLETED);
  },

  async initializeDemoSandbox(): Promise<UserSession> {
    const adminPass = await hashPassword('admin123');
    const staffPass = await hashPassword('sales123');
    const demoUsers: UserAccount[] = [
      { ...INITIAL_USERS[0], password: adminPass },
      { ...INITIAL_USERS[1], password: staffPass },
    ];
    this.saveCompany(DEFAULT_COMPANY);
    this.saveCustomers(INITIAL_CUSTOMERS);
    this.saveVendors(INITIAL_VENDORS);
    this.saveDocuments(INITIAL_DOCUMENTS);
    this.saveUsers(demoUsers);
    this.markSetupCompleted();

    const demoSession: UserSession = {
      username: demoUsers[0].username,
      name: demoUsers[0].name,
      role: demoUsers[0].role,
      division: demoUsers[0].division,
      divisionCode: demoUsers[0].divisionCode,
      lastActive: Date.now(),
    };
    this.saveSession(demoSession);
    return demoSession;
  },

  getCompany(): CompanyProfile {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.COMPANY);
      return data ? JSON.parse(data) : DEFAULT_COMPANY;
    } catch {
      return DEFAULT_COMPANY;
    }
  },

  saveCompany(company: CompanyProfile): void {
    safeSetItem(STORAGE_KEYS.COMPANY, JSON.stringify(company));
  },

  getCustomers(): Customer[] {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.CUSTOMERS);
      return data ? JSON.parse(data) : [];
    } catch {
      return [];
    }
  },

  saveCustomers(customers: Customer[]): void {
    safeSetItem(STORAGE_KEYS.CUSTOMERS, JSON.stringify(customers));
  },

  getVendors(): Vendor[] {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.VENDORS);
      return data ? JSON.parse(data) : [];
    } catch {
      return [];
    }
  },

  saveVendors(vendors: Vendor[]): void {
    safeSetItem(STORAGE_KEYS.VENDORS, JSON.stringify(vendors));
  },

  getDocuments(): QuickDocument[] {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.DOCUMENTS);
      return data ? JSON.parse(data) : [];
    } catch {
      return [];
    }
  },

  saveDocuments(docs: QuickDocument[]): void {
    safeSetItem(STORAGE_KEYS.DOCUMENTS, JSON.stringify(docs));
  },

  addDocument(doc: QuickDocument): void {
    const docs = this.getDocuments();
    docs.unshift(doc);
    this.saveDocuments(docs);
    const seqKey = `${STORAGE_KEYS.SEQ_PREFIX}${doc.docType}_${doc.year}`;
    const prevSeq = parseInt(localStorage.getItem(seqKey) || '0', 10) || 0;
    if (doc.docSequence > prevSeq) {
      localStorage.setItem(seqKey, String(doc.docSequence));
    }
  },

  updateDocument(updated: QuickDocument): void {
    const docs = this.getDocuments().map((d) => (d.id === updated.id ? updated : d));
    this.saveDocuments(docs);
  },

  deleteDocument(id: string): void {
    const docs = this.getDocuments().filter((d) => d.id !== id);
    this.saveDocuments(docs);
  },

  getNextSequence(docType: string, year: number): number {
    const key = `${STORAGE_KEYS.SEQ_PREFIX}${docType}_${year}`;
    const docs = this.getDocuments().filter((d) => d.docType === docType && d.year === year);
    const maxDocSeq = docs.length > 0 ? Math.max(...docs.map((d) => d.docSequence || 0)) : 0;
    const savedSeq = parseInt(localStorage.getItem(key) || '0', 10) || 0;
    return Math.max(maxDocSeq, savedSeq) + 1;
  },

  getActiveSession(): UserSession | null {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.SESSION);
      if (!data) return null;
      const parsed: UserSession = JSON.parse(data);
      if (!parsed || !parsed.username || !parsed.role) {
        this.clearSession();
        return null;
      }
      if (Date.now() - (parsed.lastActive || 0) >= SESSION_TIMEOUT_MS) {
        this.clearSession();
        return null;
      }
      return parsed;
    } catch {
      this.clearSession();
      return null;
    }
  },

  clearSession(): void {
    localStorage.removeItem(STORAGE_KEYS.SESSION);
  },

  touchSession(): void {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.SESSION);
      if (!data) return;
      const parsed: UserSession = JSON.parse(data);
      if (parsed && parsed.username) {
        parsed.lastActive = Date.now();
        localStorage.setItem(STORAGE_KEYS.SESSION, JSON.stringify(parsed));
      }
    } catch {
      // ignore
    }
  },

  saveSession(session: UserSession): void {
    safeSetItem(
      STORAGE_KEYS.SESSION,
      JSON.stringify({ ...session, lastActive: Date.now() })
    );
  },

  getLanguage(): 'id' | 'en' {
    return (localStorage.getItem(STORAGE_KEYS.LANG) as 'id' | 'en') || 'id';
  },

  saveLanguage(lang: 'id' | 'en'): void {
    localStorage.setItem(STORAGE_KEYS.LANG, lang);
  },

  exportAllDataJson(): void {
    const data = {
      version: '2.0.0',
      exportedAt: new Date().toISOString(),
      company: this.getCompany(),
      customers: this.getCustomers(),
      vendors: this.getVendors(),
      documents: this.getDocuments(),
      users: this.getUsers(),
    };
    const jsonStr = JSON.stringify(data, null, 2);
    const blob = new Blob([jsonStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `QuickDocs_Database_Backup_${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  },

  importDataJson(jsonStr: string): { success: boolean; message: string } {
    try {
      const data = JSON.parse(jsonStr);
      if (data.company) this.saveCompany(data.company);
      if (Array.isArray(data.customers)) this.saveCustomers(data.customers);
      if (Array.isArray(data.vendors)) this.saveVendors(data.vendors);
      if (Array.isArray(data.documents)) this.saveDocuments(data.documents);
      if (Array.isArray(data.users)) this.saveUsers(data.users);
      this.markSetupCompleted();
      return { success: true, message: 'Data berhasil dipulihkan dari file backup JSON!' };
    } catch (e: any) {
      return { success: false, message: `Gagal membaca file JSON: ${e.message}` };
    }
  },

  // User Management & Spreadsheet Database
  getUsers(): UserAccount[] {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.USERS);
      if (data) {
        return JSON.parse(data);
      }
    } catch {
      // fallback
    }
    return [];
  },

  saveUsers(users: UserAccount[]): void {
    safeSetItem(STORAGE_KEYS.USERS, JSON.stringify(users));
  },

  addUser(user: UserAccount): void {
    const users = this.getUsers();
    const updated = [user, ...users.filter((u) => u.username.toLowerCase() !== user.username.toLowerCase())];
    this.saveUsers(updated);
  },

  updateUser(user: UserAccount): void {
    const users = this.getUsers().map((u) => (u.id === user.id ? user : u));
    this.saveUsers(users);
  },

  deleteUser(id: string): void {
    const users = this.getUsers().filter((u) => u.id !== id);
    this.saveUsers(users);
  },

  getSpreadsheetConfig(): SpreadsheetConfig {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.SPREADSHEET);
      if (data) {
        return JSON.parse(data);
      }
    } catch {
      // fallback
    }
    const defaultUrl = import.meta.env.VITE_DEFAULT_SHEET_URL?.trim();
    if (defaultUrl) {
      return {
        sheetAppUrl: defaultUrl,
        isConnected: true,
      };
    }
    return DEFAULT_SPREADSHEET_CONFIG;
  },

  saveSpreadsheetConfig(config: SpreadsheetConfig): void {
    safeSetItem(STORAGE_KEYS.SPREADSHEET, JSON.stringify(config));
  },

  async authenticate(username: string, pass: string): Promise<{ success: boolean; session?: UserSession; message?: string }> {
    const config = this.getSpreadsheetConfig();
    const users = this.getUsers();
    const passwordHash = await hashPassword(pass);

    // 1. If Google Apps Script Web App is connected, try authenticating via API
    if (config.isConnected && config.sheetAppUrl) {
      try {
        const res = await SheetsApi.login(config.sheetAppUrl, username, pass, passwordHash);
        if (res.success && res.session) {
          this.saveSession(res.session);
          return res;
        }
        // Only fall back to local if connection failed; if spreadsheet explicitly rejected credentials, return its message
        if (res.message && !res.message.toLowerCase().includes('failed to fetch')) {
          return res;
        }
      } catch (err) {
        console.warn('Gagal koneksi ke Spreadsheet WebApp, beralih ke database lokal:', err);
      }
    }

    // 2. Local Database Authentication
    const found = users.find((u) => u.username.toLowerCase() === username.trim().toLowerCase());
    if (found && (await verifyPassword(pass, found.password))) {
      if (found.status === 'suspended') {
        return { success: false, message: 'Akun Anda sedang dinonaktifkan. Hubungi Administrator.' };
      }
      const session: UserSession = {
        username: found.username,
        name: found.name,
        role: found.role,
        division: found.division,
        divisionCode: found.divisionCode,
        avatar: found.avatar,
        lastActive: Date.now(),
      };
      this.saveSession(session);
      return { success: true, session };
    }

    return {
      success: false,
      message: 'Username ID atau Kata Sandi salah. Silakan periksa kembali.',
    };
  },

  getGoogleAppsScriptCode(): string {
    return `// ========================================================
// QUICKDOCS WEBAPP - 5-SHEET GOOGLE SPREADSHEET BACKEND
// ========================================================
// 1. Buka Google Sheets baru di browser Anda
// 2. Klik menu 'Extensions' (Ekstensi) > 'Apps Script'
// 3. Hapus semua isi file Code.gs, lalu Paste kode ini
// 4. Klik 'Deploy' (Terapkan) > 'New deployment' (Penerapan baru)
// 5. Pilih Type: 'Web app' (Aplikasi Web)
// 6. Execute as: 'Me' (Saya) | Who has access: 'Anyone' (Siapa saja)
// 7. Klik 'Deploy' dan salin URL Web App ke QuickDocs!
// ========================================================

const SHEETS = {
  USERS: {
    name: 'USERS',
    headers: ['ID', 'Username', 'Password_Hash', 'Nama_Lengkap', 'Role', 'Divisi', 'Kode_Divisi', 'Tanggal_Dibuat', 'Status'],
  },
  COMPANY: {
    name: 'COMPANY',
    headers: ['ID', 'Data_JSON', 'Updated_At'],
  },
  CUSTOMERS: {
    name: 'CUSTOMERS',
    headers: ['ID', 'Code', 'Name', 'Data_JSON', 'Updated_At'],
  },
  VENDORS: {
    name: 'VENDORS',
    headers: ['ID', 'Code', 'Name', 'Data_JSON', 'Updated_At'],
  },
  DOCUMENTS: {
    name: 'DOCUMENTS',
    headers: ['ID', 'Doc_Number', 'Doc_Type', 'Year', 'Sequence', 'Status', 'Created_By', 'Verification_Hash', 'Data_JSON', 'Updated_At'],
  },
};

function jsonResponse(payload) {
  return ContentService.createTextOutput(JSON.stringify(payload)).setMimeType(ContentService.MimeType.JSON);
}

function ensureSheet(ss, config) {
  let sheet = ss.getSheetByName(config.name);
  if (!sheet) {
    sheet = ss.insertSheet(config.name);
    sheet.appendRow(config.headers);
    sheet.getRange(1, 1, 1, config.headers.length).setBackground('#0f172a').setFontColor('#ffffff').setFontWeight('bold');
    sheet.setFrozenRows(1);
  }
  return sheet;
}

function ensureAllSheets() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  return {
    users: ensureSheet(ss, SHEETS.USERS),
    company: ensureSheet(ss, SHEETS.COMPANY),
    customers: ensureSheet(ss, SHEETS.CUSTOMERS),
    vendors: ensureSheet(ss, SHEETS.VENDORS),
    documents: ensureSheet(ss, SHEETS.DOCUMENTS),
  };
}

function findRowIndexById(sheet, id, colIndex) {
  const col = colIndex || 1;
  const rows = sheet.getDataRange().getValues();
  for (let i = 1; i < rows.length; i++) {
    if (String(rows[i][col - 1]).trim() === String(id).trim()) return i + 1;
  }
  return -1;
}

function safeParseJson(str) {
  try { return JSON.parse(str); } catch (e) { return null; }
}

function doGet(e) {
  try {
    const sheets = ensureAllSheets();
    const params = (e && e.parameter) || {};
    if (params.action === 'verify' && params.hash) {
      const targetHash = String(params.hash).trim();
      const rows = sheets.documents.getDataRange().getValues();
      for (let i = 1; i < rows.length; i++) {
        if (String(rows[i][7]).trim() === targetHash) {
          const doc = safeParseJson(rows[i][8]);
          if (doc) return jsonResponse({ success: true, document: doc });
        }
      }
      return jsonResponse({ success: false, message: 'Dokumen tidak ditemukan.' });
    }
    return jsonResponse({
      status: 'online',
      version: '2.0',
      message: 'QuickDocs 5-Sheet Database API siap digunakan',
      totalUsers: Math.max(0, sheets.users.getLastRow() - 1),
      totalCustomers: Math.max(0, sheets.customers.getLastRow() - 1),
      totalVendors: Math.max(0, sheets.vendors.getLastRow() - 1),
      totalDocuments: Math.max(0, sheets.documents.getLastRow() - 1),
    });
  } catch (err) {
    return jsonResponse({ status: 'error', message: err.toString() });
  }
}

function doPost(e) {
  try {
    const data = JSON.parse(e.postData.contents);
    const sheets = ensureAllSheets();
    const nowIso = new Date().toISOString();

    if (data.action === 'login') {
      const rows = sheets.users.getDataRange().getValues();
      const inputUser = String(data.username || '').trim().toLowerCase();
      const inputPass = String(data.password || '').trim();
      const inputHash = String(data.passwordHash || '').trim();
      for (let i = 1; i < rows.length; i++) {
        const [id, uname, storedPass, name, role, division, divisionCode, createdAt, status] = rows[i];
        const rowUser = String(uname || '').trim().toLowerCase();
        const rowPass = String(storedPass || '').trim();
        if (rowUser === inputUser && (rowPass === inputHash || (inputPass && rowPass === inputPass))) {
          if (String(status || 'active').trim() === 'suspended') {
            return jsonResponse({ success: false, message: 'Akun Anda sedang dinonaktifkan. Hubungi Administrator.' });
          }
          return jsonResponse({ success: true, user: { id, username: uname, name, role, division, divisionCode, createdAt, status: status || 'active' } });
        }
      }
      return jsonResponse({ success: false, message: 'Username atau kata sandi tidak cocok di database spreadsheet.' });
    }

    if (data.action === 'sync_pull') {
      const compRows = sheets.company.getDataRange().getValues();
      const company = compRows.length > 1 ? safeParseJson(compRows[1][1]) : null;
      const customers = [];
      const custRows = sheets.customers.getDataRange().getValues();
      for (let i = 1; i < custRows.length; i++) { const p = safeParseJson(custRows[i][3]); if (p) customers.push(p); }
      const vendors = [];
      const vendRows = sheets.vendors.getDataRange().getValues();
      for (let i = 1; i < vendRows.length; i++) { const p = safeParseJson(vendRows[i][3]); if (p) vendors.push(p); }
      const documents = [];
      const docRows = sheets.documents.getDataRange().getValues();
      for (let i = 1; i < docRows.length; i++) { const p = safeParseJson(docRows[i][8]); if (p) documents.push(p); }
      documents.sort(function(a, b) { return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(); });
      let users = undefined;
      if (data.role === 'admin') {
        users = [];
        const userRows = sheets.users.getDataRange().getValues();
        for (let i = 1; i < userRows.length; i++) {
          const [id, username, password, name, role, division, divisionCode, createdAt, status] = userRows[i];
          if (username) users.push({ id, username, password, name, role, division, divisionCode, createdAt, status: status || 'active' });
        }
      }
      return jsonResponse({ success: true, company, customers, vendors, documents, users });
    }

    if (data.action === 'save_company' && data.company) {
      const rowData = [data.company.id || 'comp-1', JSON.stringify(data.company), nowIso];
      if (sheets.company.getLastRow() >= 2) sheets.company.getRange(2, 1, 1, 3).setValues([rowData]);
      else sheets.company.appendRow(rowData);
      return jsonResponse({ success: true });
    }

    if (data.action === 'upsert_customer' && data.customer) {
      const c = data.customer;
      const rowData = [c.id, c.code || '', c.name || '', JSON.stringify(c), nowIso];
      const idx = findRowIndexById(sheets.customers, c.id, 1);
      if (idx > 0) sheets.customers.getRange(idx, 1, 1, 5).setValues([rowData]);
      else sheets.customers.appendRow(rowData);
      return jsonResponse({ success: true });
    }
    if (data.action === 'delete_customer' && data.id) {
      const idx = findRowIndexById(sheets.customers, data.id, 1);
      if (idx > 0) sheets.customers.deleteRow(idx);
      return jsonResponse({ success: true });
    }

    if (data.action === 'upsert_vendor' && data.vendor) {
      const v = data.vendor;
      const rowData = [v.id, v.code || '', v.name || '', JSON.stringify(v), nowIso];
      const idx = findRowIndexById(sheets.vendors, v.id, 1);
      if (idx > 0) sheets.vendors.getRange(idx, 1, 1, 5).setValues([rowData]);
      else sheets.vendors.appendRow(rowData);
      return jsonResponse({ success: true });
    }
    if (data.action === 'delete_vendor' && data.id) {
      const idx = findRowIndexById(sheets.vendors, data.id, 1);
      if (idx > 0) sheets.vendors.deleteRow(idx);
      return jsonResponse({ success: true });
    }

    if (data.action === 'upsert_document' && data.document) {
      const d = data.document;
      const rowData = [d.id, d.docNumber || '', d.docType || '', d.year || '', d.docSequence || 0, d.status || 'published', d.createdBy || '', d.verificationHash || '', JSON.stringify(d), nowIso];
      const idx = findRowIndexById(sheets.documents, d.id, 1);
      if (idx > 0) sheets.documents.getRange(idx, 1, 1, 10).setValues([rowData]);
      else sheets.documents.appendRow(rowData);
      return jsonResponse({ success: true });
    }
    if (data.action === 'delete_document' && data.id) {
      const idx = findRowIndexById(sheets.documents, data.id, 1);
      if (idx > 0) sheets.documents.deleteRow(idx);
      return jsonResponse({ success: true });
    }

    if ((data.action === 'upsert_user' || data.action === 'register') && data.user) {
      const u = data.user;
      const rowData = [u.id || 'usr-' + Date.now(), u.username, u.password, u.name, u.role || 'karyawan', u.division || 'Operasional', u.divisionCode || 'OPS', u.createdAt || nowIso, u.status || 'active'];
      let idx = u.id ? findRowIndexById(sheets.users, u.id, 1) : -1;
      if (idx < 0 && u.username) idx = findRowIndexById(sheets.users, u.username, 2);
      if (idx > 0) sheets.users.getRange(idx, 1, 1, 9).setValues([rowData]);
      else sheets.users.appendRow(rowData);
      return jsonResponse({ success: true });
    }
    if (data.action === 'delete_user' && data.id) {
      const idx = findRowIndexById(sheets.users, data.id, 1);
      if (idx > 0) sheets.users.deleteRow(idx);
      return jsonResponse({ success: true });
    }

    return jsonResponse({ success: false, message: 'Aksi tidak dikenal' });
  } catch (err) {
    return jsonResponse({ success: false, message: err.toString() });
  }
}`;
  },
};
