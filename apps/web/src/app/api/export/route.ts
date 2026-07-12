import type { NextRequest } from "next/server";
import { resolveApiAuthContext } from "@/lib/api/auth-context";
import { apiError } from "@/lib/api/response";
import { writeAuditLog } from "@/server/services/audit-service";

/**
 * Kullanıcının kendi verilerini JSON veya CSV olarak dışa aktarmasını sağlar
 * (spec §24 "Kullanıcı veri dışa aktarımı talep edebilsin"). Yalnızca
 * kendi ürünleri döner (RLS + user_id filtresi çift kontrol).
 */
export async function GET(request: NextRequest) {
  try {
    const { supabase, userId } = await resolveApiAuthContext(request);
    const format = new URL(request.url).searchParams.get("format") === "csv" ? "csv" : "json";

    const { data: products } = await supabase
      .from("products")
      .select("*")
      .eq("user_id", userId)
      .is("deleted_at", null);

    const { data: documents } = await supabase
      .from("documents")
      .select("id, document_type, merchant_name, invoice_number, document_date, purchase_date, total_amount, currency, created_at")
      .eq("user_id", userId);

    await writeAuditLog({ userId, action: "account.data_exported", entityType: "profile", entityId: userId, metadata: { format } });

    if (format === "csv") {
      const csv = toProductsCsv(products ?? []);
      return new Response(csv, {
        headers: {
          "Content-Type": "text/csv; charset=utf-8",
          "Content-Disposition": "attachment; filename=garanti-takip-urunler.csv",
        },
      });
    }

    const json = JSON.stringify({ products, documents }, null, 2);
    return new Response(json, {
      headers: {
        "Content-Type": "application/json; charset=utf-8",
        "Content-Disposition": "attachment; filename=garanti-takip-verilerim.json",
      },
    });
  } catch (error) {
    return apiError(error);
  }
}

function toProductsCsv(products: Record<string, unknown>[]): string {
  if (products.length === 0) return "urun_adi,marka,model,magaza,satin_alma_tarihi,garanti_bitis_tarihi,fiyat\n";

  const header = "urun_adi,marka,model,magaza,satin_alma_tarihi,garanti_bitis_tarihi,fiyat";
  const rows = products.map((p) =>
    [p.product_name, p.brand, p.model, p.merchant_name, p.purchase_date, p.warranty_end_date, p.purchase_price]
      .map((value) => `"${String(value ?? "").replace(/"/g, '""')}"`)
      .join(","),
  );
  return [header, ...rows].join("\n");
}
