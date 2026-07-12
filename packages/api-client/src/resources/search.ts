import type { CursorPage, ProductWithComputed } from "@garantitakip/types";
import type { ApiClient } from "../http";

export interface SearchParams {
  q: string;
  cursor?: string | null;
  limit?: number;
  status?: string | null;
  categoryId?: string | null;
  brand?: string | null;
  merchantName?: string | null;
  hasDocuments?: boolean | null;
  notificationsEnabled?: boolean | null;
  priceMin?: number | null;
  priceMax?: number | null;
  sort?: string;
  [key: string]: unknown;
}

export function createSearchResource(client: ApiClient) {
  return {
    search: (params: SearchParams) =>
      client.get<CursorPage<ProductWithComputed>>("/api/search", { query: params }),
  };
}
