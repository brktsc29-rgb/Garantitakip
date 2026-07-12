import type { NextRequest } from "next/server";
import { createSupabaseBearerClient } from "@garantitakip/supabase";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { ApiError } from "./errors";

/**
 * API rotaları hem web'in cookie tabanlı oturumuyla hem de mobil
 * istemcilerin `Authorization: Bearer <token>` başlığıyla çalışabilmelidir.
 * Bearer başlığı varsa öncelik ona verilir (mobil/harici istemci senaryosu).
 */
export async function resolveApiAuthContext(request: NextRequest) {
  const authHeader = request.headers.get("authorization");
  const bearerToken = authHeader?.toLowerCase().startsWith("bearer ")
    ? authHeader.slice(7).trim()
    : null;

  const supabase = bearerToken
    ? createSupabaseBearerClient(bearerToken)
    : await createSupabaseServerClient();

  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) {
    throw new ApiError("UNAUTHORIZED");
  }

  return { supabase, userId: user.id };
}

export async function requireAdmin(request: NextRequest) {
  const context = await resolveApiAuthContext(request);
  const { data: profile } = await context.supabase
    .from("profiles")
    .select("role")
    .eq("id", context.userId)
    .single();

  if (profile?.role !== "admin") {
    throw new ApiError("FORBIDDEN");
  }

  return context;
}
