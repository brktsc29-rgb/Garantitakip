import { describe, expect, it } from "vitest";
import { buildDocumentStoragePath, validateUploadedFile } from "../file-validation";

describe("validateUploadedFile", () => {
  it("geçerli bir JPEG dosyasını kabul eder", () => {
    expect(validateUploadedFile({ mimeType: "image/jpeg", fileSize: 1024 })).toEqual({
      valid: true,
      errorCode: null,
    });
  });

  it("15 MB üzeri dosyayı reddeder", () => {
    const result = validateUploadedFile({ mimeType: "image/jpeg", fileSize: 16 * 1024 * 1024 });
    expect(result).toEqual({ valid: false, errorCode: "FILE_TOO_LARGE" });
  });

  it("desteklenmeyen MIME türünü reddeder", () => {
    const result = validateUploadedFile({ mimeType: "application/x-msdownload", fileSize: 1024 });
    expect(result).toEqual({ valid: false, errorCode: "UNSUPPORTED_FILE_TYPE" });
  });

  it("boş dosyayı reddeder", () => {
    const result = validateUploadedFile({ mimeType: "image/jpeg", fileSize: 0 });
    expect(result).toEqual({ valid: false, errorCode: "EMPTY_FILE" });
  });
});

describe("buildDocumentStoragePath", () => {
  it("kullanıcı girdisinden bağımsız, UUID tabanlı yol üretir", () => {
    const path = buildDocumentStoragePath({
      userId: "user-1",
      documentId: "doc-1",
      kind: "original",
    });
    expect(path).toBe("user-1/doc-1/original.webp");
  });

  it("PDF kaynak dosyası için uzantı eklemez", () => {
    const path = buildDocumentStoragePath({
      userId: "user-1",
      documentId: "doc-1",
      kind: "source.pdf",
    });
    expect(path).toBe("user-1/doc-1/source.pdf");
  });

  it("çok sayfalı belgede sayfa numarasını yola dahil eder", () => {
    const path = buildDocumentStoragePath({
      userId: "user-1",
      documentId: "doc-1",
      kind: "page-1",
    });
    expect(path).toBe("user-1/doc-1/page-1.webp");
  });
});
