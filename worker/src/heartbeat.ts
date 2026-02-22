// worker/src/heartbeat.ts
// Writes a Unix timestamp to Redis every 2 minutes.
// The /api/health endpoint reads this to confirm the worker is alive.

import Redis from "ioredis";

export function startHeartbeat(redisUrl: string) {
  const r = new Redis(redisUrl);

  const beat = () => {
    r.set("worker:heartbeat", Date.now().toString(), "EX", 600).catch(() => {});
  };

  beat(); // immediate first beat
  const interval = setInterval(beat, 2 * 60 * 1000);
  console.log("[heartbeat] Worker heartbeat started (every 2 min)");

  return () => {
    clearInterval(interval);
    r.quit().catch(() => {});
  };
}
