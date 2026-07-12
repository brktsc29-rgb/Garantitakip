import type { DeviceToken } from "@garantitakip/types";
import type { ApiClient } from "../http";

export function createDeviceTokensResource(client: ApiClient) {
  return {
    register: (body: {
      deviceId: string;
      platform: string;
      pushProvider: string;
      pushToken: string;
      appVersion?: string | null;
    }) => client.post<DeviceToken>("/api/device-tokens", body),
    remove: (id: string) => client.delete<{ success: true }>(`/api/device-tokens/${id}`),
  };
}
