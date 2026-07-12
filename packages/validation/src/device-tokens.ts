import { z } from "zod";
import { DEVICE_PLATFORMS, PUSH_PROVIDERS } from "@garantitakip/types";

export const registerDeviceTokenSchema = z.object({
  deviceId: z.string().min(1).max(255),
  platform: z.enum(DEVICE_PLATFORMS),
  pushProvider: z.enum(PUSH_PROVIDERS),
  pushToken: z.string().min(1).max(1024),
  appVersion: z.string().max(50).nullish(),
});
export type RegisterDeviceTokenInput = z.infer<typeof registerDeviceTokenSchema>;
