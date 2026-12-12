interface BucketEntry {
  timestamps: number[];
}

declare global {
  // eslint-disable-next-line no-var
  var __recruitmentRateLimitStore: Map<string, BucketEntry> | undefined;
}

const store =
  globalThis.__recruitmentRateLimitStore || new Map<string, BucketEntry>();
if (!globalThis.__recruitmentRateLimitStore) {
  globalThis.__recruitmentRateLimitStore = store;
}

export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  retryAfterSeconds: number;
  limit: number;
}

export function checkRateLimit(
  key: string,
  limit: number,
  windowMs: number
): RateLimitResult {
  const now = Date.now();
  const windowStart = now - windowMs;

  const entry = store.get(key) || { timestamps: [] };
  const recent = entry.timestamps.filter((ts) => ts > windowStart);

  if (recent.length >= limit) {
    const oldest = recent[0] || now;
    const retryAfterSeconds = Math.max(1, Math.ceil((oldest + windowMs - now) / 1000));
    store.set(key, { timestamps: recent });
    return {
      allowed: false,
      remaining: 0,
      retryAfterSeconds,
      limit,
    };
  }

  recent.push(now);
  store.set(key, { timestamps: recent });

  // Periodic cleanup to keep memory bounded
  if (store.size > 2000) {
    for (const [k, v] of store.entries()) {
      if (v.timestamps.every((t) => t <= windowStart)) {
        store.delete(k);
      }
    }
  }

  return {
    allowed: true,
    remaining: Math.max(0, limit - recent.length),
    retryAfterSeconds: 0,
    limit,
  };
}
