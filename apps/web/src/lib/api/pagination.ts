/**
 * Opak cursor, dahili olarak offset'i base64 kodlar. Dışarıya karşı sözleşme
 * "opak string cursor"dır; istemciler offset'e asla güvenmemelidir. İleride
 * performans için gerçek keyset pagination'a (created_at, id) geçilebilir —
 * API sözleşmesi (CursorPage<T>) değişmeden kalır.
 */
export function encodeCursor(offset: number): string {
  return Buffer.from(String(offset), "utf-8").toString("base64url");
}

export function decodeCursor(cursor: string | null | undefined): number {
  if (!cursor) return 0;
  try {
    const decoded = Number(Buffer.from(cursor, "base64url").toString("utf-8"));
    return Number.isFinite(decoded) && decoded >= 0 ? decoded : 0;
  } catch {
    return 0;
  }
}
