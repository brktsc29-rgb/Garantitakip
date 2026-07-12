import { DEFAULT_WARRANTY_MONTHS } from "@garantitakip/types";
import { addMonthsClamped, isValidIsoDate } from "./date-utils";

/**
 * Garanti bitiş tarihi DAHİLDİR: ürün, bitiş tarihinin gün sonuna kadar
 * garanti kapsamındadır ve "expired" durumu ancak bitiş tarihinden SONRAKİ
 * günden itibaren geçerli olur. Bu kural uygulama genelinde tek referanstır
 * (bkz. computeProductStatus, remainingDays hesaplamaları).
 */
export const WARRANTY_END_DATE_IS_INCLUSIVE = true;

export type WarrantyDurationUnit = "months" | "years";

export interface WarrantyCalculationInput {
  /** Belgede açıkça hem başlangıç hem bitiş tarihi bulunuyorsa. */
  explicitStartDate?: string | null;
  explicitEndDate?: string | null;
  /** Belgeden okunan veya kullanıcının girdiği satın alma tarihi. */
  purchaseDate?: string | null;
  /** Kullanıcının/OCR'ın belirttiği garanti süresi. */
  warrantyDuration?: number | null;
  warrantyDurationUnit?: WarrantyDurationUnit | null;
  /** Kullanıcı "garanti süresi bilinmiyor" seçtiyse. */
  warrantyUnknown?: boolean;
  /** Kullanıcı "süresiz garanti" seçtiyse. */
  warrantyLifetime?: boolean;
  /** İkinci el üründe kullanıcının belirlediği özel başlangıç tarihi (purchaseDate'i geçersiz kılar). */
  isSecondHand?: boolean;
  /** Ayarlardan gelen varsayılan garanti süresi (ay). Belirtilmezse DEFAULT_WARRANTY_MONTHS kullanılır. */
  defaultWarrantyMonths?: number;
}

export type WarrantyCalculationRule =
  | "explicit_start_and_end"
  | "start_date_and_duration"
  | "purchase_date_and_duration"
  | "purchase_date_and_default_duration"
  | "lifetime"
  | "unknown";

export interface WarrantyCalculationResult {
  startDate: string | null;
  endDate: string | null;
  durationMonths: number | null;
  isLifetime: boolean;
  isUnknown: boolean;
  ruleApplied: WarrantyCalculationRule;
}

function durationToMonths(duration: number, unit: WarrantyDurationUnit): number {
  return unit === "years" ? duration * 12 : duration;
}

/**
 * Garanti başlangıç/bitiş tarihlerini iş kurallarına göre hesaplar.
 * Kurallar, en spesifik bilgiden en genele doğru sırayla denenir (bkz. spec §11).
 */
export function calculateWarrantyDates(
  input: WarrantyCalculationInput,
): WarrantyCalculationResult {
  if (input.warrantyLifetime) {
    return {
      startDate: input.explicitStartDate ?? input.purchaseDate ?? null,
      endDate: null,
      durationMonths: null,
      isLifetime: true,
      isUnknown: false,
      ruleApplied: "lifetime",
    };
  }

  if (input.warrantyUnknown) {
    return {
      startDate: input.explicitStartDate ?? input.purchaseDate ?? null,
      endDate: null,
      durationMonths: null,
      isLifetime: false,
      isUnknown: true,
      ruleApplied: "unknown",
    };
  }

  // Kural 1: Belgede açık başlangıç ve bitiş tarihi varsa doğrudan kullan.
  if (
    input.explicitStartDate &&
    input.explicitEndDate &&
    isValidIsoDate(input.explicitStartDate) &&
    isValidIsoDate(input.explicitEndDate)
  ) {
    return {
      startDate: input.explicitStartDate,
      endDate: input.explicitEndDate,
      durationMonths: null,
      isLifetime: false,
      isUnknown: false,
      ruleApplied: "explicit_start_and_end",
    };
  }

  const explicitDurationMonths =
    input.warrantyDuration != null
      ? durationToMonths(input.warrantyDuration, input.warrantyDurationUnit ?? "months")
      : null;

  // Kural 2: Başlangıç tarihi ve süre varsa bitişi hesapla.
  if (input.explicitStartDate && isValidIsoDate(input.explicitStartDate) && explicitDurationMonths) {
    return {
      startDate: input.explicitStartDate,
      endDate: addMonthsClamped(input.explicitStartDate, explicitDurationMonths),
      durationMonths: explicitDurationMonths,
      isLifetime: false,
      isUnknown: false,
      ruleApplied: "start_date_and_duration",
    };
  }

  // Kural 3: Satın alma tarihi ve süre varsa satın alma tarihini başlangıç kabul et.
  if (input.purchaseDate && isValidIsoDate(input.purchaseDate) && explicitDurationMonths) {
    return {
      startDate: input.purchaseDate,
      endDate: addMonthsClamped(input.purchaseDate, explicitDurationMonths),
      durationMonths: explicitDurationMonths,
      isLifetime: false,
      isUnknown: false,
      ruleApplied: "purchase_date_and_duration",
    };
  }

  // Kural 4: Yalnızca satın alma tarihi varsa varsayılan süreyi kullan.
  if (input.purchaseDate && isValidIsoDate(input.purchaseDate)) {
    const months = input.defaultWarrantyMonths ?? DEFAULT_WARRANTY_MONTHS;
    return {
      startDate: input.purchaseDate,
      endDate: addMonthsClamped(input.purchaseDate, months),
      durationMonths: months,
      isLifetime: false,
      isUnknown: false,
      ruleApplied: "purchase_date_and_default_duration",
    };
  }

  return {
    startDate: null,
    endDate: null,
    durationMonths: null,
    isLifetime: false,
    isUnknown: true,
    ruleApplied: "unknown",
  };
}
