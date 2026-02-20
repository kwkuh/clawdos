// src/lib/rate-limit.ts
// Simple in-memory rate limiter for Next.js API routes (no Redis dependency)
// For production scale, swap with Redis-based sliding window

const store = new Map<string, { count: number; resetAt: number }>();

interface RateLimitOptions {
  limit: number;      // Max requests in window
  window: number;     // Window in seconds
}

export function checkRateLimit(key: string, opts: RateLimitOptions): { ok: boolean; remaining: number; retryAfter?: number } {
  const now = Date.now();
  const windowMs = opts.window * 1000;
  const entry = store.get(key);

  if (!entry || now > entry.resetAt) {
    store.set(key, { count: 1, resetAt: now + windowMs });
    return { ok: true, remaining: opts.limit - 1 };
  }

  if (entry.count >= opts.limit) {
    const retryAfter = Math.ceil((entry.resetAt - now) / 1000);
    return { ok: false, remaining: 0, retryAfter };
  }

  entry.count++;
  return { ok: true, remaining: opts.limit - entry.count };
}

// Cleanup old entries every 5 min to prevent memory leak
if (typeof setInterval !== "undefined") {
  setInterval(() => {
    const now = Date.now();
    for (const [key, val] of store.entries()) {
      if (now > val.resetAt) store.delete(key);
    }
  }, 5 * 60 * 1000);
}
