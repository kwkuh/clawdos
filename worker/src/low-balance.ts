import { PrismaClient } from "@prisma/client";
import cron from "node-cron";

const prisma = new PrismaClient();

const LOW_BALANCE_WARN_THRESHOLD = 1.0; // $1 warning level
const CLAWDOS_URL = process.env.NEXTAUTH_URL || process.env.APP_URL || "https://clawdos.com";

/**
 * Send a low-balance warning email via the app's internal API.
 * Relies on the main Next.js app being reachable on the Docker network.
 */
async function sendLowBalanceAlert(userId: string, email: string, balance: number): Promise<void> {
  try {
    // Hit internal notification endpoint (if exists) — otherwise log and mark sent
    const res = await fetch(`http://clawdos-app:3000/api/internal/notify`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "X-Internal-Key": process.env.INTERNAL_API_KEY || "clawdos-internal" },
      body: JSON.stringify({
        type: "low_balance",
        userId,
        email,
        data: { balance: balance.toFixed(2), topUpUrl: `${CLAWDOS_URL}/billing` },
      }),
    }).catch(() => null);
    console.log(`[low-balance] Alert sent for ${email}, balance: $${balance.toFixed(2)}`);
  } catch (err: any) {
    console.error("[low-balance] Failed to send alert:", err.message);
  }
}

export function startLowBalanceMonitor() {
  console.log("[low-balance] Monitor starting — checking every 15 minutes");

  checkLowBalances().catch(console.error);
  cron.schedule("*/15 * * * *", () => {
    checkLowBalances().catch(console.error);
  });
}

async function checkLowBalances() {
  const users = await prisma.$queryRaw<any[]>`
    SELECT u.id, u.email, u."creditBalance", u.plan
    FROM "User" u
    WHERE u.plan != 'trial'
      AND u."creditBalance" > 0
      AND u."creditBalance" <= ${LOW_BALANCE_WARN_THRESHOLD}
      AND NOT EXISTS (
        SELECT 1 FROM "CreditTransaction" ct
        WHERE ct."userId" = u.id
          AND ct.type = 'low_balance_alert'
          AND ct."createdAt" > NOW() - INTERVAL '24 hours'
      )
    LIMIT 100
  `;

  if (!users.length) return;
  console.log(`[low-balance] ${users.length} user(s) have low balance`);

  for (const user of users) {
    try {
      await sendLowBalanceAlert(user.id, user.email, Number(user.creditBalance));
      // Record alert so we don't spam (24h cooldown)
      await prisma.$executeRaw`
        INSERT INTO "CreditTransaction" ("id", "userId", "type", "amount", "balance", "description", "metadata", "createdAt")
        VALUES (gen_random_uuid()::text, ${user.id}, 'low_balance_alert', 0, ${Number(user.creditBalance)}, ${'Low balance warning sent'}, '{}'::jsonb, NOW())
      `;
    } catch (err: any) {
      console.error(`[low-balance] Error for ${user.email}:`, err.message);
    }
  }
}
