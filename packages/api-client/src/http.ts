import type { ApiResponse } from "@garantitakip/types";

export class ApiClientError extends Error {
  constructor(
    public readonly code: string,
    message: string,
    public readonly details: unknown = null,
    public readonly status: number = 0,
  ) {
    super(message);
    this.name = "ApiClientError";
  }
}

export interface ApiClientConfig {
  /** Örn: web'de "" (aynı origin), mobilde "https://garantitakip.app" */
  baseUrl: string;
  /**
   * Mobil istemciler Supabase oturumundan aldığı access token'ı döner.
   * Web'de tanımlanmazsa cookie tabanlı oturum (credentials: "include") kullanılır.
   */
  getAuthToken?: () => Promise<string | null>;
}

export interface RequestOptions {
  method?: "GET" | "POST" | "PATCH" | "DELETE" | "PUT";
  body?: unknown;
  query?: Record<string, unknown>;
  signal?: AbortSignal;
}

function buildQueryString(query?: RequestOptions["query"]): string {
  if (!query) return "";
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(query)) {
    if (value !== null && value !== undefined) {
      params.set(key, String(value));
    }
  }
  const qs = params.toString();
  return qs ? `?${qs}` : "";
}

/**
 * Web ve gelecekteki React Native/Expo istemcisi tarafından ortak kullanılan
 * API client. İş mantığı içermez; yalnızca istek/yanıt sözleşmesini uygular.
 */
export function createApiClient(config: ApiClientConfig) {
  async function request<T>(path: string, options: RequestOptions = {}): Promise<T> {
    const token = await config.getAuthToken?.();
    const headers: Record<string, string> = { "Content-Type": "application/json" };
    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }

    const response = await fetch(`${config.baseUrl}${path}${buildQueryString(options.query)}`, {
      method: options.method ?? "GET",
      headers,
      credentials: token ? "omit" : "include",
      body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
      signal: options.signal,
    });

    const json = (await response.json().catch(() => null)) as ApiResponse<T> | null;

    if (!json) {
      throw new ApiClientError("INTERNAL_ERROR", "Sunucudan geçersiz yanıt alındı.", null, response.status);
    }

    if (json.error) {
      throw new ApiClientError(json.error.code, json.error.message, json.error.details, response.status);
    }

    return json.data;
  }

  return {
    get: <T>(path: string, options?: Omit<RequestOptions, "method" | "body">) =>
      request<T>(path, { ...options, method: "GET" }),
    post: <T>(path: string, body?: unknown, options?: Omit<RequestOptions, "method" | "body">) =>
      request<T>(path, { ...options, method: "POST", body }),
    patch: <T>(path: string, body?: unknown, options?: Omit<RequestOptions, "method" | "body">) =>
      request<T>(path, { ...options, method: "PATCH", body }),
    delete: <T>(path: string, options?: Omit<RequestOptions, "method" | "body">) =>
      request<T>(path, { ...options, method: "DELETE" }),
  };
}

export type ApiClient = ReturnType<typeof createApiClient>;
