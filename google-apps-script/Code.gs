// ========================================================
// QUICKDOCS WEBAPP - 5-SHEET GOOGLE SPREADSHEET BACKEND
// ========================================================
// 1. Buka Google Sheets baru di browser Anda
// 2. Klik menu 'Extensions' (Ekstensi) > 'Apps Script'
// 3. Hapus semua isi file Code.gs, lalu Paste kode ini
// 4. Klik 'Deploy' (Terapkan) > 'New deployment' (Penerapan baru)
// 5. Pilih Type: 'Web app' (Aplikasi Web)
// 6. Execute as: 'Me' (Saya)
// 7. Who has access: 'Anyone' (Siapa saja)
// 8. Klik 'Deploy' dan salin URL Web App ke QuickDocs!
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
    if (String(rows[i][col - 1]).trim() === String(id).trim()) {
      return i + 1; // 1-based row index
    }
  }
  return -1;
}

function safeParseJson(str) {
  try {
    return JSON.parse(str);
  } catch (e) {
    return null;
  }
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
          if (doc) {
            return jsonResponse({ success: true, document: doc });
          }
        }
      }
      return jsonResponse({ success: false, message: 'Dokumen tidak ditemukan di database.' });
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
          return jsonResponse({
            success: true,
            user: { id, username: uname, name, role, division, divisionCode, createdAt, status: status || 'active' },
          });
        }
      }
      return jsonResponse({
        success: false,
        message: 'Username atau kata sandi tidak cocok di database spreadsheet.',
      });
    }

    if (data.action === 'sync_pull') {
      const compRows = sheets.company.getDataRange().getValues();
      const company = compRows.length > 1 ? safeParseJson(compRows[1][1]) : null;

      const custRows = sheets.customers.getDataRange().getValues();
      const customers = [];
      for (let i = 1; i < custRows.length; i++) {
        const parsed = safeParseJson(custRows[i][3]);
        if (parsed) customers.push(parsed);
      }

      const vendRows = sheets.vendors.getDataRange().getValues();
      const vendors = [];
      for (let i = 1; i < vendRows.length; i++) {
        const parsed = safeParseJson(vendRows[i][3]);
        if (parsed) vendors.push(parsed);
      }

      const docRows = sheets.documents.getDataRange().getValues();
      const documents = [];
      for (let i = 1; i < docRows.length; i++) {
        const parsed = safeParseJson(docRows[i][8]);
        if (parsed) documents.push(parsed);
      }
      documents.sort(function (a, b) {
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      });

      let users = undefined;
      if (data.role === 'admin') {
        const userRows = sheets.users.getDataRange().getValues();
        users = [];
        for (let i = 1; i < userRows.length; i++) {
          const [id, username, password, name, role, division, divisionCode, createdAt, status] = userRows[i];
          if (username) {
            users.push({ id, username, password, name, role, division, divisionCode, createdAt, status: status || 'active' });
          }
        }
      }

      return jsonResponse({
        success: true,
        company: company,
        customers: customers,
        vendors: vendors,
        documents: documents,
        users: users,
      });
    }

    if (data.action === 'save_company' && data.company) {
      const rowData = [data.company.id || 'comp-1', JSON.stringify(data.company), nowIso];
      if (sheets.company.getLastRow() >= 2) {
        sheets.company.getRange(2, 1, 1, 3).setValues([rowData]);
      } else {
        sheets.company.appendRow(rowData);
      }
      return jsonResponse({ success: true, message: 'Profil perusahaan tersimpan di Google Sheets.' });
    }

    if (data.action === 'upsert_customer' && data.customer) {
      const c = data.customer;
      const rowData = [c.id, c.code || '', c.name || '', JSON.stringify(c), nowIso];
      const idx = findRowIndexById(sheets.customers, c.id, 1);
      if (idx > 0) {
        sheets.customers.getRange(idx, 1, 1, 5).setValues([rowData]);
      } else {
        sheets.customers.appendRow(rowData);
      }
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
      if (idx > 0) {
        sheets.vendors.getRange(idx, 1, 1, 5).setValues([rowData]);
      } else {
        sheets.vendors.appendRow(rowData);
      }
      return jsonResponse({ success: true });
    }

    if (data.action === 'delete_vendor' && data.id) {
      const idx = findRowIndexById(sheets.vendors, data.id, 1);
      if (idx > 0) sheets.vendors.deleteRow(idx);
      return jsonResponse({ success: true });
    }

    if (data.action === 'upsert_document' && data.document) {
      const d = data.document;
      const rowData = [
        d.id,
        d.docNumber || '',
        d.docType || '',
        d.year || '',
        d.docSequence || 0,
        d.status || 'published',
        d.createdBy || '',
        d.verificationHash || '',
        JSON.stringify(d),
        nowIso,
      ];
      const idx = findRowIndexById(sheets.documents, d.id, 1);
      if (idx > 0) {
        sheets.documents.getRange(idx, 1, 1, 10).setValues([rowData]);
      } else {
        sheets.documents.appendRow(rowData);
      }
      return jsonResponse({ success: true });
    }

    if (data.action === 'delete_document' && data.id) {
      const idx = findRowIndexById(sheets.documents, data.id, 1);
      if (idx > 0) sheets.documents.deleteRow(idx);
      return jsonResponse({ success: true });
    }

    if ((data.action === 'upsert_user' || data.action === 'register') && data.user) {
      const u = data.user;
      const rowData = [
        u.id || 'usr-' + Date.now(),
        u.username,
        u.password,
        u.name,
        u.role || 'karyawan',
        u.division || 'Operasional',
        u.divisionCode || 'OPS',
        u.createdAt || nowIso,
        u.status || 'active',
      ];
      let idx = u.id ? findRowIndexById(sheets.users, u.id, 1) : -1;
      if (idx < 0 && u.username) {
        idx = findRowIndexById(sheets.users, u.username, 2);
      }
      if (idx > 0) {
        sheets.users.getRange(idx, 1, 1, 9).setValues([rowData]);
      } else {
        sheets.users.appendRow(rowData);
      }
      return jsonResponse({ success: true, message: 'User tersimpan di Google Spreadsheet.' });
    }

    if (data.action === 'delete_user' && data.id) {
      const idx = findRowIndexById(sheets.users, data.id, 1);
      if (idx > 0) sheets.users.deleteRow(idx);
      return jsonResponse({ success: true });
    }

    return jsonResponse({ success: false, message: 'Aksi tidak dikenal: ' + data.action });
  } catch (err) {
    return jsonResponse({ success: false, message: err.toString() });
  }
}
