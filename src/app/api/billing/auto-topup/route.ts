import { getSession } from "@/lib/get-session";
import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";

const VALID_AMOUNTS = ["claw", "claw_pro", "claw_team"];
const MIN_THRESHOLD = 0.5;
const MAX_THRESHOLD = 50;

export async function PATCH(req: NextRequest) {
  const session = await getSession();
  if (!session?.user?.email) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const user = await db.user.findUnique({ where: { email: session.user.email } });
  if (!user) return NextResponse.json({ error: "Not found" }, { status: 404 });
  if ((user as any).plan === "trial") {
    return NextResponse.json({ error: "Upgrade to a paid plan to use auto top-up" }, { status: 403 });
  }

  const body = await req.json();
  const { enabled, threshold, amount } = body;

  const data: Record<string, any> = {};
  if (typeof enabled === "boolean") data.autoTopupEnabled = enabled;
  if (typeof threshold === "number" && threshold >= MIN_THRESHOLD && threshold <= MAX_THRESHOLD) {
    data.autoTopupThreshold = threshold;
  }
  if (typeof amount === "string" && VALID_AMOUNTS.includes(amount)) {
    data.autoTopupAmount = amount;
  }

  if (Object.keys(data).length === 0) {
    return NextResponse.json({ error: "No valid fields to update" }, { status: 400 });
  }

  await db.$executeRawUnsafe(
    `UPDATE "User" SET ${Object.keys(data).map((k, i) => `"${k}" = $${i + 2}`).join(", ")} WHERE "id" = $1`,
    user.id,
    ...Object.values(data)
  );

  return NextResponse.json({ success: true, ...data });
}
