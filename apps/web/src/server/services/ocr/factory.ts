import type { OcrProvider } from "@garantitakip/types";
import { env } from "@/lib/env";
import { MockOcrProvider } from "./mock-provider";
import { GoogleVisionOcrProvider } from "./google-vision-provider";

/**
 * OCR_PROVIDER ortam değişkenine göre uygun sağlayıcıyı döner. Yeni bir
 * sağlayıcı eklerken (Azure Document Intelligence, AWS Textract) yalnızca
 * burada bir case eklenir; domain/API katmanı OcrProvider arayüzünden
 * habersiz çalışmaya devam eder.
 */
export function getOcrProvider(): OcrProvider {
  switch (env.ocrProvider) {
    case "google_vision":
      return new GoogleVisionOcrProvider(env.ocrApiKey);
    case "azure_document_intelligence":
    case "aws_textract":
      throw new Error(
        `OCR sağlayıcısı "${env.ocrProvider}" için henüz bir implementasyon eklenmedi. OcrProvider arayüzünü implemente eden yeni bir sınıf ekleyin.`,
      );
    case "mock":
    default:
      return new MockOcrProvider();
  }
}
