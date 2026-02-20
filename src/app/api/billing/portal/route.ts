// src/app/api/billing/portal/route.ts
import { getSession } from "@/lib/get-session";
import { db } from "@/lib/db";
import { getCustomerPortal } from "@/lib/polar";

export async function GET() {
  const session = await getSession();
  if (!session?.user?.email) return Response.json({ error: "Unauthorized" }, { status: 401 });

  const user = await db.user.findUnique({ where: { email: session.user.email } });
  if (!user) return Response.json({ error: "User not found" }, { status: 404 });

  const customerId = (user as any).stripeCustomerId; // reused field for Polar customer ID
  if (!customerId) return Response.json({ error: "No billing account found" }, { status: 404 });

  const portal = await getCustomerPortal(customerId);
  return Response.json({ url: portal.url });
}
