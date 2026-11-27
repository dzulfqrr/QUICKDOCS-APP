import React, { useState } from 'react';
import {
  History,
  Search,
  Eye,
  FileSpreadsheet,
  Trash2,
  Ban,
  FileText,
  Edit2,
  Edit3,
} from 'lucide-react';
import { QuickDocument, UserSession } from '../../types';
import { formatRupiah } from '../../utils/terbilang';
import { useLanguage } from '../../utils/i18n';

interface DocumentHistoryProps {
  documents: QuickDocument[];
  user: UserSession;
  onSelectDocument: (doc: QuickDocument) => void;
  onEditDocument?: (doc: QuickDocument) => void;
  onDeleteDocument: (id: string) => void;
  onUpdateDocument: (doc: QuickDocument) => void;
  onNavigateToCreate: () => void;
}

export const DocumentHistory: React.FC<DocumentHistoryProps> = ({
  documents,
  user,
  onSelectDocument,
  onEditDocument,
  onDeleteDocument,
  onUpdateDocument,
  onNavigateToCreate,
}) => {
  const { lang, t } = useLanguage();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedType, setSelectedType] = useState<string>('ALL');
  const [selectedStatus, setSelectedStatus] = useState<string>('ALL');
  const [editingNumberDocId, setEditingNumberDocId] = useState<string | null>(null);
  const [overrideNumberInput, setOverrideNumberInput] = useState<string>('');

  const filteredDocs = documents.filter((doc) => {
    if (selectedType !== 'ALL' && doc.docType !== selectedType) return false;
    if (selectedStatus !== 'ALL' && doc.status !== selectedStatus) return false;
    
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return (
      doc.docNumber.toLowerCase().includes(q) ||
      doc.recipientName.toLowerCase().includes(q) ||
      (doc.recipientCompany && doc.recipientCompany.toLowerCase().includes(q)) ||
      (doc.subject && doc.subject.toLowerCase().includes(q))
    );
  });

  const handleToggleVoid = (doc: QuickDocument) => {
    if (user.role !== 'admin') {
      alert('Hanya Administrator yang memiliki otorisasi untuk membatalkan (void) dokumen.');
      return;
    }
    const newStatus = doc.status === 'voided' ? 'published' : 'voided';
    const confirmMsg =
      newStatus === 'voided'
        ? `Apakah Anda yakin ingin membatalkan/VOID dokumen ${doc.docNumber}?`
        : `Aktifkan kembali dokumen ${doc.docNumber}?`;

    if (window.confirm(confirmMsg)) {
      onUpdateDocument({
        ...doc,
        status: newStatus,
      });
    }
  };

  const handleDownloadDocx = async (doc: QuickDocument) => {
    try {
      const { exportDocumentToDocx } = await import('../../utils/exportDocx');
      await exportDocumentToDocx(doc, lang);
    } catch (err) {
      console.error(err);
      alert('Gagal mengekspor DOCX.');
    }
  };

  const handleSaveNumberOverride = (doc: QuickDocument) => {
    if (!overrideNumberInput.trim()) return;
    onUpdateDocument({
      ...doc,
      docNumber: overrideNumberInput.trim(),
      isOverridden: true,
      overrideReason: 'Disesuaikan oleh Administrator',
    });
    setEditingNumberDocId(null);
  };

  return (
    <div className="space-y-6 pb-12 animate-in fade-in duration-300">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 bg-white p-6 rounded-3xl border border-slate-200/80 shadow-soft">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700 text-xs font-bold flex items-center gap-1">
              <History className="w-3 h-3 text-slate-500" /> Arsip & Log Dokumen
            </span>
          </div>
          <h1 className="text-2xl font-black text-slate-900 mt-1">
            {t('historyTitle')}
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            {t('historySub')}
          </p>
        </div>

        <button
          onClick={onNavigateToCreate}
          className="flex items-center gap-2 px-5 py-3 rounded-2xl bg-gradient-to-r from-pink-600 to-rose-600 hover:from-pink-700 hover:to-rose-700 text-white font-bold text-xs shadow-lg shadow-pink-500/25 transition-all"
        >
          <FileText className="w-4 h-4" />
          <span>{t('createNewDoc')}</span>
        </button>
      </div>

      {/* Filter & Search Toolbar */}
      <div className="bg-white p-5 rounded-3xl border border-slate-200/80 shadow-soft space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          {/* Search Input */}
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari nomor dokumen, nama instansi customer, perihal..."
              className="w-full bg-slate-50 border border-slate-200 rounded-2xl pl-10 pr-4 py-2.5 text-xs text-slate-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-pink-200 focus:border-pink-500"
            />
          </div>

          {/* Type Filter Pills */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 md:pb-0">
            {['ALL', 'SPH', 'PO', 'DO', 'INV', 'KW', 'TT'].map((t) => (
              <button
                key={t}
                onClick={() => setSelectedType(t)}
                className={`px-3 py-1.5 rounded-xl font-bold text-xs transition-all shrink-0 ${
                  selectedType === t
                    ? 'bg-slate-900 text-white shadow-sm'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {t === 'ALL' ? 'Semua' : t}
              </button>
            ))}
          </div>
        </div>

        {/* Status Filter */}
        <div className="flex items-center gap-2 pt-2 border-t border-slate-100 text-xs">
          <span className="text-slate-400 font-medium">Status:</span>
          {['ALL', 'published', 'settled', 'voided'].map((st) => (
            <button
              key={st}
              onClick={() => setSelectedStatus(st)}
              className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-colors ${
                selectedStatus === st
                  ? 'bg-pink-100 text-pink-700 font-bold'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              {st === 'ALL' ? 'Semua Status' : st}
            </button>
          ))}
        </div>
      </div>

      {/* Documents Table */}
      <div className="bg-white rounded-3xl border border-slate-200/80 shadow-soft overflow-hidden">
        {filteredDocs.length === 0 ? (
          <div className="text-center py-16 text-slate-400 space-y-2">
            <FileText className="w-12 h-12 mx-auto opacity-30" />
            <p className="text-sm font-semibold">Tidak ada dokumen yang sesuai dengan kriteria filter.</p>
            <p className="text-xs">Coba ubah kata kunci pencarian atau tipe dokumen.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-slate-400 font-bold uppercase tracking-wider text-[10px]">
                  <th className="py-3 px-4 w-12">Tipe</th>
                  <th className="py-3 px-4">Nomor Dokumen</th>
                  <th className="py-3 px-4">Pihak Penerima / Klien</th>
                  <th className="py-3 px-4">Tanggal</th>
                  <th className="py-3 px-4 text-right">Nilai Total</th>
                  <th className="py-3 px-4 text-center">Status</th>
                  <th className="py-3 px-4 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredDocs.map((doc) => {
                  const isVoided = doc.status === 'voided';
                  const isEditingThis = editingNumberDocId === doc.id;

                  return (
                    <tr
                      key={doc.id}
                      className={`group hover:bg-slate-50/80 transition-colors ${
                        isVoided ? 'bg-red-50/30 opacity-70' : ''
                      }`}
                    >
                      <td className="py-3.5 px-4">
                        <span
                          className={`px-2 py-0.5 rounded-md font-black text-[10px] ${
                            doc.docType === 'INV'
                              ? 'bg-pink-100 text-pink-800'
                              : doc.docType === 'DO'
                              ? 'bg-emerald-100 text-emerald-800'
                              : doc.docType === 'KW'
                              ? 'bg-purple-100 text-purple-800'
                              : 'bg-amber-100 text-amber-800'
                          }`}
                        >
                          {doc.docType}
                        </span>
                      </td>

                      <td className="py-3.5 px-4">
                        {isEditingThis ? (
                          <div className="flex items-center gap-1">
                            <input
                              type="text"
                              value={overrideNumberInput}
                              onChange={(e) => setOverrideNumberInput(e.target.value)}
                              className="bg-white border border-pink-500 rounded px-2 py-1 text-xs font-mono font-bold"
                            />
                            <button
                              onClick={() => handleSaveNumberOverride(doc)}
                              className="px-2 py-1 bg-pink-600 text-white rounded text-[10px] font-bold"
                            >
                              Simpan
                            </button>
                            <button
                              onClick={() => setEditingNumberDocId(null)}
                              className="px-1.5 py-1 text-slate-400 hover:text-slate-600 text-[10px]"
                            >
                              ✕
                            </button>
                          </div>
                        ) : (
                          <div className="flex items-center gap-1.5">
                            <span
                              className={`font-bold font-mono ${
                                isVoided ? 'line-through text-slate-400' : 'text-slate-900'
                              }`}
                            >
                              {doc.docNumber}
                            </span>
                            {user.role === 'admin' && (
                              <button
                                onClick={() => {
                                  setEditingNumberDocId(doc.id);
                                  setOverrideNumberInput(doc.docNumber);
                                }}
                                title="Admin Override Nomor Surat"
                                className="opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity text-slate-400 hover:text-pink-600 p-0.5"
                              >
                                <Edit2 className="w-3 h-3" />
                              </button>
                            )}
                          </div>
                        )}

                        {doc.sourceDocNumber && (
                          <p className="text-[10px] text-pink-600 font-medium mt-0.5">
                            Ref: {doc.sourceDocNumber}
                          </p>
                        )}
                      </td>

                      <td className="py-3.5 px-4">
                        <p className="font-bold text-slate-900">{doc.recipientCompany || doc.recipientName}</p>
                        <p className="text-[10px] text-slate-400 truncate max-w-xs">{doc.subject || '-'}</p>
                      </td>

                      <td className="py-3.5 px-4 font-mono text-slate-600">
                        {new Date(doc.createdAt).toLocaleDateString('id-ID', {
                          day: 'numeric',
                          month: 'short',
                          year: 'numeric',
                        })}
                      </td>

                      <td className="py-3.5 px-4 text-right font-mono font-bold text-slate-900">
                        {doc.grandTotal > 0 ? formatRupiah(doc.grandTotal) : '-'}
                      </td>

                      <td className="py-3.5 px-4 text-center">
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold capitalize ${
                            isVoided
                              ? 'bg-red-100 text-red-700'
                              : doc.status === 'settled'
                              ? 'bg-emerald-100 text-emerald-700'
                              : 'bg-blue-100 text-blue-700'
                          }`}
                        >
                          {doc.status}
                        </span>
                      </td>

                      <td className="py-3.5 px-4 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            onClick={() => onSelectDocument(doc)}
                            className="p-1.5 rounded-xl bg-slate-100 hover:bg-pink-50 hover:text-pink-600 text-slate-700 transition-colors"
                            title="Buka Dokumen"
                          >
                            <Eye className="w-3.5 h-3.5" />
                          </button>

                          {onEditDocument && !isVoided && (user.role === 'admin' || doc.createdBy === user.username) && (
                            <button
                              onClick={() => onEditDocument(doc)}
                              className="p-1.5 rounded-xl bg-slate-100 hover:bg-amber-50 hover:text-amber-700 text-slate-700 transition-colors"
                              title="Edit Isi Dokumen"
                            >
                              <Edit3 className="w-3.5 h-3.5" />
                            </button>
                          )}

                          <button
                            onClick={() => handleDownloadDocx(doc)}
                            className="p-1.5 rounded-xl bg-slate-100 hover:bg-blue-50 hover:text-blue-600 text-slate-700 transition-colors"
                            title="Unduh DOCX Word"
                          >
                            <FileSpreadsheet className="w-3.5 h-3.5" />
                          </button>

                          {user.role === 'admin' && (
                            <>
                              <button
                                onClick={() => handleToggleVoid(doc)}
                                className={`p-1.5 rounded-xl transition-colors ${
                                  isVoided
                                    ? 'bg-emerald-100 text-emerald-700 hover:bg-emerald-200'
                                    : 'bg-slate-100 hover:bg-amber-100 hover:text-amber-700 text-slate-500'
                                }`}
                                title={isVoided ? 'Aktifkan Dokumen' : 'Void / Batalkan Dokumen (Admin)'}
                              >
                                <Ban className="w-3.5 h-3.5" />
                              </button>

                              <button
                                onClick={() => {
                                  if (window.confirm(`Hapus permanen dokumen ${doc.docNumber}?`)) {
                                    onDeleteDocument(doc.id);
                                  }
                                }}
                                className="p-1.5 rounded-xl bg-slate-100 hover:bg-red-50 hover:text-red-600 text-slate-400 transition-colors"
                                title="Hapus Dokumen (Admin)"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
