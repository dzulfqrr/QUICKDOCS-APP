import { describe, it, expect } from 'vitest';
import { calculateQuickAll, calculateReversePpn } from '../taxCalculations';
import { terbilangId, terbilangEn, formatRupiah } from '../terbilang';
import { generateDocNumber, getRomanMonth, padSequence, parseDocNumber } from '../numbering';
import { hashPassword, verifyPassword } from '../crypto';

describe('taxCalculations', () => {
  it('calculates QuickAll with PPN 11% and no discount/PPh', () => {
    const res = calculateQuickAll({
      grossAmount: 15000000,
      hasPpn: true,
      discountType: 'nominal',
      discountValue: 0,
      hasPph: false,
      pphType: 'pph23',
    });
    expect(res.dpp).toBe(15000000);
    expect(res.ppn).toBe(1650000);
    expect(res.pph).toBe(0);
    expect(res.netto).toBe(16650000);
  });

  it('calculates QuickAll with 10% discount, PPN 11%, and PPh 23 (2%)', () => {
    const res = calculateQuickAll({
      grossAmount: 10000000,
      hasPpn: true,
      discountType: 'percent',
      discountValue: 10,
      hasPph: true,
      pphType: 'pph23',
    });
    expect(res.discount).toBe(1000000);
    expect(res.dpp).toBe(9000000);
    expect(res.ppn).toBe(990000);
    expect(res.pph).toBe(180000);
    expect(res.netto).toBe(9810000);
  });

  it('clamps nominal discount to gross and supports PPh 22 & PPh Final', () => {
    const res22 = calculateQuickAll({
      grossAmount: 5000000,
      hasPpn: false,
      discountType: 'nominal',
      discountValue: 9000000,
      hasPph: true,
      pphType: 'pph22',
    });
    expect(res22.discount).toBe(5000000);
    expect(res22.dpp).toBe(0);
    expect(res22.netto).toBe(0);

    const resFinal = calculateQuickAll({
      grossAmount: 10000000,
      hasPpn: false,
      discountType: 'nominal',
      discountValue: 0,
      hasPph: true,
      pphType: 'pphFinal',
    });
    expect(resFinal.pph).toBe(50000);
    expect(resFinal.netto).toBe(9950000);
  });

  it('calculates Reverse PPN (Inc. PPN) accurately without discount', () => {
    const res = calculateReversePpn(11100000, 11, 'nominal', 0, false, 2);
    expect(res.dpp).toBe(10000000);
    expect(res.ppn).toBe(1100000);
    expect(res.netto).toBe(11100000);
  });

  it('calculates Reverse PPN with 10% discount and PPh 23 (2%)', () => {
    const res = calculateReversePpn(11100000, 11, 'percent', 10, true, 2);
    expect(res.dpp).toBe(10000000);
    expect(res.discount).toBe(1000000);
    expect(res.adjustedDpp).toBe(9000000);
    expect(res.ppn).toBe(990000);
    expect(res.pph).toBe(180000);
    expect(res.netto).toBe(9810000);
  });
});

describe('terbilang & currency formatting', () => {
  it('handles zero and basic Indonesian/English numbers', () => {
    expect(terbilangId(0)).toBe('Nol Rupiah');
    expect(terbilangEn(0)).toBe('Zero Rupiah');
    expect(terbilangId(100)).toBe('Seratus Rupiah');
    expect(terbilangId(1000)).toBe('Seribu Rupiah');
    expect(terbilangId(15000000)).toBe('Lima Belas Juta Rupiah');
    expect(terbilangEn(15000000)).toBe('Fifteen Million Rupiah');
    expect(terbilangId(1251500)).toBe('Satu Juta Dua Ratus Lima Puluh Satu Ribu Lima Ratus Rupiah');
  });

  it('handles negative values and formats Rupiah', () => {
    expect(terbilangId(-5000)).toBe('Minus Lima Ribu Rupiah');
    expect(terbilangEn(-5000)).toBe('Negative Five Thousand Rupiah');
    const formatted = formatRupiah(15000000);
    expect(formatted).toContain('Rp');
    expect(formatted).toContain('15.000.000');
  });
});

describe('document numbering', () => {
  it('formats roman months and padded sequences', () => {
    expect(getRomanMonth(0)).toBe('I');
    expect(getRomanMonth(7)).toBe('VIII');
    expect(padSequence(7)).toBe('007');
    expect(padSequence(71)).toBe('071');
  });

  it('generates and parses standard QuickDocs document numbers', () => {
    const generated = generateDocNumber(71, 'apr', 'DO', new Date(2026, 7, 15));
    expect(generated.docNumber).toBe('071/APR/DO/VIII/2026');
    expect(generated.monthRoman).toBe('VIII');
    expect(generated.year).toBe(2026);

    const parsed = parseDocNumber('071/APR/DO/VIII/2026');
    expect(parsed).toEqual({
      sequence: 71,
      code: 'APR',
      docType: 'DO',
      monthRoman: 'VIII',
      year: 2026,
    });

    expect(parseDocNumber('INVALID')).toBeNull();
  });
});

describe('password hashing & verification', () => {
  it('produces deterministic SHA-256 hash and verifies correctly', async () => {
    const h1 = await hashPassword('secret123');
    const h2 = await hashPassword('secret123');
    expect(h1.startsWith('sha256:')).toBe(true);
    expect(h1).toBe(h2);

    expect(await verifyPassword('secret123', h1)).toBe(true);
    expect(await verifyPassword('wrongpass', h1)).toBe(false);
  });

  it('supports backward-compatible legacy plaintext verification', async () => {
    expect(await verifyPassword('admin123', 'admin123')).toBe(true);
    expect(await verifyPassword('wrong', 'admin123')).toBe(false);
  });
});
