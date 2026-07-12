import type { NextRequest } from "next/server";
import { documentConfirmSchema, documentIdParamSchema } from "@garantitakip/validation";
import { resolveApiAuthContext } from "@/lib/api/auth-context";
import { apiError, apiOk } from "@/lib/api/response";
import { ApiError } from "@/lib/api/errors";
import { mapDocumentRow } from "@/lib/mappers";
import { writeAuditLog } from "@/server/services/audit-service";

/**
 * Kullanıcı OCR doğrulama ekranında belge alanlarını düzenleyip onayladığında
 * çağrılır. Belge, kullanıcı onayı olmadan "kesinleşmiş" sayılmaz (spec §12).
 */
export async function POST(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = documentIdParamSchema.parse(await params);
    const { supabase, userId } = await resolveApiAuthContext(request);
    const body = documentConfirmSchema.parse(await request.json());

    const { data, error } = await supabase
      .from("documents")
      .update({
        merchant_name: body.merchantName ?? undefined,
        invoice_number: body.invoiceNumber ?? undefined,
        document_date: body.documentDate ?? undefined,
        purchase_date: body.purchaseDate ?? undefined,
        total_amount: body.totalAmount ?? undefined,
        currency: body.currency ?? undefined,
        ocr_status: "confirmed",
      })
      .eq("id", id)
      .select("*")
      .single();

    if (error || !data) {
      throw new ApiError("DOCUMENT_NOT_FOUND");
    }

    await writeAuditLog({ userId, action: "document.confirmed", entityType: "document", entityId: id });

    return apiOk(mapDocumentRow(data));
  } catch (error) {
    return apiError(error);
  }
}
