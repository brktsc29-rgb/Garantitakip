import type { NextRequest } from "next/server";
import type { DashboardSummary } from "@garantitakip/types";
import { resolveApiAuthContext } from "@/lib/api/auth-context";
import { apiError, apiOk } from "@/lib/api/response";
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

/** Tek veritabanı fonksiyonu çağrısıyla (get_dashboard_summary) tüm özet kartları hesaplar. */
export async function GET(request: NextRequest) {
  try {
    const { supabase } = await resolveApiAuthContext(request);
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

    const summary: DashboardSummary = {
      totalProducts: raw.totalProducts,
      activeWarranties: raw.activeWarranties,
      expiringWithin30Days: raw.expiringWithin30Days,
      expiredWarranties: raw.expiredWarranties,
      pendingReviewDocuments: raw.pendingReviewDocuments,
      recentProducts: raw.recentProducts.map(toCard),
      expiringSoonProducts: raw.expiringSoonProducts.map(toCard),
    };

    return apiOk(summary);
  } catch (error) {
    return apiError(error);
  }
}
