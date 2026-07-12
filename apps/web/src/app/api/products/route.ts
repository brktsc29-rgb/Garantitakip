import type { NextRequest } from "next/server";
import { createProductSchema, productListQuerySchema } from "@garantitakip/validation";
import type { CursorPage, ProductWithComputed } from "@garantitakip/types";
import { calculateWarrantyDates } from "@garantitakip/domain";
import { resolveApiAuthContext } from "@/lib/api/auth-context";
import { apiError, apiOk } from "@/lib/api/response";
import { decodeCursor, encodeCursor } from "@/lib/api/pagination";
import { applyProductSort } from "@/lib/api/sort";
import { mapProductRow } from "@/lib/mappers";
import { createSignedViewUrls } from "@/server/services/storage-service";
import { generateRemindersForProduct } from "@/server/services/reminder-service";
import { writeAuditLog } from "@/server/services/audit-service";
import { enforceRateLimit, getClientIdentifier } from "@/lib/api/rate-limit";

export async function GET(request: NextRequest) {
  try {
    const { supabase, userId } = await resolveApiAuthContext(request);
    const query = productListQuerySchema.parse(
      Object.fromEntries(new URL(request.url).searchParams.entries()),
    );

    const offset = decodeCursor(query.cursor);
    let dbQuery = supabase
      .from("products")
      .select("*", { count: "exact" })
      .eq("user_id", userId)
      .is("deleted_at", null);

    if (query.status) dbQuery = dbQuery.eq("status", query.status);
    if (query.categoryId) dbQuery = dbQuery.eq("category_id", query.categoryId);

    dbQuery = applyProductSort(dbQuery, query.sort).range(offset, offset + query.limit - 1);

    const { data, error, count } = await dbQuery;
    if (error) throw error;

    const items = await enrichProducts(supabase, data ?? []);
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

export async function POST(request: NextRequest) {
  try {
    const { supabase, userId } = await resolveApiAuthContext(request);
    enforceRateLimit({ key: getClientIdentifier(request, userId), limit: 30, windowMs: 60_000 });

    const body = createProductSchema.parse(await request.json());

    const { data: profile } = await supabase
      .from("profiles")
      .select("default_warranty_months")
      .eq("id", userId)
      .single();

    const warranty = calculateWarrantyDates({
      explicitStartDate: body.warrantyStartDate,
      explicitEndDate: body.warrantyEndDate,
      purchaseDate: body.purchaseDate,
      warrantyDuration: body.warrantyMonths,
      warrantyDurationUnit: "months",
      defaultWarrantyMonths: profile?.default_warranty_months,
    });

    const { data: product, error } = await supabase
      .from("products")
      .insert({
        user_id: userId,
        product_name: body.productName,
        brand: body.brand ?? null,
        model: body.model ?? null,
        category_id: body.categoryId ?? null,
        description: body.description ?? null,
        serial_number: body.serialNumber ?? null,
        imei: body.imei ?? null,
        merchant_name: body.merchantName ?? null,
        invoice_number: body.invoiceNumber ?? null,
        purchase_price: body.purchasePrice ?? null,
        currency: body.currency ?? null,
        purchase_date: body.purchaseDate ?? null,
        warranty_start_date: warranty.startDate,
        warranty_end_date: warranty.endDate,
        warranty_months: warranty.durationMonths,
        warranty_type: warranty.isLifetime ? "lifetime" : body.warrantyType,
        status: warranty.isLifetime ? "lifetime" : body.status,
        notes: body.notes ?? null,
        notifications_enabled: body.notificationsEnabled,
      })
      .select("*")
      .single();

    if (error || !product) throw error ?? new Error("Ürün oluşturulamadı.");

    if (body.documentIds.length > 0) {
      await supabase
        .from("product_documents")
        .insert(body.documentIds.map((documentId) => ({ product_id: product.id, document_id: documentId })));
    }

    await generateRemindersForProduct(supabase, {
      userId,
      productId: product.id,
      warrantyEndDate: product.warranty_end_date,
      notificationsEnabled: product.notifications_enabled,
    });

    await writeAuditLog({ userId, action: "product.created", entityType: "product", entityId: product.id });

    const [enriched] = await enrichProducts(supabase, [product]);
    return apiOk(enriched, { status: 201 });
  } catch (error) {
    return apiError(error);
  }
}

/**
 * Tüm ürünlerin belge bağlantılarını TEK sorguda çeker (N+1 önlenir), sonra
 * bellek içinde product_id'ye göre gruplar. Yalnızca gerçekte gösterilecek
 * thumbnail'lar için signed URL üretilir (spec §23 "Signed URL'leri
 * gereksiz yere toplu üretme").
 */
async function enrichProducts(
  supabase: Awaited<ReturnType<typeof resolveApiAuthContext>>["supabase"],
  rows: Array<Parameters<typeof mapProductRow>[0]>,
): Promise<ProductWithComputed[]> {
  if (rows.length === 0) return [];
  const productIds = rows.map((r) => r.id);

  const { data: links } = await supabase
    .from("product_documents")
    .select("product_id, document_id, created_at, documents(thumbnail_storage_path)")
    .in("product_id", productIds)
    .order("created_at", { ascending: true });

  const countByProduct = new Map<string, number>();
  const firstThumbnailPathByProduct = new Map<string, string | null>();
  for (const link of links ?? []) {
    countByProduct.set(link.product_id, (countByProduct.get(link.product_id) ?? 0) + 1);
    if (!firstThumbnailPathByProduct.has(link.product_id)) {
      const thumbPath = (link.documents as unknown as { thumbnail_storage_path: string | null } | null)
        ?.thumbnail_storage_path ?? null;
      firstThumbnailPathByProduct.set(link.product_id, thumbPath);
    }
  }

  const thumbnailPaths = [...new Set([...firstThumbnailPathByProduct.values()].filter((p): p is string => !!p))];
  const signedUrlByPath = await createSignedViewUrls(supabase, thumbnailPaths);

  return rows.map((row) => {
    const thumbnailPath = firstThumbnailPathByProduct.get(row.id) ?? null;
    const thumbnailUrl = thumbnailPath ? signedUrlByPath.get(thumbnailPath) ?? null : null;
    return mapProductRow(row, { thumbnailUrl, documentCount: countByProduct.get(row.id) ?? 0 });
  });
}
