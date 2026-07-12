import { describe, expect, it } from "vitest";
import { calculateWarrantyDates } from "../warranty";

describe("calculateWarrantyDates", () => {
  it("Kural 1: açık başlangıç ve bitiş tarihi varsa doğrudan kullanılır", () => {
    const result = calculateWarrantyDates({
      explicitStartDate: "2026-01-01",
      explicitEndDate: "2027-06-15",
    });
    expect(result).toMatchObject({
      startDate: "2026-01-01",
      endDate: "2027-06-15",
      ruleApplied: "explicit_start_and_end",
    });
  });

  it("Kural 2: başlangıç tarihi + süre varsa bitiş hesaplanır", () => {
    const result = calculateWarrantyDates({
      explicitStartDate: "2026-01-31",
      warrantyDuration: 1,
      warrantyDurationUnit: "months",
    });
    expect(result.endDate).toBe("2026-02-28");
    expect(result.ruleApplied).toBe("start_date_and_duration");
  });

  it("Kural 3: satın alma tarihi + süre (yıl) varsa satın alma tarihi başlangıç kabul edilir", () => {
    const result = calculateWarrantyDates({
      purchaseDate: "2026-07-12",
      warrantyDuration: 2,
      warrantyDurationUnit: "years",
    });
    expect(result).toMatchObject({
      startDate: "2026-07-12",
      endDate: "2028-07-12",
      durationMonths: 24,
      ruleApplied: "purchase_date_and_duration",
    });
  });

  it("Kural 4: yalnızca satın alma tarihi varsa varsayılan süre (24 ay) kullanılır", () => {
    const result = calculateWarrantyDates({ purchaseDate: "2026-07-12" });
    expect(result).toMatchObject({
      startDate: "2026-07-12",
      endDate: "2028-07-12",
      durationMonths: 24,
      ruleApplied: "purchase_date_and_default_duration",
    });
  });

  it("kullanıcı ayarından farklı varsayılan süre kullanılabilir", () => {
    const result = calculateWarrantyDates({ purchaseDate: "2026-07-12", defaultWarrantyMonths: 36 });
    expect(result.endDate).toBe("2029-07-12");
  });

  it("süresiz garanti seçilirse endDate null olur", () => {
    const result = calculateWarrantyDates({ warrantyLifetime: true, purchaseDate: "2026-07-12" });
    expect(result).toMatchObject({ isLifetime: true, endDate: null, ruleApplied: "lifetime" });
  });

  it("garanti süresi bilinmiyor seçilirse isUnknown true olur", () => {
    const result = calculateWarrantyDates({ warrantyUnknown: true });
    expect(result).toMatchObject({ isUnknown: true, endDate: null, ruleApplied: "unknown" });
  });

  it("hiçbir tarih yoksa unknown döner", () => {
    const result = calculateWarrantyDates({});
    expect(result.ruleApplied).toBe("unknown");
    expect(result.startDate).toBeNull();
  });

  it("ay sonu tarihlerinde geçersiz tarih üretmez (31 Ocak + 1 ay)", () => {
    const result = calculateWarrantyDates({
      explicitStartDate: "2026-01-31",
      warrantyDuration: 1,
      warrantyDurationUnit: "months",
    });
    expect(result.endDate).not.toBe("2026-03-03");
    expect(result.endDate).toBe("2026-02-28");
  });
});
