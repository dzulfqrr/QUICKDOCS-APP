import React from 'react';
import { ShieldCheck, CheckCircle2, Building2, Calendar, FileText, X } from 'lucide-react';
import { QuickDocument } from '../../types';
import { formatRupiah } from '../../utils/terbilang';

interface VerificationModalProps {
  isOpen: boolean;
  onClose: () => void;
  document: QuickDocument | null;
}

export const VerificationModal: React.FC<VerificationModalProps> = ({
  isOpen,
  onClose,
  document: doc,
}) => {
  if (!isOpen || !doc) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-md animate-in fade-in">
      <div className="bg-white w-full max-w-lg rounded-3xl shadow-2xl p-6 sm:p-8 space-y-6 border border-slate-100 relative">
        <button
          onClick={onClose}
          className="absolute top-5 right-5 p-2 rounded-full text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="text-center space-y-2">
          <div
            className={`w-16 h-16 rounded-3xl flex items-center justify-center mx-auto shadow-lg ${
              doc.status === 'voided'
                ? 'bg-rose-100 text-rose-600 shadow-rose-500/20'
                : 'bg-emerald-100 text-emerald-600 shadow-emerald-500/20'
            }`}
          >
            <ShieldCheck className="w-8 h-8" />
          </div>
          <span
            className={`inline-block px-3 py-1 text-xs font-black rounded-full ${
              doc.status === 'voided'
                ? 'bg-rose-100 text-rose-800'
                : 'bg-emerald-100 text-emerald-800'
            }`}
          >
            {doc.status === 'voided'
              ? 'DOKUMEN DIBATALKAN (VOID)'
              : 'DOKUMEN RESMI TERVERIFIKASI SAH'}
          </span>
          <h2 className="text-xl font-black text-slate-900 mt-1">
            Sertifikat Keabsahan Digital
          </h2>
          <p className="text-xs text-slate-500">
            {doc.status === 'voided'
              ? 'Perhatian: Dokumen ini telah dibatalkan oleh Administrator dan tidak lagi berlaku.'
              : 'Dokumen ini terdaftar secara resmi di sistem operasional QuickDocs.'}
          </p>
        </div>

        <div className="bg-slate-50 rounded-2xl p-4 border border-slate-200 space-y-2.5 text-xs">
          <div className="flex justify-between py-1 border-b border-slate-200/60">
            <span className="text-slate-500">Nomor Dokumen:</span>
            <span className="font-mono font-black text-slate-900">{doc.docNumber}</span>
          </div>

          <div className="flex justify-between py-1 border-b border-slate-200/60">
            <span className="text-slate-500">Jenis Dokumen:</span>
            <span className="font-bold text-pink-600">{doc.docType}</span>
          </div>

          <div className="flex justify-between py-1 border-b border-slate-200/60">
            <span className="text-slate-500">Penerbit:</span>
            <span className="font-bold text-slate-800">{doc.company.legalName}</span>
          </div>

          <div className="flex justify-between py-1 border-b border-slate-200/60">
            <span className="text-slate-500">Pihak Dituju:</span>
            <span className="font-bold text-slate-800">{doc.recipientCompany || doc.recipientName}</span>
          </div>

          <div className="flex justify-between py-1 border-b border-slate-200/60">
            <span className="text-slate-500">Tanggal Diterbitkan:</span>
            <span className="font-mono text-slate-700">
              {new Date(doc.createdAt).toLocaleString('id-ID')}
            </span>
          </div>

          {doc.grandTotal > 0 && (
            <div className="flex justify-between py-1 border-b border-slate-200/60">
              <span className="text-slate-500">Total Nominal:</span>
              <span className="font-mono font-bold text-emerald-700">{formatRupiah(doc.grandTotal)}</span>
            </div>
          )}

          <div className="flex justify-between py-1">
            <span className="text-slate-500">Hash Keabsahan:</span>
            <span className="font-mono text-[10px] text-slate-400 truncate max-w-[200px]">
              {doc.verificationHash}
            </span>
          </div>
        </div>

        <button
          onClick={onClose}
          className="w-full py-3 rounded-2xl bg-slate-900 text-white font-bold text-xs hover:bg-slate-800 transition-colors"
        >
          Tutup Verifikasi
        </button>
      </div>
    </div>
  );
};
