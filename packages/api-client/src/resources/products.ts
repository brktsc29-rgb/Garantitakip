import type { CursorPage, ProductWithComputed } from "@garantitakip/types";
import type { ApiClient } from "../http";

export interface ProductListParams {
  cursor?: string | null;
  limit?: number;
  status?: string | null;
  categoryId?: string | null;
  sort?: string;
  [key: string]: unknown;
}

export function createProductsResource(client: ApiClient) {
  return {
    list: (params: ProductListParams = {}) =>
      client.get<CursorPage<ProductWithComputed>>("/api/products", { query: params }),
    create: (body: Record<string, unknown>) =>
      client.post<ProductWithComputed>("/api/products", body),
    get: (id: string) => client.get<ProductWithComputed>(`/api/products/${id}`),
    update: (id: string, body: Record<string, unknown>) =>
      client.patch<ProductWithComputed>(`/api/products/${id}`, body),
    remove: (id: string) => client.delete<{ success: true }>(`/api/products/${id}`),
  };
}
