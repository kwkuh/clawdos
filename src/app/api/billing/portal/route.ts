import { getSession } from "@/lib/get-session";
import { db } from "@/lib/db";
import { getCustomerPortal } from "@/lib/polar";

export async function GET() {
  try {
    const session = await getSession();
    if (!session?.user?.email) return Response.json({ error: "Unauthorized" }, { status: 401 });

    const user = await db.user.findUnique({ where: { email: session.user.email } });
    // stripeCustomerId field stores the Polar customer ID
    if (!(user as any)?.stripeCustomerId)
      return Response.json(
        { error: "No billing account found. Subscribe to a plan first." },
        { status: 404 }
      );

    const portal = await getCustomerPortal((user as any).stripeCustomerId);
    return Response.json({ url: portal.url });
  } catch (e: any) {
    console.error("[Billing Portal]", e);
    return Response.json({ error: e.message || "Portal unavailable" }, { status: 500 });
  }
}
