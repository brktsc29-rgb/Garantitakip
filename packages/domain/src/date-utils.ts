/**
 * Tüm tarihler UTC gün-hassasiyetinde ("YYYY-MM-DD") tutulur. Saat dilimi
 * dönüşümü yalnızca arayüzde (kullanıcının yerel saat dilimi) yapılır.
 */

const ISO_DATE_RE = /^(\d{4})-(\d{2})-(\d{2})$/;

export function isValidIsoDate(value: string): boolean {
  const match = ISO_DATE_RE.exec(value);
  if (!match) return false;
  const [, y, m, d] = match;
  const year = Number(y);
  const month = Number(m);
  const day = Number(d);
  const date = new Date(Date.UTC(year, month - 1, day));
  return (
    date.getUTCFullYear() === year &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day
  );
}

export function parseIsoDate(value: string): Date {
  const match = ISO_DATE_RE.exec(value);
  if (!match) {
    throw new Error(`Geçersiz tarih formatı: ${value}`);
  }
  const [, y, m, d] = match;
  return new Date(Date.UTC(Number(y), Number(m) - 1, Number(d)));
}

export function toIsoDate(date: Date): string {
  const y = date.getUTCFullYear().toString().padStart(4, "0");
  const m = (date.getUTCMonth() + 1).toString().padStart(2, "0");
  const d = date.getUTCDate().toString().padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function daysInMonth(year: number, monthZeroBased: number): number {
  return new Date(Date.UTC(year, monthZeroBased + 1, 0)).getUTCDate();
}

/**
 * Ay ekler; hedef ayda gün sayısı yetersizse (örn. 31 Ocak + 1 ay) ayın son
 * gününe sabitler (28/29/30 Şubat değil, ayın gerçek son günü).
 */
export function addMonthsClamped(isoDate: string, monthsToAdd: number): string {
  const date = parseIsoDate(isoDate);
  const originalDay = date.getUTCDate();
  const totalMonths = date.getUTCMonth() + monthsToAdd;
  const targetYear = date.getUTCFullYear() + Math.floor(totalMonths / 12);
  const targetMonth = ((totalMonths % 12) + 12) % 12;
  const clampedDay = Math.min(originalDay, daysInMonth(targetYear, targetMonth));
  return toIsoDate(new Date(Date.UTC(targetYear, targetMonth, clampedDay)));
}

export function addDays(isoDate: string, days: number): string {
  const date = parseIsoDate(isoDate);
  date.setUTCDate(date.getUTCDate() + days);
  return toIsoDate(date);
}

export function compareIsoDates(a: string, b: string): number {
  return a < b ? -1 : a > b ? 1 : 0;
}

export function diffInDays(fromIsoDate: string, toIsoDateValue: string): number {
  const from = parseIsoDate(fromIsoDate);
  const to = parseIsoDate(toIsoDateValue);
  const msPerDay = 24 * 60 * 60 * 1000;
  return Math.round((to.getTime() - from.getTime()) / msPerDay);
}

export function todayUtcIsoDate(referenceDate: Date = new Date()): string {
  return toIsoDate(
    new Date(Date.UTC(referenceDate.getUTCFullYear(), referenceDate.getUTCMonth(), referenceDate.getUTCDate())),
  );
}
