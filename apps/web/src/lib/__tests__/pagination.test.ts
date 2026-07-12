import { describe, expect, it } from "vitest";
import { decodeCursor, encodeCursor } from "../api/pagination";

describe("encodeCursor / decodeCursor", () => {
  it("bir offset'i kodlayıp aynı değere geri çözer", () => {
    expect(decodeCursor(encodeCursor(40))).toBe(40);
  });

  it("null/undefined cursor için 0 döner", () => {
    expect(decodeCursor(null)).toBe(0);
    expect(decodeCursor(undefined)).toBe(0);
  });

  it("bozuk cursor için güvenli şekilde 0 döner", () => {
    expect(decodeCursor("!!! geçersiz base64 !!!")).toBe(0);
  });
});
