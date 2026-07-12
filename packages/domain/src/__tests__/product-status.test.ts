import { describe, expect, it } from "vitest";
import { computeProductStatus } from "../product-status";

describe("computeProductStatus", () => {
  it("bitiş tarihi 30 günden uzaksa active döner", () => {
    const result = computeProductStatus({
      manualStatus: "unknown",
      warrantyEndDate: "2027-01-01",
      isLifetime: false,
      today: "2026-07-12",
    });
    expect(result.status).toBe("active");
    expect(result.remainingDays).toBeGreaterThan(30);
  });

  it("bitişe 30 gün veya daha az kaldıysa expiring_soon döner", () => {
    const result = computeProductStatus({
      manualStatus: "unknown",
      warrantyEndDate: "2026-08-01",
      isLifetime: false,
      today: "2026-07-12",
    });
    expect(result.status).toBe("expiring_soon");
    expect(result.remainingDays).toBe(20);
  });

  it("bitiş tarihi dahildir: tam o gün active/expiring_soon sayılır", () => {
    const result = computeProductStatus({
      manualStatus: "unknown",
      warrantyEndDate: "2026-07-12",
      isLifetime: false,
      today: "2026-07-12",
    });
    expect(result.status).toBe("expiring_soon");
    expect(result.remainingDays).toBe(0);
  });

  it("bitiş tarihinden bir gün sonra expired olur", () => {
    const result = computeProductStatus({
      manualStatus: "unknown",
      warrantyEndDate: "2026-07-11",
      isLifetime: false,
      today: "2026-07-12",
    });
    expect(result.status).toBe("expired");
    expect(result.remainingDays).toBeNull();
  });

  it("bitiş tarihi yoksa unknown döner", () => {
    const result = computeProductStatus({
      manualStatus: "unknown",
      warrantyEndDate: null,
      isLifetime: false,
      today: "2026-07-12",
    });
    expect(result.status).toBe("unknown");
  });

  it("süresiz garanti lifetime döner", () => {
    const result = computeProductStatus({
      manualStatus: "unknown",
      warrantyEndDate: null,
      isLifetime: true,
      today: "2026-07-12",
    });
    expect(result.status).toBe("lifetime");
  });

  it("kullanıcının elle atadığı terminal durumlar (sold, returned, ...) korunur", () => {
    const result = computeProductStatus({
      manualStatus: "sold",
      warrantyEndDate: "2030-01-01",
      isLifetime: false,
      today: "2026-07-12",
    });
    expect(result.status).toBe("sold");
    expect(result.remainingDays).toBeNull();
  });
});
