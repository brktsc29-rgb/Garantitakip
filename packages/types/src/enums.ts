/** Kullanıcı rolleri */
export const USER_ROLES = ["user", "admin"] as const;
export type UserRole = (typeof USER_ROLES)[number];

/** Belge türleri */
export const DOCUMENT_TYPES = [
  "receipt",
  "invoice",
  "e_invoice_pdf",
  "warranty_certificate",
  "sales_contract",
  "other",
] as const;
export type DocumentType = (typeof DOCUMENT_TYPES)[number];

/** OCR/belge işleme durumları */
export const DOCUMENT_OCR_STATUSES = [
  "uploaded",
  "queued",
  "processing",
  "needs_review",
  "confirmed",
  "failed",
  "retrying",
  "manual_entry_required",
] as const;
export type DocumentOcrStatus = (typeof DOCUMENT_OCR_STATUSES)[number];

/** Ürün durumları */
export const PRODUCT_STATUSES = [
  "active",
  "expiring_soon",
  "expired",
  "unknown",
  "lifetime",
  "returned",
  "sold",
  "in_service",
  "lost",
  "archived",
] as const;
export type ProductStatus = (typeof PRODUCT_STATUSES)[number];

/** Kullanıcının elle atayabildiği kalıcı ürün durumları. expiring_soon/expired/active hesaplanır. */
export const MANUAL_PRODUCT_STATUSES = [
  "unknown",
  "lifetime",
  "returned",
  "sold",
  "in_service",
  "lost",
  "archived",
] as const;
export type ManualProductStatus = (typeof MANUAL_PRODUCT_STATUSES)[number];

/** Garanti türü */
export const WARRANTY_TYPES = [
  "standard",
  "extended",
  "manufacturer",
  "seller",
  "unknown",
  "lifetime",
] as const;
export type WarrantyType = (typeof WARRANTY_TYPES)[number];

/** Garanti süresi birimi */
export const WARRANTY_DURATION_UNITS = ["months", "years"] as const;
export type WarrantyDurationUnit = (typeof WARRANTY_DURATION_UNITS)[number];

/** Bildirim kanalları */
export const NOTIFICATION_CHANNELS = [
  "in_app",
  "email",
  "web_push",
  "mobile_push",
] as const;
export type NotificationChannel = (typeof NOTIFICATION_CHANNELS)[number];

/**
 * Hatırlatma türü, garanti bitişine kalan gün sayısından türetilir:
 * "warranty_expiring_{N}d" (N=0 için "warranty_expiring_today").
 * Kullanıcı ayarlardan farklı gün sayıları tanımlayabildiği için (bkz.
 * notification_preferences.reminder_days) sabit bir enum yerine türetilmiş
 * bir string kullanılır; buildReminderType() bu formatı üretir.
 */
export type ReminderType = string;

export const DEFAULT_REMINDER_OFFSET_DAYS = [30, 7, 1, 0] as const;

/** Hatırlatma gönderim durumu */
export const REMINDER_STATUSES = [
  "pending",
  "sent",
  "failed",
  "cancelled",
  "skipped",
] as const;
export type ReminderStatus = (typeof REMINDER_STATUSES)[number];

/** Cihaz platformları (mobil push için) */
export const DEVICE_PLATFORMS = ["ios", "android", "web"] as const;
export type DevicePlatform = (typeof DEVICE_PLATFORMS)[number];

export const PUSH_PROVIDERS = ["expo", "fcm", "apns", "web_push"] as const;
export type PushProvider = (typeof PUSH_PROVIDERS)[number];

/** Ürün-belge ilişki türü */
export const PRODUCT_DOCUMENT_RELATIONSHIP_TYPES = [
  "purchase_proof",
  "warranty_certificate",
  "extended_warranty",
  "service_record",
  "other",
] as const;
export type ProductDocumentRelationshipType =
  (typeof PRODUCT_DOCUMENT_RELATIONSHIP_TYPES)[number];

/** Servis kaydı durumu */
export const SERVICE_RECORD_STATUSES = [
  "scheduled",
  "in_progress",
  "completed",
  "cancelled",
] as const;
export type ServiceRecordStatus = (typeof SERVICE_RECORD_STATUSES)[number];

/** OCR sağlayıcıları */
export const OCR_PROVIDERS = [
  "mock",
  "google_vision",
  "azure_document_intelligence",
  "aws_textract",
] as const;
export type OcrProviderName = (typeof OCR_PROVIDERS)[number];

/** OCR'dan çıkarılan alan isimleri */
export const OCR_FIELD_NAMES = [
  "document_type",
  "merchant_name",
  "tax_number",
  "invoice_number",
  "document_date",
  "purchase_date",
  "total_amount",
  "currency",
  "product_name",
  "brand",
  "model",
  "sku",
  "serial_number",
  "imei",
  "quantity",
  "unit_price",
  "warranty_duration_months",
  "warranty_start_date",
  "warranty_end_date",
] as const;
export type OcrFieldName = (typeof OCR_FIELD_NAMES)[number];
