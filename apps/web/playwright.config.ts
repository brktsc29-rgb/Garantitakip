import { defineConfig, devices } from "@playwright/test";

/**
 * E2E testler gerçek (veya yerel) bir Supabase projesine ve çalışan bir
 * `next dev`/`next start` sunucusuna ihtiyaç duyar. Mock OCR modu (varsayılan)
 * ile çalıştırıldığında gerçek OCR API anahtarı gerekmez (bkz. README).
 */
export default defineConfig({
  testDir: "./tests/e2e",
  fullyParallel: true,
  retries: process.env.CI ? 2 : 0,
  reporter: "list",
  use: {
    baseURL: process.env.E2E_BASE_URL ?? "http://localhost:3000",
    trace: "retain-on-failure",
  },
  projects: [
    { name: "chromium", use: { ...devices["Desktop Chrome"] } },
    { name: "mobile-chrome", use: { ...devices["Pixel 7"] } },
  ],
  webServer: process.env.E2E_BASE_URL
    ? undefined
    : {
        command: "pnpm dev",
        url: "http://localhost:3000",
        reuseExistingServer: true,
        timeout: 60_000,
      },
});
