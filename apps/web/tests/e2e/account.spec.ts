import { test, expect } from "@playwright/test";

/**
 * Hesap silme akışı. Bu test kalıcı bir işlem tetiklediğinden yalnızca
 * bunun için oluşturulmuş, tek kullanımlık bir test kullanıcısıyla
 * çalıştırılmalıdır (E2E_DELETE_TEST_EMAIL / E2E_DELETE_TEST_PASSWORD).
 */
const EMAIL = process.env.E2E_DELETE_TEST_EMAIL;
const PASSWORD = process.env.E2E_DELETE_TEST_PASSWORD;

test.describe("Hesap silme", () => {
  test.skip(!EMAIL || !PASSWORD, "E2E_DELETE_TEST_EMAIL/PASSWORD tanımlı değil, atlanıyor.");

  test("kullanıcı hesabını kalıcı olarak silebilir", async ({ page }) => {
    await page.goto("/giris");
    await page.getByLabel("E-posta").fill(EMAIL!);
    await page.getByLabel("Şifre").fill(PASSWORD!);
    await page.getByRole("button", { name: "Giriş Yap" }).click();
    await page.waitForURL("**/panel");

    await page.goto("/ayarlar/hesap");
    await page.getByLabel(/HESABIMI SİL/).fill("HESABIMI SİL");
    await page.getByRole("button", { name: "Hesabımı Kalıcı Olarak Sil" }).click();

    await page.waitForURL("**/giris");
    await expect(page).toHaveURL(/\/giris/);
  });
});
