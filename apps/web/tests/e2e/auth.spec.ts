import { test, expect } from "@playwright/test";

/**
 * Bu testler gerçek bir Supabase projesine bağlı çalışan bir uygulama
 * gerektirir (bkz. README "Testlerin çalıştırılması"). E-posta doğrulaması
 * kapalıysa (config.toml enable_confirmations=false) kayıt sonrası doğrudan
 * giriş yapılabilir; açıksa bu test bir test e-posta yakalama servisi
 * (Inbucket/Mailpit, `supabase start` ile birlikte gelir) gerektirir.
 */
test.describe("Kimlik doğrulama", () => {
  test("kullanıcı kayıt olabilir", async ({ page }) => {
    const email = `test-${Date.now()}@example.com`;

    await page.goto("/kayit");
    await page.getByLabel("Ad Soyad").fill("Test Kullanıcı");
    await page.getByLabel("E-posta").fill(email);
    await page.getByLabel("Şifre", { exact: false }).fill("Sifre123!");
    await page.getByRole("button", { name: "Kayıt Ol" }).click();

    await expect(page.getByText("E-postanızı kontrol edin")).toBeVisible();
  });

  test("giriş yapamayan kullanıcı hata mesajı görür", async ({ page }) => {
    await page.goto("/giris");
    await page.getByLabel("E-posta").fill("olmayan-kullanici@example.com");
    await page.getByLabel("Şifre").fill("YanlisSifre123!");
    await page.getByRole("button", { name: "Giriş Yap" }).click();

    await expect(page.getByRole("alert")).toContainText("hatalı");
  });

  test("korumalı bir sayfaya giriş yapmadan erişmeye çalışan kullanıcı /giris'e yönlendirilir", async ({ page }) => {
    await page.goto("/panel");
    await expect(page).toHaveURL(/\/giris/);
  });
});
