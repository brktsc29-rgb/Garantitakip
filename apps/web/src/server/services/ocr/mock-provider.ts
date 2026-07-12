import type { OcrInput, OcrLineItem, OcrProvider, OcrResult } from "@garantitakip/types";

/**
 * Gerçek OCR API anahtarı olmadan geliştirmeyi mümkün kılan sahte sağlayıcı
 * (bkz. spec §30 "Demo ve geliştirme modu"). documentId'den türetilen
 * deterministik bir tohum kullanır, böylece aynı belge her seferinde aynı
 * sahte sonucu üretir (testlerde kararlılık sağlar).
 */
export class MockOcrProvider implements OcrProvider {
  readonly name = "mock";

  async analyzeDocument(input: OcrInput): Promise<OcrResult> {
    const seed = hashSeed(input.documentId);
    const sample = MOCK_SAMPLES[seed % MOCK_SAMPLES.length] as MockSample;

    return {
      documentType: sample.documentType,
      rawText: sample.rawText,
      fields: sample.fields.map((f) => ({ ...f })),
      lineItems: sample.lineItems.map((li) => ({ ...li })),
      providerRawResponse: { mock: true, sample: sample.label },
    };
  }
}

function hashSeed(value: string): number {
  let hash = 0;
  for (let i = 0; i < value.length; i += 1) {
    hash = (hash * 31 + value.charCodeAt(i)) >>> 0;
  }
  return hash;
}

interface MockSample {
  label: string;
  documentType: string;
  rawText: string;
  fields: OcrResult["fields"];
  lineItems: OcrLineItem[];
}

const MOCK_SAMPLES: MockSample[] = [
  {
    label: "samsung-tv-fis",
    documentType: "receipt",
    rawText:
      "MEDIA MARKT TİCARET A.Ş.\nVergi No: 1234567890\nFİŞ NO: 000123\nTARİH: 12.07.2026\n" +
      "SAMSUNG 55 CU7000 UHD TV x1 21.999,00 TL\nTOPLAM: 21.999,00 TL\nGARANTİ SÜRESİ: 24 AY",
    fields: [
      { fieldName: "merchant_name", rawValue: "MEDIA MARKT TİCARET A.Ş.", normalizedValue: "Media Markt", confidence: 0.95, sourcePage: 1 },
      { fieldName: "tax_number", rawValue: "1234567890", normalizedValue: "1234567890", confidence: 0.9, sourcePage: 1 },
      { fieldName: "invoice_number", rawValue: "000123", normalizedValue: "000123", confidence: 0.92, sourcePage: 1 },
      { fieldName: "document_date", rawValue: "12.07.2026", normalizedValue: "2026-07-12", confidence: 0.93, sourcePage: 1 },
      { fieldName: "purchase_date", rawValue: "12.07.2026", normalizedValue: "2026-07-12", confidence: 0.93, sourcePage: 1 },
      { fieldName: "total_amount", rawValue: "21.999,00 TL", normalizedValue: "21999.00", confidence: 0.9, sourcePage: 1 },
      { fieldName: "currency", rawValue: "TL", normalizedValue: "TRY", confidence: 0.9, sourcePage: 1 },
      { fieldName: "warranty_duration_months", rawValue: "24 AY", normalizedValue: "24", confidence: 0.7, sourcePage: 1 },
    ],
    lineItems: [
      {
        productName: "Samsung 55 CU7000 UHD TV",
        brand: "Samsung",
        model: "CU7000",
        sku: null,
        serialNumber: null,
        imei: null,
        quantity: 1,
        unitPrice: 21999.0,
        confidence: 0.88,
      },
    ],
  },
  {
    label: "elektronik-market-cok-urunlu-fatura",
    documentType: "invoice",
    rawText:
      "TEKNOSA İÇ VE DIŞ TİC. A.Ş.\nVergi No: 9876543210\nFATURA NO: FT2026000456\nTARİH: 01.06.2026\n" +
      "APPLE İPHONE 15 128GB x1 45.999,00 TL\nAPPLE MAGSAFE ŞARJ CİHAZI x1 1.299,00 TL\n" +
      "TOPLAM: 47.298,00 TL",
    fields: [
      { fieldName: "merchant_name", rawValue: "TEKNOSA İÇ VE DIŞ TİC. A.Ş.", normalizedValue: "Teknosa", confidence: 0.94, sourcePage: 1 },
      { fieldName: "tax_number", rawValue: "9876543210", normalizedValue: "9876543210", confidence: 0.85, sourcePage: 1 },
      { fieldName: "invoice_number", rawValue: "FT2026000456", normalizedValue: "FT2026000456", confidence: 0.9, sourcePage: 1 },
      { fieldName: "document_date", rawValue: "01.06.2026", normalizedValue: "2026-06-01", confidence: 0.91, sourcePage: 1 },
      { fieldName: "purchase_date", rawValue: "01.06.2026", normalizedValue: "2026-06-01", confidence: 0.91, sourcePage: 1 },
      { fieldName: "total_amount", rawValue: "47.298,00 TL", normalizedValue: "47298.00", confidence: 0.88, sourcePage: 1 },
      { fieldName: "currency", rawValue: "TL", normalizedValue: "TRY", confidence: 0.88, sourcePage: 1 },
      { fieldName: "imei", rawValue: null, normalizedValue: null, confidence: 0.2, sourcePage: 1 },
    ],
    lineItems: [
      {
        productName: "Apple iPhone 15 128GB",
        brand: "Apple",
        model: "iPhone 15",
        sku: null,
        serialNumber: null,
        imei: null,
        quantity: 1,
        unitPrice: 45999.0,
        confidence: 0.86,
      },
      {
        productName: "Apple MagSafe Şarj Cihazı",
        brand: "Apple",
        model: "MagSafe",
        sku: null,
        serialNumber: null,
        imei: null,
        quantity: 1,
        unitPrice: 1299.0,
        confidence: 0.8,
      },
    ],
  },
  {
    label: "dusuk-guvenli-bulanik-fis",
    documentType: "receipt",
    rawText: "OKUNAMAYAN FİŞ - BULANIK GÖRÜNTÜ\n... 199,90 TL ...",
    fields: [
      { fieldName: "merchant_name", rawValue: null, normalizedValue: null, confidence: 0.25, sourcePage: 1 },
      { fieldName: "total_amount", rawValue: "199,90", normalizedValue: "199.90", confidence: 0.4, sourcePage: 1 },
      { fieldName: "purchase_date", rawValue: null, normalizedValue: null, confidence: 0.1, sourcePage: 1 },
    ],
    lineItems: [
      {
        productName: null,
        brand: null,
        model: null,
        sku: null,
        serialNumber: null,
        imei: null,
        quantity: 1,
        unitPrice: 199.9,
        confidence: 0.35,
      },
    ],
  },
];
