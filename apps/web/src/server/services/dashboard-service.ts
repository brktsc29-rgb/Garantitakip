import type { SupabaseClient } from "@supabase/supabase-js";
import type { DashboardSummary } from "@garantitakip/types";
import { createSignedViewUrls } from "@/server/services/storage-service";

interface RawCardRow {
  id: string;
  product_name: string;
  brand: string | null;
  model: string | null;
  category_id: string | null;
  purchase_date: string | null;
  warranty_end_date: string | null;
  status: string;
  thumbnail_storage_path: string | null;
}

/**
 * Ana sayfa özet kartlarını üretir. API route handler'ı ve sunucu tarafında
 * render edilen /panel sayfası bu TEK fonksiyonu çağırır — böylece web
 * sayfası kendi HTTP uç noktasına gereksiz bir self-fetch yapmaz, ama iş
 * mantığı (SQL fonksiyonu + signed URL üretimi) tek bir yerde kalır.
 */
export async function getDashboardSummary(supabase: SupabaseClient): Promise<DashboardSummary> {
  const { data, error } = await supabase.rpc("get_dashboard_summary");
  if (error) throw error;

  const raw = data as unknown as {
    totalProducts: number;
    activeWarranties: number;
    expiringWithin30Days: number;
    expiredWarranties: number;
    pendingReviewDocuments: number;
    recentProducts: RawCardRow[];
    expiringSoonProducts: RawCardRow[];
  };

  const allPaths = [...raw.recentProducts, ...raw.expiringSoonProducts]
    .map((p) => p.thumbnail_storage_path)
    .filter((p): p is string => !!p);
  const signedUrls = await createSignedViewUrls(supabase, [...new Set(allPaths)]);

  const toCard = (row: RawCardRow) => ({
    id: row.id,
    productName: row.product_name,
    brand: row.brand,
    model: row.model,
    categoryName: null,
    purchaseDate: row.purchase_date,
    warrantyEndDate: row.warranty_end_date,
    remainingDays: null,
    status: row.status,
    thumbnailUrl: row.thumbnail_storage_path ? signedUrls.get(row.thumbnail_storage_path) ?? null : null,
  });

  return {
    totalProducts: raw.totalProducts,
    activeWarranties: raw.activeWarranties,
    expiringWithin30Days: raw.expiringWithin30Days,
    expiredWarranties: raw.expiredWarranties,
    pendingReviewDocuments: raw.pendingReviewDocuments,
    recentProducts: raw.recentProducts.map(toCard),
    expiringSoonProducts: raw.expiringSoonProducts.map(toCard),
  };
}
