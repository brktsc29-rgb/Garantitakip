import type { NextRequest } from "next/server";
import { documentIdParamSchema } from "@garantitakip/validation";
import { resolveApiAuthContext } from "@/lib/api/auth-context";
import { apiError, apiOk } from "@/lib/api/response";
import { ApiError } from "@/lib/api/errors";
import { mapDocumentRow } from "@/lib/mappers";

export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = documentIdParamSchema.parse(await params);
    const { supabase } = await resolveApiAuthContext(request);

    const { data, error } = await supabase.from("documents").select("*").eq("id", id).single();
    if (error || !data) {
      throw new ApiError("DOCUMENT_NOT_FOUND");
    }

    return apiOk(mapDocumentRow(data));
  } catch (error) {
    return apiError(error);
  }
}
