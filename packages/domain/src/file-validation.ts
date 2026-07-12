import {
  ALLOWED_UPLOAD_MIME_TYPES,
  MAX_UPLOAD_FILE_SIZE_BYTES,
  type AllowedUploadMimeType,
} from "@garantitakip/types";

export type FileValidationErrorCode =
  | "FILE_TOO_LARGE"
  | "UNSUPPORTED_FILE_TYPE"
  | "EMPTY_FILE";

export interface FileValidationResult {
  valid: boolean;
  errorCode: FileValidationErrorCode | null;
}

/**
 * Yüklenen dosyayı MIME türü ve boyutuna göre doğrular. Dosya adı asla
 * güvenmeye değer bir girdi olarak kullanılmaz; storage path her zaman
 * UUID tabanlı üretilir (bkz. buildDocumentStoragePath).
 */
export function validateUploadedFile(input: {
  mimeType: string;
  fileSize: number;
}): FileValidationResult {
  if (input.fileSize <= 0) {
    return { valid: false, errorCode: "EMPTY_FILE" };
  }
  if (input.fileSize > MAX_UPLOAD_FILE_SIZE_BYTES) {
    return { valid: false, errorCode: "FILE_TOO_LARGE" };
  }
  if (!ALLOWED_UPLOAD_MIME_TYPES.includes(input.mimeType as AllowedUploadMimeType)) {
    return { valid: false, errorCode: "UNSUPPORTED_FILE_TYPE" };
  }
  return { valid: true, errorCode: null };
}

export type DocumentAssetKind =
  | "original"
  | "optimized"
  | "thumbnail"
  | "source.pdf"
  | `page-${number}`;

/**
 * Supabase Storage yolunu kullanıcı girdisinden tamamen bağımsız, tahmin
 * edilemez biçimde üretir: {user_id}/{document_id}/{kind}.{ext}
 */
export function buildDocumentStoragePath(params: {
  userId: string;
  documentId: string;
  kind: DocumentAssetKind;
}): string {
  const extension = params.kind === "source.pdf" ? "" : params.kind.startsWith("page-") ? ".webp" : ".webp";
  const filename = params.kind === "source.pdf" ? "source.pdf" : `${params.kind}${extension}`;
  return `${params.userId}/${params.documentId}/${filename}`;
}
