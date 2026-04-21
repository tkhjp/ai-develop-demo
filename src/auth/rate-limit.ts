/** MOCK — PoC用のインメモリ rate limiter。実運用では使用しないでください。 */
export type RateLimiterOptions = {
  limit: number;
  windowMs: number;
  now?: () => number;
};

type Bucket = { windowStart: number; count: number };

export type RateLimitResult = { allowed: boolean; remaining: number; retryAfterMs?: number };

export type RateLimiter = {
  check(userId: string): RateLimitResult;
};

export function createRateLimiter(opts: RateLimiterOptions): RateLimiter {
  const buckets = new Map<string, Bucket>();
  const now = opts.now ?? Date.now;

  return {
    check(userId: string): RateLimitResult {
      const t = now();
      const existing = buckets.get(userId);
      if (!existing || t - existing.windowStart >= opts.windowMs) {
        buckets.set(userId, { windowStart: t, count: 1 });
        return { allowed: true, remaining: opts.limit - 1 };
      }
      if (existing.count >= opts.limit) {
        return {
          allowed: false,
          remaining: 0,
          retryAfterMs: opts.windowMs - (t - existing.windowStart),
        };
      }
      existing.count += 1;
      return { allowed: true, remaining: opts.limit - existing.count };
    },
  };
}
