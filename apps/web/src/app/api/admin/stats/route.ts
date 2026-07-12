import type { NextRequest } from "next/server";
import type { AdminDashboardStats } from "@garantitakip/types";
import { requireAdmin } from "@/lib/api/auth-context";
import { apiError, apiOk } from "@/lib/api/response";
import { writeAuditLog } from "@/server/services/audit-service";

/**
 * Admin panel istatistikleri. get_admin_stats() SQL fonksiyonu role=admin
 * kontrolünü DB seviyesinde de tekrar yapar (defense in depth). Her admin
 * erişimi denetim kaydına yazılır (spec §3).
 */
export async function GET(request: NextRequest) {
  try {
    const { supabase, userId } = await requireAdmin(request);
    const { data, error } = await supabase.rpc("get_admin_stats");
    if (error) throw error;

    await writeAuditLog({
      userId,
      action: "admin.stats_viewed",
      entityType: "admin_dashboard",
      ipAddress: request.headers.get("x-forwarded-for"),
      userAgent: request.headers.get("user-agent"),
    });

    return apiOk(data as unknown as AdminDashboardStats);
  } catch (error) {
    return apiError(error);
  }
}
