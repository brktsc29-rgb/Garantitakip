import { createApiClient, type ApiClientConfig } from "./http";
import { createDocumentsResource } from "./resources/documents";
import { createProductsResource } from "./resources/products";
import { createSearchResource } from "./resources/search";
import { createRemindersResource } from "./resources/reminders";
import { createDeviceTokensResource } from "./resources/device-tokens";
import { createDashboardResource } from "./resources/dashboard";
import { createProfileResource } from "./resources/profile";

/**
 * Web ve gelecekteki React Native/Expo uygulamasının ortak kullandığı tek
 * giriş noktası. Web: `createGarantiTakipApiClient({ baseUrl: "" })`
 * (cookie tabanlı oturum). Mobil: `createGarantiTakipApiClient({ baseUrl,
 * getAuthToken: async () => (await supabase.auth.getSession()).data.session?.access_token ?? null })`
 */
export function createGarantiTakipApiClient(config: ApiClientConfig) {
  const httpClient = createApiClient(config);
  return {
    documents: createDocumentsResource(httpClient),
    products: createProductsResource(httpClient),
    search: createSearchResource(httpClient),
    reminders: createRemindersResource(httpClient),
    deviceTokens: createDeviceTokensResource(httpClient),
    dashboard: createDashboardResource(httpClient),
    profile: createProfileResource(httpClient),
  };
}

export type GarantiTakipApiClient = ReturnType<typeof createGarantiTakipApiClient>;
