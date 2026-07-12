import { describe, expect, it } from "vitest";
import { normalizeAmount, normalizeCurrency, parseOcrDate, isLowConfidence } from "../ocr-normalization";

describe("parseOcrDate", () => {
  it("DD.MM.YYYY formatını ayrıştırır", () => {
    expect(parseOcrDate("12.07.2026")).toBe("2026-07-12");
  });
  it("DD/MM/YYYY formatını ayrıştırır", () => {
    expect(parseOcrDate("31/01/2026")).toBe("2026-01-31");
  });
  it("ISO formatı doğrudan kabul eder", () => {
    expect(parseOcrDate("2026-07-12")).toBe("2026-07-12");
  });
  it("geçersiz tarih için null döner", () => {
    expect(parseOcrDate("32.13.2026")).toBeNull();
  });
  it("boş string için null döner", () => {
    expect(parseOcrDate("")).toBeNull();
  });
});

describe("normalizeAmount", () => {
  it("Türkçe biçimi (1.234,56) ayrıştırır", () => {
    expect(normalizeAmount("1.234,56 TL")).toBe(1234.56);
  });
  it("yalnız virgüllü ondalık biçimi ayrıştırır", () => {
    expect(normalizeAmount("199,90")).toBe(199.9);
  });
  it("standart nokta ondalık biçimi ayrıştırır", () => {
    expect(normalizeAmount("199.90")).toBe(199.9);
  });
  it("para birimi sembolünü temizler", () => {
    expect(normalizeAmount("₺1.500,00")).toBe(1500);
  });
});

describe("normalizeCurrency", () => {
  it("TL sembolünü TRY olarak eşler", () => {
    expect(normalizeCurrency("150 TL")).toBe("TRY");
    expect(normalizeCurrency("₺150")).toBe("TRY");
  });
  it("$ sembolünü USD olarak eşler", () => {
    expect(normalizeCurrency("$150")).toBe("USD");
  });
  it("tanınmayan sembol için null döner", () => {
    expect(normalizeCurrency("150 XYZ")).toBeNull();
  });
});

describe("isLowConfidence", () => {
  it("null güven skorunu düşük güven sayar", () => {
    expect(isLowConfidence(null, 0.6)).toBe(true);
  });
  it("eşik altındaki skoru düşük güven sayar", () => {
    expect(isLowConfidence(0.4, 0.6)).toBe(true);
  });
  it("eşik üstündeki skoru düşük güven saymaz", () => {
    expect(isLowConfidence(0.9, 0.6)).toBe(false);
  });
});
