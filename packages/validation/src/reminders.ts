import { z } from "zod";
import { NOTIFICATION_CHANNELS, REMINDER_STATUSES } from "@garantitakip/types";

export const reminderListQuerySchema = z.object({
  cursor: z.string().nullish(),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  status: z.enum(REMINDER_STATUSES).nullish(),
});

export const updateReminderSchema = z.object({
  status: z.enum(REMINDER_STATUSES).optional(),
  channel: z.enum(NOTIFICATION_CHANNELS).optional(),
});
export type UpdateReminderInput = z.infer<typeof updateReminderSchema>;

export const notificationPreferencesSchema = z.object({
  emailEnabled: z.boolean(),
  webPushEnabled: z.boolean(),
  mobilePushEnabled: z.boolean(),
  reminderDays: z.array(z.number().int().min(0).max(365)).min(1).max(10),
  timezone: z.string().min(1),
  quietHoursStart: z.string().regex(/^\d{2}:\d{2}$/).nullish(),
  quietHoursEnd: z.string().regex(/^\d{2}:\d{2}$/).nullish(),
});
export type NotificationPreferencesInput = z.infer<typeof notificationPreferencesSchema>;
