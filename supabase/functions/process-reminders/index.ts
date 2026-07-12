// Supabase Edge Function (Deno runtime). pg_cron tarafından periyodik olarak
// tetiklenir (bkz. migration 20260101000018/19). Vadesi gelen hatırlatmaları
// atomik olarak claim eder, kullanıcı tercihlerini kontrol eder, uygun
// kanaldan gönderir ve sonucu idempotent biçimde kaydeder.
import { createClient } from "npm:@supabase/supabase-js@2.47.10";
import { getEmailProvider } from "./email-provider.ts";

interface ClaimedReminder {
  id: string;
  user_id: string;
  product_id: string;
  reminder_type: string;
  channel: "in_app" | "email" | "web_push" | "mobile_push";
  scheduled_for: string;
  attempt_count: number;
}

const MAX_SEND_ATTEMPTS = 3;

function isWithinQuietHours(params: { timezone: string; start: string | null; end: string | null }): boolean {
  if (!params.start || !params.end) return false;

  const now = new Date();
  const formatter = new Intl.DateTimeFormat("en-GB", {
    timeZone: params.timezone,
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  });
  const currentTime = formatter.format(now); // "HH:MM"

  // Gece yarısını aşan aralıkları da destekler (örn. 22:00 - 07:00).
  if (params.start <= params.end) {
    return currentTime >= params.start && currentTime <= params.end;
  }
  return currentTime >= params.start || currentTime <= params.end;
}

function buildReminderMessage(productName: string, reminderType: string): string {
  if (reminderType === "warranty_expiring_today") {
    return `${productName} ürününüzün garanti süresi bugün doluyor.`;
  }
  const match = /^warranty_expiring_(\d+)d$/.exec(reminderType);
  const days = match ? match[1] : null;
  return days
    ? `${productName} ürününüzün garantisinin bitmesine ${days} gün kaldı.`
    : `${productName} ürününüzün garanti durumuyla ilgili bir hatırlatmanız var.`;
}

Deno.serve(async (_request) => {
  const supabaseUrl = Deno.env.get("SUPABASE_URL");
  const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");

  if (!supabaseUrl || !serviceRoleKey) {
    return new Response(JSON.stringify({ error: "Supabase ortam değişkenleri eksik." }), { status: 500 });
  }

  const supabase = createClient(supabaseUrl, serviceRoleKey);
  const emailProvider = getEmailProvider();

  const { data: claimed, error: claimError } = await supabase.rpc("claim_due_reminders", { p_limit: 100 });
  if (claimError) {
    return new Response(JSON.stringify({ error: claimError.message }), { status: 500 });
  }

  const reminders = (claimed ?? []) as ClaimedReminder[];
  let sent = 0;
  let skipped = 0;
  let failed = 0;

  for (const reminder of reminders) {
    try {
      const { data: prefs } = await supabase
        .from("notification_preferences")
        .select("email_enabled, web_push_enabled, mobile_push_enabled, timezone, quiet_hours_start, quiet_hours_end")
        .eq("user_id", reminder.user_id)
        .single();

      const channelEnabled =
        (reminder.channel === "email" && prefs?.email_enabled !== false) ||
        (reminder.channel === "web_push" && prefs?.web_push_enabled) ||
        (reminder.channel === "mobile_push" && prefs?.mobile_push_enabled) ||
        reminder.channel === "in_app";

      if (!channelEnabled) {
        await supabase.from("reminders").update({ status: "skipped" }).eq("id", reminder.id);
        skipped += 1;
        continue;
      }

      if (
        prefs &&
        isWithinQuietHours({ timezone: prefs.timezone, start: prefs.quiet_hours_start, end: prefs.quiet_hours_end })
      ) {
        // Sessiz saatlerde gönderilmez; status 'pending' kalır, bir sonraki
        // cron çalışmasında (sessiz saatler dışında) tekrar denenir.
        continue;
      }

      const { data: product } = await supabase
        .from("products")
        .select("product_name")
        .eq("id", reminder.product_id)
        .single();

      const { data: user } = await supabase.auth.admin.getUserById(reminder.user_id);
      const productName = product?.product_name ?? "Ürününüz";
      const message = buildReminderMessage(productName, reminder.reminder_type);

      if (reminder.channel === "email" && user?.user?.email) {
        await emailProvider.send({
          to: user.user.email,
          subject: "Garanti Takip - Hatırlatma",
          html: `<p>${message}</p><p><a href="${Deno.env.get("APP_URL") ?? ""}/urunler/${reminder.product_id}">Ürünü görüntüle</a></p>`,
        });
      }
      // "in_app" kanalı için ek bir gönderim gerekmez; reminders satırının
      // kendisi /bildirimler sayfasında uygulama-içi bildirim olarak okunur.
      // "web_push"/"mobile_push" gönderimi bu sürümde uygulanmamıştır (bkz. README "Bilinen sınırlamalar").

      await supabase
        .from("reminders")
        .update({ status: "sent", sent_at: new Date().toISOString() })
        .eq("id", reminder.id);
      sent += 1;
    } catch (error) {
      const nextStatus = reminder.attempt_count >= MAX_SEND_ATTEMPTS ? "failed" : "pending";
      await supabase
        .from("reminders")
        .update({
          status: nextStatus,
          error_message: error instanceof Error ? error.message : "Bilinmeyen hata",
        })
        .eq("id", reminder.id);
      failed += 1;
    }
  }

  return new Response(JSON.stringify({ claimed: reminders.length, sent, skipped, failed }), {
    headers: { "Content-Type": "application/json" },
  });
});
