import { PrismaClient } from "@prisma/client";
import cron from "node-cron";

const prisma = new PrismaClient();

// Map plan slug → Polar price ID (matches billing setup)
const PLAN_PRICE_IDS: Record<string, string> = {
  claw:       process.env.POLAR_PRICE_ID_CLAW       || "",
  claw_pro:   process.env.POLAR_PRICE_ID_CLAW_PRO   || "",
  claw_team:  process.env.POLAR_PRICE_ID_CLAW_TEAM  || "",
};

const POLAR_API = "https://api.polar.sh/v1";
const POLAR_TOKEN = process.env.POLAR_ACCESS_TOKEN || "";

/**
 * Check every 5 minutes for users with auto top-up enabled
 * whose balance has fallen below their threshold.
 */
export function startAutoTopupMonitor() {
  console.log("[auto-topup] Monitor starting — checking every 5 minutes");

  // Run immediately on startup, then every 5 minutes
  checkAndTopup().catch(console.error);
  cron.schedule("*/5 * * * *", () => {
    checkAndTopup().catch(console.error);
  });
}

async function checkAndTopup() {
  if (!POLAR_TOKEN) {
    console.warn("[auto-topup] POLAR_ACCESS_TOKEN not set, skipping");
    return;
  }

  // Find users with auto top-up enabled whose balance < threshold
  const users = await prisma.$queryRaw<any[]>`
    SELECT u."id", u."email", u."creditBalance", u."autoTopupThreshold", u."autoTopupAmount",
           u."plan"
    FROM "User" u
    WHERE u."autoTopupEnabled" = true
      AND u."plan" != 'trial'
      AND u."creditBalance" < u."autoTopupThreshold"
    LIMIT 50
  `;

  if (users.length === 0) return;
  console.log(`[auto-topup] Found ${users.length} user(s) needing top-up`);

  for (const user of users) {
    try {
      await processTopup(user);
    } catch (err: any) {
      console.error(`[auto-topup] Failed for user ${user.id}:`, err.message);
    }
  }
}

async function processTopup(user: any) {
  const plan = user.autoTopupAmount || "claw";
  const priceId = PLAN_PRICE_IDS[plan];
  if (!priceId) {
    console.warn(`[auto-topup] No price ID for plan "${plan}", skipping user ${user.id}`);
    return;
  }

  // Create a Polar checkout session for auto top-up
  // Uses the customer's existing subscription — triggers an immediate charge
  const res = await fetch(`${POLAR_API}/checkouts/custom`, {
    method: "POST",
    headers: {
      "Authorization": `Bearer ${POLAR_TOKEN}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      product_price_id: priceId,
      customer_email: user.email,
      metadata: {
        userId: user.id,
        trigger: "auto_topup",
        previousBalance: String(user.creditBalance),
      },
    }),
  });

  if (!res.ok) {
    const body = await res.text();
    console.error(`[auto-topup] Polar checkout failed for ${user.email}: ${res.status} ${body.slice(0, 200)}`);
    return;
  }

  const data: any = await res.json();
  console.log(`[auto-topup] ✅ Checkout created for ${user.email}, plan: ${plan}, url: ${data.url}`);

  // Log intent in CreditTransaction (actual credit add happens via webhook)
  await prisma.$executeRaw`
    INSERT INTO "CreditTransaction" ("id", "userId", "type", "amount", "balance", "description", "metadata", "createdAt")
    VALUES (
      gen_random_uuid()::text,
      ${user.id},
      'auto_topup_pending',
      0,
      ${Number(user.creditBalance)},
      ${'Auto top-up triggered — awaiting payment'},
      ${JSON.stringify({ plan, checkoutUrl: data.url, checkoutId: data.id })}::jsonb,
      NOW()
    )
  `;
}
