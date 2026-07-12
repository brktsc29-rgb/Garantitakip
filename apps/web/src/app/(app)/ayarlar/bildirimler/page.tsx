import { createSupabaseServerClient } from "@/lib/supabase/server";
import { NotificationSettingsForm } from "@/components/settings/notification-settings-form";

export default async function BildirimAyarlariPage() {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  const { data } = await supabase.from("notification_preferences").select("*").eq("user_id", user!.id).single();

  return (
    <NotificationSettingsForm
      initial={{
        emailEnabled: data?.email_enabled ?? true,
        webPushEnabled: data?.web_push_enabled ?? false,
        mobilePushEnabled: data?.mobile_push_enabled ?? false,
        reminderDays: data?.reminder_days ?? [30, 7, 1, 0],
        timezone: data?.timezone ?? "Europe/Istanbul",
        quietHoursStart: data?.quiet_hours_start ?? null,
        quietHoursEnd: data?.quiet_hours_end ?? null,
      }}
    />
  );
}
