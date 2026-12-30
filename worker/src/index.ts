import * as dotenv from "dotenv";
dotenv.config();

import { startPoller } from "./poller";
import { startWorkerWithRef, drainAndClose } from "./worker";
import { startAutoTopupMonitor } from "./auto-topup";
import { startLowBalanceMonitor } from "./low-balance";
import { ensurePolarWebhook } from "./polar-webhook";
import { startHeartbeat } from "./heartbeat";

console.log("[clawdos-worker] Starting...");
console.log(`  REDIS_URL:          ${process.env.REDIS_URL || "redis://localhost:6379"}`);
console.log(`  DATABASE_URL:       ${process.env.DATABASE_URL ? "set ✅" : "NOT SET ⚠️"}`);
console.log(`  OPENCLAW_WS_URL:    ${process.env.OPENCLAW_WS_URL || "ws://host.docker.internal:18790"}`);
console.log(`  POLAR_ACCESS_TOKEN: ${process.env.POLAR_ACCESS_TOKEN ? "set ✅" : "NOT SET (auto-topup + webhook disabled)"}`);
console.log(`  RESEND_API_KEY:     ${process.env.RESEND_API_KEY ? "set ✅" : "NOT SET (email alerts disabled)"}`);

// Auto-register Polar webhook on startup
ensurePolarWebhook().catch(console.error);

// Start the BullMQ worker (hold ref for graceful shutdown)
startWorkerWithRef();

// Start the cron poller
startPoller();

// Start monitors
startAutoTopupMonitor();
startLowBalanceMonitor();

// Start heartbeat (writes to Redis every 2 min for health check)
const stopHeartbeat = startHeartbeat(process.env.REDIS_URL || "redis://localhost:6379");

console.log("[clawdos-worker] All services running ✅");

// ── Graceful shutdown ───────────────────────────────────────────────────────
async function shutdown(signal: string) {
  console.log(`[clawdos-worker] ${signal} received — draining jobs...`);
  stopHeartbeat();
  await drainAndClose(30_000);
  console.log("[clawdos-worker] Shutdown complete.");
  process.exit(0);
}

process.on("SIGTERM", () => shutdown("SIGTERM"));
process.on("SIGINT",  () => shutdown("SIGINT"));

setInterval(() => {}, 60_000);
