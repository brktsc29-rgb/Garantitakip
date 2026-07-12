/** Tarayıcıda Web Crypto API ile dosyanın SHA-256 hex hash'ini hesaplar (idempotent yükleme kontrolü için). */
export async function computeFileSha256(file: File): Promise<string> {
  const buffer = await file.arrayBuffer();
  const hashBuffer = await crypto.subtle.digest("SHA-256", buffer);
  return Array.from(new Uint8Array(hashBuffer))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}
