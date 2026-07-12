import type { SupabaseClient } from "@supabase/supabase-js";
import { DEFAULT_FREE_PLAN_MONTHLY_OCR_QUOTA } from "@garantitakip/types";
import { ApiError } from "@/lib/api/errors";

/**
 * Kullanıcının aylık OCR belge kotasını kontrol eder. Ödeme sistemi ilk
 * sürümde yok ama veri modeli (profiles.plan, profiles.monthly_ocr_quota)
 * ileride plana göre kota uygulamaya hazırdır.
 */
export async function assertOcrQuotaAvailable(supabase: SupabaseClient, userId: string) {
  const { data: profile } = await supabase
    .from("profiles")
    .select("monthly_ocr_quota")
    .eq("id", userId)
    .single();

  const quota = profile?.monthly_ocr_quota ?? DEFAULT_FREE_PLAN_MONTHLY_OCR_QUOTA;

  const monthStart = new Date();
  monthStart.setUTCDate(1);
  monthStart.setUTCHours(0, 0, 0, 0);

  const { count } = await supabase
    .from("documents")
    .select("id", { count: "exact", head: true })
    .eq("user_id", userId)
    .gte("created_at", monthStart.toISOString());

  if ((count ?? 0) >= quota) {
    throw new ApiError("OCR_QUOTA_EXCEEDED");
  }
}
