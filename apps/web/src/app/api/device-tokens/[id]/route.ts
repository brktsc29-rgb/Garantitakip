import type { NextRequest } from "next/server";
import { uuidSchema } from "@garantitakip/validation";
import { resolveApiAuthContext } from "@/lib/api/auth-context";
import { apiError, apiOk } from "@/lib/api/response";
import { ApiError } from "@/lib/api/errors";

export async function DELETE(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    uuidSchema.parse(id);
    const { supabase } = await resolveApiAuthContext(request);

    const { data, error } = await supabase.from("device_tokens").delete().eq("id", id).select("id").single();
    if (error || !data) {
      throw new ApiError("NOT_FOUND");
    }

    return apiOk({ success: true as const });
  } catch (error) {
    return apiError(error);
  }
}
