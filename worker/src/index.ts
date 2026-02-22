import * as dotenv from "dotenv";
dotenv.config();

import { startPoller } from "./poller";
import { startWorker } from "./worker";
import { startAutoTopupMonitor } from "./auto-topup";
import { startLowBalanceMonitor } from "./low-balance";
import { ensurePolarWebhook } from "./polar-webhook";

console.log("[jarvis-worker] Starting...");
console.log(`  REDIS_URL:          ${process.env.REDIS_URL || "redis://localhost:6379"}`);
console.log(`  DATABASE_URL:       ${process.env.DATABASE_URL ? "set ✅" : "NOT SET ⚠️"}`);
console.log(`  OPENCLAW_WS_URL:    ${process.env.OPENCLAW_WS_URL || "ws://host.docker.internal:18790"}`);
console.log(`  POLAR_ACCESS_TOKEN: ${process.env.POLAR_ACCESS_TOKEN ? "set ✅" : "NOT SET (auto-topup + webhook disabled)"}`);
console.log(`  RESEND_API_KEY:     ${process.env.RESEND_API_KEY ? "set ✅" : "NOT SET (email alerts disabled)"}`);

// Auto-register Polar webhook on startup
ensurePolarWebhook().catch(console.error);

// Start the BullMQ worker (processes jobs from queue)
startWorker();

// Start the cron poller (enqueues due scheduled tasks)
startPoller();

// Start the auto top-up monitor
startAutoTopupMonitor();

// Start the low-balance email alert monitor
startLowBalanceMonitor();

console.log("[jarvis-worker] All services running ✅");

process.on("SIGTERM", () => { console.log("[jarvis-worker] Shutting down..."); process.exit(0); });
process.on("SIGINT", () => { console.log("[jarvis-worker] Shutting down..."); process.exit(0); });

setInterval(() => {}, 60_000);
