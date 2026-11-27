import {
  CompanyProfile,
  Customer,
  QuickDocument,
  UserAccount,
  UserRole,
  UserSession,
  Vendor,
} from '../types';

export interface SheetsTestResult {
  success: boolean;
  message: string;
  stats?: {
    totalUsers: number;
    totalCustomers: number;
    totalVendors: number;
    totalDocuments: number;
  };
}

export interface SheetsPullResult {
  success: boolean;
  company?: CompanyProfile | null;
  customers?: Customer[];
  vendors?: Vendor[];
  documents?: QuickDocument[];
  users?: UserAccount[];
  message?: string;
}

async function postToSheets<T = any>(url: string, body: Record<string, unknown>): Promise<T> {
  const response = await fetch(url.trim(), {
    method: 'POST',
    headers: { 'Content-Type': 'text/plain;charset=utf-8' },
    body: JSON.stringify(body),
  });
  if (!response.ok) {
    throw new Error(`HTTP ${response.status}`);
  }
  return response.json() as Promise<T>;
}

export const SheetsApi = {
  async testConnection(url: string): Promise<SheetsTestResult> {
    const trimmed = url.trim();
    if (!trimmed) {
      return { success: false, message: 'Masukkan URL Google Apps Script Web App terlebih dahulu.' };
    }
    try {
      const res = await fetch(trimmed, { method: 'GET', mode: 'cors' });
      if (!res.ok) {
        throw new Error(`HTTP status ${res.status}`);
      }
      const data = await res.json();
      if (!data || data.status !== 'online') {
        throw new Error(data?.message || 'Respons endpoint tidak sesuai format QuickDocs Apps Script.');
      }
      return {
        success: true,
        message: `Terhubung ke Google Sheets v${data.version || '2.0'} (${data.totalUsers ?? 0} user, ${data.totalDocuments ?? 0} dokumen).`,
        stats: {
          totalUsers: data.totalUsers ?? 0,
          totalCustomers: data.totalCustomers ?? 0,
          totalVendors: data.totalVendors ?? 0,
          totalDocuments: data.totalDocuments ?? 0,
        },
      };
    } catch (err: any) {
      return {
        success: false,
        message: `Gagal terhubung ke Google Sheets (${err?.message || 'CORS / jaringan gagal'}). Pastikan deployment Apps Script diatur ke "Anyone" (Siapa saja).`,
      };
    }
  },

  async login(
    url: string,
    username: string,
    password: string,
    passwordHash: string
  ): Promise<{ success: boolean; session?: UserSession; message?: string }> {
    const resData = await postToSheets<{
      success: boolean;
      user?: UserAccount;
      message?: string;
    }>(url, {
      action: 'login',
      username,
      password,
      passwordHash,
    });

    if (resData.success && resData.user) {
      if (resData.user.status === 'suspended') {
        return { success: false, message: 'Akun Anda sedang dinonaktifkan. Hubungi Administrator.' };
      }
      return {
        success: true,
        session: {
          username: resData.user.username,
          name: resData.user.name,
          role: resData.user.role,
          division: resData.user.division,
          divisionCode: resData.user.divisionCode,
          avatar: resData.user.avatar,
          lastActive: Date.now(),
        },
      };
    }

    return {
      success: false,
      message: resData.message || 'Username atau kata sandi tidak cocok di database spreadsheet.',
    };
  },

  async pullAll(url: string, role: UserRole): Promise<SheetsPullResult> {
    try {
      return await postToSheets<SheetsPullResult>(url, {
        action: 'sync_pull',
        role,
      });
    } catch (err: any) {
      return {
        success: false,
        message: err?.message || 'Gagal menarik data dari Google Sheets.',
      };
    }
  },

  async saveCompany(url: string, company: CompanyProfile): Promise<boolean> {
    try {
      const res = await postToSheets<{ success: boolean }>(url, {
        action: 'save_company',
        company,
      });
      return Boolean(res.success);
    } catch {
      return false;
    }
  },

  async upsertCustomer(url: string, customer: Customer): Promise<boolean> {
    try {
      const res = await postToSheets<{ success: boolean }>(url, {
        action: 'upsert_customer',
        customer,
      });
      return Boolean(res.success);
    } catch {
      return false;
    }
  },

  async deleteCustomer(url: string, id: string): Promise<boolean> {
    try {
      const res = await postToSheets<{ success: boolean }>(url, {
        action: 'delete_customer',
        id,
      });
      return Boolean(res.success);
    } catch {
      return false;
    }
  },

  async upsertVendor(url: string, vendor: Vendor): Promise<boolean> {
    try {
      const res = await postToSheets<{ success: boolean }>(url, {
        action: 'upsert_vendor',
        vendor,
      });
      return Boolean(res.success);
    } catch {
      return false;
    }
  },

  async deleteVendor(url: string, id: string): Promise<boolean> {
    try {
      const res = await postToSheets<{ success: boolean }>(url, {
        action: 'delete_vendor',
        id,
      });
      return Boolean(res.success);
    } catch {
      return false;
    }
  },

  async upsertDocument(url: string, doc: QuickDocument): Promise<boolean> {
    try {
      const res = await postToSheets<{ success: boolean }>(url, {
        action: 'upsert_document',
        document: doc,
      });
      return Boolean(res.success);
    } catch {
      return false;
    }
  },

  async deleteDocument(url: string, id: string): Promise<boolean> {
    try {
      const res = await postToSheets<{ success: boolean }>(url, {
        action: 'delete_document',
        id,
      });
      return Boolean(res.success);
    } catch {
      return false;
    }
  },

  async upsertUser(url: string, user: UserAccount): Promise<{ success: boolean; message?: string }> {
    try {
      return await postToSheets<{ success: boolean; message?: string }>(url, {
        action: 'upsert_user',
        user,
      });
    } catch (err: any) {
      return { success: false, message: err?.message || 'Gagal menyimpan user ke Google Sheets.' };
    }
  },

  async deleteUser(url: string, id: string): Promise<boolean> {
    try {
      const res = await postToSheets<{ success: boolean }>(url, {
        action: 'delete_user',
        id,
      });
      return Boolean(res.success);
    } catch {
      return false;
    }
  },

  async verifyDocumentPublic(url: string, hash: string): Promise<QuickDocument | null> {
    try {
      const sep = url.includes('?') ? '&' : '?';
      const res = await fetch(
        `${url.trim()}${sep}action=verify&hash=${encodeURIComponent(hash)}`,
        { method: 'GET', mode: 'cors' }
      );
      if (!res.ok) return null;
      const data = await res.json();
      return data?.success && data.document ? (data.document as QuickDocument) : null;
    } catch {
      return null;
    }
  },
};
