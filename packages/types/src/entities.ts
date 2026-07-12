import type {
  DevicePlatform,
  DocumentOcrStatus,
  DocumentType,
  ManualProductStatus,
  NotificationChannel,
  OcrFieldName,
  OcrProviderName,
  ProductDocumentRelationshipType,
  ProductStatus,
  PushProvider,
  ReminderStatus,
  ReminderType,
  ServiceRecordStatus,
  UserRole,
  WarrantyDurationUnit,
  WarrantyType,
} from "./enums";

/** ISO 8601 UTC zaman damgası. Örn: "2026-07-12T10:00:00.000Z" */
export type IsoDateTimeString = string;
/** ISO 8601 tarih (saat bilgisi olmadan). Örn: "2026-07-12" */
export type IsoDateString = string;

export interface Profile {
  id: string;
  fullName: string | null;
  avatarPath: string | null;
  role: UserRole;
  timezone: string;
  locale: string;
  defaultCurrency: string;
  defaultWarrantyMonths: number;
  createdAt: IsoDateTimeString;
  updatedAt: IsoDateTimeString;
}

export interface DocumentRecord {
  id: string;
  userId: string;
  documentType: DocumentType;
  storageBucket: string;
  storagePath: string;
  optimizedStoragePath: string | null;
  thumbnailStoragePath: string | null;
  originalFilename: string;
  mimeType: string;
  fileSize: number;
  fileHash: string;
  width: number | null;
  height: number | null;
  pageCount: number;
  merchantName: string | null;
  invoiceNumber: string | null;
  documentDate: IsoDateString | null;
  purchaseDate: IsoDateString | null;
  totalAmount: number | null;
  currency: string | null;
  rawOcrText: string | null;
  ocrProvider: OcrProviderName | null;
  ocrStatus: DocumentOcrStatus;
  ocrAttemptCount: number;
  ocrError: string | null;
  createdAt: IsoDateTimeString;
  updatedAt: IsoDateTimeString;
}

export interface DocumentPage {
  id: string;
  documentId: string;
  pageNumber: number;
  storagePath: string;
  width: number | null;
  height: number | null;
  createdAt: IsoDateTimeString;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  icon: string | null;
  isSystem: boolean;
  createdAt: IsoDateTimeString;
}

export interface Product {
  id: string;
  userId: string;
  productName: string;
  brand: string | null;
  model: string | null;
  categoryId: string | null;
  description: string | null;
  serialNumber: string | null;
  imei: string | null;
  merchantName: string | null;
  invoiceNumber: string | null;
  purchasePrice: number | null;
  currency: string | null;
  purchaseDate: IsoDateString | null;
  warrantyStartDate: IsoDateString | null;
  warrantyEndDate: IsoDateString | null;
  warrantyMonths: number | null;
  warrantyType: WarrantyType;
  /** Kullanıcının elle atadığı durum. Hesaplanan durumlar (active/expiring_soon/expired) için "unknown" kullanılır ve gerçek durum computedStatus alanından okunur. */
  status: ManualProductStatus;
  notes: string | null;
  notificationsEnabled: boolean;
  createdAt: IsoDateTimeString;
  updatedAt: IsoDateTimeString;
  deletedAt: IsoDateTimeString | null;
}

/** API'den dönerken ürüne eklenen, sunucuda tarih bazlı hesaplanan alanlar. */
export interface ProductWithComputed extends Product {
  computedStatus: ProductStatus;
  remainingDays: number | null;
  thumbnailUrl: string | null;
  documentCount: number;
}

export interface ProductDocument {
  id: string;
  productId: string;
  documentId: string;
  relationshipType: ProductDocumentRelationshipType;
  createdAt: IsoDateTimeString;
}

export interface OcrExtraction {
  id: string;
  documentId: string;
  fieldName: OcrFieldName;
  rawValue: string | null;
  normalizedValue: string | null;
  confidence: number | null;
  sourcePage: number | null;
  sourceCoordinates: OcrBoundingBox | null;
  createdAt: IsoDateTimeString;
}

export interface OcrBoundingBox {
  page: number;
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface Reminder {
  id: string;
  userId: string;
  productId: string;
  reminderType: ReminderType;
  scheduledFor: IsoDateTimeString;
  channel: NotificationChannel;
  status: ReminderStatus;
  sentAt: IsoDateTimeString | null;
  attemptCount: number;
  errorMessage: string | null;
  idempotencyKey: string;
  createdAt: IsoDateTimeString;
  updatedAt: IsoDateTimeString;
}

export interface NotificationPreferences {
  id: string;
  userId: string;
  emailEnabled: boolean;
  webPushEnabled: boolean;
  mobilePushEnabled: boolean;
  reminderDays: number[];
  timezone: string;
  quietHoursStart: string | null;
  quietHoursEnd: string | null;
  createdAt: IsoDateTimeString;
  updatedAt: IsoDateTimeString;
}

export interface DeviceToken {
  id: string;
  userId: string;
  deviceId: string;
  platform: DevicePlatform;
  pushProvider: PushProvider;
  pushToken: string;
  appVersion: string | null;
  isActive: boolean;
  lastSeenAt: IsoDateTimeString | null;
  createdAt: IsoDateTimeString;
  updatedAt: IsoDateTimeString;
}

export interface ServiceRecord {
  id: string;
  userId: string;
  productId: string;
  serviceName: string;
  serviceDate: IsoDateString;
  description: string | null;
  cost: number | null;
  currency: string | null;
  status: ServiceRecordStatus;
  documentId: string | null;
  createdAt: IsoDateTimeString;
  updatedAt: IsoDateTimeString;
}

export interface AuditLog {
  id: string;
  userId: string | null;
  action: string;
  entityType: string;
  entityId: string | null;
  metadata: Record<string, unknown> | null;
  ipAddress: string | null;
  userAgent: string | null;
  createdAt: IsoDateTimeString;
}
