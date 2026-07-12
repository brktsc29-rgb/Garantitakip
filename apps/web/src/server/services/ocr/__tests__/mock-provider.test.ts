import { describe, expect, it } from "vitest";
import { MockOcrProvider } from "../mock-provider";

describe("MockOcrProvider", () => {
  it("aynı documentId için deterministik (kararlı) sonuç üretir", async () => {
    const provider = new MockOcrProvider();
    const first = await provider.analyzeDocument({ documentId: "doc-abc", fileUrl: "https://x", mimeType: "image/jpeg", pageCount: 1 });
    const second = await provider.analyzeDocument({ documentId: "doc-abc", fileUrl: "https://x", mimeType: "image/jpeg", pageCount: 1 });

    expect(second.rawText).toBe(first.rawText);
    expect(second.fields).toEqual(first.fields);
  });

  it("farklı documentId'ler için farklı örnekler üretebilir", async () => {
    const provider = new MockOcrProvider();
    const results = await Promise.all(
      ["a", "b", "c", "d", "e"].map((id) =>
        provider.analyzeDocument({ documentId: id, fileUrl: "https://x", mimeType: "image/jpeg", pageCount: 1 }),
      ),
    );
    const uniqueTexts = new Set(results.map((r) => r.rawText));
    expect(uniqueTexts.size).toBeGreaterThan(1);
  });

  it("her sonuçta ham metin ve en az bir alan bulunur", async () => {
    const provider = new MockOcrProvider();
    const result = await provider.analyzeDocument({ documentId: "doc-xyz", fileUrl: "https://x", mimeType: "image/jpeg", pageCount: 1 });
    expect(result.rawText.length).toBeGreaterThan(0);
    expect(result.fields.length).toBeGreaterThan(0);
  });
});
