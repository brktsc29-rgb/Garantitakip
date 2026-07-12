import type { SupabaseClient } from "@supabase/supabase-js";
import { buildReminderIdempotencyKey, computeReminderSchedule, todayUtcIsoDate } from "@garantitakip/domain";
import type { Database } from "@garantitakip/supabase";
import type { NotificationChannel } from "@garantitakip/types";

type ReminderInsert = Database["public"]["Tables"]["reminders"]["Insert"];

/**
 * Ürünün garanti bitiş tarihine göre hatırlatma kayıtlarını (ve dolayısıyla
 * uygulama-içi/e-posta bildirimlerini) oluşturur. idempotency_key sayesinde
 * aynı hatırlatma iki kez oluşturulmaz (upsert onConflict: idempotency_key).
 */
export async function generateRemindersForProduct(
  supabase: SupabaseClient,
  params: {
    userId: string;
    productId: string;
    warrantyEndDate: string | null;
    notificationsEnabled: boolean;
  },
) {
  if (!params.warrantyEndDate || !params.notificationsEnabled) {
    return;
  }

  const { data: prefs } = await supabase
    .from("notification_preferences")
    .select("reminder_days, email_enabled, web_push_enabled, mobile_push_enabled")
    .eq("user_id", params.userId)
    .single();

  const offsetDaysList: readonly number[] = prefs?.reminder_days ?? [30, 7, 1, 0];
  const schedule = computeReminderSchedule({
    warrantyEndDate: params.warrantyEndDate,
    offsetDaysList,
    fromDate: todayUtcIsoDate(),
  });

  const channels: NotificationChannel[] = ["in_app"];
  if (prefs?.email_enabled !== false) channels.push("email");
  if (prefs?.web_push_enabled) channels.push("web_push");
  if (prefs?.mobile_push_enabled) channels.push("mobile_push");

  const rows: ReminderInsert[] = schedule.flatMap((reminder) =>
    channels.map((channel) => ({
      user_id: params.userId,
      product_id: params.productId,
      reminder_type: reminder.reminderType,
      scheduled_for: `${reminder.scheduledDate}T09:00:00.000Z`,
      channel,
      status: "pending",
      idempotency_key: buildReminderIdempotencyKey({
        productId: params.productId,
        reminderType: reminder.reminderType,
        scheduledDate: reminder.scheduledDate,
        channel,
      }),
    })),
  );

  if (rows.length === 0) return;

  await supabase.from("reminders").upsert(rows, { onConflict: "idempotency_key", ignoreDuplicates: true });
}

/**
 * Ürün silindiğinde veya garanti tarihi köklü biçimde değiştiğinde henüz
 * gönderilmemiş hatırlatmaları iptal eder; gönderilmiş olanlara dokunmaz
 * (geçmiş bildirim kaydı korunur).
 */
export async function cancelPendingRemindersForProduct(supabase: SupabaseClient, productId: string) {
  await supabase
    .from("reminders")
    .update({ status: "cancelled" })
    .eq("product_id", productId)
    .eq("status", "pending");
}

/** Garanti tarihi değiştiğinde: bekleyenleri iptal edip yeni tarihe göre yeniden oluşturur. */
export async function regenerateRemindersForProduct(
  supabase: SupabaseClient,
  params: {
    userId: string;
    productId: string;
    warrantyEndDate: string | null;
    notificationsEnabled: boolean;
  },
) {
  await cancelPendingRemindersForProduct(supabase, params.productId);
  await generateRemindersForProduct(supabase, params);
}
