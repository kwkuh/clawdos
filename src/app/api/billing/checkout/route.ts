import { getSession } from "@/lib/get-session";
import { NextRequest } from "next/server";
import { db } from "@/lib/db";
import { createCheckout, getOrCreateCustomer, PLAN_PRODUCTS } from "@/lib/polar";
import { lookupDiscount } from "@/lib/coupons";

export async function POST(req: NextRequest) {
  try {
    const session = await getSession();
    if (!session?.user?.email) return Response.json({ error: "Unauthorized" }, { status: 401 });

    const { planSlug, couponCode, returnTo } = await req.json();
    const productId = PLAN_PRODUCTS[planSlug];
    if (!productId) return Response.json({ error: "Invalid plan" }, { status: 400 });

    const user = await db.user.findUnique({ where: { email: session.user.email } });
    if (!user) return Response.json({ error: "User not found" }, { status: 404 });

    const customer = await getOrCreateCustomer(user.email!, user.name || undefined);

    // Resolve optional coupon
    let discountId: string | undefined;
    if (couponCode && typeof couponCode === "string" && couponCode.trim().length > 0) {
      const discount = await lookupDiscount(couponCode.trim().toUpperCase());
      if (discount) discountId = discount.id;
      // Silently ignore invalid coupons  -  checkout proceeds without discount
    }

    // Determine success redirect:
    // - "onboarding" -> /creating-agent (new user just signed up)
    // - default -> /billing?success=1 (existing user upgrading)
    const successUrl =
      returnTo === "onboarding"
        ? `${process.env.NEXTAUTH_URL}/creating-agent?paid=1`
        : `${process.env.NEXTAUTH_URL}/billing?success=1`;

    const checkout = await createCheckout(
      productId,
      user.email!,
      successUrl,
      { userId: user.id, planSlug, polarCustomerId: customer.id },
      discountId,
    );

    return Response.json({ url: checkout.url });
  } catch (e: any) {
    console.error("[Billing Checkout]", e);
    return Response.json({ error: e.message || "Checkout failed" }, { status: 500 });
  }
}
