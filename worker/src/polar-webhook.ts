import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();
const POLAR_API = "https://api.polar.sh";
const POLAR_TOKEN = process.env.POLAR_ACCESS_TOKEN || "";
const POLAR_ORG_ID = process.env.POLAR_ORGANIZATION_ID || "";
const APP_URL = process.env.NEXTAUTH_URL || process.env.APP_URL || "https://clawdos.com";

const WEBHOOK_URL = `${APP_URL}/api/billing/webhook`;
const EVENTS = [
  "subscription.created",
  "subscription.updated",
  "subscription.revoked",
  "subscription.canceled",
  "order.created",
];

export async function ensurePolarWebhook(): Promise<void> {
  if (!POLAR_TOKEN || !POLAR_ORG_ID) {
    console.log("[polar-webhook] POLAR_ACCESS_TOKEN or POLAR_ORGANIZATION_ID not set, skipping auto-registration");
    return;
  }

  try {
    // List existing webhooks
    const listRes = await fetch(`${POLAR_API}/v1/webhooks/endpoints/?organization_id=${POLAR_ORG_ID}`, {
      headers: { "Authorization": `Bearer ${POLAR_TOKEN}` },
    });

    if (!listRes.ok) {
      console.warn("[polar-webhook] Could not list webhooks:", listRes.status);
      return;
    }

    const { items } = await listRes.json() as any;
    const existing = (items || []).find((w: any) => w.url === WEBHOOK_URL);

    if (existing) {
      console.log("[polar-webhook] Webhook already registered:", WEBHOOK_URL);
      return;
    }

    // Register
    const createBody: any = {
      url: WEBHOOK_URL,
      events: EVENTS,
      organization_id: POLAR_ORG_ID,
    };

    const secret = process.env.POLAR_WEBHOOK_SECRET;
    if (secret) createBody.secret = secret;

    const createRes = await fetch(`${POLAR_API}/v1/webhooks/endpoints/`, {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${POLAR_TOKEN}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(createBody),
    });

    if (createRes.ok) {
      const webhook: any = await createRes.json();
      console.log("[polar-webhook] ✅ Registered:", WEBHOOK_URL, "id:", webhook.id);
    } else {
      const err = await createRes.text();
      console.warn("[polar-webhook] Registration failed:", createRes.status, err.slice(0, 200));
    }
  } catch (err: any) {
    console.error("[polar-webhook] Error:", err.message);
  }
}
