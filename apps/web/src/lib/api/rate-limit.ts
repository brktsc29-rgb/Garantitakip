import { ApiError } from "./errors";

interface Bucket {
  count: number;
  windowStartedAt: number;
}

const buckets = new Map<string, Bucket>();

/**
 * Basit bellek-içi sabit pencereli rate limiter. Tek sunucu instance'ı için
 * yeterlidir; çoklu instance/serverless dağıtımda Upstash Redis gibi paylaşımlı
 * bir depoya geçilmelidir (bkz. README "Performans ve Ölçeklenebilirlik").
 */
export function enforceRateLimit(params: { key: string; limit: number; windowMs: number }) {
  const now = Date.now();
  const bucket = buckets.get(params.key);

  if (!bucket || now - bucket.windowStartedAt > params.windowMs) {
    buckets.set(params.key, { count: 1, windowStartedAt: now });
    return;
  }

  if (bucket.count >= params.limit) {
    throw new ApiError("RATE_LIMITED");
  }

  bucket.count += 1;
}

export function getClientIdentifier(request: Request, userId: string | null): string {
  if (userId) return `user:${userId}`;
  const forwardedFor = request.headers.get("x-forwarded-for");
  return `ip:${forwardedFor?.split(",")[0]?.trim() ?? "unknown"}`;
}
