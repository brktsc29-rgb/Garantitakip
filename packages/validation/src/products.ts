import { z } from "zod";
import {
  MANUAL_PRODUCT_STATUSES,
  PRODUCT_STATUSES,
  WARRANTY_DURATION_UNITS,
  WARRANTY_TYPES,
} from "@garantitakip/types";
import { currencySchema, isoDateSchema } from "./common";

/**
 * Garanti hesaplama servisine giden ortak girdi. Hem doğrulama ekranından
 * hem de doğrudan ürün düzenleme formundan aynı şema kullanılır.
 */
export const warrantyInputSchema = z
  .object({
    warrantyUnknown: z.boolean().default(false),
    warrantyLifetime: z.boolean().default(false),
    explicitStartDate: isoDateSchema.nullish(),
    explicitEndDate: isoDateSchema.nullish(),
    purchaseDate: isoDateSchema.nullish(),
    warrantyDuration: z.number().int().positive().nullish(),
    warrantyDurationUnit: z.enum(WARRANTY_DURATION_UNITS).nullish(),
    isSecondHand: z.boolean().default(false),
  })
  .refine(
    (v) => v.warrantyUnknown || v.warrantyLifetime || v.purchaseDate || v.explicitStartDate,
    { message: "Garanti hesaplaması için en az bir tarih bilgisi gerekli." },
  );
export type WarrantyInput = z.infer<typeof warrantyInputSchema>;

export const productBaseSchema = z.object({
  productName: z.string().min(1, "Ürün adı zorunludur.").max(255),
  brand: z.string().max(255).nullish(),
  model: z.string().max(255).nullish(),
  categoryId: z.string().uuid().nullish(),
  description: z.string().max(2000).nullish(),
  serialNumber: z.string().max(255).nullish(),
  imei: z
    .string()
    .regex(/^\d{15}$/, "IMEI 15 haneli olmalıdır.")
    .nullish()
    .or(z.literal("").transform(() => null)),
  merchantName: z.string().max(255).nullish(),
  invoiceNumber: z.string().max(100).nullish(),
  purchasePrice: z.number().nonnegative().nullish(),
  currency: currencySchema.nullish(),
  purchaseDate: isoDateSchema.nullish(),
  warrantyStartDate: isoDateSchema.nullish(),
  warrantyEndDate: isoDateSchema.nullish(),
  warrantyMonths: z.number().int().positive().nullish(),
  warrantyType: z.enum(WARRANTY_TYPES).default("standard"),
  status: z.enum(MANUAL_PRODUCT_STATUSES).default("unknown"),
  notes: z.string().max(2000).nullish(),
  notificationsEnabled: z.boolean().default(true),
});

export const createProductSchema = productBaseSchema.extend({
  documentIds: z.array(z.string().uuid()).max(20).default([]),
});
export type CreateProductInput = z.infer<typeof createProductSchema>;

export const updateProductSchema = productBaseSchema.partial();
export type UpdateProductInput = z.infer<typeof updateProductSchema>;

export const productListQuerySchema = z.object({
  cursor: z.string().nullish(),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  status: z.enum(PRODUCT_STATUSES).nullish(),
  categoryId: z.string().uuid().nullish(),
  sort: z
    .enum([
      "newest",
      "oldest",
      "warranty_ending_soon",
      "name_asc",
      "purchase_date_desc",
      "price_desc",
      "price_asc",
    ])
    .default("newest"),
});
export type ProductListQuery = z.infer<typeof productListQuerySchema>;

export const searchQuerySchema = z.object({
  q: z.string().max(255).default(""),
  cursor: z.string().nullish(),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  status: z.enum(PRODUCT_STATUSES).nullish(),
  categoryId: z.string().uuid().nullish(),
  brand: z.string().max(255).nullish(),
  merchantName: z.string().max(255).nullish(),
  hasDocuments: z.coerce.boolean().nullish(),
  notificationsEnabled: z.coerce.boolean().nullish(),
  priceMin: z.coerce.number().nonnegative().nullish(),
  priceMax: z.coerce.number().nonnegative().nullish(),
  purchaseDateFrom: isoDateSchema.nullish(),
  purchaseDateTo: isoDateSchema.nullish(),
  warrantyEndFrom: isoDateSchema.nullish(),
  warrantyEndTo: isoDateSchema.nullish(),
  sort: z
    .enum([
      "newest",
      "oldest",
      "warranty_ending_soon",
      "name_asc",
      "purchase_date_desc",
      "price_desc",
      "price_asc",
    ])
    .default("newest"),
});
export type SearchQuery = z.infer<typeof searchQuerySchema>;
