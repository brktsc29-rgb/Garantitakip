import type { NextRequest } from "next/server";
import { updateProductSchema } from "@garantitakip/validation";
import { uuidSchema } from "@garantitakip/validation";
import { calculateWarrantyDates } from "@garantitakip/domain";
import type { ProductDetailResponse } from "@garantitakip/types";
import { resolveApiAuthContext } from "@/lib/api/auth-context";
import { apiError, apiOk } from "@/lib/api/response";
import { ApiError } from "@/lib/api/errors";
import { mapProductRow } from "@/lib/mappers";
import { createSignedViewUrls } from "@/server/services/storage-service";
import { regenerateRemindersForProduct, cancelPendingRemindersForProduct } from "@/server/services/reminder-service";
import { writeAuditLog } from "@/server/services/audit-service";

export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    uuidSchema.parse(id);
    const { supabase } = await resolveApiAuthContext(request);

    const { data: product, error } = await supabase
      .from("products")
      .select("*")
      .eq("id", id)
      .is("deleted_at", null)
      .single();

    if (error || !product) {
      throw new ApiError("PRODUCT_NOT_FOUND");
    }

    const { data: links } = await supabase
      .from("product_documents")
      .select(
        "id, relationship_type, created_at, documents(id, document_type, thumbnail_storage_path, optimized_storage_path, original_filename)",
      )
      .eq("product_id", id)
      .order("created_at", { ascending: true });

    type LinkedDoc = {
      id: string;
      document_type: string;
      thumbnail_storage_path: string | null;
      optimized_storage_path: string | null;
      original_filename: string;
    };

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

    const response: ProductDetailResponse = {
      ...mapProductRow(product, {
        thumbnailUrl: documents[0]?.thumbnailUrl ?? null,
        documentCount: documents.length,
      }),
      documents,
    };

    return apiOk(response);
  } catch (error) {
    return apiError(error);
  }
}

export async function PATCH(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    uuidSchema.parse(id);
    const { supabase, userId } = await resolveApiAuthContext(request);
    const body = updateProductSchema.parse(await request.json());

    const { data: existing } = await supabase
      .from("products")
      .select("warranty_end_date, purchase_date, warranty_months")
      .eq("id", id)
      .is("deleted_at", null)
      .single();

    if (!existing) {
      throw new ApiError("PRODUCT_NOT_FOUND");
    }

    let warrantyUpdate: { warranty_start_date?: string | null; warranty_end_date?: string | null; warranty_months?: number | null } = {};
    const warrantyFieldsTouched =
      body.warrantyStartDate !== undefined ||
      body.warrantyEndDate !== undefined ||
      body.purchaseDate !== undefined ||
      body.warrantyMonths !== undefined;

    if (warrantyFieldsTouched) {
      const warranty = calculateWarrantyDates({
        explicitStartDate: body.warrantyStartDate,
        explicitEndDate: body.warrantyEndDate,
        purchaseDate: body.purchaseDate ?? existing.purchase_date,
        warrantyDuration: body.warrantyMonths ?? existing.warranty_months ?? undefined,
        warrantyDurationUnit: "months",
      });
      warrantyUpdate = {
        warranty_start_date: warranty.startDate,
        warranty_end_date: warranty.endDate,
        warranty_months: warranty.durationMonths,
      };
    }

    const { data: updated, error } = await supabase
      .from("products")
      .update({
        product_name: body.productName,
        brand: body.brand,
        model: body.model,
        category_id: body.categoryId,
        description: body.description,
        serial_number: body.serialNumber,
        imei: body.imei,
        merchant_name: body.merchantName,
        invoice_number: body.invoiceNumber,
        purchase_price: body.purchasePrice,
        currency: body.currency,
        purchase_date: body.purchaseDate,
        warranty_type: body.warrantyType,
        status: body.status,
        notes: body.notes,
        notifications_enabled: body.notificationsEnabled,
        ...warrantyUpdate,
      })
      .eq("id", id)
      .select("*")
      .single();

    if (error || !updated) {
      throw new ApiError("PRODUCT_NOT_FOUND");
    }

    if (warrantyFieldsTouched || body.notificationsEnabled !== undefined) {
      await regenerateRemindersForProduct(supabase, {
        userId,
        productId: id,
        warrantyEndDate: updated.warranty_end_date,
        notificationsEnabled: updated.notifications_enabled,
      });
    }

    await writeAuditLog({ userId, action: "product.updated", entityType: "product", entityId: id });

    return apiOk(mapProductRow(updated, { thumbnailUrl: null, documentCount: 0 }));
  } catch (error) {
    return apiError(error);
  }
}

export async function DELETE(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    uuidSchema.parse(id);
    const { supabase, userId } = await resolveApiAuthContext(request);

    const { data: deleted, error } = await supabase
      .from("products")
      .update({ deleted_at: new Date().toISOString() })
      .eq("id", id)
      .is("deleted_at", null)
      .select("id")
      .single();

    if (error || !deleted) {
      throw new ApiError("PRODUCT_NOT_FOUND");
    }

    await cancelPendingRemindersForProduct(supabase, id);
    await writeAuditLog({ userId, action: "product.deleted", entityType: "product", entityId: id });

    return apiOk({ success: true as const });
  } catch (error) {
    return apiError(error);
  }
}
