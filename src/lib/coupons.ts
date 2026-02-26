// src/lib/coupons.ts
// Polar discount lookup helpers

const POLAR_API = "https://api.polar.sh";
const ACCESS_TOKEN = process.env.POLAR_ACCESS_TOKEN || "";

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
    throw new Error(`Polar ${path} \u2192 ${res.status}: ${err}`);
  }
  return res.json();
}

export interface DiscountInfo {
  id: string;
  code: string;
  name: string;
  type: "fixed" | "percentage";
  amount?: number;       // cents (for fixed)
  basisPoints?: number;  // e.g. 2000 = 20% (for percentage)
  currency?: string;
  duration: string;
  endsAt?: string | null;
  maxRedemptions?: number | null;
  redemptionsCount: number;
}

export async function lookupDiscount(code: string): Promise<DiscountInfo | null> {
  try {
    const data = await polarFetch(`/v1/discounts/?code=${encodeURIComponent(code)}`);
    const item = data?.items?.[0];
    if (!item) return null;

    // Check expiry
    if (item.ends_at && new Date(item.ends_at) < new Date()) return null;
    // Check max redemptions
    if (item.max_redemptions != null && item.redemptions_count >= item.max_redemptions) return null;

    return {
      id: item.id,
      code: item.code,
      name: item.name,
      type: item.type === "percentage" ? "percentage" : "fixed",
      amount: item.amount,
      basisPoints: item.basis_points,
      currency: item.currency,
      duration: item.duration,
      endsAt: item.ends_at,
      maxRedemptions: item.max_redemptions,
      redemptionsCount: item.redemptions_count,
    };
  } catch (_e) {
    return null;
  }
}
