import type { SupabaseClient } from "@supabase/supabase-js";
import { buildDocumentStoragePath } from "@garantitakip/domain";
import type { ImageQualityWarning } from "./image-optimization-service";
import { ensureNonHeicBuffer, optimizeDocumentImage } from "./image-optimization-service";
import { downloadStorageAsset, uploadOptimizedAsset } from "./storage-service";

export interface DocumentOptimizationResult {
  optimizedStoragePath: string | null;
  thumbnailStoragePath: string | null;
  width: number | null;
  height: number | null;
  qualityWarnings: ImageQualityWarning[];
}

/**
 * Belgeyi optimize eder ve optimized/thumbnail varyantlarını Storage'a yükler.
 * PDF belgeler bu sürümde optimize edilmez (sayfa render/rasterizasyonu
 * ileride eklenebilir); yalnızca görsel belgeler (JPEG/PNG/WebP/HEIC) işlenir.
 */
export async function optimizeAndStoreDocumentImage(params: {
  supabase: SupabaseClient;
  userId: string;
  documentId: string;
  originalStoragePath: string;
  mimeType: string;
}): Promise<DocumentOptimizationResult> {
  if (params.mimeType === "application/pdf") {
    return { optimizedStoragePath: null, thumbnailStoragePath: null, width: null, height: null, qualityWarnings: [] };
  }

  const originalBuffer = await downloadStorageAsset(params.supabase, params.originalStoragePath);
  const normalizedBuffer = await ensureNonHeicBuffer(originalBuffer, params.mimeType);
  const optimized = await optimizeDocumentImage(normalizedBuffer);

  const optimizedPath = buildDocumentStoragePath({
    userId: params.userId,
    documentId: params.documentId,
    kind: "optimized",
  });
  const thumbnailPath = buildDocumentStoragePath({
    userId: params.userId,
    documentId: params.documentId,
    kind: "thumbnail",
  });

  await uploadOptimizedAsset(params.supabase, optimizedPath, optimized.optimized.buffer, "image/webp");
  await uploadOptimizedAsset(params.supabase, thumbnailPath, optimized.thumbnail.buffer, "image/webp");

  return {
    optimizedStoragePath: optimizedPath,
    thumbnailStoragePath: thumbnailPath,
    width: optimized.originalWidth,
    height: optimized.originalHeight,
    qualityWarnings: optimized.qualityWarnings,
  };
}
