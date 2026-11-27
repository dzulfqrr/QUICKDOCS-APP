export type UserRole = 'admin' | 'karyawan';

export interface UserAccount {
  id: string;
  username: string;
  password: string; // Plain/hashed for spreadsheet storage
  name: string;
  role: UserRole;
  division: string;
  divisionCode: string;
  avatar?: string;
  createdAt: string;
  status: 'active' | 'suspended';
}

export interface SpreadsheetConfig {
  sheetAppUrl: string; // Google Apps Script Web App URL
  sheetId?: string;
  isConnected: boolean;
  lastSynced?: string;
}

export interface UserSession {
  username: string;
  name: string;
  role: UserRole;
  division: string;
  divisionCode: string;
  avatar?: string;
  lastActive: number; // timestamp
}

export type DocumentType = 'SPH' | 'PO' | 'DO' | 'INV' | 'KW' | 'TT';

export interface DocumentTypeInfo {
  type: DocumentType;
  titleId: string;
  titleEn: string;
  code: string;
  shortDesc: string;
  color: string;
  badgeBg: string;
  badgeText: string;
}

export interface LineItem {
  id: string;
  name: string;
  description?: string;
  qty: number;
  unit: string;
  unitPrice: number;
  discountPercent?: number;
  discountNominal?: number;
  totalPrice: number;
}

export interface CompanyProfile {
  id: string;
  name: string;
  legalName: string;
  address: string;
  branchAddress?: string;
  npwp: string;
  phone: string;
  email: string;
  website?: string;
  logoUrl?: string;
  bankName: string;
  bankAccount: string;
  bankAccountName: string;
  signatoryName: string;
  signatoryRole: string;
  signatureBarcodeUrl?: string;
}

export interface Customer {
  id: string;
  code: string;
  name: string;
  companyName?: string;
  address: string;
  deliveryAddress?: string;
  npwp?: string;
  pic: string;
  phone: string;
  email: string;
}

export interface Vendor {
  id: string;
  code: string;
  name: string;
  companyName?: string;
  address: string;
  phone: string;
  pic: string;
  bankName: string;
  bankAccount: string;
  bankAccountName: string;
}

export interface QuickDocument {
  id: string;
  docNumber: string;
  docType: DocumentType;
  docSequence: number;
  divisionCode: string;
  monthRoman: string;
  monthCode: string;
  year: number;
  createdAt: string; // ISO date string
  dueDate?: string;
  
  // Relations & Source Reference for chained workflow
  sourceDocId?: string;
  sourceDocNumber?: string;
  sourceDocType?: DocumentType;

  // Parties
  company: CompanyProfile;
  recipientType: 'customer' | 'vendor' | 'custom';
  customer?: Customer;
  vendor?: Vendor;
  recipientName: string;
  recipientCompany?: string;
  recipientAddress: string;
  recipientPhone?: string;
  recipientEmail?: string;
  recipientNpwp?: string;

  // Project / Reference
  referenceNo?: string;
  subject?: string;
  notes?: string;
  paymentTerms?: string;

  // Line items
  items: LineItem[];

  // Financial calculations
  subtotal: number;
  discountType?: 'percent' | 'nominal';
  discountValue?: number;
  discountTotal: number;
  dpp: number;
  hasPpn: boolean;
  ppnPercent: number;
  ppnTotal: number;
  hasPph: boolean;
  pphType?: 'pph21' | 'pph22' | 'pph23' | 'pphFinal';
  pphPercent?: number;
  pphTotal: number;
  grandTotal: number;
  terbilang: string;
  terbilangEn?: string;

  // Signatures & Security
  useBarcodeSignature: boolean;
  customBarcodeUrl?: string;
  verificationHash: string;
  status: 'draft' | 'published' | 'settled' | 'voided';
  createdBy: string;
  createdByName: string;
  createdByRole: UserRole;
  isOverridden?: boolean;
  overrideReason?: string;
}

export type SyncStatus = 'idle' | 'syncing' | 'synced' | 'error' | 'offline';

export interface CalcPrefillData {
  gross: number;
  dpp: number;
  hasPpn: boolean;
  ppnPercent: number;
  discountType: 'percent' | 'nominal';
  discountValue: number;
  hasPph: boolean;
  pphType?: 'pph21' | 'pph22' | 'pph23' | 'pphFinal';
  pphPercent?: number;
  label?: string;
}

export interface CalculationResult {
  gross: number;
  dpp: number;
  ppn: number;
  pph: number;
  discount: number;
  netto: number;
  terbilang: string;
}
