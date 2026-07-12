/** Uygulama genelinde kullanılan sabitler. Büyülü sayı/string kullanmamak için tek kaynak. */

export const MAX_UPLOAD_FILE_SIZE_BYTES = 15 * 1024 * 1024; // 15 MB

export const ALLOWED_UPLOAD_MIME_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/heic",
  "image/heif",
  "application/pdf",
] as const;
export type AllowedUploadMimeType = (typeof ALLOWED_UPLOAD_MIME_TYPES)[number];

export const OPTIMIZED_IMAGE_MAX_DIMENSION = 2200;
export const OPTIMIZED_IMAGE_MIN_DIMENSION = 1800;
export const OPTIMIZED_IMAGE_QUALITY = 80;
export const OPTIMIZED_IMAGE_TARGET_MIN_BYTES = 500 * 1024;
export const OPTIMIZED_IMAGE_TARGET_MAX_BYTES = 1.5 * 1024 * 1024;

export const THUMBNAIL_MAX_WIDTH = 400;
export const THUMBNAIL_QUALITY = 65;
export const THUMBNAIL_TARGET_MIN_BYTES = 40 * 1024;
export const THUMBNAIL_TARGET_MAX_BYTES = 150 * 1024;

export const DEFAULT_WARRANTY_MONTHS = 24;
export const DEFAULT_TIMEZONE = "Europe/Istanbul";
export const DEFAULT_LOCALE = "tr-TR";
export const DEFAULT_CURRENCY = "TRY";

export const MAX_OCR_AUTO_RETRY_COUNT = 3;

export const SIGNED_URL_EXPIRY_SECONDS = 10 * 60; // 10 dakika

export const STORAGE_BUCKET_WARRANTY_DOCUMENTS = "warranty-documents";

export const DEFAULT_PAGE_SIZE = 20;
export const MAX_PAGE_SIZE = 100;

/** Free plan kullanıcılar için aylık OCR belge kotası. Admin panelinden değiştirilebilir. */
export const DEFAULT_FREE_PLAN_MONTHLY_OCR_QUOTA = 20;
export const DEFAULT_PAID_PLAN_MONTHLY_OCR_QUOTA = 200;

/** OCR sonucu güven skoru bu değerin altındaysa doğrulama ekranında uyarı gösterilir. */
export const OCR_LOW_CONFIDENCE_THRESHOLD = 0.6;

export const SUPPORTED_CURRENCIES = ["TRY", "USD", "EUR", "GBP"] as const;
export type SupportedCurrency = (typeof SUPPORTED_CURRENCIES)[number];
