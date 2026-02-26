import { getSession } from "@/lib/get-session";
import { NextRequest } from "next/server";
import { db } from "@/lib/db";
import { lookupDiscount } from "@/lib/coupons";

export async function POST(req: NextRequest) {
  try {
    const session = await getSession();
    if (!session?.user?.email)
      return Response.json({ error: "Unauthorized" }, { status: 401 });

    const user = await db.user.findUnique({ where: { email: session.user.email } });
    if (!user) return Response.json({ error: "User not found" }, { status: 401 });

    // Already on a paid plan  -  no need for trial
    if ((user as any).plan && (user as any).plan !== "trial")
      return Response.json({ error: "You already have an active plan." }, { status: 400 });

    // Already redeemed a trial code (trialMessagesLimit > 0)
    if ((user as any).trialMessagesLimit > 0)
      return Response.json({ error: "Trial already activated." }, { status: 400 });

    const body = await req.json();
    const code: string = (body.code || "").trim().toUpperCase();

    if (!code || code.length < 2)
      return Response.json({ error: "Invalid code" }, { status: 400 });

    // Validate against Polar discounts
    const discount = await lookupDiscount(code);
    if (!discount)
      return Response.json({ error: "Code not found or expired." }, { status: 404 });

    // Activate trial: grant 50 messages
    await (db as any).$executeRaw`
      UPDATE "User"
      SET "trialMessagesLimit" = 50, "plan" = 'trial'
      WHERE "id" = ${user.id}
    `;

    return Response.json({ success: true, messages: 50 });
  } catch (e: any) {
    return Response.json({ error: e.message || "Redemption failed" }, { status: 500 });
  }
}
