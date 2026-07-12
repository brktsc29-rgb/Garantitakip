import type { NextRequest } from "next/server";
import { registerDeviceTokenSchema } from "@garantitakip/validation";
import { resolveApiAuthContext } from "@/lib/api/auth-context";
import { apiError, apiOk } from "@/lib/api/response";

/**
 * Mobil (Expo) veya web push token kaydı. Bir kullanıcı birden fazla
 * cihaza sahip olabilir (unique(user_id, device_id) — bkz. migration 0011).
 */
export async function POST(request: NextRequest) {
  try {
    const { supabase, userId } = await resolveApiAuthContext(request);
    const body = registerDeviceTokenSchema.parse(await request.json());

    const { data, error } = await supabase
      .from("device_tokens")
      .upsert(
        {
          user_id: userId,
          device_id: body.deviceId,
          platform: body.platform,
          push_provider: body.pushProvider,
          push_token: body.pushToken,
          app_version: body.appVersion ?? null,
          is_active: true,
          last_seen_at: new Date().toISOString(),
        },
        { onConflict: "user_id,device_id" },
      )
      .select("*")
      .single();

    if (error || !data) throw error ?? new Error("Cihaz token'ı kaydedilemedi.");

    return apiOk({
      id: data.id,
      userId: data.user_id,
      deviceId: data.device_id,
      platform: data.platform,
      pushProvider: data.push_provider,
      pushToken: data.push_token,
      appVersion: data.app_version,
      isActive: data.is_active,
      lastSeenAt: data.last_seen_at,
      createdAt: data.created_at,
      updatedAt: data.updated_at,
    });
  } catch (error) {
    return apiError(error);
  }
}
