import { describe, expect, it } from "vitest";
import { addMonthsClamped, addDays, diffInDays, compareIsoDates } from "../date-utils";

describe("addMonthsClamped", () => {
  it("31 Ocak + 1 ay = 28 Şubat (artık olmayan yıl)", () => {
    expect(addMonthsClamped("2026-01-31", 1)).toBe("2026-02-28");
  });

  it("31 Ocak + 1 ay = 29 Şubat (artık yıl)", () => {
    expect(addMonthsClamped("2028-01-31", 1)).toBe("2028-02-29");
  });

  it("yıl taşmasını doğru yönetir", () => {
    expect(addMonthsClamped("2026-12-15", 1)).toBe("2027-01-15");
  });

  it("uzun ay ekleme senaryosunda gün sabitlenir", () => {
    expect(addMonthsClamped("2026-05-31", 3)).toBe("2026-08-31");
    expect(addMonthsClamped("2026-05-31", 9)).toBe("2027-02-28");
  });

  it("24 ay (varsayılan garanti süresi) ekler", () => {
    expect(addMonthsClamped("2026-07-12", 24)).toBe("2028-07-12");
  });
});

describe("addDays / diffInDays / compareIsoDates", () => {
  it("gün ekler ve ay/yıl sınırını geçer", () => {
    expect(addDays("2026-01-30", 3)).toBe("2026-02-02");
  });

  it("iki tarih arasındaki gün farkını hesaplar", () => {
    expect(diffInDays("2026-07-12", "2026-08-11")).toBe(30);
    expect(diffInDays("2026-08-11", "2026-07-12")).toBe(-30);
  });

  it("tarihleri karşılaştırır", () => {
    expect(compareIsoDates("2026-01-01", "2026-01-02")).toBe(-1);
    expect(compareIsoDates("2026-01-02", "2026-01-01")).toBe(1);
    expect(compareIsoDates("2026-01-01", "2026-01-01")).toBe(0);
  });
});
