import { describe, expect, it } from "vitest";
import type { OcrResult } from "@garantitakip/types";
import { buildDocumentFieldUpdate, buildOcrExtractionRows } from "../field-extraction";

function makeResult(overrides: Partial<OcrResult> = {}): OcrResult {
  return {
    documentType: "receipt",
    rawText: "örnek metin",
    fields: [],
    lineItems: [],
    ...overrides,
  };
}

describe("buildDocumentFieldUpdate", () => {
  it("OCR alanlarını documents tablosu güncellemesine dönüştürür", () => {
    const result = makeResult({
      fields: [
        { fieldName: "merchant_name", rawValue: "MediaMarkt", normalizedValue: "Media Markt", confidence: 0.9, sourcePage: 1 },
        { fieldName: "total_amount", rawValue: "199,90", normalizedValue: "199.9", confidence: 0.8, sourcePage: 1 },
        { fieldName: "currency", rawValue: "TL", normalizedValue: "TRY", confidence: 0.8, sourcePage: 1 },
      ],
    });

    const update = buildDocumentFieldUpdate(result);
    expect(update.merchant_name).toBe("Media Markt");
    expect(update.total_amount).toBe(199.9);
    expect(update.currency).toBe("TRY");
  });

  it("purchase_date yoksa document_date'e geri düşer", () => {
    const result = makeResult({
      fields: [{ fieldName: "document_date", rawValue: "12.07.2026", normalizedValue: "2026-07-12", confidence: 0.9, sourcePage: 1 }],
    });

    expect(buildDocumentFieldUpdate(result).purchase_date).toBe("2026-07-12");
  });

  it("eksik alanlar için null döner", () => {
    const update = buildDocumentFieldUpdate(makeResult());
    expect(update.merchant_name).toBeNull();
    expect(update.total_amount).toBeNull();
  });
});

describe("buildOcrExtractionRows", () => {
  it("her alan için document_id'li bir satır üretir", () => {
    const result = makeResult({
      fields: [{ fieldName: "merchant_name", rawValue: "X", normalizedValue: "X", confidence: 0.5, sourcePage: 1 }],
    });

    const rows = buildOcrExtractionRows("doc-1", result);
    expect(rows).toHaveLength(1);
    expect(rows[0]).toMatchObject({ document_id: "doc-1", field_name: "merchant_name", confidence: 0.5 });
  });
});
