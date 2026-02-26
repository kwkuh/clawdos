// src/lib/rate-limit.ts
// Redis-backed sliding window rate limiter for Next.js API routes
// Replaces in-memory store -> survives restarts, works across replicas

import { redis } from "@/lib/redis";

interface RateLimitOptions {
  limit: number;   // Max requests in window
  window: number;  // Window in seconds
}

export async function checkRateLimit(
  key: string,
  opts: RateLimitOptions
): Promise<{ ok: boolean; remaining: number; retryAfter?: number }> {
  const redisKey = `rl:${key}`;
  const now = Date.now();
  const windowMs = opts.window * 1000;

  try {
    // Sliding window: remove entries outside window, count remaining
    const pipe = redis.pipeline();
    pipe.zremrangebyscore(redisKey, 0, now - windowMs);
    pipe.zadd(redisKey, now, `${now}-${Math.random()}`);
    pipe.zcard(redisKey);
    pipe.pexpire(redisKey, windowMs);
    const results = await pipe.exec();

    const count = (results?.[2]?.[1] as number) ?? 0;

    if (count > opts.limit) {
      // Get oldest entry to compute retryAfter
      const oldest = await redis.zrange(redisKey, 0, 0, "WITHSCORES");
      const oldestTs = oldest?.[1] ? Number(oldest[1]) : now;
      const retryAfter = Math.ceil((oldestTs + windowMs - now) / 1000);
      return { ok: false, remaining: 0, retryAfter: Math.max(1, retryAfter) };
    }

    return { ok: true, remaining: Math.max(0, opts.limit - count) };
  } catch (e) {
    // Fail open on Redis error (don't block users if Redis is down)
    console.error("[rate-limit] Redis error, failing open:", e);
    return { ok: true, remaining: opts.limit };
  }
}

// ── Per-user concurrent session guard ──────────────────────────────────────
// Tracks active OpenClaw sessions per user to prevent resource monopoly.
// Call acquireSession() before starting; releaseSession() in finally.

const SESSION_TTL = 120; // seconds (max chat duration before auto-release)

export async function acquireSession(userId: string, maxConcurrent = 3): Promise<boolean> {
  const key = `sessions:active:${userId}`;
  try {
    const current = await redis.incr(key);
    await redis.expire(key, SESSION_TTL);
    if (current > maxConcurrent) {
      // Undo the increment  -  user is over limit
      await redis.decr(key);
      return false;
    }
    return true;
  } catch (_e) {
    return true; // fail open
  }
}

export async function releaseSession(userId: string): Promise<void> {
  const key = `sessions:active:${userId}`;
  try {
    const current = await redis.get(key);
    if (current && Number(current) > 0) {
      await redis.decr(key);
    }
  } catch (_e) {}
}
