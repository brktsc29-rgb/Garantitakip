import type { SupabaseClient } from "@supabase/supabase-js";
import type { CursorPage, ProductDetailResponse, ProductWithComputed } from "@garantitakip/types";
import { decodeCursor, encodeCursor } from "@/lib/api/pagination";
import { applyProductSort, type ProductSort } from "@/lib/api/sort";
import { mapProductRow } from "@/lib/mappers";
import { createSignedViewUrls } from "@/server/services/storage-service";

export interface ListProductsParams {
  userId: string;
  cursor?: string | null;
  limit: number;
  status?: string | null;
  categoryId?: string | null;
  sort: ProductSort;
}

/**
 * Ürün listesini sayfalı biçimde döner. API route handler'ı ve /urunler
 * sayfası bu TEK fonksiyonu kullanır (bkz. dashboard-service ile aynı desen).
 */
export async function listProducts(
  supabase: SupabaseClient,
  params: ListProductsParams,
): Promise<CursorPage<ProductWithComputed>> {
  const offset = decodeCursor(params.cursor);
  let dbQuery = supabase
    .from("products")
    .select("*", { count: "exact" })
    .eq("user_id", params.userId)
    .is("deleted_at", null);

  if (params.status) dbQuery = dbQuery.eq("status", params.status);
  if (params.categoryId) dbQuery = dbQuery.eq("category_id", params.categoryId);

  dbQuery = applyProductSort(dbQuery, params.sort).range(offset, offset + params.limit - 1);

  const { data, error, count } = await dbQuery;
  if (error) throw error;

  const items = await enrichProducts(supabase, data ?? []);
  const hasMore = offset + params.limit < (count ?? 0);

  return {
    items,
    nextCursor: hasMore ? encodeCursor(offset + params.limit) : null,
    hasMore,
  };
}

/**
 * Tüm ürünlerin belge bağlantılarını TEK sorguda çeker (N+1 önlenir), sonra
 * bellek içinde product_id'ye göre gruplar. Yalnızca gerçekte gösterilecek
 * thumbnail'lar için signed URL üretilir (spec §23 "Signed URL'leri
 * gereksiz yere toplu üretme").
 */
export async function enrichProducts(
  supabase: SupabaseClient,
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
      const thumbPath =
        (link.documents as unknown as { thumbnail_storage_path: string | null } | null)?.thumbnail_storage_path ??
        null;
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

type LinkedDoc = {
  id: string;
  document_type: string;
  thumbnail_storage_path: string | null;
  optimized_storage_path: string | null;
  original_filename: string;
};

/**
 * Ürün detayını, bağlı belgelerin imzalı görüntüleme URL'leriyle birlikte
 * döner. API route handler'ı ve /urunler/[id] sayfası bu TEK fonksiyonu
 * kullanır. Ürün bulunamazsa (veya kullanıcıya ait değilse RLS nedeniyle) null döner.
 */
export async function getProductDetail(
  supabase: SupabaseClient,
  productId: string,
): Promise<ProductDetailResponse | null> {
  const { data: product, error } = await supabase
    .from("products")
    .select("*")
    .eq("id", productId)
    .is("deleted_at", null)
    .single();

  if (error || !product) {
    return null;
  }

  const { data: links } = await supabase
    .from("product_documents")
    .select(
      "id, relationship_type, created_at, documents(id, document_type, thumbnail_storage_path, optimized_storage_path, original_filename)",
    )
    .eq("product_id", productId)
    .order("created_at", { ascending: true });

  const allPaths = (links ?? []).flatMap((l) => {
    const doc = l.documents as unknown as LinkedDoc | null;
    return [doc?.thumbnail_storage_path, doc?.optimized_storage_path].filter((p): p is string => !!p);
  });
  const signedUrlByPath = await createSignedViewUrls(supabase, allPaths);

  const documents = (links ?? []).map((l) => {
    const doc = l.documents as unknown as LinkedDoc | null;
    return {
      id: doc?.id ?? l.id,
      documentType: doc?.document_type ?? "other",
      relationshipType: l.relationship_type,
      thumbnailUrl: doc?.thumbnail_storage_path ? signedUrlByPath.get(doc.thumbnail_storage_path) ?? null : null,
      viewUrl: doc?.optimized_storage_path ? signedUrlByPath.get(doc.optimized_storage_path) ?? null : null,
      originalFilename: doc?.original_filename ?? "",
      createdAt: l.created_at,
    };
  });

  return {
    ...mapProductRow(product, {
      thumbnailUrl: documents[0]?.thumbnailUrl ?? null,
      documentCount: documents.length,
    }),
    documents,
  };
}
