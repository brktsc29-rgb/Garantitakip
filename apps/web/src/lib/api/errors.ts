import type { ApiErrorCode } from "@garantitakip/types";

/** Kullanıcıya gösterilecek Türkçe, güvenli hata mesajları. Teknik detaylar asla dışarı sızmaz. */
export const API_ERROR_MESSAGES: Record<ApiErrorCode, string> = {
  UNAUTHORIZED: "Bu işlem için giriş yapmanız gerekiyor.",
  FORBIDDEN: "Bu işlemi yapma yetkiniz yok.",
  NOT_FOUND: "Kayıt bulunamadı.",
  DOCUMENT_NOT_FOUND: "Belge bulunamadı.",
  PRODUCT_NOT_FOUND: "Ürün bulunamadı.",
  VALIDATION_ERROR: "Girdiğiniz bilgilerde hata var. Lütfen kontrol edip tekrar deneyin.",
  RATE_LIMITED: "Çok fazla istek gönderdiniz. Lütfen biraz bekleyip tekrar deneyin.",
  FILE_TOO_LARGE: "Dosya boyutu 15 MB sınırını aşıyor.",
  UNSUPPORTED_FILE_TYPE: "Bu dosya türü desteklenmiyor.",
  DUPLICATE_UPLOAD: "Bu belge daha önce yüklenmiş.",
  OCR_PROVIDER_ERROR: "Belge okunurken bir sorun oluştu. Lütfen tekrar deneyin.",
  OCR_QUOTA_EXCEEDED: "Aylık belge işleme kotanızı doldurdunuz.",
  CONFLICT: "Bu işlem şu anda gerçekleştirilemiyor.",
  INTERNAL_ERROR: "Beklenmeyen bir hata oluştu. Lütfen daha sonra tekrar deneyin.",
};

const ERROR_STATUS: Record<ApiErrorCode, number> = {
  UNAUTHORIZED: 401,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  DOCUMENT_NOT_FOUND: 404,
  PRODUCT_NOT_FOUND: 404,
  VALIDATION_ERROR: 422,
  RATE_LIMITED: 429,
  FILE_TOO_LARGE: 413,
  UNSUPPORTED_FILE_TYPE: 415,
  DUPLICATE_UPLOAD: 409,
  OCR_PROVIDER_ERROR: 502,
  OCR_QUOTA_EXCEEDED: 429,
  CONFLICT: 409,
  INTERNAL_ERROR: 500,
};

export class ApiError extends Error {
  constructor(
    public readonly code: ApiErrorCode,
    message?: string,
    public readonly details: unknown = null,
  ) {
    super(message ?? API_ERROR_MESSAGES[code]);
    this.name = "ApiError";
  }

  get status() {
    return ERROR_STATUS[this.code];
  }
}
