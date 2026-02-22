import { getSession } from "@/lib/get-session";
import { NextRequest } from "next/server";
import { lookupDiscount } from "@/lib/coupons";

export async function POST(req: NextRequest) {
  try {
    const session = await getSession();
    if (!session?.user?.email) return Response.json({ error: "Unauthorized" }, { status: 401 });

    const { code } = await req.json();
    if (!code || typeof code !== "string" || code.trim().length < 2) {
      return Response.json({ error: "Invalid coupon code" }, { status: 400 });
    }

    const discount = await lookupDiscount(code.trim().toUpperCase());
    if (!discount) {
      return Response.json({ error: "Coupon not found or expired" }, { status: 404 });
    }

    // Build human-readable label
    let label = "";
    if (discount.type === "percentage" && discount.basisPoints) {
      label = `${(discount.basisPoints / 100).toFixed(0)}% off`;
    } else if (discount.type === "fixed" && discount.amount) {
      label = `$${(discount.amount / 100).toFixed(0)} off`;
    }
    if (discount.duration === "once") label += " (first month)";
    else if (discount.duration === "forever") label += " forever";

    return Response.json({
      valid: true,
      id: discount.id,
      code: discount.code,
      name: discount.name,
      label,
      type: discount.type,
      amount: discount.amount,
      basisPoints: discount.basisPoints,
    });
  } catch (e: any) {
    return Response.json({ error: e.message || "Validation failed" }, { status: 500 });
  }
}
