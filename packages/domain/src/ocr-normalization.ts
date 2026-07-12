import type { SupportedCurrency } from "@garantitakip/types";
import { isValidIsoDate, toIsoDate } from "./date-utils";

/**
 * OCR ham metninden çıkan tarihleri ISO "YYYY-MM-DD" formuna çevirir.
 * Türkiye'de yaygın fiş/fatura tarih biçimlerini destekler: 31.01.2026,
 * 31/01/2026, 31-01-2026, 2026-01-31.
 */
export function parseOcrDate(rawValue: string): string | null {
  const trimmed = rawValue.trim();
  if (!trimmed) return null;

  const isoMatch = /^(\d{4})-(\d{2})-(\d{2})$/.exec(trimmed);
  if (isoMatch) {
    return isValidIsoDate(trimmed) ? trimmed : null;
  }

  const dmyMatch = /^(\d{1,2})[./-](\d{1,2})[./-](\d{4})$/.exec(trimmed);
  if (dmyMatch) {
    const day = (dmyMatch[1] ?? "").padStart(2, "0");
    const month = (dmyMatch[2] ?? "").padStart(2, "0");
    const year = dmyMatch[3] ?? "";
    const iso = `${year}-${month}-${day}`;
    return isValidIsoDate(iso) ? iso : null;
  }

  const parsed = new Date(trimmed);
  if (!Number.isNaN(parsed.getTime())) {
    return toIsoDate(parsed);
  }

  return null;
}

/**
 * Türkçe (1.234,56) veya standart (1234.56) sayı biçimlerini number'a çevirir.
 * Para birimi sembollerini ve boşlukları temizler.
 */
export function normalizeAmount(rawValue: string): number | null {
  let cleaned = rawValue
    .replace(/[₺$€£]/g, "")
    .replace(/TL|TRY|USD|EUR|GBP/gi, "")
    .trim();

  if (!cleaned) return null;

  const hasComma = cleaned.includes(",");
  const hasDot = cleaned.includes(".");

  if (hasComma && hasDot) {
    // 1.234,56 -> 1234.56 (Türkçe biçim varsayımı: nokta binlik, virgül ondalık)
    cleaned = cleaned.replace(/\./g, "").replace(",", ".");
  } else if (hasComma && !hasDot) {
    cleaned = cleaned.replace(",", ".");
  }

  cleaned = cleaned.replace(/[^\d.-]/g, "");
  const value = Number(cleaned);
  return Number.isFinite(value) ? value : null;
}

const CURRENCY_SYMBOL_MAP: Record<string, SupportedCurrency> = {
  "₺": "TRY",
  TL: "TRY",
  TRY: "TRY",
  $: "USD",
  USD: "USD",
  "€": "EUR",
  EUR: "EUR",
  "£": "GBP",
  GBP: "GBP",
};

/** OCR metninde geçen para birimi sembol/kodunu ISO 4217 koduna çevirir. */
export function normalizeCurrency(rawValue: string): SupportedCurrency | null {
  const trimmed = rawValue.trim().toUpperCase();
  for (const [symbol, code] of Object.entries(CURRENCY_SYMBOL_MAP)) {
    if (trimmed.includes(symbol.toUpperCase())) {
      return code;
    }
  }
  return null;
}

/** Belirsiz/eksik bir alanın kullanıcıya sarı uyarıyla gösterilip gösterilmeyeceğini belirler. */
export function isLowConfidence(confidence: number | null, threshold: number): boolean {
  if (confidence === null) return true;
  return confidence < threshold;
}
