import type { NotificationChannel } from "@garantitakip/types";
import { addDays, compareIsoDates } from "./date-utils";

/** "warranty_expiring_30d" / "warranty_expiring_today" biçiminde hatırlatma türü üretir. */
export function buildReminderType(offsetDays: number): string {
  return offsetDays === 0 ? "warranty_expiring_today" : `warranty_expiring_${offsetDays}d`;
}

/**
 * Aynı hatırlatmanın iki kez gönderilmesini engellemek için kullanılan
 * deterministik anahtar. Format: {product_id}:{reminder_type}:{scheduled_date}:{channel}
 */
export function buildReminderIdempotencyKey(params: {
  productId: string;
  reminderType: string;
  scheduledDate: string;
  channel: NotificationChannel;
}): string {
  return `${params.productId}:${params.reminderType}:${params.scheduledDate}:${params.channel}`;
}

export interface PlannedReminder {
  reminderType: string;
  /** "YYYY-MM-DD" - hatırlatmanın gönderileceği gün (UTC). */
  scheduledDate: string;
  offsetDays: number;
}

/**
 * Garanti bitiş tarihine göre, verilen gün ofsetlerinden ("30 gün kala" vb.)
 * gönderim tarihlerini hesaplar. Geçmişte kalan tarihler (fromDate'ten önce)
 * elenir; böylece geçmişe dönük bildirim planlanmaz.
 */
export function computeReminderSchedule(params: {
  warrantyEndDate: string;
  offsetDaysList: readonly number[];
  /** Bu tarihten önceki hatırlatmalar planlanmaz (varsayılan: bugün). */
  fromDate: string;
}): PlannedReminder[] {
  return params.offsetDaysList
    .map((offsetDays) => ({
      reminderType: buildReminderType(offsetDays),
      scheduledDate: addDays(params.warrantyEndDate, -offsetDays),
      offsetDays,
    }))
    .filter((reminder) => compareIsoDates(reminder.scheduledDate, params.fromDate) >= 0)
    .sort((a, b) => compareIsoDates(a.scheduledDate, b.scheduledDate));
}
