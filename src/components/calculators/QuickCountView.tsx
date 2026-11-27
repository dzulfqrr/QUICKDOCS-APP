import React, { useState, useEffect } from 'react';
import {
  Calculator,
  Percent,
  TrendingDown,
  Sparkles,
  ArrowRight,
  Copy,
  Check,
  RefreshCw,
  HelpCircle,
  CheckCircle2,
} from 'lucide-react';
import { calculateQuickAll, calculateReversePpn } from '../../utils/taxCalculations';
import { formatRupiah, terbilangId, terbilangEn } from '../../utils/terbilang';
import { CalcPrefillData } from '../../types';
import { useLanguage } from '../../utils/i18n';

interface QuickCountViewProps {
  activeTab?: string;
  onTabChange?: (tab: string) => void;
  onNavigateToInvoiceWithData?: (calcData: CalcPrefillData) => void;
}

export const QuickCountView: React.FC<QuickCountViewProps> = ({
  activeTab: activeTabProp,
  onTabChange,
  onNavigateToInvoiceWithData,
}) => {
  const { lang, t } = useLanguage();
  const [localTab, setLocalTab] = useState<string>(() => {
    return localStorage.getItem('quickdocs_calc_tab') || 'quick_all';
  });
  const activeTab = activeTabProp ?? localTab;

  const [copied, setCopied] = useState<boolean>(false);

  // Quick All State
  const [quickAllGross, setQuickAllGross] = useState<number>(15000000);
  const [quickAllHasPpn, setQuickAllHasPpn] = useState<boolean>(true);
  const [quickAllDiscountType, setQuickAllDiscountType] = useState<'percent' | 'nominal'>('nominal');
  const [quickAllDiscountVal, setQuickAllDiscountVal] = useState<number>(0);
  const [quickAllHasPph, setQuickAllHasPph] = useState<boolean>(false);
  const [quickAllPphType, setQuickAllPphType] = useState<'pph21' | 'pph22' | 'pph23' | 'pphFinal'>('pph23');
  const [quickAllPphRate, setQuickAllPphRate] = useState<number>(2);

  // Reverse PPN State (Inc. PPN)
  const [reverseGross, setReverseGross] = useState<number>(11100000);
  const [reversePpnRate, setReversePpnRate] = useState<number>(11);
  const [reverseDiscountType, setReverseDiscountType] = useState<'percent' | 'nominal'>('nominal');
  const [reverseDiscountVal, setReverseDiscountVal] = useState<number>(0);
  const [reverseHasPph, setReverseHasPph] = useState<boolean>(false);
  const [reversePphType, setReversePphType] = useState<'pph21' | 'pph22' | 'pph23' | 'pphFinal'>('pph23');
  const [reversePphRate, setReversePphRate] = useState<number>(2);

  // Standalone PPN
  const [ppnBaseDpp, setPpnBaseDpp] = useState<number>(10000000);
  const [ppnCustomRate, setPpnCustomRate] = useState<number>(11);

  // Standalone PPh
  const [pphGross, setPphGross] = useState<number>(10000000);
  const [pphSelectedType, setPphSelectedType] = useState<'pph23' | 'pph22' | 'pph21' | 'pphFinal'>('pph23');
  const [pphCustomPercent, setPphCustomPercent] = useState<number>(2);

  // Standalone Diskon
  const [discountBase, setDiscountBase] = useState<number>(5000000);
  const [discountPercent, setDiscountPercent] = useState<number>(10);
  const [discountNominalInput, setDiscountNominalInput] = useState<number>(500000);
  const [discountMode, setDiscountMode] = useState<'percent' | 'nominal'>('percent');

  const handleTabChange = (tab: string) => {
    setLocalTab(tab);
    localStorage.setItem('quickdocs_calc_tab', tab);
    onTabChange?.(tab);
  };

  // Calculations
  const quickAllResult = calculateQuickAll({
    grossAmount: quickAllGross,
    hasPpn: quickAllHasPpn,
    discountType: quickAllDiscountType,
    discountValue: quickAllDiscountVal,
    hasPph: quickAllHasPph,
    pphType: quickAllPphType,
    pphRate: quickAllPphRate,
  });

  const reverseResult = calculateReversePpn(
    reverseGross,
    reversePpnRate,
    reverseDiscountType,
    reverseDiscountVal,
    reverseHasPph,
    reversePphRate
  );

  const standalonePpnVal = Math.round(ppnBaseDpp * (ppnCustomRate / 100));
  const standalonePpnTotal = ppnBaseDpp + standalonePpnVal;

  const standalonePphVal = Math.round(pphGross * (pphCustomPercent / 100));
  const standalonePphNetto = pphGross - standalonePphVal;

  const standaloneDiscountVal =
    discountMode === 'percent'
      ? Math.round(discountBase * (discountPercent / 100))
      : Math.min(discountBase, discountNominalInput);
  const standaloneDiscountFinal = Math.max(0, discountBase - standaloneDiscountVal);

  const handleCopySummary = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto pb-12 animate-in fade-in duration-300">
      {/* Header */}
      <div className="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-soft">
        <div className="flex items-center gap-2">
          <span className="px-2.5 py-0.5 rounded-full bg-blue-100 text-blue-700 text-xs font-bold flex items-center gap-1">
            <Calculator className="w-3 h-3 text-blue-600" /> Modul Finansial Real-Time
          </span>
        </div>
        <h1 className="text-2xl font-black text-slate-900 mt-1">
          QuickCount Financial Engine
        </h1>
        <p className="text-xs text-slate-500 mt-0.5">
          Kalkulator matematis & perpajakan Indonesia instan untuk tim sales & operasional lapangan.
        </p>

        {/* Tab Navigation */}
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 mt-6">
          {[
            { id: 'quick_all', label: 'Quick All', sub: 'Gross Breakdown' },
            { id: 'reverse_ppn', label: 'Inc. PPN', sub: 'Reverse Calc (1.11)' },
            { id: 'ppn', label: 'Hitung PPN', sub: 'PPN 11%' },
            { id: 'pph', label: 'Hitung PPh', sub: 'Pasal 22 / 23 / 21' },
            { id: 'discount', label: 'Hitung Diskon', sub: '% & Nominal' },
          ].map((t) => (
            <button
              key={t.id}
              onClick={() => handleTabChange(t.id)}
              className={`p-3 rounded-2xl text-left transition-all ${
                activeTab === t.id
                  ? 'bg-slate-900 text-white shadow-md'
                  : 'bg-slate-50 hover:bg-slate-100 text-slate-700'
              }`}
            >
              <p className="text-xs font-extrabold">{t.label}</p>
              <p className={`text-[10px] ${activeTab === t.id ? 'text-pink-300' : 'text-slate-400'}`}>
                {t.sub}
              </p>
            </button>
          ))}
        </div>
      </div>

      {/* 1. Quick All Tab */}
      {activeTab === 'quick_all' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Inputs */}
          <div className="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-soft space-y-4">
            <h2 className="text-sm font-extrabold text-slate-900">
              Parameter Nominal Kotor (Gross)
            </h2>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Nominal Kotor Transaksi (Rp)
              </label>
              <input
                type="number"
                min="0"
                step="10000"
                value={quickAllGross}
                onChange={(e) => setQuickAllGross(parseFloat(e.target.value) || 0)}
                className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-4 py-3 text-base font-mono font-black text-slate-900 focus:bg-white focus:border-pink-500 focus:ring-2 focus:ring-pink-100 outline-none"
              />
            </div>

            {/* PPN Toggle */}
            <div className="flex items-center justify-between p-3.5 rounded-2xl bg-slate-50 border border-slate-200">
              <div>
                <p className="text-xs font-bold text-slate-800">Kenakan PPN 11%</p>
                <p className="text-[10px] text-slate-500">Tambahkan 11% dari DPP</p>
              </div>
              <button
                type="button"
                onClick={() => setQuickAllHasPpn(!quickAllHasPpn)}
                className={`w-11 h-6 flex items-center rounded-full p-1 transition-colors ${
                  quickAllHasPpn ? 'bg-pink-600 justify-end' : 'bg-slate-300 justify-start'
                }`}
              >
                <div className="bg-white w-4 h-4 rounded-full shadow" />
              </button>
            </div>

            {/* Diskon Input */}
            <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
              <div className="flex items-center justify-between">
                <p className="text-xs font-bold text-slate-800">Potongan / Diskon</p>
                <div className="flex items-center gap-1 bg-slate-200 p-0.5 rounded-lg text-[10px]">
                  <button
                    onClick={() => setQuickAllDiscountType('nominal')}
                    className={`px-2 py-0.5 rounded ${quickAllDiscountType === 'nominal' ? 'bg-white shadow font-bold text-slate-900' : 'text-slate-600'}`}
                  >
                    Rp
                  </button>
                  <button
                    onClick={() => setQuickAllDiscountType('percent')}
                    className={`px-2 py-0.5 rounded ${quickAllDiscountType === 'percent' ? 'bg-white shadow font-bold text-slate-900' : 'text-slate-600'}`}
                  >
                    %
                  </button>
                </div>
              </div>
              <input
                type="number"
                min="0"
                value={quickAllDiscountVal}
                onChange={(e) => setQuickAllDiscountVal(parseFloat(e.target.value) || 0)}
                placeholder={quickAllDiscountType === 'nominal' ? 'Contoh: 500000' : 'Contoh: 5%'}
                className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs font-mono font-bold text-slate-800 outline-none"
              />
            </div>

            {/* PPh Toggle */}
            <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-bold text-slate-800">Potongan PPh (Withholding)</p>
                  <p className="text-[10px] text-slate-500">Pajak Penghasilan Pasal 22 / 23 / 21</p>
                </div>
                <button
                  type="button"
                  onClick={() => setQuickAllHasPph(!quickAllHasPph)}
                  className={`w-11 h-6 flex items-center rounded-full p-1 transition-colors ${
                    quickAllHasPph ? 'bg-pink-600 justify-end' : 'bg-slate-300 justify-start'
                  }`}
                >
                  <div className="bg-white w-4 h-4 rounded-full shadow" />
                </button>
              </div>
              {quickAllHasPph && (
                <div className="grid grid-cols-2 gap-2 pt-1">
                  <select
                    value={quickAllPphType}
                    onChange={(e: any) => {
                      setQuickAllPphType(e.target.value);
                      if (e.target.value === 'pph22') setQuickAllPphRate(1.5);
                      if (e.target.value === 'pph23') setQuickAllPphRate(2);
                      if (e.target.value === 'pph21') setQuickAllPphRate(2.5);
                      if (e.target.value === 'pphFinal') setQuickAllPphRate(0.5);
                    }}
                    className="bg-white border border-slate-200 rounded-xl px-2.5 py-1.5 text-xs text-slate-700 outline-none"
                  >
                    <option value="pph22">PPh 22 Pengadaan (1.5%)</option>
                    <option value="pph23">PPh 23 Jasa & Sewa (2%)</option>
                    <option value="pph21">PPh 21 Perorangan (2.5%)</option>
                    <option value="pphFinal">PPh Final UMKM (0.5%)</option>
                  </select>
                  <input
                    type="number"
                    step="0.1"
                    value={quickAllPphRate}
                    onChange={(e) => setQuickAllPphRate(parseFloat(e.target.value) || 0)}
                    className="bg-white border border-slate-200 rounded-xl px-2.5 py-1.5 text-xs font-mono font-bold text-slate-800 outline-none"
                  />
                </div>
              )}
            </div>
          </div>

          {/* Breakdown Output */}
          <div className="bg-slate-900 text-white p-6 rounded-3xl shadow-soft flex flex-col justify-between space-y-4">
            <div>
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                  Hasil Pemecahan Komponen Finansial
                </h2>
                <button
                  onClick={() =>
                    handleCopySummary(
                      `DPP: ${formatRupiah(quickAllResult.dpp)}\nPPN 11%: ${formatRupiah(
                        quickAllResult.ppn
                      )}\nTotal Netto: ${formatRupiah(quickAllResult.netto)}\nTerbilang: ${
                        quickAllResult.terbilang
                      }`
                    )
                  }
                  className="flex items-center gap-1 px-2.5 py-1 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs text-slate-300 transition-colors"
                >
                  {copied ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                  <span>{copied ? 'Tersalin' : 'Salin'}</span>
                </button>
              </div>

              <div className="space-y-2.5 text-xs">
                <div className="flex items-center justify-between text-slate-300">
                  <span>Gross Awal:</span>
                  <span className="font-mono font-bold">{formatRupiah(quickAllResult.gross)}</span>
                </div>
                {quickAllResult.discount > 0 && (
                  <div className="flex items-center justify-between text-amber-300">
                    <span>Diskon:</span>
                    <span className="font-mono font-semibold">-{formatRupiah(quickAllResult.discount)}</span>
                  </div>
                )}
                <div className="flex items-center justify-between py-1.5 border-t border-slate-800 text-slate-200">
                  <span className="font-bold">Dasar Pengenaan Pajak (DPP):</span>
                  <span className="font-mono font-black text-sm text-pink-300">{formatRupiah(quickAllResult.dpp)}</span>
                </div>
                {quickAllHasPpn && (
                  <div className="flex items-center justify-between text-emerald-400">
                    <span>PPN (11%):</span>
                    <span className="font-mono font-semibold">+{formatRupiah(quickAllResult.ppn)}</span>
                  </div>
                )}
                {quickAllHasPph && (
                  <div className="flex items-center justify-between text-rose-300">
                    <span>Potongan PPh:</span>
                    <span className="font-mono font-semibold">-{formatRupiah(quickAllResult.pph)}</span>
                  </div>
                )}
              </div>
            </div>

            <div className="pt-4 border-t border-slate-800 space-y-3">
              <div className="flex items-baseline justify-between">
                <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                  TOTAL AKHIR NETTO:
                </span>
                <span className="text-3xl font-black font-mono text-pink-400">
                  {formatRupiah(quickAllResult.netto)}
                </span>
              </div>
              <div className="bg-slate-800/80 p-3 rounded-2xl text-[11px] text-slate-300 italic border border-slate-700/50">
                "{lang === 'en' ? terbilangEn(quickAllResult.netto) : quickAllResult.terbilang}"
              </div>
              {onNavigateToInvoiceWithData && (
                <button
                  type="button"
                  onClick={() =>
                    onNavigateToInvoiceWithData({
                      gross: quickAllGross,
                      dpp: quickAllResult.dpp,
                      hasPpn: quickAllHasPpn,
                      ppnPercent: 11,
                      discountType: quickAllDiscountType,
                      discountValue: quickAllDiscountVal,
                      hasPph: quickAllHasPph,
                      pphType: quickAllPphType,
                      pphPercent: quickAllPphRate,
                      label: 'Tagihan Pengadaan (Quick All)',
                    })
                  }
                  className="w-full py-2.5 px-4 rounded-xl bg-gradient-to-r from-pink-600 to-rose-600 hover:from-pink-700 hover:to-rose-700 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-lg transition-all"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>{t('useInInvoice')}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* 2. Reverse PPN (Inc. PPN) Tab */}
      {activeTab === 'reverse_ppn' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-soft space-y-4">
            <div>
              <span className="px-2.5 py-0.5 rounded-full bg-pink-100 text-pink-700 text-[10px] font-bold">
                Formula: DPP = Nilai Gross / 1.11
              </span>
              <h2 className="text-sm font-extrabold text-slate-900 mt-2">
                Pecah Nilai Termasuk PPN (Inc. PPN)
              </h2>
              <p className="text-xs text-slate-500">
                Gunakan saat pelanggan memberikan total nilai yang sudah termasuk PPN 11% dan Anda perlu mengetahui harga bersih sebelum pajak (DPP).
              </p>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Nominal Transaksi (Sudah Termasuk PPN)
              </label>
              <input
                type="number"
                min="0"
                step="10000"
                value={reverseGross}
                onChange={(e) => setReverseGross(parseFloat(e.target.value) || 0)}
                className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-4 py-3 text-base font-mono font-black text-slate-900 focus:bg-white focus:border-pink-500 focus:ring-2 focus:ring-pink-100 outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Tarif PPN (%)
              </label>
              <input
                type="number"
                value={reversePpnRate}
                onChange={(e) => setReversePpnRate(parseFloat(e.target.value) || 11)}
                className="w-32 bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-mono font-bold text-slate-800 outline-none"
              />
            </div>

            {/* Optional Discount on DPP */}
            <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
              <div className="flex items-center justify-between">
                <p className="text-xs font-bold text-slate-800">Potongan / Diskon dari DPP (Opsional)</p>
                <div className="flex items-center gap-1 bg-slate-200 p-0.5 rounded-lg text-[10px]">
                  <button
                    type="button"
                    onClick={() => setReverseDiscountType('nominal')}
                    className={`px-2 py-0.5 rounded ${reverseDiscountType === 'nominal' ? 'bg-white shadow font-bold text-slate-900' : 'text-slate-600'}`}
                  >
                    Rp
                  </button>
                  <button
                    type="button"
                    onClick={() => setReverseDiscountType('percent')}
                    className={`px-2 py-0.5 rounded ${reverseDiscountType === 'percent' ? 'bg-white shadow font-bold text-slate-900' : 'text-slate-600'}`}
                  >
                    %
                  </button>
                </div>
              </div>
              <input
                type="number"
                min="0"
                value={reverseDiscountVal}
                onChange={(e) => setReverseDiscountVal(parseFloat(e.target.value) || 0)}
                placeholder={reverseDiscountType === 'nominal' ? 'Contoh: 500000' : 'Contoh: 5%'}
                className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs font-mono font-bold text-slate-800 outline-none"
              />
            </div>

            {/* Optional PPh Withholding */}
            <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-bold text-slate-800">Potongan PPh (Opsional)</p>
                  <p className="text-[10px] text-slate-500">Dihitung dari DPP bersih setelah diskon</p>
                </div>
                <button
                  type="button"
                  onClick={() => setReverseHasPph(!reverseHasPph)}
                  className={`w-11 h-6 flex items-center rounded-full p-1 transition-colors ${
                    reverseHasPph ? 'bg-pink-600 justify-end' : 'bg-slate-300 justify-start'
                  }`}
                >
                  <div className="bg-white w-4 h-4 rounded-full shadow" />
                </button>
              </div>
              {reverseHasPph && (
                <div className="grid grid-cols-2 gap-2 pt-1">
                  <select
                    value={reversePphType}
                    onChange={(e: any) => {
                      setReversePphType(e.target.value);
                      if (e.target.value === 'pph22') setReversePphRate(1.5);
                      if (e.target.value === 'pph23') setReversePphRate(2);
                      if (e.target.value === 'pph21') setReversePphRate(2.5);
                      if (e.target.value === 'pphFinal') setReversePphRate(0.5);
                    }}
                    className="bg-white border border-slate-200 rounded-xl px-2.5 py-1.5 text-xs text-slate-700 outline-none"
                  >
                    <option value="pph22">PPh 22 Pengadaan (1.5%)</option>
                    <option value="pph23">PPh 23 Jasa &amp; Sewa (2%)</option>
                    <option value="pph21">PPh 21 Perorangan (2.5%)</option>
                    <option value="pphFinal">PPh Final UMKM (0.5%)</option>
                  </select>
                  <input
                    type="number"
                    step="0.1"
                    value={reversePphRate}
                    onChange={(e) => setReversePphRate(parseFloat(e.target.value) || 0)}
                    className="bg-white border border-slate-200 rounded-xl px-2.5 py-1.5 text-xs font-mono font-bold text-slate-800 outline-none"
                  />
                </div>
              )}
            </div>
          </div>

          <div className="bg-slate-900 text-white p-6 rounded-3xl shadow-soft flex flex-col justify-between space-y-4">
            <div>
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                  Hasil Pemecahan DPP Bersih
                </h2>
                <button
                  type="button"
                  onClick={() =>
                    handleCopySummary(
                      `Nominal Inc. PPN: ${formatRupiah(reverseResult.inclusiveGross)}\nDPP Awal: ${formatRupiah(
                        reverseResult.dpp
                      )}${reverseResult.discount > 0 ? `\nDiskon: -${formatRupiah(reverseResult.discount)}\nDPP Bersih: ${formatRupiah(reverseResult.adjustedDpp)}` : ''}\nPPN (${reversePpnRate}%): ${formatRupiah(
                        reverseResult.ppn
                      )}${reverseHasPph ? `\nPotongan PPh (${reversePphRate}%): -${formatRupiah(reverseResult.pph)}` : ''}\nTotal Netto: ${formatRupiah(reverseResult.netto)}\nTerbilang: ${
                        reverseResult.terbilang
                      }`
                    )
                  }
                  className="flex items-center gap-1 px-2.5 py-1 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs text-slate-300 transition-colors"
                >
                  {copied ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                  <span>{copied ? 'Tersalin' : 'Salin'}</span>
                </button>
              </div>

              <div className="space-y-3 text-xs">
                <div className="flex justify-between text-slate-300">
                  <span>Nominal Kotor (Inc. PPN):</span>
                  <span className="font-mono font-bold">{formatRupiah(reverseResult.inclusiveGross)}</span>
                </div>

                <div className="p-4 rounded-2xl bg-slate-800/80 border border-slate-700/60 space-y-2">
                  <div className="flex justify-between text-sm font-bold text-pink-300">
                    <span>DPP Awal (Sebelum PPN):</span>
                    <span className="font-mono">{formatRupiah(reverseResult.dpp)}</span>
                  </div>
                  {reverseResult.discount > 0 && (
                    <>
                      <div className="flex justify-between text-xs text-amber-300 font-semibold">
                        <span>Diskon:</span>
                        <span className="font-mono">-{formatRupiah(reverseResult.discount)}</span>
                      </div>
                      <div className="flex justify-between text-xs text-slate-200 font-bold pt-1 border-t border-slate-700">
                        <span>DPP Setelah Diskon:</span>
                        <span className="font-mono">{formatRupiah(reverseResult.adjustedDpp)}</span>
                      </div>
                    </>
                  )}
                  <div className="flex justify-between text-xs text-emerald-400 font-semibold">
                    <span>Komponen PPN ({reversePpnRate}%):</span>
                    <span className="font-mono">+{formatRupiah(reverseResult.ppn)}</span>
                  </div>
                  {reverseHasPph && (
                    <div className="flex justify-between text-xs text-rose-300 font-semibold">
                      <span>Potongan PPh ({reversePphRate}%):</span>
                      <span className="font-mono">-{formatRupiah(reverseResult.pph)}</span>
                    </div>
                  )}
                </div>
              </div>
            </div>

            <div className="pt-4 border-t border-slate-800 space-y-2.5">
              <div className="flex items-baseline justify-between">
                <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                  TOTAL AKHIR NETTO:
                </span>
                <span className="text-2xl font-black font-mono text-pink-400">
                  {formatRupiah(reverseResult.netto)}
                </span>
              </div>
              <div className="bg-slate-800/80 p-3 rounded-2xl text-[11px] text-slate-300 italic border border-slate-700/50">
                "{lang === 'en' ? terbilangEn(reverseResult.netto) : reverseResult.terbilang}"
              </div>
              {onNavigateToInvoiceWithData && (
                <button
                  type="button"
                  onClick={() =>
                    onNavigateToInvoiceWithData({
                      gross: reverseResult.dpp,
                      dpp: reverseResult.adjustedDpp,
                      hasPpn: true,
                      ppnPercent: reversePpnRate,
                      discountType: reverseDiscountType,
                      discountValue: reverseDiscountVal,
                      hasPph: reverseHasPph,
                      pphType: reversePphType,
                      pphPercent: reversePphRate,
                      label: 'Tagihan Inc. PPN (Reverse Calc)',
                    })
                  }
                  className="w-full py-2.5 px-4 rounded-xl bg-gradient-to-r from-pink-600 to-rose-600 hover:from-pink-700 hover:to-rose-700 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-lg transition-all"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>{t('useInInvoice')}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* 3. Standalone PPN */}
      {activeTab === 'ppn' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-soft space-y-4">
            <h2 className="text-sm font-extrabold text-slate-900">
              Kalkulator Pajak Pertambahan Nilai (PPN 11%)
            </h2>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Dasar Pengenaan Pajak / DPP (Rp)
              </label>
              <input
                type="number"
                min="0"
                value={ppnBaseDpp}
                onChange={(e) => setPpnBaseDpp(parseFloat(e.target.value) || 0)}
                className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-4 py-3 text-base font-mono font-black text-slate-900 focus:bg-white outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Tarif PPN (%)
              </label>
              <input
                type="number"
                value={ppnCustomRate}
                onChange={(e) => setPpnCustomRate(parseFloat(e.target.value) || 11)}
                className="w-28 bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-mono font-bold text-slate-800 outline-none"
              />
            </div>
          </div>

          <div className="bg-slate-900 text-white p-6 rounded-3xl shadow-soft flex flex-col justify-between space-y-4">
            <div className="space-y-3 text-xs">
              <h2 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
                Rincian PPN
              </h2>
              <div className="flex justify-between text-slate-300">
                <span>Nilai DPP:</span>
                <span className="font-mono font-bold">{formatRupiah(ppnBaseDpp)}</span>
              </div>
              <div className="flex justify-between text-emerald-400 font-bold">
                <span>Nominal PPN ({ppnCustomRate}%):</span>
                <span className="font-mono">+{formatRupiah(standalonePpnVal)}</span>
              </div>
            </div>

            <div className="pt-4 border-t border-slate-800 space-y-2">
              <div className="flex justify-between items-baseline">
                <span className="text-xs font-bold text-slate-400">TOTAL TAGIHAN:</span>
                <span className="text-2xl font-black font-mono text-pink-400">{formatRupiah(standalonePpnTotal)}</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 4. Standalone PPh */}
      {activeTab === 'pph' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-soft space-y-4">
            <h2 className="text-sm font-extrabold text-slate-900">
              Kalkulator Pajak Penghasilan (PPh Withholding)
            </h2>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Nominal Dasar Jasa / Penghasilan (Rp)
              </label>
              <input
                type="number"
                min="0"
                value={pphGross}
                onChange={(e) => setPphGross(parseFloat(e.target.value) || 0)}
                className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-4 py-3 text-base font-mono font-black text-slate-900 focus:bg-white outline-none"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Jenis PPh</label>
                <select
                  value={pphSelectedType}
                  onChange={(e: any) => {
                    setPphSelectedType(e.target.value);
                    if (e.target.value === 'pph22') setPphCustomPercent(1.5);
                    if (e.target.value === 'pph23') setPphCustomPercent(2);
                    if (e.target.value === 'pph21') setPphCustomPercent(2.5);
                    if (e.target.value === 'pphFinal') setPphCustomPercent(0.5);
                  }}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-800 outline-none"
                >
                  <option value="pph22">PPh 22 Pengadaan / Impor (1.5%)</option>
                  <option value="pph23">PPh 23 Jasa / Sewa (2%)</option>
                  <option value="pph21">PPh 21 Tenaga Ahli (2.5%)</option>
                  <option value="pphFinal">PPh Final UMKM PP 55 (0.5%)</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Tarif (%)</label>
                <input
                  type="number"
                  step="0.1"
                  value={pphCustomPercent}
                  onChange={(e) => setPphCustomPercent(parseFloat(e.target.value) || 0)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-mono font-bold text-slate-800 outline-none"
                />
              </div>
            </div>
          </div>

          <div className="bg-slate-900 text-white p-6 rounded-3xl shadow-soft flex flex-col justify-between space-y-4">
            <div className="space-y-3 text-xs">
              <h2 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
                Rincian Potongan PPh
              </h2>
              <div className="flex justify-between text-slate-300">
                <span>Nilai Bruto:</span>
                <span className="font-mono font-bold">{formatRupiah(pphGross)}</span>
              </div>
              <div className="flex justify-between text-rose-400 font-bold">
                <span>Potongan Pajak ({pphCustomPercent}%):</span>
                <span className="font-mono">-{formatRupiah(standalonePphVal)}</span>
              </div>
            </div>

            <div className="pt-4 border-t border-slate-800 space-y-2">
              <div className="flex justify-between items-baseline">
                <span className="text-xs font-bold text-slate-400">NETTO DITERIMA:</span>
                <span className="text-2xl font-black font-mono text-emerald-400">{formatRupiah(standalonePphNetto)}</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 5. Standalone Diskon */}
      {activeTab === 'discount' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-soft space-y-4">
            <h2 className="text-sm font-extrabold text-slate-900">
              Kalkulator Diskon & Potongan Harga
            </h2>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Harga Awal Sebelum Diskon (Rp)
              </label>
              <input
                type="number"
                min="0"
                value={discountBase}
                onChange={(e) => setDiscountBase(parseFloat(e.target.value) || 0)}
                className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-4 py-3 text-base font-mono font-black text-slate-900 focus:bg-white outline-none"
              />
            </div>

            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setDiscountMode('percent')}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-colors ${
                    discountMode === 'percent' ? 'bg-pink-600 text-white' : 'bg-slate-100 text-slate-700'
                  }`}
                >
                  Diskon Persen (%)
                </button>
                <button
                  onClick={() => setDiscountMode('nominal')}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-colors ${
                    discountMode === 'nominal' ? 'bg-pink-600 text-white' : 'bg-slate-100 text-slate-700'
                  }`}
                >
                  Diskon Nominal (Rp)
                </button>
              </div>

              {discountMode === 'percent' ? (
                <input
                  type="number"
                  min="0"
                  max="100"
                  value={discountPercent}
                  onChange={(e) => setDiscountPercent(parseFloat(e.target.value) || 0)}
                  placeholder="Contoh: 15%"
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2 text-xs font-mono font-bold text-slate-800 outline-none"
                />
              ) : (
                <input
                  type="number"
                  min="0"
                  value={discountNominalInput}
                  onChange={(e) => setDiscountNominalInput(parseFloat(e.target.value) || 0)}
                  placeholder="Contoh: 500000"
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2 text-xs font-mono font-bold text-slate-800 outline-none"
                />
              )}
            </div>
          </div>

          <div className="bg-slate-900 text-white p-6 rounded-3xl shadow-soft flex flex-col justify-between space-y-4">
            <div className="space-y-3 text-xs">
              <h2 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
                Rincian Diskon
              </h2>
              <div className="flex justify-between text-slate-300">
                <span>Harga Normal:</span>
                <span className="font-mono font-bold">{formatRupiah(discountBase)}</span>
              </div>
              <div className="flex justify-between text-amber-300 font-bold">
                <span>Hemat (Nilai Diskon):</span>
                <span className="font-mono">-{formatRupiah(standaloneDiscountVal)}</span>
              </div>
            </div>

            <div className="pt-4 border-t border-slate-800 space-y-2">
              <div className="flex justify-between items-baseline">
                <span className="text-xs font-bold text-slate-400">HARGA SETELAH DISKON:</span>
                <span className="text-3xl font-black font-mono text-pink-400">{formatRupiah(standaloneDiscountFinal)}</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
