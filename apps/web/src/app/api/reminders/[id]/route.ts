import type { NextRequest } from "next/server";
import { updateReminderSchema } from "@garantitakip/validation";
import { uuidSchema } from "@garantitakip/validation";
import { resolveApiAuthContext } from "@/lib/api/auth-context";
import { apiError, apiOk } from "@/lib/api/response";
import { ApiError } from "@/lib/api/errors";
import { mapReminderRow } from "@/lib/mappers";

/** Kullanıcı bir hatırlatmayı okundu/iptal işaretleyebilir veya kanalını değiştirebilir. */
export async function PATCH(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    uuidSchema.parse(id);
    const { supabase } = await resolveApiAuthContext(request);
    const body = updateReminderSchema.parse(await request.json());

    const { data, error } = await supabase
      .from("reminders")
      .update({ status: body.status, channel: body.channel })
      .eq("id", id)
      .select("*")
      .single();

    if (error || !data) {
      throw new ApiError("NOT_FOUND");
    }

    return apiOk(mapReminderRow(data));
  } catch (error) {
    return apiError(error);
  }
}
