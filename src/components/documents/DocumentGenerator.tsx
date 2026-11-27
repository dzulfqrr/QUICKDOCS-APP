import React, { useState, useEffect } from 'react';
import {
  FileText,
  Plus,
  Trash2,
  Sparkles,
  Calculator,
  QrCode,
  Percent,
  CheckCircle,
  Building2,
  User,
  ArrowRight,
  RefreshCw,
  Edit3,
  Layers,
  HelpCircle,
  Lock,
} from 'lucide-react';
import {
  CalcPrefillData,
  CompanyProfile,
  Customer,
  DocumentType,
  LineItem,
  QuickDocument,
  UserSession,
  Vendor,
} from '../../types';
import { generateDocNumber } from '../../utils/numbering';
import { terbilangId, terbilangEn, formatRupiah } from '../../utils/terbilang';
import { compressImageFile } from '../../utils/imageCompress';
import { StorageService } from '../../utils/storage';

interface DocumentGeneratorProps {
  initialDocType?: DocumentType;
  user: UserSession;
  company: CompanyProfile;
  customers: Customer[];
  vendors: Vendor[];
  onSaveDocument: (doc: QuickDocument) => void;
  onOpenChainedModal: () => void;
  chainedSourceDoc?: QuickDocument | null;
  onClearChainedSource?: () => void;
  editingDocument?: QuickDocument | null;
  onCancelEdit?: () => void;
  prefillCalcData?: CalcPrefillData | null;
  onClearPrefillCalc?: () => void;
}

export const DocumentGenerator: React.FC<DocumentGeneratorProps> = ({
  initialDocType = 'INV',
  user,
  company,
  customers,
  vendors,
  onSaveDocument,
  onOpenChainedModal,
  chainedSourceDoc,
  onClearChainedSource,
  editingDocument,
  onCancelEdit,
  prefillCalcData,
  onClearPrefillCalc,
}) => {
  const [docType, setDocType] = useState<DocumentType>(initialDocType);
  const [divisionCode, setDivisionCode] = useState<string>(user.divisionCode || 'MKT');
  const [isManualNumberOverride, setIsManualNumberOverride] = useState<boolean>(false);
  const [customDocNumber, setCustomDocNumber] = useState<string>('');
  const [sequenceNumber, setSequenceNumber] = useState<number>(1);

  // Recipient info
  const [selectedCustomerId, setSelectedCustomerId] = useState<string>('');
  const [selectedVendorId, setSelectedVendorId] = useState<string>('');
  const [recipientName, setRecipientName] = useState<string>('');
  const [recipientCompany, setRecipientCompany] = useState<string>('');
  const [recipientAddress, setRecipientAddress] = useState<string>('');
  const [recipientPhone, setRecipientPhone] = useState<string>('');
  const [recipientEmail, setRecipientEmail] = useState<string>('');
  const [recipientNpwp, setRecipientNpwp] = useState<string>('');

  // Project / References
  const [subject, setSubject] = useState<string>('');
  const [referenceNo, setReferenceNo] = useState<string>('');
  const [notes, setNotes] = useState<string>('');
  const [paymentTerms, setPaymentTerms] = useState<string>('Tempo 14 Hari via Transfer Bank');
  const [docDate, setDocDate] = useState<string>(new Date().toISOString().split('T')[0]);
  const [dueDate, setDueDate] = useState<string>(
    new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
  );

  // Line items
  const [items, setItems] = useState<LineItem[]>([
    {
      id: 'item-1',
      name: '',
      description: '',
      qty: 1,
      unit: 'Unit',
      unitPrice: 0,
      totalPrice: 0,
    },
  ]);

  // Financial options
  const [hasPpn, setHasPpn] = useState<boolean>(true);
  const [ppnPercent, setPpnPercent] = useState<number>(11);
  const [discountType, setDiscountType] = useState<'percent' | 'nominal'>('nominal');
  const [discountValue, setDiscountValue] = useState<number>(0);
  const [hasPph, setHasPph] = useState<boolean>(false);
  const [pphType, setPphType] = useState<'pph21' | 'pph22' | 'pph23' | 'pphFinal'>('pph23');
  const [pphPercent, setPphPercent] = useState<number>(2);
  const [useBarcodeSignature, setUseBarcodeSignature] = useState<boolean>(true);
  const [barcodeMode, setBarcodeMode] = useState<'qr' | 'company' | 'upload'>(() => {
    return company.signatureBarcodeUrl ? 'company' : 'qr';
  });
  const [customUploadedBarcode, setCustomUploadedBarcode] = useState<string>('');

  // Sync docType when initialDocType changes from Sidebar navigation (only when not editing)
  useEffect(() => {
    if (editingDocument) return;
    setDocType(initialDocType);
    setIsManualNumberOverride(false);
    setCustomDocNumber('');
  }, [initialDocType, editingDocument]);

  // Sync divisionCode when user changes
  useEffect(() => {
    if (!editingDocument) {
      setDivisionCode(user.divisionCode || 'MKT');
    }
  }, [user.divisionCode, editingDocument]);

  // Populate form when editing an existing document
  useEffect(() => {
    if (!editingDocument) return;
    setDocType(editingDocument.docType);
    setSequenceNumber(editingDocument.docSequence || 1);
    setDivisionCode(editingDocument.divisionCode || user.divisionCode || 'DIR');
    setIsManualNumberOverride(Boolean(editingDocument.isOverridden));
    setCustomDocNumber(editingDocument.isOverridden ? editingDocument.docNumber : '');
    setDocDate(editingDocument.createdAt.split('T')[0]);
    if (editingDocument.dueDate) {
      setDueDate(editingDocument.dueDate.split('T')[0]);
    }
    setSelectedCustomerId(editingDocument.customer?.id || '');
    setSelectedVendorId(editingDocument.vendor?.id || '');
    setRecipientName(editingDocument.recipientName);
    setRecipientCompany(editingDocument.recipientCompany || '');
    setRecipientAddress(editingDocument.recipientAddress || '');
    setRecipientPhone(editingDocument.recipientPhone || '');
    setRecipientEmail(editingDocument.recipientEmail || '');
    setRecipientNpwp(editingDocument.recipientNpwp || '');
    setSubject(editingDocument.subject || '');
    setReferenceNo(editingDocument.referenceNo || '');
    setNotes(editingDocument.notes || '');
    setPaymentTerms(editingDocument.paymentTerms || 'Tempo 14 Hari via Transfer Bank');
    setItems(
      editingDocument.items.length > 0
        ? editingDocument.items
        : [{ id: 'item-1', name: '', description: '', qty: 1, unit: 'Unit', unitPrice: 0, totalPrice: 0 }]
    );
    setHasPpn(editingDocument.hasPpn);
    setPpnPercent(editingDocument.ppnPercent || 11);
    setDiscountType(editingDocument.discountType || 'nominal');
    setDiscountValue(editingDocument.discountValue || 0);
    setHasPph(editingDocument.hasPph);
    setPphType(editingDocument.pphType || 'pph23');
    setPphPercent(editingDocument.pphPercent || 2);
    setUseBarcodeSignature(editingDocument.useBarcodeSignature);
    if (editingDocument.customBarcodeUrl) {
      if (editingDocument.customBarcodeUrl === company.signatureBarcodeUrl) {
        setBarcodeMode('company');
      } else {
        setBarcodeMode('upload');
        setCustomUploadedBarcode(editingDocument.customBarcodeUrl);
      }
    } else {
      setBarcodeMode('qr');
    }
  }, [editingDocument, company.signatureBarcodeUrl, user.divisionCode]);

  // Populate form when prefillCalcData is passed from QuickCount
  useEffect(() => {
    if (!prefillCalcData || editingDocument) return;
    setDocType('INV');
    setSubject(prefillCalcData.label || 'Tagihan Pengadaan Barang / Jasa');
    setItems([
      {
        id: `qc-item-${Date.now()}`,
        name: prefillCalcData.label || 'Pengadaan Barang / Jasa (QuickCount)',
        description: `DPP Bersih: ${formatRupiah(prefillCalcData.dpp)}`,
        qty: 1,
        unit: 'Paket',
        unitPrice: prefillCalcData.gross,
        totalPrice: prefillCalcData.gross,
      },
    ]);
    setDiscountType(prefillCalcData.discountType);
    setDiscountValue(prefillCalcData.discountValue);
    setHasPpn(prefillCalcData.hasPpn);
    setPpnPercent(prefillCalcData.ppnPercent || 11);
    setHasPph(prefillCalcData.hasPph);
    if (prefillCalcData.pphType) setPphType(prefillCalcData.pphType);
    if (prefillCalcData.pphPercent !== undefined) setPphPercent(prefillCalcData.pphPercent);
  }, [prefillCalcData, editingDocument]);

  // Auto-fill sequence and number when docType or date changes (skipped in edit mode)
  useEffect(() => {
    if (editingDocument) return;
    const d = new Date(docDate);
    const seq = StorageService.getNextSequence(docType, d.getFullYear());
    setSequenceNumber(seq);
  }, [docType, docDate, editingDocument]);

  // Update form fields when chainedSourceDoc is provided
  useEffect(() => {
    if (chainedSourceDoc) {
      if (chainedSourceDoc.docType === 'DO' && docType === 'INV') {
        // DO -> INV workflow
        setRecipientName(chainedSourceDoc.recipientName);
        setRecipientCompany(chainedSourceDoc.recipientCompany || '');
        setRecipientAddress(chainedSourceDoc.recipientAddress);
        setRecipientPhone(chainedSourceDoc.recipientPhone || '');
        setRecipientEmail(chainedSourceDoc.recipientEmail || '');
        setRecipientNpwp(chainedSourceDoc.recipientNpwp || '');
        setSubject(`Tagihan Faktur (Ref: DO ${chainedSourceDoc.docNumber})`);
        setReferenceNo(chainedSourceDoc.docNumber);

        // Copy items but retain pricing
        setItems(
          chainedSourceDoc.items.map((it, idx) => ({
            id: `item-${Date.now()}-${idx}`,
            name: it.name,
            description: it.description || '',
            qty: it.qty,
            unit: it.unit || 'Unit',
            unitPrice: it.unitPrice || 0,
            totalPrice: it.qty * (it.unitPrice || 0),
          }))
        );
      } else if (chainedSourceDoc.docType === 'INV' && docType === 'KW') {
        // INV -> KW workflow
        setRecipientName(chainedSourceDoc.recipientName);
        setRecipientCompany(chainedSourceDoc.recipientCompany || '');
        setRecipientAddress(chainedSourceDoc.recipientAddress);
        setRecipientPhone(chainedSourceDoc.recipientPhone || '');
        setRecipientEmail(chainedSourceDoc.recipientEmail || '');
        setSubject(`Kwitansi Pembayaran Pelunasan Invoice ${chainedSourceDoc.docNumber}`);
        setReferenceNo(chainedSourceDoc.docNumber);

        // Single consolidated item or exact invoice total item
        setItems([
          {
            id: `kw-item-1`,
            name: `Pembayaran Pelunasan ${chainedSourceDoc.docNumber} - ${chainedSourceDoc.subject || 'Pengadaan Barang/Jasa'}`,
            description: `Ref Faktur: ${chainedSourceDoc.docNumber}`,
            qty: 1,
            unit: 'Paket',
            unitPrice: chainedSourceDoc.grandTotal,
            totalPrice: chainedSourceDoc.grandTotal,
          },
        ]);
        setHasPpn(false); // KW represents total net cash receipt
      }
    }
  }, [chainedSourceDoc, docType]);

  // Sync Customer select
  const handleCustomerChange = (customerId: string) => {
    setSelectedCustomerId(customerId);
    if (!customerId) return;
    const cust = customers.find((c) => c.id === customerId);
    if (cust) {
      setRecipientName(cust.name);
      setRecipientCompany(cust.companyName || cust.name);
      setRecipientAddress(docType === 'DO' ? (cust.deliveryAddress || cust.address) : cust.address);
      setRecipientPhone(cust.phone);
      setRecipientEmail(cust.email);
      setRecipientNpwp(cust.npwp || '');
    }
  };

  // Sync Vendor select (for PO)
  const handleVendorChange = (vendorId: string) => {
    setSelectedVendorId(vendorId);
    if (!vendorId) return;
    const vend = vendors.find((v) => v.id === vendorId);
    if (vend) {
      setRecipientName(vend.name);
      setRecipientCompany(vend.companyName || vend.name);
      setRecipientAddress(vend.address);
      setRecipientPhone(vend.phone);
    }
  };

  // Item row operations
  const handleAddItem = () => {
    setItems([
      ...items,
      {
        id: `item-${Date.now()}-${Math.random()}`,
        name: '',
        description: '',
        qty: 1,
        unit: 'Unit',
        unitPrice: 0,
        totalPrice: 0,
      },
    ]);
  };

  const handleRemoveItem = (id: string) => {
    if (items.length <= 1) return;
    setItems(items.filter((it) => it.id !== id));
  };

  const handleItemChange = (id: string, field: keyof LineItem, value: any) => {
    setItems(
      items.map((it) => {
        if (it.id !== id) return it;
        const updated = { ...it, [field]: value };
        if (field === 'qty' || field === 'unitPrice') {
          const qty = field === 'qty' ? Number(value) : it.qty;
          const price = field === 'unitPrice' ? Number(value) : it.unitPrice;
          updated.totalPrice = Math.round((qty || 0) * (price || 0));
        }
        return updated;
      })
    );
  };

  // Real-time calculations
  const isPricedDoc = docType !== 'DO' && docType !== 'TT';
  const isTaxApplicable = isPricedDoc && docType !== 'KW'; // KW does not configure taxes/discounts
  const subtotal = isPricedDoc
    ? items.reduce((sum, it) => sum + (it.totalPrice || 0), 0)
    : 0;

  let discountTotal = 0;
  if (isTaxApplicable && discountValue > 0) {
    if (discountType === 'percent') {
      discountTotal = Math.round(subtotal * (discountValue / 100));
    } else {
      discountTotal = Math.min(subtotal, discountValue);
    }
  }

  const dpp = isTaxApplicable ? Math.max(0, subtotal - discountTotal) : subtotal;
  const ppnTotal = (isTaxApplicable && hasPpn) ? Math.round(dpp * (ppnPercent / 100)) : 0;
  const pphTotal = (isTaxApplicable && hasPph) ? Math.round(dpp * (pphPercent / 100)) : 0;
  const grandTotal = docType === 'KW' ? subtotal : (isPricedDoc ? Math.max(0, dpp + ppnTotal - pphTotal) : 0);
  const terbilangText = terbilangId(grandTotal);

  // Generate official dynamic number
  const autoGenerated = generateDocNumber(
    sequenceNumber,
    divisionCode,
    docType,
    new Date(docDate)
  );
  const finalDocNumber = isManualNumberOverride && customDocNumber.trim()
    ? customDocNumber.trim()
    : autoGenerated.docNumber;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!recipientName.trim()) {
      alert('Mohon isi nama pihak penerima / customer.');
      return;
    }

    if (items.some((it) => !it.name.trim())) {
      alert('Mohon isi nama / deskripsi barang untuk semua baris item.');
      return;
    }

    // Determine custom barcode url based on mode
    let resolvedBarcodeUrl: string | undefined = undefined;
    if (useBarcodeSignature) {
      if (barcodeMode === 'upload' && customUploadedBarcode) {
        resolvedBarcodeUrl = customUploadedBarcode;
      } else if (barcodeMode === 'company' && company.signatureBarcodeUrl) {
        resolvedBarcodeUrl = company.signatureBarcodeUrl;
      }
    }

    const newDoc: QuickDocument = {
      id: editingDocument?.id || `doc-${Date.now()}`,
      docNumber: finalDocNumber,
      docType,
      docSequence: sequenceNumber,
      divisionCode,
      monthRoman: autoGenerated.monthRoman,
      monthCode: autoGenerated.monthCode,
      year: autoGenerated.year,
      createdAt: new Date(docDate).toISOString(),
      // SPH tidak memiliki jatuh tempo, hanya INV yang memiliki jatuh tempo
      dueDate: docType === 'INV' ? new Date(dueDate).toISOString() : undefined,
      sourceDocId: editingDocument?.sourceDocId ?? chainedSourceDoc?.id,
      sourceDocNumber: editingDocument?.sourceDocNumber ?? chainedSourceDoc?.docNumber,
      sourceDocType: editingDocument?.sourceDocType ?? chainedSourceDoc?.docType,
      company,
      recipientType: docType === 'PO' ? 'vendor' : 'customer',
      customer: customers.find((c) => c.id === selectedCustomerId) || editingDocument?.customer,
      vendor: vendors.find((v) => v.id === selectedVendorId) || editingDocument?.vendor,
      recipientName,
      recipientCompany: recipientCompany || recipientName,
      recipientAddress,
      recipientPhone,
      recipientEmail,
      recipientNpwp,
      subject: subject.trim() || `${docType} - Pengadaan Barang & Jasa`,
      referenceNo,
      notes,
      paymentTerms: isPricedDoc ? paymentTerms : undefined,
      items,
      subtotal,
      discountType,
      discountValue: isTaxApplicable ? discountValue : 0,
      discountTotal: isTaxApplicable ? discountTotal : 0,
      dpp,
      hasPpn: isTaxApplicable && hasPpn,
      ppnPercent,
      ppnTotal: isTaxApplicable ? ppnTotal : 0,
      hasPph: isTaxApplicable && hasPph,
      pphType: isTaxApplicable ? pphType : undefined,
      pphPercent: isTaxApplicable ? pphPercent : undefined,
      pphTotal: isTaxApplicable ? pphTotal : 0,
      grandTotal,
      terbilang: terbilangText,
      terbilangEn: terbilangEn(grandTotal),
      useBarcodeSignature,
      customBarcodeUrl: resolvedBarcodeUrl,
      verificationHash:
        editingDocument?.verificationHash || `QD-${docType}-${Date.now().toString(36).toUpperCase()}`,
      status: editingDocument?.status || 'published',
      createdBy: editingDocument?.createdBy || user.username,
      createdByName: editingDocument?.createdByName || user.name,
      createdByRole: editingDocument?.createdByRole || user.role,
      isOverridden: isManualNumberOverride,
      overrideReason: isManualNumberOverride ? 'Nomor disesuaikan secara manual' : undefined,
    };

    onSaveDocument(newDoc);
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6 pb-12 animate-in fade-in duration-300">
      {/* Top Header & Chained Workflow Badge */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 bg-white p-6 rounded-3xl border border-slate-200/80 shadow-soft">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full bg-pink-100 text-pink-700 text-xs font-bold">
              Pembuatan Dokumen Instan
            </span>
            <span className="text-xs text-slate-400 font-mono">Format: [Urutan]/[Sandi]/[Jenis]/[Romawi]/[Tahun]</span>
          </div>
          <h1 className="text-2xl font-black text-slate-900 mt-1">
            {editingDocument ? `Edit Dokumen: ${editingDocument.docNumber}` : `Buat Dokumen: ${docType}`}
          </h1>
        </div>

        {/* Chained / Edit / QuickCount Status Indicator */}
        <div className="flex flex-wrap items-center gap-2">
          {editingDocument ? (
            <div className="flex items-center gap-2 bg-amber-50 border border-amber-200 px-3 py-1.5 rounded-2xl text-xs text-amber-800">
              <Edit3 className="w-3.5 h-3.5 text-amber-600" />
              <span>Mode Edit Dokumen</span>
              {onCancelEdit && (
                <button
                  type="button"
                  onClick={onCancelEdit}
                  className="ml-1 px-2 py-0.5 rounded-lg bg-white border border-amber-300 text-amber-900 font-bold hover:bg-amber-100"
                >
                  Batal Edit
                </button>
              )}
            </div>
          ) : prefillCalcData ? (
            <div className="flex items-center gap-2 bg-blue-50 border border-blue-200 px-3 py-1.5 rounded-2xl text-xs text-blue-800">
              <Calculator className="w-3.5 h-3.5 text-blue-600" />
              <span>Nominal ditarik dari QuickCount</span>
              {onClearPrefillCalc && (
                <button
                  type="button"
                  onClick={onClearPrefillCalc}
                  className="ml-1 text-blue-500 hover:text-blue-800 font-bold"
                >
                  ✕
                </button>
              )}
            </div>
          ) : chainedSourceDoc ? (
            <div className="flex items-center gap-2 bg-pink-50 border border-pink-200 px-3 py-1.5 rounded-2xl text-xs text-pink-700">
              <Sparkles className="w-4 h-4 text-pink-600 animate-spin" />
              <span>
                Tarik Data dari <strong>{chainedSourceDoc.docNumber}</strong>
              </span>
              {onClearChainedSource && (
                <button
                  type="button"
                  onClick={onClearChainedSource}
                  className="ml-1 text-pink-400 hover:text-pink-700 font-bold"
                  title="Batalkan integrasi data"
                >
                  ✕
                </button>
              )}
            </div>
          ) : (
            <button
              type="button"
              onClick={onOpenChainedModal}
              className="flex items-center gap-2 px-4 py-2 rounded-2xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs shadow-md transition-all"
            >
              <Layers className="w-3.5 h-3.5 text-pink-400" />
              <span>Tarik Data dari DO / INV</span>
            </button>
          )}
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Step 1: Document Type Tabs */}
        <div className="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-soft">
          <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-3">
            Pilih Jenis Dokumen:
          </label>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-2.5">
            {[
              { type: 'SPH' as DocumentType, label: 'SPH (Penawaran)' },
              { type: 'PO' as DocumentType, label: 'PO (Pesanan)' },
              { type: 'DO' as DocumentType, label: 'DO (Surat Jalan)' },
              { type: 'INV' as DocumentType, label: 'INV (Invoice)' },
              { type: 'KW' as DocumentType, label: 'KW (Kwitansi)' },
              { type: 'TT' as DocumentType, label: 'Tanda Terima' },
            ].map((tab) => (
              <button
                type="button"
                key={tab.type}
                onClick={() => {
                  setDocType(tab.type);
                  if (chainedSourceDoc) {
                    const isValidChain =
                      (chainedSourceDoc.docType === 'DO' && tab.type === 'INV') ||
                      (chainedSourceDoc.docType === 'INV' && tab.type === 'KW');
                    if (!isValidChain) {
                      onClearChainedSource?.();
                    }
                  }
                }}
                className={`py-3 px-3 rounded-2xl font-extrabold text-xs transition-all ${docType === tab.type
                  ? 'bg-slate-900 text-white shadow-md scale-[1.02]'
                  : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                  }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Step 2: Document Numbering & Dates */}
        <div className="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-soft space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div className="flex items-center gap-2">
              <FileText className="w-4 h-4 text-pink-600" />
              <h2 className="text-sm font-extrabold text-slate-900">
                Penomoran Dokumen & Tanggal
              </h2>
            </div>

            {/* Admin Override Toggle */}
            {user.role === 'admin' && (
              <button
                type="button"
                onClick={() => {
                  setIsManualNumberOverride(!isManualNumberOverride);
                  if (!customDocNumber) setCustomDocNumber(autoGenerated.docNumber);
                }}
                className={`flex items-center gap-1.5 px-3 py-1 rounded-xl text-xs font-bold transition-all ${isManualNumberOverride
                  ? 'bg-amber-100 text-amber-900 border border-amber-300'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
              >
                <Edit3 className="w-3 h-3" />
                <span>{isManualNumberOverride ? 'Override Manual Aktif' : 'Manual Override (Admin)'}</span>
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            {/* Sequence */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                No. Urutan
              </label>
              <input
                type="number"
                min="1"
                value={sequenceNumber}
                onChange={(e) => setSequenceNumber(parseInt(e.target.value, 10) || 1)}
                className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-3.5 py-2.5 text-xs font-mono font-bold text-slate-800 focus:bg-white focus:border-pink-500 focus:ring-2 focus:ring-pink-100 outline-none"
              />
            </div>

            {/* Sandi / Division Code (Locked for non-admin) */}
            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="text-xs font-semibold text-slate-700">
                  Sandi / Divisi
                </label>
                {user.role !== 'admin' && (
                  <span className="text-[9.5px] font-bold text-amber-700 flex items-center gap-0.5 bg-amber-50 px-1.5 py-0.2 rounded border border-amber-200">
                    <Lock className="w-2.5 h-2.5" /> Terkunci
                  </span>
                )}
              </div>
              <input
                type="text"
                disabled={user.role !== 'admin'}
                value={divisionCode}
                onChange={(e) => setDivisionCode(e.target.value.toUpperCase())}
                placeholder="APR / MKT / LOG"
                className={`w-full border rounded-2xl px-3.5 py-2.5 text-xs font-mono font-bold outline-none transition-all ${user.role === 'admin'
                  ? 'bg-slate-50 border-slate-200 text-slate-800 focus:bg-white focus:border-pink-500 focus:ring-2 focus:ring-pink-100'
                  : 'bg-slate-100 border-slate-200 text-slate-500 cursor-not-allowed'
                  }`}
              />
            </div>

            {/* Generated Official Number Display */}
            <div className="md:col-span-2">
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Nomor Surat Otomatis
              </label>
              {isManualNumberOverride ? (
                <input
                  type="text"
                  value={customDocNumber}
                  onChange={(e) => setCustomDocNumber(e.target.value)}
                  placeholder="Contoh: 071/APR/DO/VIII/2026"
                  className="w-full bg-amber-50 border border-amber-300 rounded-2xl px-3.5 py-2.5 text-xs font-mono font-bold text-amber-900 focus:bg-white focus:ring-2 focus:ring-amber-200 outline-none"
                />
              ) : (
                <div className="bg-slate-100/90 border border-slate-200 rounded-2xl px-3.5 py-2.5 text-xs font-mono font-bold text-pink-600 flex items-center justify-between">
                  <span>{finalDocNumber}</span>
                  <span className="text-[10px] text-slate-400 font-sans">Otomatis Terbit</span>
                </div>
              )}
            </div>

            {/* Date Picker */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Tanggal Dokumen
              </label>
              <input
                type="date"
                value={docDate}
                onChange={(e) => setDocDate(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-3.5 py-2.5 text-xs text-slate-800 focus:bg-white focus:border-pink-500 focus:ring-2 focus:ring-pink-100 outline-none"
              />
            </div>

            {/* Due Date (Khusus Dokumen Invoice) */}
            {docType === 'INV' && (
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Jatuh Tempo (Due Date)
                </label>
                <input
                  type="date"
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-3.5 py-2.5 text-xs text-slate-800 focus:bg-white focus:border-pink-500 focus:ring-2 focus:ring-pink-100 outline-none"
                />
              </div>
            )}

            {/* Subject */}
            <div className={docType === 'INV' ? 'md:col-span-2' : 'md:col-span-3'}>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Perihal / Subjek Dokumen
              </label>
              <input
                type="text"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder="Contoh: Pengiriman Perangkat Jaringan & Server Modul"
                className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-3.5 py-2.5 text-xs text-slate-800 focus:bg-white focus:border-pink-500 focus:ring-2 focus:ring-pink-100 outline-none"
              />
            </div>
          </div>
        </div>

        {/* Step 3: Recipient Information */}
        <div className="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-soft space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div className="flex items-center gap-2">
              <User className="w-4 h-4 text-pink-600" />
              <h2 className="text-sm font-extrabold text-slate-900">
                Pihak Penerima / Klien
              </h2>
            </div>

            {/* Quick Autocomplete dropdown */}
            <div className="w-64">
              {docType === 'PO' ? (
                <select
                  value={selectedVendorId}
                  onChange={(e) => handleVendorChange(e.target.value)}
                  className="w-full bg-slate-100 border border-slate-200 rounded-xl px-2.5 py-1.5 text-xs font-medium text-slate-700 outline-none"
                >
                  <option value="">Pilih dari Master Vendor...</option>
                  {vendors.map((v) => (
                    <option key={v.id} value={v.id}>
                      {v.name}
                    </option>
                  ))}
                </select>
              ) : (
                <select
                  value={selectedCustomerId}
                  onChange={(e) => handleCustomerChange(e.target.value)}
                  className="w-full bg-slate-100 border border-slate-200 rounded-xl px-2.5 py-1.5 text-xs font-medium text-slate-700 outline-none"
                >
                  <option value="">Pilih dari Master Customer...</option>
                  {customers.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Nama Customer / Instansi <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                required
                value={recipientName}
                onChange={(e) => setRecipientName(e.target.value)}
                placeholder="Nama PT / Instansi / Toko"
                className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-3.5 py-2.5 text-xs font-bold text-slate-800 focus:bg-white focus:border-pink-500 focus:ring-2 focus:ring-pink-100 outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                NPWP Customer (Opsional)
              </label>
              <input
                type="text"
                value={recipientNpwp}
                onChange={(e) => setRecipientNpwp(e.target.value)}
                placeholder="00.000.000.0-000.000"
                className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-3.5 py-2.5 text-xs font-mono text-slate-800 focus:bg-white focus:border-pink-500 focus:ring-2 focus:ring-pink-100 outline-none"
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Alamat Lengkap / Alamat Pengiriman
              </label>
              <textarea
                rows={2}
                value={recipientAddress}
                onChange={(e) => setRecipientAddress(e.target.value)}
                placeholder="Jl. ..., Gedung ..., Kota ..."
                className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-3.5 py-2.5 text-xs text-slate-800 focus:bg-white focus:border-pink-500 focus:ring-2 focus:ring-pink-100 outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Kontak PIC / Telepon
              </label>
              <input
                type="text"
                value={recipientPhone}
                onChange={(e) => setRecipientPhone(e.target.value)}
                placeholder="0812-xxxx-xxxx"
                className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-3.5 py-2.5 text-xs text-slate-800 focus:bg-white focus:border-pink-500 focus:ring-2 focus:ring-pink-100 outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Email
              </label>
              <input
                type="email"
                value={recipientEmail}
                onChange={(e) => setRecipientEmail(e.target.value)}
                placeholder="kontak@perusahaan.com"
                className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-3.5 py-2.5 text-xs text-slate-800 focus:bg-white focus:border-pink-500 focus:ring-2 focus:ring-pink-100 outline-none"
              />
            </div>
          </div>
        </div>

        {/* Step 4: Line Items Table */}
        <div className="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-soft space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <h2 className="text-sm font-extrabold text-slate-900">
              Daftar Barang / Jasa (Line Items)
            </h2>
            <button
              type="button"
              onClick={handleAddItem}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-pink-50 hover:bg-pink-100 text-pink-700 text-xs font-bold transition-all"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Tambah Baris</span>
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 text-slate-400 font-bold uppercase tracking-wider text-[10px]">
                  <th className="pb-2 px-2 w-10">No</th>
                  <th className="pb-2 px-2 min-w-[220px]">Deskripsi Barang / Jasa</th>
                  <th className="pb-2 px-2 w-20">Qty</th>
                  <th className="pb-2 px-2 w-24">Satuan</th>
                  {isPricedDoc && (
                    <>
                      <th className="pb-2 px-2 w-36 text-right">Harga Satuan (Rp)</th>
                      <th className="pb-2 px-2 w-36 text-right">Total (Rp)</th>
                    </>
                  )}
                  <th className="pb-2 px-2 w-12 text-center">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {items.map((item, index) => (
                  <tr key={item.id} className="hover:bg-slate-50/50">
                    <td className="py-2.5 px-2 font-mono text-slate-400">{index + 1}</td>
                    <td className="py-2.5 px-2 space-y-1">
                      <input
                        type="text"
                        required
                        value={item.name}
                        onChange={(e) => handleItemChange(item.id, 'name', e.target.value)}
                        placeholder="Nama barang / spesifikasi..."
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl px-2.5 py-1.5 text-xs font-semibold text-slate-800 focus:bg-white focus:border-pink-500 outline-none"
                      />
                      <input
                        type="text"
                        value={item.description || ''}
                        onChange={(e) => handleItemChange(item.id, 'description', e.target.value)}
                        placeholder="Keterangan tambahan (opsional)..."
                        className="w-full bg-transparent border-b border-slate-200 px-2 py-0.5 text-[11px] text-slate-500 focus:border-pink-400 outline-none"
                      />
                    </td>
                    <td className="py-2.5 px-2">
                      <input
                        type="number"
                        min="1"
                        required
                        value={item.qty}
                        onChange={(e) => handleItemChange(item.id, 'qty', parseInt(e.target.value, 10) || 1)}
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl px-2 py-1.5 text-xs text-center font-mono font-bold text-slate-800 focus:bg-white outline-none"
                      />
                    </td>
                    <td className="py-2.5 px-2">
                      <input
                        type="text"
                        value={item.unit}
                        onChange={(e) => handleItemChange(item.id, 'unit', e.target.value)}
                        placeholder="Unit/Pcs"
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl px-2 py-1.5 text-xs text-center text-slate-700 focus:bg-white outline-none"
                      />
                    </td>
                    {isPricedDoc && (
                      <>
                        <td className="py-2.5 px-2">
                          <input
                            type="number"
                            min="0"
                            step="1000"
                            value={item.unitPrice}
                            onChange={(e) => handleItemChange(item.id, 'unitPrice', parseFloat(e.target.value) || 0)}
                            className="w-full bg-slate-50 border border-slate-200 rounded-xl px-2.5 py-1.5 text-xs text-right font-mono font-bold text-slate-800 focus:bg-white outline-none"
                          />
                        </td>
                        <td className="py-2.5 px-2 text-right font-mono font-bold text-slate-900">
                          {formatRupiah(item.totalPrice)}
                        </td>
                      </>
                    )}
                    <td className="py-2.5 px-2 text-center">
                      <button
                        type="button"
                        onClick={() => handleRemoveItem(item.id)}
                        disabled={items.length <= 1}
                        className="p-1.5 text-slate-300 hover:text-red-500 disabled:opacity-30 transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Step 5: Tax, Discounts & Financial Breakdown (for priced docs) */}
        {isPricedDoc && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Options Toggles */}
            <div className="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-soft space-y-4">
              <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                {docType === 'KW' ? 'Pengaturan Kwitansi' : 'Pengaturan Pajak & Diskon'}
              </h3>

              {docType === 'KW' && (
                <div className="p-3.5 rounded-2xl bg-purple-50/70 border border-purple-200/80 text-xs text-purple-900">
                  Kwitansi merepresentasikan bukti pelunasan total nominal bersih tanpa rincian potongan pajak terpisah.
                </div>
              )}

              {/* Tax & Discount controls ONLY for non-Kwitansi priced docs */}
              {docType !== 'KW' && (
                <>
                  {/* PPN 11% Toggle */}
                  <div className="flex items-center justify-between p-3.5 rounded-2xl bg-slate-50 border border-slate-200/80">
                    <div>
                      <p className="text-xs font-extrabold text-slate-900">Pengenaan PPN (11%)</p>
                      <p className="text-[10px] text-slate-500">Hitung PPN 11% dari Dasar Pengenaan Pajak (DPP)</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setHasPpn(!hasPpn)}
                      className={`w-12 h-6 flex items-center rounded-full p-1 transition-colors duration-200 ease-in-out ${hasPpn ? 'bg-pink-600 justify-end' : 'bg-slate-300 justify-start'
                        }`}
                    >
                      <div className="bg-white w-4 h-4 rounded-full shadow-md" />
                    </button>
                  </div>

                  {/* Discount Input */}
                  <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-2">
                    <div className="flex items-center justify-between">
                      <p className="text-xs font-extrabold text-slate-900">Potongan / Diskon</p>
                      <div className="flex items-center gap-1 bg-slate-200 p-0.5 rounded-lg text-[10px]">
                        <button
                          type="button"
                          onClick={() => setDiscountType('nominal')}
                          className={`px-2 py-0.5 rounded-md font-bold ${discountType === 'nominal' ? 'bg-white shadow text-slate-900' : 'text-slate-600'}`}
                        >
                          Rp
                        </button>
                        <button
                          type="button"
                          onClick={() => setDiscountType('percent')}
                          className={`px-2 py-0.5 rounded-md font-bold ${discountType === 'percent' ? 'bg-white shadow text-slate-900' : 'text-slate-600'}`}
                        >
                          %
                        </button>
                      </div>
                    </div>
                    <input
                      type="number"
                      min="0"
                      value={discountValue}
                      onChange={(e) => setDiscountValue(parseFloat(e.target.value) || 0)}
                      placeholder={discountType === 'nominal' ? 'Contoh: 500000' : 'Contoh: 5%'}
                      className="w-full bg-white border border-slate-200 rounded-xl px-3 py-1.5 text-xs font-mono font-bold text-slate-800 outline-none"
                    />
                  </div>

                  {/* PPh Optional Toggle with PPh 22 1.5% */}
                  <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-2">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-xs font-extrabold text-slate-900">Potongan PPh (Pasal 22/23/21)</p>
                        <p className="text-[10px] text-slate-500">Pajak Penghasilan withholding</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => setHasPph(!hasPph)}
                        className={`w-12 h-6 flex items-center rounded-full p-1 transition-colors duration-200 ease-in-out ${hasPph ? 'bg-pink-600 justify-end' : 'bg-slate-300 justify-start'
                          }`}
                      >
                        <div className="bg-white w-4 h-4 rounded-full shadow-md" />
                      </button>
                    </div>
                    {hasPph && (
                      <div className="flex items-center gap-2 pt-1">
                        <select
                          value={pphType}
                          onChange={(e: any) => {
                            setPphType(e.target.value);
                            if (e.target.value === 'pph22') setPphPercent(1.5);
                            if (e.target.value === 'pph23') setPphPercent(2);
                            if (e.target.value === 'pph21') setPphPercent(2.5);
                            if (e.target.value === 'pphFinal') setPphPercent(0.5);
                          }}
                          className="bg-white border border-slate-200 rounded-xl px-2.5 py-1 text-xs text-slate-700 outline-none font-semibold"
                        >
                          <option value="pph22">PPh 22 Pengadaan Barang / BUMN (1.5%)</option>
                          <option value="pph23">PPh 23 Jasa / Sewa (2%)</option>
                          <option value="pph21">PPh 21 Perorangan (2.5%)</option>
                          <option value="pphFinal">PPh Final UMKM (0.5%)</option>
                        </select>
                      </div>
                    )}
                  </div>
                </>
              )}
            </div>

            {/* Calculations Summary Card */}
            <div className="bg-slate-900 text-white p-6 rounded-3xl shadow-soft flex flex-col justify-between space-y-4">
              <div>
                <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-4">
                  {docType === 'KW' ? 'Ringkasan Pelunasan Kwitansi' : 'Ringkasan Kalkulasi Finansial'}
                </h3>

                <div className="space-y-2.5 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="text-slate-400">
                      {docType === 'KW' ? 'Total Nilai Kwitansi:' : 'Subtotal Kotor:'}
                    </span>
                    <span className="font-mono font-semibold">{formatRupiah(subtotal)}</span>
                  </div>

                  {docType !== 'KW' && discountTotal > 0 && (
                    <div className="flex items-center justify-between text-amber-300">
                      <span>Diskon ({discountType === 'percent' ? `${discountValue}%` : 'Nominal'}):</span>
                      <span className="font-mono font-semibold">-{formatRupiah(discountTotal)}</span>
                    </div>
                  )}

                  {docType !== 'KW' && (
                    <div className="flex items-center justify-between pt-2 border-t border-slate-800">
                      <span className="text-slate-400">Dasar Pengenaan Pajak (DPP):</span>
                      <span className="font-mono font-bold text-slate-200">{formatRupiah(dpp)}</span>
                    </div>
                  )}

                  {docType !== 'KW' && hasPpn && (
                    <div className="flex items-center justify-between text-emerald-400">
                      <span>PPN (11%):</span>
                      <span className="font-mono font-semibold">+{formatRupiah(ppnTotal)}</span>
                    </div>
                  )}

                  {docType !== 'KW' && hasPph && (
                    <div className="flex items-center justify-between text-rose-300">
                      <span>Potongan PPh ({pphPercent}%):</span>
                      <span className="font-mono font-semibold">-{formatRupiah(pphTotal)}</span>
                    </div>
                  )}
                </div>
              </div>

              <div className="pt-4 border-t border-slate-800 space-y-2">
                <div className="flex items-baseline justify-between">
                  <span className="text-xs font-bold text-slate-400">
                    {docType === 'KW' ? 'TOTAL DITERIMA:' : 'TOTAL AKHIR:'}
                  </span>
                  <span className="text-2xl font-black font-mono text-pink-400">
                    {formatRupiah(grandTotal)}
                  </span>
                </div>
                <div className="bg-slate-800/80 p-3 rounded-2xl text-[11px] text-slate-300 italic border border-slate-700/50">
                  <span className="font-bold text-slate-400 not-italic">Terbilang: </span>
                  "{terbilangText}"
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Barcode Signature Toggle & Mode (Available for ALL doc types including DO & TT) */}
        <div className="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-soft space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <QrCode className="w-4 h-4 text-pink-600" />
              <div>
                <p className="text-xs font-extrabold text-slate-900">Tanda Tangan Barcode / QR</p>
                <p className="text-[10px] text-slate-500">
                  Aktifkan QR Code digital resmi perusahaan, atau nonaktifkan untuk tanda tangan basah &amp; cap fisik
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setUseBarcodeSignature(!useBarcodeSignature)}
              className={`w-12 h-6 flex items-center rounded-full p-1 transition-colors duration-200 ease-in-out shrink-0 ${useBarcodeSignature ? 'bg-pink-600 justify-end' : 'bg-slate-300 justify-start'
                }`}
            >
              <div className="bg-white w-4 h-4 rounded-full shadow-md" />
            </button>
          </div>

          {useBarcodeSignature && (
            <div className="pt-3 border-t border-slate-100 space-y-2">
              <p className="text-[9.5px] font-bold text-slate-500 uppercase tracking-wider">
                Sumber Barcode / Gambar Digital:
              </p>
              <div className="grid grid-cols-3 gap-2 max-w-md">
                <button
                  type="button"
                  onClick={() => setBarcodeMode('qr')}
                  className={`py-2 px-3 rounded-xl text-[11px] font-bold transition-all ${barcodeMode === 'qr'
                    ? 'bg-slate-900 text-white shadow-sm'
                    : 'bg-slate-50 border border-slate-200 text-slate-600 hover:bg-slate-100'
                    }`}
                >
                  QR Dinamis
                </button>
                <button
                  type="button"
                  onClick={() => setBarcodeMode('company')}
                  className={`py-2 px-3 rounded-xl text-[11px] font-bold transition-all ${barcodeMode === 'company'
                    ? 'bg-slate-900 text-white shadow-sm'
                    : 'bg-slate-50 border border-slate-200 text-slate-600 hover:bg-slate-100'
                    }`}
                >
                  Profil Master
                </button>
                <button
                  type="button"
                  onClick={() => setBarcodeMode('upload')}
                  className={`py-2 px-3 rounded-xl text-[11px] font-bold transition-all ${barcodeMode === 'upload'
                    ? 'bg-pink-600 text-white shadow-sm'
                    : 'bg-slate-50 border border-slate-200 text-slate-600 hover:bg-slate-100'
                    }`}
                >
                  Upload Baru
                </button>
              </div>

              {barcodeMode === 'upload' && (
                <div className="pt-1.5 space-y-2 max-w-md">
                  {customUploadedBarcode ? (
                    <div className="flex items-center gap-3 p-2 bg-slate-50 rounded-xl border border-slate-200">
                      <img
                        src={customUploadedBarcode}
                        alt="External Barcode"
                        className="w-14 h-14 object-contain rounded-lg border border-slate-100"
                      />
                      <div className="flex-1">
                        <p className="text-[11px] font-bold text-slate-800">Barcode External Terunggah</p>
                        <p className="text-[9.5px] text-emerald-600 font-semibold">Siap Disisipkan ke Dokumen</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => setCustomUploadedBarcode('')}
                        className="px-2 py-1 rounded-lg bg-rose-50 text-rose-700 text-[10px] font-bold border border-rose-200 hover:bg-rose-100"
                      >
                        Ganti
                      </button>
                    </div>
                  ) : (
                    <label className="flex items-center justify-center gap-2 p-3 rounded-xl bg-slate-50 border-2 border-dashed border-slate-300 hover:border-pink-500 text-slate-700 hover:text-pink-600 text-xs font-bold cursor-pointer transition-all">
                      <Plus className="w-4 h-4 text-pink-600" />
                      <span>Pilih &amp; Unggah File Barcode Image External (.PNG/.JPG)</span>
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={async (e) => {
                          const file = e.target.files?.[0];
                          if (file) {
                            const compressed = await compressImageFile(file, {
                              maxWidth: 360,
                              maxHeight: 360,
                            });
                            setCustomUploadedBarcode(compressed);
                          }
                        }}
                      />
                    </label>
                  )}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Step 6: Notes & Payment Terms */}
        <div className="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-soft grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className={isPricedDoc ? '' : 'md:col-span-2'}>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Catatan Dokumen / Syarat & Ketentuan
            </label>
            {/* Formal Sentence Presets for Tanda Terima */}
            {docType === 'TT' && (
              <div className="mb-2 p-2.5 bg-amber-50/80 border border-amber-200 rounded-xl space-y-1">
                <p className="text-[10px] font-bold text-amber-900 uppercase tracking-wider">
                  Pilihan Kalimat Formal Tanda Terima (Klik untuk Menyisipkan):
                </p>
                <div className="flex flex-col gap-1">
                  {[
                    'Bersama ini telah diserahterimakan berkas / dokumen / barang resmi dalam kondisi baik, lengkap, dan sah.',
                    'Telah diterima berkas tagihan faktur/invoice asli beserta kuitansi dan dokumen penagihan lengkap.',
                    'Demikian tanda terima ini dibuat dan disepakati oleh kedua belah pihak sebagai bukti penyerahan yang sah.',
                  ].map((kalimat, kIdx) => (
                    <button
                      key={kIdx}
                      type="button"
                      onClick={() => setNotes((prev) => (prev ? `${prev}\n${kalimat}` : kalimat))}
                      className="text-left text-[10px] py-1 px-2 rounded-lg bg-white border border-amber-300 text-amber-950 hover:bg-amber-100 transition-colors"
                    >
                      + {kalimat}
                    </button>
                  ))}
                </div>
              </div>
            )}
            <textarea
              rows={docType === 'TT' ? 3 : 4}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Contoh: Barang diterima dalam kondisi baik. Pembayaran via transfer..."
              className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-3.5 py-2.5 text-xs text-slate-800 focus:bg-white focus:border-pink-500 focus:ring-2 focus:ring-pink-100 outline-none"
            />
          </div>

          {isPricedDoc && (
            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="block text-xs font-semibold text-slate-700">
                  Ketentuan Pembayaran (Term of Payment)
                </label>
              </div>

              {/* Presets: Cash Before Delivery, Cash On Delivery, Net 1 Day, Net 14 Day, Net 30 Day */}
              <div className="flex flex-wrap gap-1.5 mb-2">
                {[
                  { name: 'Cash Before Delivery', days: 0 },
                  { name: 'Cash On Delivery', days: 0 },
                  { name: 'Net 1 Day', days: 1 },
                  { name: 'Net 14 Day', days: 14 },
                  { name: 'Net 30 Day', days: 30 },
                ].map((preset) => (
                  <button
                    key={preset.name}
                    type="button"
                    onClick={() => {
                      let text = '';
                      const base = new Date(docDate);
                      if (preset.name === 'Cash Before Delivery') {
                        text = 'Cash Before Delivery (CBD) - Pembayaran Lunas Sebelum Pengiriman Barang';
                      } else if (preset.name === 'Cash On Delivery') {
                        text = 'Cash On Delivery (COD) - Pembayaran Tunai Saat Serah Terima Barang di Tempat';
                      } else {
                        text = `${preset.name} - Pembayaran Jatuh Tempo ${preset.days} Hari via Transfer Bank`;
                      }
                      setPaymentTerms(text);
                      base.setDate(base.getDate() + preset.days);
                      setDueDate(base.toISOString().split('T')[0]);
                    }}
                    className="py-1 px-2.5 rounded-xl bg-slate-100 hover:bg-pink-50 hover:text-pink-700 hover:border-pink-200 border border-slate-200 text-[10.5px] font-bold text-slate-700 transition-all"
                  >
                    {preset.name}
                  </button>
                ))}
              </div>

              <textarea
                rows={2}
                value={paymentTerms}
                onChange={(e) => setPaymentTerms(e.target.value)}
                placeholder="Pilih opsi di atas atau ketik rincian transfer bank..."
                className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-3.5 py-2 text-xs text-slate-800 focus:bg-white focus:border-pink-500 focus:ring-2 focus:ring-pink-100 outline-none"
              />
            </div>
          )}
        </div>

        {/* Submit Actions */}
        <div className="flex items-center justify-end gap-3 pt-4">
          {editingDocument && onCancelEdit && (
            <button
              type="button"
              onClick={onCancelEdit}
              className="px-6 py-3.5 rounded-2xl bg-slate-200 hover:bg-slate-300 text-slate-800 font-bold text-sm transition-all"
            >
              Batal
            </button>
          )}
          <button
            type="submit"
            className="flex items-center gap-2 px-8 py-3.5 rounded-2xl bg-gradient-to-r from-pink-600 to-rose-500 hover:from-pink-700 hover:to-rose-600 text-white font-extrabold text-sm shadow-xl shadow-pink-500/25 hover:shadow-pink-500/40 hover:scale-[1.01] active:scale-[0.98] transition-all"
          >
            <CheckCircle className="w-4 h-4" />
            <span>{editingDocument ? 'Simpan Perubahan Dokumen' : 'Terbitkan Dokumen & Tinjau'}</span>
          </button>
        </div>
      </form>
    </div>
  );
};
