import { computeProductStatus, todayUtcIsoDate } from "@garantitakip/domain";
import type { Database } from "@garantitakip/supabase";
import type {
  DocumentRecord,
  ManualProductStatus,
  Profile,
  ProductWithComputed,
  Reminder,
} from "@garantitakip/types";

type ProductRow = Database["public"]["Tables"]["products"]["Row"];
type DocumentRow = Database["public"]["Tables"]["documents"]["Row"];
type ReminderRow = Database["public"]["Tables"]["reminders"]["Row"];
type ProfileRow = Database["public"]["Tables"]["profiles"]["Row"];

export function mapProductRow(
  row: ProductRow,
  extra: { thumbnailUrl: string | null; documentCount: number },
): ProductWithComputed {
  const today = todayUtcIsoDate();
  const computed = computeProductStatus({
    manualStatus: row.status as ManualProductStatus,
    warrantyEndDate: row.warranty_end_date,
    isLifetime: row.warranty_type === "lifetime",
    today,
  });

  return {
    id: row.id,
    userId: row.user_id,
    productName: row.product_name,
    brand: row.brand,
    model: row.model,
    categoryId: row.category_id,
    description: row.description,
    serialNumber: row.serial_number,
    imei: row.imei,
    merchantName: row.merchant_name,
    invoiceNumber: row.invoice_number,
    purchasePrice: row.purchase_price,
    currency: row.currency,
    purchaseDate: row.purchase_date,
    warrantyStartDate: row.warranty_start_date,
    warrantyEndDate: row.warranty_end_date,
    warrantyMonths: row.warranty_months,
    warrantyType: row.warranty_type as ProductWithComputed["warrantyType"],
    status: row.status as ManualProductStatus,
    notes: row.notes,
    notificationsEnabled: row.notifications_enabled,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    deletedAt: row.deleted_at,
    computedStatus: computed.status,
    remainingDays: computed.remainingDays,
    thumbnailUrl: extra.thumbnailUrl,
    documentCount: extra.documentCount,
  };
}

export function mapDocumentRow(row: DocumentRow): DocumentRecord {
  return {
    id: row.id,
    userId: row.user_id,
    documentType: row.document_type as DocumentRecord["documentType"],
    storageBucket: row.storage_bucket,
    storagePath: row.storage_path,
    optimizedStoragePath: row.optimized_storage_path,
    thumbnailStoragePath: row.thumbnail_storage_path,
    originalFilename: row.original_filename,
    mimeType: row.mime_type,
    fileSize: row.file_size,
    fileHash: row.file_hash,
    width: row.width,
    height: row.height,
    pageCount: row.page_count,
    merchantName: row.merchant_name,
    invoiceNumber: row.invoice_number,
    documentDate: row.document_date,
    purchaseDate: row.purchase_date,
    totalAmount: row.total_amount,
    currency: row.currency,
    rawOcrText: row.raw_ocr_text,
    ocrProvider: row.ocr_provider as DocumentRecord["ocrProvider"],
    ocrStatus: row.ocr_status as DocumentRecord["ocrStatus"],
    ocrAttemptCount: row.ocr_attempt_count,
    ocrError: row.ocr_error,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export function mapReminderRow(row: ReminderRow): Reminder {
  return {
    id: row.id,
    userId: row.user_id,
    productId: row.product_id,
    reminderType: row.reminder_type,
    scheduledFor: row.scheduled_for,
    channel: row.channel as Reminder["channel"],
    status: row.status as Reminder["status"],
    sentAt: row.sent_at,
    attemptCount: row.attempt_count,
    errorMessage: row.error_message,
    idempotencyKey: row.idempotency_key,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export function mapProfileRow(row: ProfileRow): Profile {
  return {
    id: row.id,
    fullName: row.full_name,
    avatarPath: row.avatar_path,
    role: row.role,
    timezone: row.timezone,
    locale: row.locale,
    defaultCurrency: row.default_currency,
    defaultWarrantyMonths: row.default_warranty_months,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}
