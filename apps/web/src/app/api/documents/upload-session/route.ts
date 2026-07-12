import type { NextRequest } from "next/server";
import { validateUploadedFile } from "@garantitakip/domain";
import { uploadSessionSchema } from "@garantitakip/validation";
import type { UploadSessionResponse } from "@garantitakip/types";
import { resolveApiAuthContext } from "@/lib/api/auth-context";
import { apiError, apiOk } from "@/lib/api/response";
import { ApiError } from "@/lib/api/errors";
import { enforceRateLimit, getClientIdentifier } from "@/lib/api/rate-limit";
import { buildStoragePath, createSignedUploadUrl } from "@/server/services/storage-service";
import { assertOcrQuotaAvailable } from "@/server/services/quota-service";
import { writeAuditLog } from "@/server/services/audit-service";

export async function POST(request: NextRequest) {
  try {
    const { supabase, userId } = await resolveApiAuthContext(request);
    enforceRateLimit({ key: getClientIdentifier(request, userId), limit: 20, windowMs: 60_000 });

    const body = uploadSessionSchema.parse(await request.json());

    const validation = validateUploadedFile({ mimeType: body.mimeType, fileSize: body.fileSize });
    if (!validation.valid) {
      throw new ApiError(validation.errorCode === "FILE_TOO_LARGE" ? "FILE_TOO_LARGE" : "UNSUPPORTED_FILE_TYPE");
    }

    await assertOcrQuotaAvailable(supabase, userId);

    // Aynı dosya (hash) daha önce yüklendiyse tekrar yükleme yapılmaz (idempotency).
    const { data: existing } = await supabase
      .from("documents")
      .select("id, storage_path")
      .eq("user_id", userId)
      .eq("file_hash", body.fileHash)
      .maybeSingle();

    if (existing) {
      const response: UploadSessionResponse = {
        documentId: existing.id,
        storageBucket: "warranty-documents",
        storagePath: existing.storage_path,
        uploadUrl: "",
        isDuplicate: true,
      };
      return apiOk(response);
    }

    const { data: document, error } = await supabase
      .from("documents")
      .insert({
        user_id: userId,
        document_type: body.documentType,
        storage_bucket: "warranty-documents",
        storage_path: "",
        original_filename: body.originalFilename,
        mime_type: body.mimeType,
        file_size: body.fileSize,
        file_hash: body.fileHash,
        ocr_status: "uploaded",
      })
      .select("id")
      .single();

    if (error || !document) {
      throw new ApiError("INTERNAL_ERROR", undefined, error?.message);
    }

    const isPdf = body.mimeType === "application/pdf";
    const storagePath = buildStoragePath({
      userId,
      documentId: document.id,
      kind: isPdf ? "source.pdf" : "original",
    });

    await supabase.from("documents").update({ storage_path: storagePath }).eq("id", document.id);

    const signed = await createSignedUploadUrl(supabase, storagePath);

    await writeAuditLog({
      userId,
      action: "document.upload_session_created",
      entityType: "document",
      entityId: document.id,
    });

    const response: UploadSessionResponse = {
      documentId: document.id,
      storageBucket: "warranty-documents",
      storagePath,
      uploadUrl: signed.signedUrl,
      isDuplicate: false,
    };
    return apiOk(response);
  } catch (error) {
    return apiError(error);
  }
}
