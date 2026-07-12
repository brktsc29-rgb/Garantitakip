import type { Profile } from "@garantitakip/types";
import type { ApiClient } from "../http";

export function createProfileResource(client: ApiClient) {
  return {
    get: () => client.get<Profile>("/api/profile"),
    update: (body: Record<string, unknown>) => client.patch<Profile>("/api/profile", body),
    deleteAccount: () => client.delete<{ success: true }>("/api/account"),
  };
}
