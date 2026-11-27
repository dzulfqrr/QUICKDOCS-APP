/**
 * Indonesian number to word converter (Terbilang)
 * e.g. 15000000 -> "Lima Belas Juta Rupiah"
 */
export function terbilangId(nominal: number): string {
  if (isNaN(nominal) || nominal === null || nominal === undefined) return 'Nol Rupiah';
  
  const absNominal = Math.floor(Math.abs(nominal));
  if (absNominal === 0) return 'Nol Rupiah';

  const satuan = ['', 'Satu', 'Dua', 'Tiga', 'Empat', 'Lima', 'Enam', 'Tujuh', 'Delapan', 'Sembilan', 'Sepuluh', 'Sebelas'];

  function convert(n: number): string {
    if (n < 12) {
      return satuan[n];
    } else if (n < 20) {
      return convert(n - 10) + ' Belas';
    } else if (n < 100) {
      return convert(Math.floor(n / 10)) + ' Puluh ' + convert(n % 10);
    } else if (n < 200) {
      return 'Seratus ' + convert(n - 100);
    } else if (n < 1000) {
      return convert(Math.floor(n / 100)) + ' Ratus ' + convert(n % 100);
    } else if (n < 2000) {
      return 'Seribu ' + convert(n - 1000);
    } else if (n < 1000000) {
      return convert(Math.floor(n / 1000)) + ' Ribu ' + convert(n % 1000);
    } else if (n < 1000000000) {
      return convert(Math.floor(n / 1000000)) + ' Juta ' + convert(n % 1000000);
    } else if (n < 1000000000000) {
      return convert(Math.floor(n / 1000000000)) + ' Miliar ' + convert(n % 1000000000);
    } else if (n < 1000000000000000) {
      return convert(Math.floor(n / 1000000000000)) + ' Triliun ' + convert(n % 1000000000000);
    }
    return '';
  }

  const result = convert(absNominal).replace(/\s+/g, ' ').trim();
  return (nominal < 0 ? 'Minus ' : '') + result + ' Rupiah';
}

/**
 * English number to words converter
 */
export function terbilangEn(nominal: number): string {
  if (isNaN(nominal) || nominal === null || nominal === undefined) return 'Zero Rupiah';
  
  const absNominal = Math.floor(Math.abs(nominal));
  if (absNominal === 0) return 'Zero Rupiah';

  const units = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine'];
  const teens = ['Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen', 'Seventeen', 'Eighteen', 'Nineteen'];
  const tens = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'];

  function convertGroup(n: number): string {
    let str = '';
    if (n >= 100) {
      str += units[Math.floor(n / 100)] + ' Hundred ';
      n %= 100;
    }
    if (n >= 20) {
      str += tens[Math.floor(n / 10)] + ' ';
      n %= 10;
    } else if (n >= 10) {
      str += teens[n - 10] + ' ';
      return str;
    }
    if (n > 0) {
      str += units[n] + ' ';
    }
    return str;
  }

  const scales = ['', 'Thousand', 'Million', 'Billion', 'Trillion'];
  let current = absNominal;
  let scaleIndex = 0;
  let words = '';

  while (current > 0) {
    const chunk = current % 1000;
    if (chunk !== 0) {
      const chunkStr = convertGroup(chunk);
      words = chunkStr + (scales[scaleIndex] ? scales[scaleIndex] + ' ' : '') + words;
    }
    current = Math.floor(current / 1000);
    scaleIndex++;
  }

  const clean = words.replace(/\s+/g, ' ').trim();
  return (nominal < 0 ? 'Negative ' : '') + clean + ' Rupiah';
}

/**
 * Currency formatter with Indonesian standard: Rp 15.000.000
 */
export function formatRupiah(amount: number, prefix: boolean = true): string {
  if (isNaN(amount) || amount === null || amount === undefined) return prefix ? 'Rp 0' : '0';
  const formatted = new Intl.NumberFormat('id-ID', {
    maximumFractionDigits: 0,
  }).format(amount);
  return prefix ? `Rp ${formatted}` : formatted;
}
