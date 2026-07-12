import type { NextRequest } from "next/server";
import { reminderListQuerySchema } from "@garantitakip/validation";
import type { CursorPage, Reminder } from "@garantitakip/types";
import { resolveApiAuthContext } from "@/lib/api/auth-context";
import { apiError, apiOk } from "@/lib/api/response";
import { decodeCursor, encodeCursor } from "@/lib/api/pagination";
import { mapReminderRow } from "@/lib/mappers";

/** Bildirimler sayfası bu uçtan kendi hatırlatmalarını (uygulama-içi bildirim geçmişi dahil) okur. */
export async function GET(request: NextRequest) {
  try {
    const { supabase, userId } = await resolveApiAuthContext(request);
    const query = reminderListQuerySchema.parse(Object.fromEntries(new URL(request.url).searchParams.entries()));

    const offset = decodeCursor(query.cursor);
    let dbQuery = supabase
      .from("reminders")
      .select("*", { count: "exact" })
      .eq("user_id", userId)
      .order("scheduled_for", { ascending: false })
      .range(offset, offset + query.limit - 1);

    if (query.status) dbQuery = dbQuery.eq("status", query.status);

    const { data, error, count } = await dbQuery;
    if (error) throw error;

    const hasMore = offset + query.limit < (count ?? 0);
    const page: CursorPage<Reminder> = {
      items: (data ?? []).map(mapReminderRow),
      nextCursor: hasMore ? encodeCursor(offset + query.limit) : null,
      hasMore,
    };

    return apiOk(page);
  } catch (error) {
    return apiError(error);
  }
}
