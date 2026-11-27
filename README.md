# QuickDocs WebApp

[![Live Demo](https://img.shields.io/badge/Live_Demo-Vercel-F43F85?style=for-the-badge&logo=vercel&logoColor=white)](https://quickdocs-app.vercel.app/)
[![CI](https://img.shields.io/github/actions/workflow/status/dzulfqrr/QUICKDOCS-APP/ci.yml?branch=main&style=for-the-badge&label=CI)](https://github.com/dzulfqrr/QUICKDOCS-APP/actions)
[![License: MIT](https://img.shields.io/badge/License-MIT-emerald?style=for-the-badge)](LICENSE)

> **Open-Source Instant Business Document Generator & Tax Calculator** — *"Bisa Berjalan Kapanpun, Dimanapun, dan Oleh Siapapun."*  
> **Live Demo:** https://quickdocs-app.vercel.app/

QuickDocs adalah aplikasi web operasional taktis (kontinjensi) berbasis **React + TypeScript + Tailwind CSS** untuk menerbitkan dokumen administrasi & komersial resmi secara instan (**SPH, PO, Delivery Order, Invoice, Kwitansi, dan Tanda Terima**) lengkap dengan kalkulator pajak Indonesia, tanda tangan QR/Barcode digital, ekspor **PDF A4** & **Word (`.docx`)**, serta sinkronisasi gratis menggunakan **Google Sheets** sebagai database cloud tanpa server berbayar.

---

## Fitur Utama

- **First-Time Setup Wizard:** Pengguna baru atau perusahaan lain cukup mengisi Profil Perusahaan, membuat akun Admin pertama, dan (opsional) menempelkan URL Google Apps Script untuk langsung siap pakai.
- **6 Jenis Dokumen Standar:**
  - `SPH` (Surat Penawaran Harga)
  - `PO` (Purchase Order)
  - `DO` (Delivery Order / Surat Jalan)
  - `INV` (Invoice / Faktur Penjualan)
  - `KW` (Kwitansi Pembayaran Resmi)
  - `TT` (Tanda Terima Berkas / Barang)
- **Alur Berantai (`DO ➔ INV ➔ KW`):** Tarik item & kuantitas dari DO ke Invoice, lalu tarik total nominal Invoice ke Kwitansi tanpa input ulang; dokumen sumber otomatis ditandai `settled`.
- **Ekspor PDF & Word (`.docx`) Presisi:**
  - Pratinjau A4 *multi-page* responsif (Otomatis / 1 / 2 / 3 Halaman).
  - Ekspor `.docx` mendukung Logo Perusahaan, QR/Barcode tanda tangan digital, DPP, PPN dinamis, PPh, serta Terbilang otomatis (ID & EN).
- **QuickCount Financial Engine:**
  - *Quick All* (Gross → Diskon → DPP → PPN → PPh 21/22/23/Final → Netto)
  - *Inc. PPN Reverse Calculator* (`Gross / 1.11` dengan opsi Diskon & PPh)
  - Transfer hasil kalkulasi langsung ke form **Buat Invoice**.
- **Sinkronisasi 5-Sheet Google Sheets (Gratis & Serverless):**
  - Otomatis membuat dan menyinkronkan sheet `USERS`, `COMPANY`, `CUSTOMERS`, `VENDORS`, dan `DOCUMENTS` melalui `google-apps-script/Code.gs`.
  - Dilengkapi fitur **Salin Link Akses Tim** (`#connect=...`) agar staf lapangan di HP langsung terhubung dengan satu klik.
- **Keamanan & Role-Based Access:**
  - Hashing kata sandi SHA-256, *Idle Session Timeout* 15 menit, pemisahan hak akses **Administrator** vs **Karyawan**, dan verifikasi QR Code publik.
- **Multi-Bahasa (`ID` / `EN`):** Mendukung pergantian bahasa antarmuka, pratinjau dokumen, terbilang, dan ekspor `.docx`.

---

## Tech Stack

- **Frontend:** React 18, TypeScript, Vite, Tailwind CSS, Lucide Icons
- **Document & QR Engines:** `jspdf`, `html2canvas`, `docx`, `qrcode.react`
- **Cloud Database (Opsional):** Google Sheets + Google Apps Script Web App (`google-apps-script/Code.gs`)

---

## Quick Start (Setup 5 Menit)

### 1. Jalankan Secara Lokal

```bash
git clone https://github.com/dzulfqrr/QUICKDOCS-APP.git
cd QUICKDOCS-APP
npm install
cp .env.example .env.local
npm run dev
```

Untuk menjalankan *unit test* kalkulasi pajak, terbilang, penomoran, dan enkripsi kata sandi:

```bash
npm test
```

Buka `http://localhost:3000`. Saat pertama kali dijalankan, **Setup Wizard** akan memandu Anda mengisi profil perusahaan dan membuat akun Administrator pertama.

### 2. Hubungkan Google Sheets (Opsional, untuk Database Tim/Cloud)

1. Buat Google Spreadsheet baru di Google Drive Anda.
2. Buka menu **Extensions → Apps Script**.
3. Hapus kode bawaan, lalu salin seluruh isi file [`google-apps-script/Code.gs`](google-apps-script/Code.gs) ke editor Apps Script.
4. Klik **Deploy → New deployment** → pilih tipe **Web app**.
   - **Execute as:** `Me`
   - **Who has access:** `Anyone`
5. Salin URL Web App (`https://script.google.com/macros/s/.../exec`) dan tempelkan pada langkah ke-3 di **Setup Wizard** atau melalui **Master Data → Data Perusahaan** (Admin).

---

## Environment Variables (`.env.local`)

| Variable | Default | Deskripsi |
| :--- | :--- | :--- |
| `VITE_DEFAULT_SHEET_URL` | `""` | Opsional. URL Google Apps Script bawaan untuk deployment tim/perusahaan tertentu. |
| `VITE_DEMO_MODE` | `false` | Set `"true"` untuk menampilkan tombol **Coba Mode Demo** (cocok untuk live demo portofolio). |

---

## Deploy ke Vercel / Netlify

Repositori ini sudah dilengkapi dengan [`vercel.json`](vercel.json) dan workflow CI GitHub Actions ([`.github/workflows/ci.yml`](.github/workflows/ci.yml)).

1. Push repositori ini ke GitHub Anda.
2. Import repositori di **Vercel** atau **Netlify**.
3. Gunakan pengaturan build standar Vite:
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`
4. Tambahkan `VITE_DEMO_MODE=true` pada Environment Variables jika ingin mengaktifkan mode sandbox demo di URL publik portofolio Anda.

---

## Struktur Proyek

```text
├── google-apps-script/
│   └── Code.gs              # Backend Google Apps Script (5 sheet otomatis)
├── src/
│   ├── components/
│   │   ├── auth/            # LoginPage & IdleTimeoutModal
│   │   ├── calculators/     # QuickCountView (Quick All, Inc. PPN, PPN, PPh, Diskon)
│   │   ├── dashboard/       # DashboardView & statistik ringkas
│   │   ├── documents/       # DocumentGenerator, DocumentPreview, DocumentHistory, ChainedWorkflowModal
│   │   ├── layout/          # Sidebar & Navbar (Search, Sync, Lang Switcher, Session Timer)
│   │   ├── master/          # MasterDataView (Customer, Vendor, Company, Google Sheets, User Management)
│   │   ├── modals/          # VerificationModal (QR Digital Certificate)
│   │   └── onboarding/      # SetupWizard (3-step self-setup + Join Team)
│   ├── types/               # Definisi TypeScript
│   └── utils/               # crypto, i18n, sheetsApi, storage, exportPdf, exportDocx, numbering, taxCalculations, terbilang
├── .env.example
├── .gitignore
├── LICENSE
└── README.md
```

---

## Lisensi & Kredit

Dirilis di bawah lisensi [MIT](LICENSE) oleh **Moch. Zulfiqar**. Silakan gunakan, modifikasi, dan sesuaikan untuk kebutuhan operasional perusahaan maupun portofolio Anda.
