// src/app/api/billing/status/route.ts
import { getSession } from "@/lib/get-session";
import { db } from "@/lib/db";

export async function GET() {
  const session = await getSession();
  if (!session?.user?.email) return Response.json({ error: "Unauthorized" }, { status: 401 });

  const user = await db.user.findUnique({
    where: { email: session.user.email },
    select: {
      plan: true,
      planExpiresAt: true,
      creditBalance: true,
      totalCreditsAdded: true,
      trialMessagesUsed: true,
      trialMessagesLimit: true,
    },
  });

  return Response.json(user);
}
