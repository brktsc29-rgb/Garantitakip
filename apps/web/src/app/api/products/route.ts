import type { NextRequest } from "next/server";
import { createProductSchema, productListQuerySchema } from "@garantitakip/validation";
import { calculateWarrantyDates } from "@garantitakip/domain";
import { resolveApiAuthContext } from "@/lib/api/auth-context";
import { apiError, apiOk } from "@/lib/api/response";
import { generateRemindersForProduct } from "@/server/services/reminder-service";
import { writeAuditLog } from "@/server/services/audit-service";
import { enforceRateLimit, getClientIdentifier } from "@/lib/api/rate-limit";
import { enrichProducts, listProducts } from "@/server/services/product-service";

export async function GET(request: NextRequest) {
  try {
    const { supabase, userId } = await resolveApiAuthContext(request);
    const query = productListQuerySchema.parse(
      Object.fromEntries(new URL(request.url).searchParams.entries()),
    );

    const page = await listProducts(supabase, { userId, ...query });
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
