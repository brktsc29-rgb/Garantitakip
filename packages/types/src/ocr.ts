import type { OcrFieldName } from "./enums";

/** OCR sağlayıcısına gönderilen girdi. Sağlayıcıdan bağımsızdır. */
export interface OcrInput {
  documentId: string;
  /** Signed URL veya sağlayıcının erişebileceği geçici erişim adresi. */
  fileUrl: string;
  mimeType: string;
  pageCount: number;
}

export interface OcrExtractedField {
  fieldName: OcrFieldName;
  rawValue: string | null;
  normalizedValue: string | null;
  /** 0.00 - 1.00 arası güven skoru. Sağlayıcı vermiyorsa null. */
  confidence: number | null;
  sourcePage: number | null;
}

/** Bir belgede tespit edilen tek bir ürün satırı (çoklu ürünlü fiş/fatura senaryosu). */
export interface OcrLineItem {
  productName: string | null;
  brand: string | null;
  model: string | null;
  sku: string | null;
  serialNumber: string | null;
  imei: string | null;
  quantity: number | null;
  unitPrice: number | null;
  confidence: number | null;
}

export interface OcrResult {
  documentType: string | null;
  fields: OcrExtractedField[];
  lineItems: OcrLineItem[];
  rawText: string;
  /** Sağlayıcının ham yanıtı; hata ayıklama amaçlı, hassas veri içerebileceğinden loglanmamalı. */
  providerRawResponse?: unknown;
}

/**
 * OCR sağlayıcıları için ortak arayüz. Sağlayıcıya özel kod (Google Vision,
 * Azure Document Intelligence, AWS Textract, mock) bu arayüzü implemente eder
 * ve domain katmanına asla sızmaz.
 */
export interface OcrProvider {
  readonly name: string;
  analyzeDocument(input: OcrInput): Promise<OcrResult>;
}
