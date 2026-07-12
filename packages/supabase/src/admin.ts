import { createClient } from "@supabase/supabase-js";
import type { Database } from "./database.types";

let cachedAdminClient: ReturnType<typeof createClient<Database>> | null = null;

/**
 * Service role client. RLS'i bypass eder — SADECE güvenli sunucu ortamında
 * (API route handler, Edge Function, cron job) çağrılmalı. Frontend
 * bundle'ına asla dahil edilmemelidir; bu yüzden SUPABASE_SERVICE_ROLE_KEY
 * `NEXT_PUBLIC_` öneki taşımaz.
 */
export function createSupabaseAdminClient() {
  if (typeof window !== "undefined") {
    throw new Error("createSupabaseAdminClient yalnızca sunucu tarafında çağrılabilir.");
  }
  if (!cachedAdminClient) {
    cachedAdminClient = createClient<Database>(
      process.env.NEXT_PUBLIC_SUPABASE_URL as string,
      process.env.SUPABASE_SERVICE_ROLE_KEY as string,
      { auth: { autoRefreshToken: false, persistSession: false } },
    );
  }
  return cachedAdminClient;
}
