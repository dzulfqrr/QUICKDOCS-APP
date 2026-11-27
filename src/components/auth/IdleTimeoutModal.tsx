import React from 'react';
import { AlertTriangle, Clock, ShieldAlert, RefreshCw } from 'lucide-react';

interface IdleTimeoutModalProps {
  isOpen: boolean;
  secondsRemaining: number;
  onExtend: () => void;
  onLogout: () => void;
}

export const IdleTimeoutModal: React.FC<IdleTimeoutModalProps> = ({
  isOpen,
  secondsRemaining,
  onExtend,
  onLogout,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-md animate-in fade-in">
      <div className="bg-white w-full max-w-md rounded-3xl shadow-2xl p-6 sm:p-8 text-center space-y-5 border border-slate-100">
        <div className="w-16 h-16 rounded-3xl bg-rose-100 text-rose-600 flex items-center justify-center mx-auto animate-bounce">
          <Clock className="w-8 h-8" />
        </div>

        <div className="space-y-1">
          <h2 className="text-xl font-black text-slate-900">
            Peringatan Sesi Tidak Aktif
          </h2>
          <p className="text-xs text-slate-500 leading-relaxed">
            Untuk menjaga keamanan data transaksi perusahaan, sesi Anda akan ditutup secara otomatis dalam:
          </p>
        </div>

        {/* Big Countdown Timer */}
        <div className="py-4 bg-slate-900 rounded-2xl text-white font-mono font-black text-4xl tracking-widest text-pink-400">
          00:{String(secondsRemaining).padStart(2, '0')}
        </div>

        <p className="text-[11px] text-slate-400">
          Apakah Anda masih ingin melanjutkan pekerjaan di QuickDocs?
        </p>

        <div className="flex items-center gap-3 pt-2">
          <button
            onClick={onLogout}
            className="flex-1 py-3 px-4 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs transition-colors"
          >
            Keluar Sekarang
          </button>
          <button
            onClick={onExtend}
            className="flex-1 py-3 px-4 rounded-2xl bg-gradient-to-r from-pink-600 to-rose-600 hover:from-pink-700 hover:to-rose-700 text-white font-extrabold text-xs shadow-lg shadow-pink-500/25 transition-all flex items-center justify-center gap-1.5"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Lanjutkan Sesi</span>
          </button>
        </div>
      </div>
    </div>
  );
};
