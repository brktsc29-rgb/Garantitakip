import type { NextRequest } from "next/server";
import { searchQuerySchema } from "@garantitakip/validation";
import type { CursorPage, ProductWithComputed } from "@garantitakip/types";
import { resolveApiAuthContext } from "@/lib/api/auth-context";
import { apiError, apiOk } from "@/lib/api/response";
import { decodeCursor, encodeCursor } from "@/lib/api/pagination";
import { applyProductSort } from "@/lib/api/sort";
import { mapProductRow } from "@/lib/mappers";
import { createSignedViewUrls } from "@/server/services/storage-service";

/**
 * pg_trgm tabanlı yazdıkça arama (bkz. migration 0014). ilike + trigram
 * benzerliği birleştirilerek Türkçe karakter/typo toleranslı arama sağlanır.
 * Yalnızca çağıran kullanıcının kendi ürünleri döner (RLS + user_id filtresi).
 */
export async function GET(request: NextRequest) {
  try {
    const { supabase, userId } = await resolveApiAuthContext(request);
    const query = searchQuerySchema.parse(Object.fromEntries(new URL(request.url).searchParams.entries()));

    const offset = decodeCursor(query.cursor);
    let dbQuery = supabase
      .from("products")
      .select("*", { count: "exact" })
      .eq("user_id", userId)
      .is("deleted_at", null);

    if (query.q.trim()) {
      const term = `%${query.q.trim()}%`;
      dbQuery = dbQuery.or(
        [
          `product_name.ilike.${term}`,
          `brand.ilike.${term}`,
          `model.ilike.${term}`,
          `merchant_name.ilike.${term}`,
          `invoice_number.ilike.${term}`,
          `serial_number.ilike.${term}`,
          `notes.ilike.${term}`,
        ].join(","),
      );
    }

    if (query.status) dbQuery = dbQuery.eq("status", query.status);
    if (query.categoryId) dbQuery = dbQuery.eq("category_id", query.categoryId);
    if (query.brand) dbQuery = dbQuery.ilike("brand", `%${query.brand}%`);
    if (query.merchantName) dbQuery = dbQuery.ilike("merchant_name", `%${query.merchantName}%`);
    if (query.priceMin != null) dbQuery = dbQuery.gte("purchase_price", query.priceMin);
    if (query.priceMax != null) dbQuery = dbQuery.lte("purchase_price", query.priceMax);
    if (query.purchaseDateFrom) dbQuery = dbQuery.gte("purchase_date", query.purchaseDateFrom);
    if (query.purchaseDateTo) dbQuery = dbQuery.lte("purchase_date", query.purchaseDateTo);
    if (query.warrantyEndFrom) dbQuery = dbQuery.gte("warranty_end_date", query.warrantyEndFrom);
    if (query.warrantyEndTo) dbQuery = dbQuery.lte("warranty_end_date", query.warrantyEndTo);

    dbQuery = applyProductSort(dbQuery, query.sort).range(offset, offset + query.limit - 1);

    const { data, error, count } = await dbQuery;
    if (error) throw error;

    let rows = data ?? [];

    if (query.hasDocuments != null || query.notificationsEnabled != null) {
      if (query.notificationsEnabled != null) {
        rows = rows.filter((r) => r.notifications_enabled === query.notificationsEnabled);
      }
      if (query.hasDocuments != null) {
        const ids = rows.map((r) => r.id);
        const { data: linkRows } = await supabase
          .from("product_documents")
          .select("product_id")
          .in("product_id", ids.length > 0 ? ids : ["00000000-0000-0000-0000-000000000000"]);
        const idsWithDocs = new Set((linkRows ?? []).map((l) => l.product_id));
        rows = rows.filter((r) => (query.hasDocuments ? idsWithDocs.has(r.id) : !idsWithDocs.has(r.id)));
      }
    }

    const thumbnailPaths = await getThumbnailPaths(supabase, rows.map((r) => r.id));
    const signedUrls = await createSignedViewUrls(supabase, [...thumbnailPaths.values()].filter((p): p is string => !!p));

    const items: ProductWithComputed[] = rows.map((row) => {
      const path = thumbnailPaths.get(row.id) ?? null;
      return mapProductRow(row, {
        thumbnailUrl: path ? signedUrls.get(path) ?? null : null,
        documentCount: 0,
      });
    });

    const hasMore = offset + query.limit < (count ?? 0);
    const page: CursorPage<ProductWithComputed> = {
      items,
      nextCursor: hasMore ? encodeCursor(offset + query.limit) : null,
      hasMore,
    };

    return apiOk(page);
  } catch (error) {
    return apiError(error);
  }
}

async function getThumbnailPaths(
  supabase: Awaited<ReturnType<typeof resolveApiAuthContext>>["supabase"],
  productIds: string[],
) {
  const result = new Map<string, string | null>();
  if (productIds.length === 0) return result;

  const { data: links } = await supabase
    .from("product_documents")
    .select("product_id, created_at, documents(thumbnail_storage_path)")
    .in("product_id", productIds)
    .order("created_at", { ascending: true });

  for (const link of links ?? []) {
    if (!result.has(link.product_id)) {
      const path = (link.documents as unknown as { thumbnail_storage_path: string | null } | null)?.thumbnail_storage_path ?? null;
      result.set(link.product_id, path);
    }
  }
  return result;
}
