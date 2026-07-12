import type { NextRequest } from "next/server";
import { resolveApiAuthContext } from "@/lib/api/auth-context";
import { apiError, apiOk } from "@/lib/api/response";
import { getDashboardSummary } from "@/server/services/dashboard-service";

/** Tek veritabanı fonksiyonu çağrısıyla (get_dashboard_summary) tüm özet kartları hesaplar. */
export async function GET(request: NextRequest) {
  try {
    const { supabase } = await resolveApiAuthContext(request);
    const summary = await getDashboardSummary(supabase);
    return apiOk(summary);
  } catch (error) {
    return apiError(error);
  }
}
