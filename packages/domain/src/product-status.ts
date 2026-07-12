import type { ManualProductStatus, ProductStatus } from "@garantitakip/types";
import { diffInDays } from "./date-utils";

const TERMINAL_MANUAL_STATUSES: ReadonlySet<ManualProductStatus> = new Set([
  "returned",
  "sold",
  "in_service",
  "lost",
  "archived",
]);

export const EXPIRING_SOON_THRESHOLD_DAYS = 30;

export interface ComputeProductStatusInput {
  manualStatus: ManualProductStatus;
  warrantyEndDate: string | null;
  isLifetime: boolean;
  /** "YYYY-MM-DD", UTC bugün. */
  today: string;
}

export interface ComputedProductStatus {
  status: ProductStatus;
  /** Bitişe kalan gün. Süresi dolmuşsa veya bilinmiyorsa/süresizse null. */
  remainingDays: number | null;
}

/**
 * expiring_soon/expired gibi zamana bağlı durumlar sabit veri olarak
 * saklanmaz; her okumada bitiş tarihinden hesaplanır (bkz. spec §13).
 * Bitiş tarihi dahildir: gün farkı negatif olduğunda (bugün bitiş
 * tarihinden sonraysa) garanti sona ermiş sayılır.
 */
export function computeProductStatus(input: ComputeProductStatusInput): ComputedProductStatus {
  if (TERMINAL_MANUAL_STATUSES.has(input.manualStatus)) {
    return { status: input.manualStatus as ProductStatus, remainingDays: null };
  }

  if (input.isLifetime || input.manualStatus === "lifetime") {
    return { status: "lifetime", remainingDays: null };
  }

  if (!input.warrantyEndDate) {
    return { status: "unknown", remainingDays: null };
  }

  const remainingDays = diffInDays(input.today, input.warrantyEndDate);

  if (remainingDays < 0) {
    return { status: "expired", remainingDays: null };
  }
  if (remainingDays <= EXPIRING_SOON_THRESHOLD_DAYS) {
    return { status: "expiring_soon", remainingDays };
  }
  return { status: "active", remainingDays };
}
