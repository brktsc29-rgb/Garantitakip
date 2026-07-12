import type { NextRequest } from "next/server";
import { documentIdParamSchema } from "@garantitakip/validation";
import type { DocumentStatusResponse } from "@garantitakip/types";
import { resolveApiAuthContext } from "@/lib/api/auth-context";
import { apiError, apiOk } from "@/lib/api/response";
import { ApiError } from "@/lib/api/errors";

/** Frontend'in belirli aralıklarla (polling) veya Realtime yerine sorgulayabileceği hafif durum ucu. */
export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = documentIdParamSchema.parse(await params);
    const { supabase } = await resolveApiAuthContext(request);

    const { data, error } = await supabase
      .from("documents")
      .select("id, ocr_status, ocr_attempt_count, ocr_error")
      .eq("id", id)
      .single();

    if (error || !data) {
      throw new ApiError("DOCUMENT_NOT_FOUND");
    }

    const response: DocumentStatusResponse = {
      documentId: data.id,
      ocrStatus: data.ocr_status,
      ocrAttemptCount: data.ocr_attempt_count,
      ocrError: data.ocr_error,
    };
    return apiOk(response);
  } catch (error) {
    return apiError(error);
  }
}
