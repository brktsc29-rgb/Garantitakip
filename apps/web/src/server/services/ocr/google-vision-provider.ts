import { normalizeAmount, normalizeCurrency, parseOcrDate } from "@garantitakip/domain";
import type { OcrExtractedField, OcrInput, OcrProvider, OcrResult } from "@garantitakip/types";

const VISION_ENDPOINT = "https://vision.googleapis.com/v1/images:annotate";

/**
 * Google Cloud Vision (DOCUMENT_TEXT_DETECTION) tabanlı gerçek OCR sağlayıcısı.
 * Vision API yalnızca ham metin çıkarır; yapılandırılmış alanlara dönüştürme
 * burada basit kural tabanlı bir metin ayrıştırıcıyla yapılır. Üretimde daha
 * yüksek doğruluk için Azure Document Intelligence'ın "prebuilt-receipt" /
 * "prebuilt-invoice" modelleri veya AWS Textract AnalyzeExpense gibi
 * alana özel bir uç noktaya geçilmesi önerilir — bu durumda yalnızca bu
 * dosya değişir, domain katmanı etkilenmez (bkz. OcrProvider arayüzü).
 */
export class GoogleVisionOcrProvider implements OcrProvider {
  readonly name = "google_vision";

  constructor(private readonly apiKey: string) {}

  async analyzeDocument(input: OcrInput): Promise<OcrResult> {
    const imageResponse = await fetch(input.fileUrl);
    if (!imageResponse.ok) {
      throw new Error(`Belge indirilemedi: ${imageResponse.status}`);
    }
    const imageBuffer = Buffer.from(await imageResponse.arrayBuffer());
    const base64Content = imageBuffer.toString("base64");

    const response = await fetch(`${VISION_ENDPOINT}?key=${this.apiKey}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        requests: [
          {
            image: { content: base64Content },
            features: [{ type: "DOCUMENT_TEXT_DETECTION" }],
          },
        ],
      }),
    });

    if (!response.ok) {
      throw new Error(`Google Vision API hatası: ${response.status}`);
    }

    const payload = (await response.json()) as {
      responses?: Array<{ fullTextAnnotation?: { text?: string } }>;
    };
    const rawText = payload.responses?.[0]?.fullTextAnnotation?.text ?? "";

    return {
      documentType: null,
      rawText,
      fields: extractFieldsFromRawText(rawText),
      lineItems: [],
      providerRawResponse: payload,
    };
  }
}

/** Ham OCR metninden basit regex kurallarıyla alan çıkarımı (best-effort). */
function extractFieldsFromRawText(rawText: string): OcrExtractedField[] {
  const fields: OcrExtractedField[] = [];

  const dateMatch = rawText.match(/\b(\d{1,2}[./-]\d{1,2}[./-]\d{4})\b/);
  const dateGroup = dateMatch?.[1];
  if (dateGroup) {
    const parsed = parseOcrDate(dateGroup);
    if (parsed) {
      fields.push({
        fieldName: "document_date",
        rawValue: dateGroup,
        normalizedValue: parsed,
        confidence: 0.5,
        sourcePage: 1,
      });
    }
  }

  const amountMatch = rawText.match(/(?:toplam|total)\s*[:\-]?\s*([\d.,]+)\s*(TL|TRY|USD|EUR|₺|\$|€)?/i);
  const amountGroup = amountMatch?.[1];
  if (amountMatch && amountGroup) {
    const amount = normalizeAmount(amountGroup);
    if (amount !== null) {
      fields.push({
        fieldName: "total_amount",
        rawValue: amountMatch[0],
        normalizedValue: String(amount),
        confidence: 0.45,
        sourcePage: 1,
      });
    }
    const currency = normalizeCurrency(amountMatch[2] ?? amountMatch[0]);
    if (currency) {
      fields.push({
        fieldName: "currency",
        rawValue: amountMatch[2] ?? null,
        normalizedValue: currency,
        confidence: 0.45,
        sourcePage: 1,
      });
    }
  }

  return fields;
}
