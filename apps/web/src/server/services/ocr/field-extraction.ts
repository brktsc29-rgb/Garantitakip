import type { OcrResult } from "@garantitakip/types";
import type { Database } from "@garantitakip/supabase";

type OcrExtractionInsert = Database["public"]["Tables"]["ocr_extractions"]["Insert"];

export interface DocumentFieldUpdate {
  merchant_name: string | null;
  invoice_number: string | null;
  document_date: string | null;
  purchase_date: string | null;
  total_amount: number | null;
  currency: string | null;
}

/** OcrResult'tan documents tablosuna yazılacak özet alanları çıkarır. */
export function buildDocumentFieldUpdate(result: OcrResult): DocumentFieldUpdate {
  const byName = new Map(result.fields.map((f) => [f.fieldName, f]));

  return {
    merchant_name: byName.get("merchant_name")?.normalizedValue ?? null,
    invoice_number: byName.get("invoice_number")?.normalizedValue ?? null,
    document_date: byName.get("document_date")?.normalizedValue ?? null,
    purchase_date:
      byName.get("purchase_date")?.normalizedValue ?? byName.get("document_date")?.normalizedValue ?? null,
    total_amount: toNumberOrNull(byName.get("total_amount")?.normalizedValue),
    currency: byName.get("currency")?.normalizedValue ?? null,
  };
}

/** ocr_extractions tablosuna kaydedilecek satırları üretir. */
export function buildOcrExtractionRows(documentId: string, result: OcrResult): OcrExtractionInsert[] {
  return result.fields.map((field) => ({
    document_id: documentId,
    field_name: field.fieldName,
    raw_value: field.rawValue,
    normalized_value: field.normalizedValue,
    confidence: field.confidence,
    source_page: field.sourcePage,
  }));
}

function toNumberOrNull(value: string | null | undefined): number | null {
  if (value == null) return null;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : null;
}
