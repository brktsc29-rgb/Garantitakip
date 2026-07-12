import type { CursorPage, Reminder } from "@garantitakip/types";
import type { ApiClient } from "../http";

export function createRemindersResource(client: ApiClient) {
  return {
    list: (params: { cursor?: string | null; limit?: number; status?: string | null } = {}) =>
      client.get<CursorPage<Reminder>>("/api/reminders", { query: params }),
    update: (id: string, body: Record<string, unknown>) =>
      client.patch<Reminder>(`/api/reminders/${id}`, body),
  };
}
