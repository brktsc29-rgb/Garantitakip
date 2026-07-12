import { describe, expect, it } from "vitest";
import { buildReminderIdempotencyKey, buildReminderType, computeReminderSchedule } from "../notifications";

describe("buildReminderType", () => {
  it("0 gün için 'warranty_expiring_today' döner", () => {
    expect(buildReminderType(0)).toBe("warranty_expiring_today");
  });
  it("N gün için 'warranty_expiring_Nd' döner", () => {
    expect(buildReminderType(30)).toBe("warranty_expiring_30d");
    expect(buildReminderType(7)).toBe("warranty_expiring_7d");
  });
});

describe("buildReminderIdempotencyKey", () => {
  it("deterministik ve benzersiz anahtar üretir", () => {
    const key = buildReminderIdempotencyKey({
      productId: "prod-1",
      reminderType: "warranty_expiring_30d",
      scheduledDate: "2026-07-12",
      channel: "email",
    });
    expect(key).toBe("prod-1:warranty_expiring_30d:2026-07-12:email");
  });

  it("aynı girdiler için her zaman aynı anahtarı üretir (idempotency)", () => {
    const params = {
      productId: "prod-1",
      reminderType: "warranty_expiring_7d",
      scheduledDate: "2026-07-12",
      channel: "in_app" as const,
    };
    expect(buildReminderIdempotencyKey(params)).toBe(buildReminderIdempotencyKey(params));
  });
});

describe("computeReminderSchedule", () => {
  it("varsayılan ofsetlere göre gönderim tarihlerini hesaplar", () => {
    const schedule = computeReminderSchedule({
      warrantyEndDate: "2026-08-11",
      offsetDaysList: [30, 7, 1, 0],
      fromDate: "2026-01-01",
    });
    expect(schedule).toEqual([
      { reminderType: "warranty_expiring_30d", scheduledDate: "2026-07-12", offsetDays: 30 },
      { reminderType: "warranty_expiring_7d", scheduledDate: "2026-08-04", offsetDays: 7 },
      { reminderType: "warranty_expiring_1d", scheduledDate: "2026-08-10", offsetDays: 1 },
      { reminderType: "warranty_expiring_today", scheduledDate: "2026-08-11", offsetDays: 0 },
    ]);
  });

  it("geçmişte kalan hatırlatmaları elemektedir", () => {
    const schedule = computeReminderSchedule({
      warrantyEndDate: "2026-07-15",
      offsetDaysList: [30, 7, 1, 0],
      fromDate: "2026-07-12",
    });
    expect(schedule.map((r) => r.reminderType)).toEqual([
      "warranty_expiring_1d",
      "warranty_expiring_today",
    ]);
  });
});
