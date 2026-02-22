// src/lib/polar.ts
// Polar.sh REST API wrapper — no SDK, direct REST calls

const POLAR_API = "https://api.polar.sh";
const ACCESS_TOKEN = process.env.POLAR_ACCESS_TOKEN || "";
const ORGANIZATION_ID = process.env.POLAR_ORGANIZATION_ID || "";

export const PLAN_CREDIT_MAP: Record<string, { credits: number; bonus: number; seats: number }> = {
  claw:      { credits: 19.00, bonus: 0,    seats: 1 },
  claw_pro:  { credits: 49.00, bonus: 0.10, seats: 1 },
  claw_team: { credits: 99.00, bonus: 0.20, seats: 5 },
};

export const PLAN_PRODUCTS: Record<string, string> = {
  // Map plan slug → Polar product_id
  // Env var names match GitHub Actions secrets: POLAR_PRODUCT_ID_CLAW, PLAN_PRODUCT_ID_PRO, POLAR_PRODUCT_ID_TEAM
  claw:      process.env.POLAR_PRODUCT_ID_CLAW  || "",
  claw_pro:  process.env.POLAR_PRODUCT_ID_PRO   || "",
  claw_team: process.env.POLAR_PRODUCT_ID_TEAM  || "",
};

async function polarFetch(path: string, opts: RequestInit = {}) {
  const res = await fetch(`${POLAR_API}${path}`, {
    ...opts,
    headers: {
      "Authorization": `Bearer ${ACCESS_TOKEN}`,
      "Content-Type": "application/json",
      ...((opts.headers as any) || {}),
    },
  });
  if (!res.ok) {
    const err = await res.text().catch(() => res.statusText);
    throw new Error(`Polar API ${path} → ${res.status}: ${err}`);
  }
  return res.json();
}

export async function createCheckout(productId: string, customerEmail: string, successUrl: string, metadata: Record<string, string> = {}) {
  return polarFetch("/v1/checkouts/", {
    method: "POST",
    body: JSON.stringify({
      product_id: productId,
      customer_email: customerEmail,
      success_url: successUrl,
      metadata,
    }),
  });
}

export async function getCustomerPortal(customerId: string) {
  return polarFetch(`/v1/customers/${customerId}/portal`);
}

export async function getOrCreateCustomer(email: string, name?: string) {
  // Search first
  try {
    const res = await polarFetch(`/v1/customers/?email=${encodeURIComponent(email)}&organization_id=${ORGANIZATION_ID}`);
    if (res.items?.length > 0) return res.items[0];
  } catch {}
  // Create
  return polarFetch("/v1/customers/", {
    method: "POST",
    body: JSON.stringify({ email, name: name || email.split("@")[0], organization_id: ORGANIZATION_ID }),
  });
}

export function calculateEffectiveCredits(planSlug: string, baseAmount: number): number {
  const config = PLAN_CREDIT_MAP[planSlug];
  if (!config) return baseAmount;
  return baseAmount * (1 + config.bonus);
}
