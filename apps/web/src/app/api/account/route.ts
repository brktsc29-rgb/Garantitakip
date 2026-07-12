import type { NextRequest } from "next/server";
import { deleteAccountSchema } from "@garantitakip/validation";
import { STORAGE_BUCKET_WARRANTY_DOCUMENTS } from "@garantitakip/types";
import { createSupabaseAdminClient } from "@garantitakip/supabase";
import { resolveApiAuthContext } from "@/lib/api/auth-context";
import { apiError, apiOk } from "@/lib/api/response";
import { writeAuditLog } from "@/server/services/audit-service";

/**
 * Hesap silme: kalıcıdır (spec §24 "kalıcı silme"). Storage dosyaları
 * elle silinir (Storage, auth.users'a FK ile bağlı olmadığından cascade
 * olmaz); veritabanı kayıtları ise `on delete cascade` ile auth.users
 * silindiğinde otomatik temizlenir. Bu işlem geri alınamaz; bu yüzden
 * kullanıcıdan bir onay metni istenir.
 */
export async function DELETE(request: NextRequest) {
  try {
    const { userId } = await resolveApiAuthContext(request);
    deleteAccountSchema.parse(await request.json());

    const admin = createSupabaseAdminClient();

    const { data: documents } = await admin
      .from("documents")
      .select("storage_path, optimized_storage_path, thumbnail_storage_path")
      .eq("user_id", userId);

    const { data: documentIds } = await admin.from("documents").select("id").eq("user_id", userId);
    const { data: pages } = documentIds && documentIds.length > 0
      ? await admin
          .from("document_pages")
          .select("storage_path")
          .in("document_id", documentIds.map((d) => d.id))
      : { data: [] as { storage_path: string }[] };

    const allPaths = [
      ...(documents ?? []).flatMap((d) => [d.storage_path, d.optimized_storage_path, d.thumbnail_storage_path]),
      ...(pages ?? []).map((p) => p.storage_path),
    ].filter((p): p is string => !!p);

    if (allPaths.length > 0) {
      await admin.storage.from(STORAGE_BUCKET_WARRANTY_DOCUMENTS).remove(allPaths);
    }

    await writeAuditLog({ userId, action: "account.deleted", entityType: "profile", entityId: userId });

    const { error } = await admin.auth.admin.deleteUser(userId);
    if (error) throw error;

    return apiOk({ success: true as const });
  } catch (error) {
    return apiError(error);
  }
}
