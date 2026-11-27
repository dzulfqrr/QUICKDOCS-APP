import { DocumentType } from '../types';

const ROMAN_MONTHS = [
  'I', 'II', 'III', 'IV', 'V', 'VI',
  'VII', 'VIII', 'IX', 'X', 'XI', 'XII'
];

export const MONTH_CODES: Record<number, string> = {
  0: 'JAN',
  1: 'FEB',
  2: 'MAR',
  3: 'APR',
  4: 'MEI',
  5: 'JUN',
  6: 'JUL',
  7: 'AGS',
  8: 'SEP',
  9: 'OKT',
  10: 'NOV',
  11: 'DES',
};

/**
 * Converts zero-based month index (0-11) to Roman numeral
 */
export function getRomanMonth(monthIndex: number): string {
  return ROMAN_MONTHS[monthIndex] || 'I';
}

/**
 * Formats sequence number as 3-digit padded string e.g. 1 -> 001, 71 -> 071
 */
export function padSequence(num: number): string {
  return String(num).padStart(3, '0');
}

/**
 * Generates official dynamic document number
 * Format: [Urutan]/[Bulan-Sandi]/[JenisDokumen]/[Bulan-Romawi]/[Tahun]
 * Example: 071/APR/DO/VIII/2026 or 001/MKT/INV/VIII/2026
 */
export function generateDocNumber(
  sequence: number,
  divisionOrMonthCode: string,
  docType: DocumentType,
  date: Date = new Date()
): {
  docNumber: string;
  sequence: number;
  monthRoman: string;
  monthCode: string;
  year: number;
} {
  const seqStr = padSequence(sequence);
  const monthIdx = date.getMonth();
  const monthRoman = getRomanMonth(monthIdx);
  const monthCode = divisionOrMonthCode.toUpperCase().trim() || MONTH_CODES[monthIdx] || 'MKT';
  const year = date.getFullYear();

  // Document type code mapping if needed
  const typeCode = docType === 'TT' ? 'TT' : docType;

  const docNumber = `${seqStr}/${monthCode}/${typeCode}/${monthRoman}/${year}`;

  return {
    docNumber,
    sequence,
    monthRoman,
    monthCode,
    year,
  };
}

/**
 * Parses a document number into constituent parts if matches format
 */
export function parseDocNumber(docNumber: string): {
  sequence: number;
  code: string;
  docType: string;
  monthRoman: string;
  year: number;
} | null {
  const parts = docNumber.split('/');
  if (parts.length >= 5) {
    return {
      sequence: parseInt(parts[0], 10) || 1,
      code: parts[1],
      docType: parts[2],
      monthRoman: parts[3],
      year: parseInt(parts[4], 10) || new Date().getFullYear(),
    };
  }
  return null;
}
