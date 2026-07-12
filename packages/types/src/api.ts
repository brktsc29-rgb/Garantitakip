import type { ProductWithComputed } from "./entities";

/**
 * Web ve mobil istemcilerin ortak kullandığı standart API zarfı.
 * Hiçbir uç HTML döndürmez; tüm yanıtlar bu tiptedir.
 */
export interface ApiSuccess<T> {
  data: T;
  error: null;
}

export interface ApiFailure {
  data: null;
  error: {
    code: ApiErrorCode;
    message: string;
    details: unknown | null;
  };
}

export type ApiResponse<T> = ApiSuccess<T> | ApiFailure;

/** Merkezi hata kodları. Yeni kod eklerken burada tanımla. */
export const API_ERROR_CODES = [
  "UNAUTHORIZED",
  "FORBIDDEN",
  "NOT_FOUND",
  "DOCUMENT_NOT_FOUND",
  "PRODUCT_NOT_FOUND",
  "VALIDATION_ERROR",
  "RATE_LIMITED",
  "FILE_TOO_LARGE",
  "UNSUPPORTED_FILE_TYPE",
  "DUPLICATE_UPLOAD",
  "OCR_PROVIDER_ERROR",
  "OCR_QUOTA_EXCEEDED",
  "CONFLICT",
  "INTERNAL_ERROR",
] as const;
export type ApiErrorCode = (typeof API_ERROR_CODES)[number];

export interface CursorPage<T> {
  items: T[];
  nextCursor: string | null;
  hasMore: boolean;
}

export interface DashboardSummary {
  totalProducts: number;
  activeWarranties: number;
  expiringWithin30Days: number;
  expiredWarranties: number;
  pendingReviewDocuments: number;
  recentProducts: DashboardProductCard[];
  expiringSoonProducts: DashboardProductCard[];
}

export interface DashboardProductCard {
  id: string;
  productName: string;
  brand: string | null;
  model: string | null;
  categoryName: string | null;
  purchaseDate: string | null;
  warrantyEndDate: string | null;
  remainingDays: number | null;
  status: string;
  thumbnailUrl: string | null;
}

export interface AdminDashboardStats {
  totalUsers: number;
  totalProducts: number;
  totalDocuments: number;
  ocrSuccessCount: number;
  ocrFailureCount: number;
  storageUsageBytes: number;
  newSignupsToday: number;
  newSignupsThisMonth: number;
  notificationSuccessRate: number;
  recentErrorCount: number;
}

export interface UploadSessionRequest {
  originalFilename: string;
  mimeType: string;
  fileSize: number;
  fileHash: string;
  documentType: string;
}

export interface UploadSessionResponse {
  documentId: string;
  storageBucket: string;
  storagePath: string;
  /**
   * İstemcinin `supabase.storage.from(bucket).uploadToSignedUrl(storagePath,
   * uploadToken, file)` ile kullanacağı imzalı yükleme token'ı.
   */
  uploadToken: string;
  /** true ise aynı hash'e sahip belge zaten var, tekrar yüklemeye gerek yok. */
  isDuplicate: boolean;
}

export interface ProductDocumentSummary {
  id: string;
  documentType: string;
  relationshipType: string;
  thumbnailUrl: string | null;
  viewUrl: string | null;
  originalFilename: string;
  createdAt: string;
}

export interface ProductDetailResponse extends ProductWithComputed {
  documents: ProductDocumentSummary[];
}

export interface DocumentStatusResponse {
  documentId: string;
  ocrStatus: string;
  ocrAttemptCount: number;
  ocrError: string | null;
}
