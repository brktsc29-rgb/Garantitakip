import type { NextRequest } from "next/server";
import { documentIdParamSchema } from "@garantitakip/validation";
import { MAX_OCR_AUTO_RETRY_COUNT } from "@garantitakip/types";
import type { Database } from "@garantitakip/supabase";
import { resolveApiAuthContext } from "@/lib/api/auth-context";
import { apiError, apiOk } from "@/lib/api/response";
import { ApiError } from "@/lib/api/errors";
import { enforceRateLimit, getClientIdentifier } from "@/lib/api/rate-limit";
import { createSignedViewUrl } from "@/server/services/storage-service";
import { getOcrProvider } from "@/server/services/ocr/factory";
import { buildDocumentFieldUpdate, buildOcrExtractionRows } from "@/server/services/ocr/field-extraction";
import { optimizeAndStoreDocumentImage } from "@/server/services/document-optimization-service";

/**
 * OCR işlemini tetikler. MVP'de senkron çalışır (mock sağlayıcı anında
 * döner); gerçek sağlayıcılarla üretimde bu işlemin bir kuyruk/worker'a
 * (Supabase Edge Function + pg_cron veya Inngest/Trigger.dev) taşınması ve
 * bu uç noktanın yalnızca "queued" durumuna geçirip işi tetiklemesi önerilir.
 */
export async function POST(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id: documentId } = documentIdParamSchema.parse(await params);
    const { supabase, userId } = await resolveApiAuthContext(request);
    enforceRateLimit({ key: getClientIdentifier(request, userId), limit: 20, windowMs: 60_000 });

    const { data: document } = await supabase
      .from("documents")
      .select("id, storage_path, mime_type, page_count, ocr_attempt_count, ocr_status, optimized_storage_path")
      .eq("id", documentId)
      .single();

    if (!document) {
      throw new ApiError("DOCUMENT_NOT_FOUND");
    }

    if (document.ocr_attempt_count >= MAX_OCR_AUTO_RETRY_COUNT && document.ocr_status === "failed") {
      await supabase.from("documents").update({ ocr_status: "manual_entry_required" }).eq("id", documentId);
      return apiOk({ ocrStatus: "manual_entry_required" });
    }

    await supabase
      .from("documents")
      .update({ ocr_status: "processing", ocr_attempt_count: document.ocr_attempt_count + 1 })
      .eq("id", documentId);

    try {
      let optimizedStoragePath = document.optimized_storage_path;
      if (!optimizedStoragePath) {
        const optimization = await optimizeAndStoreDocumentImage({
          supabase,
          userId,
          documentId,
          originalStoragePath: document.storage_path,
          mimeType: document.mime_type,
        });
        optimizedStoragePath = optimization.optimizedStoragePath;
        await supabase
          .from("documents")
          .update({
            optimized_storage_path: optimization.optimizedStoragePath,
            thumbnail_storage_path: optimization.thumbnailStoragePath,
            width: optimization.width,
            height: optimization.height,
          })
          .eq("id", documentId);
      }

      const fileUrl = await createSignedViewUrl(supabase, optimizedStoragePath ?? document.storage_path);
      if (!fileUrl) {
        throw new ApiError("INTERNAL_ERROR", "Belge dosyasına erişilemedi.");
      }

      const provider = getOcrProvider();
      const result = await provider.analyzeDocument({
        documentId,
        fileUrl,
        mimeType: document.mime_type,
        pageCount: document.page_count,
      });

      const fieldUpdate = buildDocumentFieldUpdate(result);
      const extractionRows = buildOcrExtractionRows(documentId, result);

      if (extractionRows.length > 0) {
        await supabase.from("ocr_extractions").insert(extractionRows);
      }

      await supabase
        .from("documents")
        .update({
          ...fieldUpdate,
          raw_ocr_text: result.rawText,
          ocr_provider: provider.name,
          ocr_status: "needs_review",
          ocr_error: null,
          line_items: result.lineItems as unknown as Database["public"]["Tables"]["documents"]["Row"]["line_items"],
        })
        .eq("id", documentId);

      return apiOk({ ocrStatus: "needs_review" });
    } catch (ocrError) {
      const nextAttemptCount = document.ocr_attempt_count + 1;
      const nextStatus = nextAttemptCount >= MAX_OCR_AUTO_RETRY_COUNT ? "manual_entry_required" : "retrying";
      await supabase
        .from("documents")
        .update({
          ocr_status: nextStatus,
          ocr_error: ocrError instanceof Error ? ocrError.message : "Bilinmeyen OCR hatası",
        })
        .eq("id", documentId);

      return apiOk({ ocrStatus: nextStatus });
    }
  } catch (error) {
    return apiError(error);
  }
}
