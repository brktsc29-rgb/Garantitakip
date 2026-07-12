import { z } from "zod";
import {
  ALLOWED_UPLOAD_MIME_TYPES,
  DOCUMENT_TYPES,
  MAX_UPLOAD_FILE_SIZE_BYTES,
} from "@garantitakip/types";

export const uploadSessionSchema = z.object({
  originalFilename: z.string().min(1).max(255),
  mimeType: z.enum(ALLOWED_UPLOAD_MIME_TYPES),
  fileSize: z
    .number()
    .int()
    .positive()
    .max(MAX_UPLOAD_FILE_SIZE_BYTES, "Dosya boyutu 15 MB sınırını aşıyor."),
  fileHash: z.string().length(64, "fileHash SHA-256 hex olmalı."),
  documentType: z.enum(DOCUMENT_TYPES),
});
export type UploadSessionInput = z.infer<typeof uploadSessionSchema>;

export const documentConfirmSchema = z.object({
  merchantName: z.string().max(255).nullish(),
  invoiceNumber: z.string().max(100).nullish(),
  documentDate: z.string().nullish(),
  purchaseDate: z.string().nullish(),
  totalAmount: z.number().nonnegative().nullish(),
  currency: z.string().length(3).nullish(),
});
export type DocumentConfirmInput = z.infer<typeof documentConfirmSchema>;

export const documentIdParamSchema = z.object({
  id: z.string().uuid(),
});
