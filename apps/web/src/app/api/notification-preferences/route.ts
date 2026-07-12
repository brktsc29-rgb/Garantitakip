import type { NextRequest } from "next/server";
import { notificationPreferencesSchema } from "@garantitakip/validation";
import { resolveApiAuthContext } from "@/lib/api/auth-context";
import { apiError, apiOk } from "@/lib/api/response";
import { ApiError } from "@/lib/api/errors";

export async function GET(request: NextRequest) {
  try {
    const { supabase, userId } = await resolveApiAuthContext(request);
    const { data, error } = await supabase.from("notification_preferences").select("*").eq("user_id", userId).single();
    if (error || !data) throw new ApiError("NOT_FOUND");

    return apiOk({
      emailEnabled: data.email_enabled,
      webPushEnabled: data.web_push_enabled,
      mobilePushEnabled: data.mobile_push_enabled,
      reminderDays: data.reminder_days,
      timezone: data.timezone,
      quietHoursStart: data.quiet_hours_start,
      quietHoursEnd: data.quiet_hours_end,
    });
  } catch (error) {
    return apiError(error);
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const { supabase, userId } = await resolveApiAuthContext(request);
    const body = notificationPreferencesSchema.parse(await request.json());

    const { data, error } = await supabase
      .from("notification_preferences")
      .update({
        email_enabled: body.emailEnabled,
        web_push_enabled: body.webPushEnabled,
        mobile_push_enabled: body.mobilePushEnabled,
        reminder_days: body.reminderDays,
        timezone: body.timezone,
        quiet_hours_start: body.quietHoursStart,
        quiet_hours_end: body.quietHoursEnd,
      })
      .eq("user_id", userId)
      .select("*")
      .single();

    if (error || !data) throw new ApiError("NOT_FOUND");

    return apiOk({
      emailEnabled: data.email_enabled,
      webPushEnabled: data.web_push_enabled,
      mobilePushEnabled: data.mobile_push_enabled,
      reminderDays: data.reminder_days,
      timezone: data.timezone,
      quietHoursStart: data.quiet_hours_start,
      quietHoursEnd: data.quiet_hours_end,
    });
  } catch (error) {
    return apiError(error);
  }
}
