import * as dotenv from "dotenv";
dotenv.config();

import { startPoller } from "./poller";
import { startWorker } from "./worker";
import { startAutoTopupMonitor } from "./auto-topup";

console.log("[jarvis-worker] Starting...");
console.log(`  REDIS_URL:         ${process.env.REDIS_URL || "redis://localhost:6379"}`);
console.log(`  DATABASE_URL:      ${process.env.DATABASE_URL ? "set" : "NOT SET ⚠️"}`);
console.log(`  OPENCLAW_WS_URL:   ${process.env.OPENCLAW_WS_URL || "ws://host.docker.internal:18790"}`);
console.log(`  POLAR_ACCESS_TOKEN: ${process.env.POLAR_ACCESS_TOKEN ? "set" : "NOT SET (auto top-up disabled)"}`);

// Start the BullMQ worker (processes jobs from queue)
startWorker();

// Start the cron poller (enqueues due scheduled tasks)
startPoller();

// Start the auto top-up monitor (triggers Polar checkout for low balance users)
startAutoTopupMonitor();

console.log("[jarvis-worker] All services running ✅");

// Graceful shutdown
process.on("SIGTERM", () => {
  console.log("[jarvis-worker] SIGTERM received, shutting down...");
  process.exit(0);
});

process.on("SIGINT", () => {
  console.log("[jarvis-worker] SIGINT received, shutting down...");
  process.exit(0);
});

// Keep process alive
setInterval(() => {}, 60_000);
