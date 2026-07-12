import { z } from "zod";
import { MAX_PAGE_SIZE, SUPPORTED_CURRENCIES } from "@garantitakip/types";

/** "2026-07-12" biçiminde tarih. */
export const isoDateSchema = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, "Geçerli bir tarih giriniz (YYYY-AA-GG).");

/** Tam ISO 8601 UTC zaman damgası. */
export const isoDateTimeSchema = z.string().datetime({ offset: true }).or(z.string().datetime());

export const currencySchema = z.enum(SUPPORTED_CURRENCIES);

export const uuidSchema = z.string().uuid();

export const cursorPaginationSchema = z.object({
  cursor: z.string().nullish(),
  limit: z.coerce.number().int().min(1).max(MAX_PAGE_SIZE).default(20),
});

export type CursorPaginationInput = z.infer<typeof cursorPaginationSchema>;
