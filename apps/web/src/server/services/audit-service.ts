import { createSupabaseAdminClient, type Json } from "@garantitakip/supabase";

/**
 * Denetim kaydı yazar. Service role ile çalışır çünkü audit_logs tablosuna
 * normal kullanıcı client'ları insert yapamaz (yalnızca kendi kayıtlarını
 * okuyabilir, bkz. RLS). Admin erişimleri de bu fonksiyonla kaydedilir
 * (spec §3 "Admin erişimleri kayıt altına alınmalı").
 */
export async function writeAuditLog(params: {
  userId: string | null;
  action: string;
  entityType: string;
  entityId?: string | null;
  metadata?: Record<string, unknown> | null;
  ipAddress?: string | null;
  userAgent?: string | null;
}) {
  const admin = createSupabaseAdminClient();
  const { error } = await admin.from("audit_logs").insert({
    user_id: params.userId,
    action: params.action,
    entity_type: params.entityType,
    entity_id: params.entityId ?? null,
    metadata: (params.metadata as Json | undefined) ?? null,
    ip_address: params.ipAddress ?? null,
    user_agent: params.userAgent ?? null,
  });

  if (error) {
    // eslint-disable-next-line no-console
    console.error("[audit] denetim kaydı yazılamadı:", error.message);
  }
}
