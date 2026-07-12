import type { DashboardSummary } from "@garantitakip/types";
import type { ApiClient } from "../http";

export function createDashboardResource(client: ApiClient) {
  return {
    get: () => client.get<DashboardSummary>("/api/dashboard"),
  };
}
