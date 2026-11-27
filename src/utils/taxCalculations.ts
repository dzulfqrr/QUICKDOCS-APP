import { CalculationResult } from '../types';
import { terbilangId } from './terbilang';

export interface QuickAllInput {
  grossAmount: number;
  hasPpn: boolean;
  ppnRate?: number; // default 11%
  discountType: 'percent' | 'nominal';
  discountValue: number;
  hasPph: boolean;
  pphType: 'pph21' | 'pph22' | 'pph23' | 'pphFinal' | 'custom';
  pphRate?: number; // e.g. 1.5 for 1.5%, 2 for 2%, 0.5 for 0.5%
}

export function calculateQuickAll(input: QuickAllInput): CalculationResult {
  const gross = Math.max(0, input.grossAmount || 0);
  
  // 1. Calculate discount
  let discountNominal = 0;
  if (input.discountType === 'percent') {
    discountNominal = gross * ((input.discountValue || 0) / 100);
  } else {
    discountNominal = Math.min(gross, input.discountValue || 0);
  }

  // 2. DPP (Dasar Pengenaan Pajak) after discount
  const dpp = Math.max(0, gross - discountNominal);

  // 3. PPN 11%
  const ppnRate = input.hasPpn ? (input.ppnRate !== undefined ? input.ppnRate : 11) : 0;
  const ppn = Math.round(dpp * (ppnRate / 100));

  // 4. PPh (Withholding tax deduction)
  let pphRate = 0;
  if (input.hasPph) {
    if (input.pphType === 'pph21') {
      pphRate = input.pphRate !== undefined ? input.pphRate : 2.5; // e.g., 2.5% or 5%
    } else if (input.pphType === 'pph22') {
      pphRate = input.pphRate !== undefined ? input.pphRate : 1.5; // PPh 22 Pengadaan Barang (1.5%)
    } else if (input.pphType === 'pph23') {
      pphRate = input.pphRate !== undefined ? input.pphRate : 2.0; // standard 2% for services/rent
    } else if (input.pphType === 'pphFinal') {
      pphRate = input.pphRate !== undefined ? input.pphRate : 0.5; // PP 55 / UMKM 0.5%
    } else {
      pphRate = input.pphRate || 0;
    }
  }
  const pph = Math.round(dpp * (pphRate / 100));

  // 5. Total Netto calculation
  // Total to pay/invoice = DPP + PPN (Gross invoice). Net receipt after PPh deduction = DPP + PPN - PPh
  const netto = Math.round(dpp + ppn - pph);

  return {
    gross,
    dpp,
    ppn,
    pph,
    discount: discountNominal,
    netto,
    terbilang: terbilangId(netto),
  };
}

/**
 * Reverse PPN Calculator (Inc. PPN):
 * DPP = Gross / 1.11
 * PPN = DPP * 11%
 */
export function calculateReversePpn(
  inclusiveGross: number,
  ppnRate: number = 11,
  discountType: 'percent' | 'nominal' = 'nominal',
  discountValue: number = 0,
  hasPph: boolean = false,
  pphRate: number = 2
): {
  inclusiveGross: number;
  dpp: number;
  adjustedDpp: number;
  ppn: number;
  discount: number;
  pph: number;
  netto: number;
  terbilang: string;
} {
  const gross = Math.max(0, inclusiveGross || 0);
  const factor = 1 + (ppnRate / 100);

  // Clean DPP extracted from gross inclusive amount
  const rawDpp = gross / factor;
  const dpp = Math.round(rawDpp);
  const initialPpn = Math.round(gross - dpp);

  // Discount from DPP
  let discount = 0;
  if (discountType === 'percent') {
    discount = Math.round(dpp * ((discountValue || 0) / 100));
  } else {
    discount = Math.min(dpp, discountValue || 0);
  }

  const adjustedDpp = Math.max(0, dpp - discount);
  const ppn = discount > 0 ? Math.round(adjustedDpp * (ppnRate / 100)) : initialPpn;
  const pph = hasPph ? Math.round(adjustedDpp * (pphRate / 100)) : 0;
  const netto = Math.max(0, Math.round(adjustedDpp + ppn - pph));

  return {
    inclusiveGross: gross,
    dpp,
    adjustedDpp,
    ppn,
    discount,
    pph,
    netto,
    terbilang: terbilangId(netto),
  };
}
