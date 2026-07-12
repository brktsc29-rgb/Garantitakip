/**
 * Sunucuda UTC olarak saklanan tarihler, arayüzde kullanıcının tarayıcı yerel
 * saat dilimine göre gösterilir. Yalnızca gün içeren tarihler ("YYYY-MM-DD")
 * saat dilimi kaymasından etkilenmeyecek şekilde UTC olarak ayrıştırılıp
 * yerel takvim biçiminde ("12 Temmuz 2026") gösterilir.
 */
export function formatLocalDate(isoDateOrDateTime: string): string {
  const date = isoDateOrDateTime.length === 10 ? new Date(`${isoDateOrDateTime}T00:00:00Z`) : new Date(isoDateOrDateTime);

  return new Intl.DateTimeFormat("tr-TR", {
    year: "numeric",
    month: "long",
    day: "numeric",
    timeZone: isoDateOrDateTime.length === 10 ? "UTC" : undefined,
  }).format(date);
}

/** Tam zaman damgasını (bildirim gönderim saati gibi) kullanıcının yerel saatiyle gösterir. */
export function formatLocalDateTime(isoDateTime: string): string {
  return new Intl.DateTimeFormat("tr-TR", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(isoDateTime));
}
