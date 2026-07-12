import path from "node:path";
import { test, expect, type Page } from "@playwright/test";

/**
 * Uçtan uca altın yol: belge yükleme → OCR (mock modda anında) → doğrulama →
 * ürün oluşturma → listeleme/arama → düzenleme → belge görüntüleme →
 * bildirim ayarı değiştirme (spec §29). Önceden doğrulanmış bir test
 * kullanıcısı gerektirir: E2E_TEST_EMAIL / E2E_TEST_PASSWORD ortam
 * değişkenleriyle sağlanır (bkz. README).
 */
const TEST_EMAIL = process.env.E2E_TEST_EMAIL ?? "e2e-test@example.com";
const TEST_PASSWORD = process.env.E2E_TEST_PASSWORD ?? "TestSifre123!";

async function login(page: Page) {
  await page.goto("/giris");
  await page.getByLabel("E-posta").fill(TEST_EMAIL);
  await page.getByLabel("Şifre").fill(TEST_PASSWORD);
  await page.getByRole("button", { name: "Giriş Yap" }).click();
  await page.waitForURL("**/panel");
}

test.describe("Ürün ve garanti akışı", () => {
  test.beforeEach(async ({ page }) => {
    await login(page);
  });

  test("kullanıcı belge yükleyip OCR sonucunu doğrulayarak ürün oluşturabilir", async ({ page }) => {
    await page.goto("/urunler/yeni");

    const fileInput = page.locator('input[type="file"]:not(#camera-capture-input)');
    await fileInput.setInputFiles(path.join(__dirname, "fixtures", "sample-receipt.jpg"));

    // Mock OCR sağlayıcısı anında sonuç ürettiğinden doğrulama ekranına yönlendirilmesi beklenir.
    await page.waitForURL(/\/belgeler\/.+\/dogrula/, { timeout: 30_000 });
    await expect(page.getByRole("heading", { name: "Belgeyi Doğrula" })).toBeVisible();

    await page.getByRole("button", { name: "Onayla ve Ürünleri Kaydet" }).click();
    await page.waitForURL("**/urunler");
    await expect(page.getByRole("heading", { name: "Ürünlerim" })).toBeVisible();
  });

  test("kullanıcı ürün arayabilir", async ({ page }) => {
    await page.goto("/arama");
    await page.getByLabel("Ürün ara").fill("Samsung");
    await expect(page.getByText(/Samsung/i).first()).toBeVisible({ timeout: 10_000 });
  });

  test("kullanıcı ürünü düzenleyebilir", async ({ page }) => {
    await page.goto("/urunler");
    await page.getByRole("link", { name: /Samsung/i }).first().click();
    await page.getByRole("link", { name: "Düzenle" }).click();
    await page.getByLabel("Ürün Adı").fill("Samsung 55'' UHD TV (Güncellendi)");
    await page.getByRole("button", { name: "Kaydet" }).click();
    await expect(page.getByText("Samsung 55'' UHD TV (Güncellendi)")).toBeVisible();
  });

  test("kullanıcı bildirim tercihlerini değiştirebilir", async ({ page }) => {
    await page.goto("/ayarlar/bildirimler");
    await page.getByRole("button", { name: "30 gün önce" }).click();
    await page.getByRole("button", { name: "Kaydet" }).click();
    await expect(page.getByText("kaydedildi")).toBeVisible();
  });
});
