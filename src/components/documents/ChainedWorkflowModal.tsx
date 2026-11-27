import React, { useState } from 'react';
import { Sparkles, ArrowRight, Truck, Receipt, CheckCircle, X, Search, FileText } from 'lucide-react';
import { QuickDocument, DocumentType } from '../../types';
import { formatRupiah } from '../../utils/terbilang';

interface ChainedWorkflowModalProps {
  isOpen: boolean;
  onClose: () => void;
  documents: QuickDocument[];
  onSelectChainedSource: (sourceDoc: QuickDocument, targetDocType: DocumentType) => void;
}

export const ChainedWorkflowModal: React.FC<ChainedWorkflowModalProps> = ({
  isOpen,
  onClose,
  documents,
  onSelectChainedSource,
}) => {
  const [selectedWorkflow, setSelectedWorkflow] = useState<'DO_TO_INV' | 'INV_TO_KW'>('DO_TO_INV');
  const [searchQuery, setSearchQuery] = useState('');

  if (!isOpen) return null;

  const filteredDocs = documents.filter((doc) => {
    if (doc.status === 'voided') return false;
    const isMatchingType =
      selectedWorkflow === 'DO_TO_INV' ? doc.docType === 'DO' : doc.docType === 'INV';
    if (!isMatchingType) return false;

    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return (
      doc.docNumber.toLowerCase().includes(q) ||
      doc.recipientName.toLowerCase().includes(q) ||
      (doc.recipientCompany && doc.recipientCompany.toLowerCase().includes(q))
    );
  });

  const handleChoose = (doc: QuickDocument) => {
    const targetType: DocumentType = selectedWorkflow === 'DO_TO_INV' ? 'INV' : 'KW';
    onSelectChainedSource(doc, targetType);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in">
      <div className="bg-white w-full max-w-2xl rounded-3xl shadow-2xl border border-slate-100 overflow-hidden flex flex-col max-h-[90vh]">
        {/* Modal Header */}
        <div className="p-6 bg-slate-900 text-white flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-pink-500 to-rose-400 flex items-center justify-center text-white shadow-lg">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-black tracking-tight">Alur Berantai (Chained Workflow)</h2>
              <p className="text-xs text-slate-400">Tarik data otomatis tanpa input ulang di lapangan</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Workflow Switcher Tabs */}
        <div className="p-6 border-b border-slate-100 bg-slate-50/50 space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <button
              onClick={() => setSelectedWorkflow('DO_TO_INV')}
              className={`p-4 rounded-2xl border text-left transition-all ${
                selectedWorkflow === 'DO_TO_INV'
                  ? 'bg-white border-pink-500 shadow-md ring-2 ring-pink-100'
                  : 'bg-white/60 border-slate-200 hover:bg-white'
              }`}
            >
              <div className="flex items-center gap-2 mb-1">
                <Truck className="w-4 h-4 text-emerald-600" />
                <ArrowRight className="w-3 h-3 text-slate-400" />
                <Receipt className="w-4 h-4 text-pink-600" />
              </div>
              <p className="font-extrabold text-xs text-slate-900">DO ➔ Invoice (INV)</p>
              <p className="text-[11px] text-slate-500">Tarik kuantitas & barang dari Surat Jalan ke Tagihan</p>
            </button>

            <button
              onClick={() => setSelectedWorkflow('INV_TO_KW')}
              className={`p-4 rounded-2xl border text-left transition-all ${
                selectedWorkflow === 'INV_TO_KW'
                  ? 'bg-white border-purple-500 shadow-md ring-2 ring-purple-100'
                  : 'bg-white/60 border-slate-200 hover:bg-white'
              }`}
            >
              <div className="flex items-center gap-2 mb-1">
                <Receipt className="w-4 h-4 text-pink-600" />
                <ArrowRight className="w-3 h-3 text-slate-400" />
                <CheckCircle className="w-4 h-4 text-purple-600" />
              </div>
              <p className="font-extrabold text-xs text-slate-900">Invoice (INV) ➔ Kwitansi (KW)</p>
              <p className="text-[11px] text-slate-500">Tarik total nominal & terbilang dari Faktur Tagihan</p>
            </button>
          </div>

          {/* Search Box */}
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={`Cari nomor ${selectedWorkflow === 'DO_TO_INV' ? 'DO' : 'Invoice'} atau nama customer...`}
              className="w-full bg-white border border-slate-200 rounded-2xl pl-10 pr-4 py-2.5 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-pink-200 focus:border-pink-500"
            />
          </div>
        </div>

        {/* Document Selection List */}
        <div className="p-6 overflow-y-auto flex-1 space-y-3">
          <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
            Pilih Dokumen Sumber Rujukan ({filteredDocs.length})
          </p>

          {filteredDocs.length === 0 ? (
            <div className="text-center py-10 text-slate-400 space-y-2">
              <FileText className="w-10 h-10 mx-auto opacity-30" />
              <p className="text-xs font-semibold">
                Tidak ada dokumen {selectedWorkflow === 'DO_TO_INV' ? 'DO' : 'Invoice'} yang tersedia.
              </p>
              <p className="text-[11px]">Silakan buat dokumen sumber terlebih dahulu.</p>
            </div>
          ) : (
            <div className="space-y-2.5">
              {filteredDocs.map((doc) => (
                <div
                  key={doc.id}
                  onClick={() => handleChoose(doc)}
                  className="p-4 rounded-2xl border border-slate-200 hover:border-pink-500 hover:bg-pink-50/40 cursor-pointer transition-all flex items-center justify-between group shadow-sm"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="px-2 py-0.5 rounded-lg bg-slate-900 text-white font-mono font-bold text-[10px]">
                        {doc.docType}
                      </span>
                      <span className="font-extrabold text-xs text-slate-900 font-mono">
                        {doc.docNumber}
                      </span>
                      <span className="text-[10px] text-slate-400">
                        • {new Date(doc.createdAt).toLocaleDateString('id-ID')}
                      </span>
                    </div>
                    <p className="text-xs font-bold text-slate-800">
                      {doc.recipientCompany || doc.recipientName}
                    </p>
                    <p className="text-[11px] text-slate-500 truncate max-w-md">
                      {doc.items.length} item • {doc.subject || 'Pengadaan barang/jasa'}
                    </p>
                  </div>

                  <div className="text-right">
                    {doc.grandTotal > 0 && (
                      <p className="font-mono font-black text-xs text-slate-900">
                        {formatRupiah(doc.grandTotal)}
                      </p>
                    )}
                    <span className="inline-flex items-center gap-1 text-[11px] font-extrabold text-pink-600 group-hover:translate-x-1 transition-transform mt-1">
                      Pilih & Tarik Data <ArrowRight className="w-3 h-3" />
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
