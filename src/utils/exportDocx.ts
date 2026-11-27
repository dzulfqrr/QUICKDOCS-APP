import {
  Document,
  Packer,
  Paragraph,
  Table,
  TableRow,
  TableCell,
  TextRun,
  ImageRun,
  WidthType,
  AlignmentType,
  BorderStyle,
  HeadingLevel,
} from 'docx';
import { QuickDocument } from '../types';
import { formatRupiah, terbilangEn, terbilangId } from './terbilang';

async function loadImageToPngBytes(src: string): Promise<Uint8Array | null> {
  if (!src) return null;
  try {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    await new Promise<void>((resolve, reject) => {
      img.onload = () => resolve();
      img.onerror = () => reject(new Error('Image load failed'));
      img.src = src;
    });
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, img.naturalWidth || img.width || 200);
    canvas.height = Math.max(1, img.naturalHeight || img.height || 200);
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;
    ctx.drawImage(img, 0, 0);
    const blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob((b) => resolve(b), 'image/png')
    );
    if (!blob) return null;
    const buf = await blob.arrayBuffer();
    return new Uint8Array(buf);
  } catch {
    return null;
  }
}

async function svgElementToPngBytes(svgEl: SVGElement): Promise<Uint8Array | null> {
  try {
    const serializer = new XMLSerializer();
    const svgStr = serializer.serializeToString(svgEl);
    const svgBlob = new Blob([svgStr], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(svgBlob);
    try {
      return await loadImageToPngBytes(url);
    } finally {
      URL.revokeObjectURL(url);
    }
  } catch {
    return null;
  }
}

export async function exportDocumentToDocx(
  doc: QuickDocument,
  lang: 'id' | 'en' = 'id'
): Promise<void> {
  const isPricedDoc = doc.docType !== 'DO' && doc.docType !== 'TT';
  const isKw = doc.docType === 'KW';
  const isEn = lang === 'en';

  // Prepare optional images (Company Logo & Signature QR/Barcode)
  const logoBytes = doc.company.logoUrl ? await loadImageToPngBytes(doc.company.logoUrl) : null;

  let signatureBytes: Uint8Array | null = null;
  if (doc.useBarcodeSignature) {
    const customSrc = doc.customBarcodeUrl || doc.company.signatureBarcodeUrl;
    if (customSrc) {
      signatureBytes = await loadImageToPngBytes(customSrc);
    } else if (typeof document !== 'undefined') {
      const qrSvg = document.getElementById('doc-qr-svg');
      if (qrSvg instanceof SVGElement) {
        signatureBytes = await svgElementToPngBytes(qrSvg);
      }
    }
  }

  // Table rows for items
  const tableRows: TableRow[] = [
    new TableRow({
      tableHeader: true,
      children: [
        new TableCell({
          width: { size: 600, type: WidthType.DXA },
          children: [
            new Paragraph({
              children: [new TextRun({ text: 'No', bold: true })],
              alignment: AlignmentType.CENTER,
            }),
          ],
        }),
        new TableCell({
          width: { size: 4500, type: WidthType.DXA },
          children: [
            new Paragraph({
              children: [
                new TextRun({
                  text: isEn ? 'Item / Service Description' : 'Deskripsi Barang / Jasa',
                  bold: true,
                }),
              ],
            }),
          ],
        }),
        new TableCell({
          width: { size: 1000, type: WidthType.DXA },
          children: [
            new Paragraph({
              children: [new TextRun({ text: 'Qty', bold: true })],
              alignment: AlignmentType.CENTER,
            }),
          ],
        }),
        new TableCell({
          width: { size: 1000, type: WidthType.DXA },
          children: [
            new Paragraph({
              children: [new TextRun({ text: isEn ? 'Unit' : 'Satuan', bold: true })],
              alignment: AlignmentType.CENTER,
            }),
          ],
        }),
        ...(isPricedDoc
          ? [
              new TableCell({
                width: { size: 2000, type: WidthType.DXA },
                children: [
                  new Paragraph({
                    children: [
                      new TextRun({
                        text: isEn ? 'Unit Price' : 'Harga Satuan',
                        bold: true,
                      }),
                    ],
                    alignment: AlignmentType.RIGHT,
                  }),
                ],
              }),
              new TableCell({
                width: { size: 2000, type: WidthType.DXA },
                children: [
                  new Paragraph({
                    children: [new TextRun({ text: 'Total', bold: true })],
                    alignment: AlignmentType.RIGHT,
                  }),
                ],
              }),
            ]
          : []),
      ],
    }),
  ];

  doc.items.forEach((item, index) => {
    tableRows.push(
      new TableRow({
        children: [
          new TableCell({
            children: [
              new Paragraph({
                children: [new TextRun(String(index + 1))],
                alignment: AlignmentType.CENTER,
              }),
            ],
          }),
          new TableCell({
            children: [
              new Paragraph({ children: [new TextRun({ text: item.name, bold: true })] }),
              ...(item.description
                ? [
                    new Paragraph({
                      children: [new TextRun({ text: item.description, italics: true, size: 18 })],
                    }),
                  ]
                : []),
            ],
          }),
          new TableCell({
            children: [
              new Paragraph({
                children: [new TextRun(String(item.qty))],
                alignment: AlignmentType.CENTER,
              }),
            ],
          }),
          new TableCell({
            children: [
              new Paragraph({
                children: [new TextRun(item.unit || 'Unit')],
                alignment: AlignmentType.CENTER,
              }),
            ],
          }),
          ...(isPricedDoc
            ? [
                new TableCell({
                  children: [
                    new Paragraph({
                      children: [new TextRun(formatRupiah(item.unitPrice))],
                      alignment: AlignmentType.RIGHT,
                    }),
                  ],
                }),
                new TableCell({
                  children: [
                    new Paragraph({
                      children: [new TextRun(formatRupiah(item.totalPrice))],
                      alignment: AlignmentType.RIGHT,
                    }),
                  ],
                }),
              ]
            : []),
        ],
      })
    );
  });

  const displayTerbilang = isEn
    ? doc.terbilangEn || terbilangEn(doc.grandTotal)
    : doc.terbilang || terbilangId(doc.grandTotal);

  const signatureAreaChildren: Paragraph[] = [
    new Paragraph({
      children: [new TextRun({ text: doc.company.legalName, bold: true })],
      alignment: AlignmentType.CENTER,
    }),
  ];

  if (doc.useBarcodeSignature && signatureBytes) {
    signatureAreaChildren.push(
      new Paragraph({
        children: [
          new ImageRun({
            type: 'png',
            data: signatureBytes,
            transformation: { width: 72, height: 72 },
          }),
        ],
        alignment: AlignmentType.CENTER,
      }),
      new Paragraph({
        children: [
          new TextRun({
            text: `DIGITALLY VERIFIED • ${doc.verificationHash}`,
            size: 14,
            color: '059669',
            bold: true,
          }),
        ],
        alignment: AlignmentType.CENTER,
      })
    );
  } else if (doc.useBarcodeSignature) {
    signatureAreaChildren.push(
      new Paragraph({ text: '' }),
      new Paragraph({
        children: [
          new TextRun({
            text: `[DIGITALLY VERIFIED • ${doc.verificationHash}]`,
            size: 16,
            bold: true,
            color: '059669',
          }),
        ],
        alignment: AlignmentType.CENTER,
      }),
      new Paragraph({ text: '' })
    );
  } else {
    signatureAreaChildren.push(new Paragraph({ text: '\n\n\n' }));
  }

  signatureAreaChildren.push(
    new Paragraph({
      children: [
        new TextRun({ text: doc.company.signatoryName, bold: true, underline: {} }),
      ],
      alignment: AlignmentType.CENTER,
    }),
    new Paragraph({
      children: [new TextRun(doc.company.signatoryRole)],
      alignment: AlignmentType.CENTER,
    })
  );

  const wordDoc = new Document({
    sections: [
      {
        properties: {},
        children: [
          ...(logoBytes
            ? [
                new Paragraph({
                  children: [
                    new ImageRun({
                      type: 'png',
                      data: logoBytes,
                      transformation: { width: 96, height: 48 },
                    }),
                  ],
                  alignment: AlignmentType.CENTER,
                }),
              ]
            : []),
          // Header Company
          new Paragraph({
            text: doc.company.legalName.toUpperCase(),
            heading: HeadingLevel.HEADING_1,
            alignment: AlignmentType.CENTER,
          }),
          new Paragraph({
            children: [new TextRun({ text: doc.company.address, size: 18 })],
            alignment: AlignmentType.CENTER,
          }),
          new Paragraph({
            children: [
              new TextRun({
                text: `NPWP: ${doc.company.npwp} | Telp: ${doc.company.phone} | Email: ${doc.company.email}`,
                size: 18,
              }),
            ],
            alignment: AlignmentType.CENTER,
          }),
          new Paragraph({
            text: '_________________________________________________________________________________',
            alignment: AlignmentType.CENTER,
          }),
          new Paragraph({ text: '' }),

          // Document Title & Number
          new Paragraph({
            children: [
              new TextRun({
                text: getDocumentTypeName(doc.docType, lang).toUpperCase(),
                bold: true,
                size: 28,
              }),
            ],
            alignment: AlignmentType.CENTER,
          }),
          new Paragraph({
            children: [
              new TextRun({
                text: `${isEn ? 'Number' : 'Nomor'}: ${doc.docNumber}`,
                bold: true,
                size: 22,
              }),
            ],
            alignment: AlignmentType.CENTER,
          }),
          new Paragraph({ text: '' }),

          // Details Table
          new Table({
            width: { size: 100, type: WidthType.PERCENTAGE },
            rows: [
              new TableRow({
                children: [
                  new TableCell({
                    width: { size: 50, type: WidthType.PERCENTAGE },
                    borders: {
                      top: { style: BorderStyle.NONE },
                      bottom: { style: BorderStyle.NONE },
                      left: { style: BorderStyle.NONE },
                      right: { style: BorderStyle.NONE },
                    },
                    children: [
                      new Paragraph({
                        children: [new TextRun({ text: isEn ? 'To:' : 'Kepada Yth:', bold: true })],
                      }),
                      new Paragraph({
                        children: [
                          new TextRun({ text: doc.recipientCompany || doc.recipientName, bold: true }),
                        ],
                      }),
                      new Paragraph({ children: [new TextRun(doc.recipientAddress)] }),
                      ...(doc.recipientPhone
                        ? [new Paragraph({ children: [new TextRun(`Telp/HP: ${doc.recipientPhone}`)] })]
                        : []),
                      ...(doc.recipientNpwp
                        ? [new Paragraph({ children: [new TextRun(`NPWP: ${doc.recipientNpwp}`)] })]
                        : []),
                    ],
                  }),
                  new TableCell({
                    width: { size: 50, type: WidthType.PERCENTAGE },
                    borders: {
                      top: { style: BorderStyle.NONE },
                      bottom: { style: BorderStyle.NONE },
                      left: { style: BorderStyle.NONE },
                      right: { style: BorderStyle.NONE },
                    },
                    children: [
                      new Paragraph({
                        children: [
                          new TextRun({
                            text: `${isEn ? 'Date' : 'Tanggal'}: ${formatDocDate(doc.createdAt, lang)}`,
                          }),
                        ],
                      }),
                      ...(doc.dueDate && doc.docType !== 'SPH'
                        ? [
                            new Paragraph({
                              children: [
                                new TextRun({
                                  text: `${isEn ? 'Due Date' : 'Jatuh Tempo'}: ${formatDocDate(
                                    doc.dueDate,
                                    lang
                                  )}`,
                                }),
                              ],
                            }),
                          ]
                        : []),
                      ...(doc.sourceDocNumber
                        ? [
                            new Paragraph({
                              children: [
                                new TextRun({
                                  text: `${isEn ? 'Ref Doc' : 'Ref Dokumen'}: ${doc.sourceDocNumber}`,
                                  bold: true,
                                }),
                              ],
                            }),
                          ]
                        : []),
                      ...(doc.referenceNo
                        ? [
                            new Paragraph({
                              children: [new TextRun({ text: `No. PO/Ref: ${doc.referenceNo}` })],
                            }),
                          ]
                        : []),
                    ],
                  }),
                ],
              }),
            ],
          }),
          new Paragraph({ text: '' }),

          // Formal Intro for Tanda Terima
          ...(doc.docType === 'TT'
            ? [
                new Paragraph({
                  children: [
                    new TextRun({
                      text: isEn
                        ? '"Hereby handed over the official documents / items from the first party to the second party with the following details:"'
                        : '"Bersama ini telah diserahterimakan dokumen / berkas resmi dari pihak pertama kepada pihak kedua dengan rincian kelengkapan sebagaimana tercantum pada daftar di bawah ini:"',
                      italics: true,
                    }),
                  ],
                }),
                new Paragraph({ text: '' }),
              ]
            : []),

          // Items Table
          new Table({
            width: { size: 100, type: WidthType.PERCENTAGE },
            rows: tableRows,
          }),
          new Paragraph({ text: '' }),

          // Financial Summary
          ...(isKw
            ? [
                new Paragraph({
                  children: [
                    new TextRun({
                      text: `${isEn ? 'TOTAL AMOUNT RECEIVED' : 'TOTAL PEMBAYARAN DITERIMA'}: ${formatRupiah(
                        doc.grandTotal
                      )}`,
                      bold: true,
                      size: 26,
                    }),
                  ],
                  alignment: AlignmentType.RIGHT,
                }),
                new Paragraph({
                  children: [
                    new TextRun({
                      text: isEn ? '✓ Valid & Paid in Full' : '✓ Sah & Diterima Lunas Tanpa Potongan',
                      bold: true,
                      color: '059669',
                    }),
                  ],
                  alignment: AlignmentType.RIGHT,
                }),
                new Paragraph({
                  children: [
                    new TextRun({
                      text: `${isEn ? 'Amount in Words' : 'Terbilang'}: "${displayTerbilang}"`,
                      italics: true,
                    }),
                  ],
                  alignment: AlignmentType.LEFT,
                }),
                new Paragraph({ text: '' }),
              ]
            : isPricedDoc
            ? [
                new Paragraph({
                  children: [new TextRun({ text: `Subtotal: ${formatRupiah(doc.subtotal)}`, bold: true })],
                  alignment: AlignmentType.RIGHT,
                }),
                ...(doc.discountTotal > 0
                  ? [
                      new Paragraph({
                        children: [
                          new TextRun({
                            text: `${isEn ? 'Discount' : 'Diskon'}: -${formatRupiah(doc.discountTotal)}`,
                          }),
                        ],
                        alignment: AlignmentType.RIGHT,
                      }),
                    ]
                  : []),
                new Paragraph({
                  children: [
                    new TextRun({
                      text: `${isEn ? 'Tax Base (DPP)' : 'Dasar Pengenaan Pajak (DPP)'}: ${formatRupiah(
                        doc.dpp
                      )}`,
                    }),
                  ],
                  alignment: AlignmentType.RIGHT,
                }),
                ...(doc.hasPpn
                  ? [
                      new Paragraph({
                        children: [
                          new TextRun({
                            text: `${isEn ? 'VAT' : 'PPN'} (${doc.ppnPercent}%): +${formatRupiah(
                              doc.ppnTotal
                            )}`,
                          }),
                        ],
                        alignment: AlignmentType.RIGHT,
                      }),
                    ]
                  : []),
                ...(doc.hasPph
                  ? [
                      new Paragraph({
                        children: [
                          new TextRun({
                            text: `${isEn ? 'Withholding Tax (PPh)' : 'Potongan PPh'} (${
                              doc.pphPercent || 0
                            }%): -${formatRupiah(doc.pphTotal)}`,
                          }),
                        ],
                        alignment: AlignmentType.RIGHT,
                      }),
                    ]
                  : []),
                new Paragraph({
                  children: [
                    new TextRun({
                      text: `${isEn ? 'GRAND TOTAL' : 'TOTAL AKHIR'}: ${formatRupiah(doc.grandTotal)}`,
                      bold: true,
                      size: 24,
                    }),
                  ],
                  alignment: AlignmentType.RIGHT,
                }),
                new Paragraph({
                  children: [
                    new TextRun({
                      text: `${isEn ? 'Amount in Words' : 'Terbilang'}: "${displayTerbilang}"`,
                      italics: true,
                    }),
                  ],
                  alignment: AlignmentType.LEFT,
                }),
                new Paragraph({ text: '' }),
              ]
            : []),

          // Formal Closing for Tanda Terima
          ...(doc.docType === 'TT'
            ? [
                new Paragraph({
                  children: [
                    new TextRun({
                      text: isEn
                        ? '"This handover receipt is executed and agreed upon by both parties in good, complete, and valid condition."'
                        : '"Demikian surat tanda terima ini dibuat dan disepakati oleh kedua belah pihak dengan sebenarnya dalam kondisi baik, lengkap, dan sah untuk dipergunakan sebagaimana mestinya."',
                      italics: true,
                    }),
                  ],
                }),
                new Paragraph({ text: '' }),
              ]
            : []),

          // Bank Info
          ...(isPricedDoc
            ? [
                new Paragraph({
                  children: [
                    new TextRun({
                      text: isEn ? 'Official Payment Information:' : 'Informasi Pembayaran:',
                      bold: true,
                    }),
                  ],
                }),
                new Paragraph({ children: [new TextRun(`Bank: ${doc.company.bankName}`)] }),
                new Paragraph({
                  children: [
                    new TextRun(
                      `${isEn ? 'Account No' : 'No. Rekening'}: ${doc.company.bankAccount} (A.N. ${
                        doc.company.bankAccountName
                      })`
                    ),
                  ],
                }),
                ...(doc.paymentTerms
                  ? [
                      new Paragraph({
                        children: [new TextRun(`${isEn ? 'Terms' : 'Ketentuan'}: ${doc.paymentTerms}`)],
                      }),
                    ]
                  : []),
                new Paragraph({ text: '' }),
              ]
            : []),

          // Notes
          ...(doc.notes
            ? [
                new Paragraph({
                  children: [new TextRun({ text: isEn ? 'Notes:' : 'Catatan:', bold: true })],
                }),
                new Paragraph({ children: [new TextRun(doc.notes)] }),
                new Paragraph({ text: '' }),
              ]
            : []),

          // Signature Block
          new Paragraph({ text: '' }),
          new Table({
            width: { size: 100, type: WidthType.PERCENTAGE },
            rows: [
              new TableRow({
                children: [
                  new TableCell({
                    width: { size: 50, type: WidthType.PERCENTAGE },
                    borders: {
                      top: { style: BorderStyle.NONE },
                      bottom: { style: BorderStyle.NONE },
                      left: { style: BorderStyle.NONE },
                      right: { style: BorderStyle.NONE },
                    },
                    children: [
                      new Paragraph({
                        children: [
                          new TextRun({ text: isEn ? 'Recipient / Buyer:' : 'Penerima / Pemesan:' }),
                        ],
                        alignment: AlignmentType.CENTER,
                      }),
                      new Paragraph({ text: '\n\n\n' }),
                      new Paragraph({
                        children: [new TextRun('( _________________________ )')],
                        alignment: AlignmentType.CENTER,
                      }),
                      new Paragraph({
                        children: [new TextRun(isEn ? 'Signature & Stamp' : 'Tanda Tangan & Cap')],
                        alignment: AlignmentType.CENTER,
                      }),
                    ],
                  }),
                  new TableCell({
                    width: { size: 50, type: WidthType.PERCENTAGE },
                    borders: {
                      top: { style: BorderStyle.NONE },
                      bottom: { style: BorderStyle.NONE },
                      left: { style: BorderStyle.NONE },
                      right: { style: BorderStyle.NONE },
                    },
                    children: signatureAreaChildren,
                  }),
                ],
              }),
            ],
          }),
        ],
      },
    ],
  });

  const blob = await Packer.toBlob(wordDoc);
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `${doc.docNumber.replace(/[\/\\]/g, '_')}.docx`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function getDocumentTypeName(type: string, lang: 'id' | 'en' = 'id'): string {
  if (lang === 'en') {
    switch (type) {
      case 'SPH':
        return 'Price Quotation Letter (SPH)';
      case 'PO':
        return 'Purchase Order';
      case 'DO':
        return 'Delivery Order';
      case 'INV':
        return 'Commercial Invoice';
      case 'KW':
        return 'Official Payment Receipt';
      case 'TT':
        return 'Handover Receipt';
      default:
        return type;
    }
  }
  switch (type) {
    case 'SPH':
      return 'Surat Penawaran Harga (Quotation)';
    case 'PO':
      return 'Purchase Order';
    case 'DO':
      return 'Delivery Order (Surat Jalan)';
    case 'INV':
      return 'Invoice (Faktur Tagihan)';
    case 'KW':
      return 'Kwitansi Pembayaran Resmi';
    case 'TT':
      return 'Tanda Terima Dokumen / Barang';
    default:
      return type;
  }
}

function formatDocDate(isoString: string, lang: 'id' | 'en' = 'id'): string {
  try {
    const d = new Date(isoString);
    return new Intl.DateTimeFormat(lang === 'en' ? 'en-US' : 'id-ID', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    }).format(d);
  } catch {
    return isoString;
  }
}
