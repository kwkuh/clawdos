import { getSession } from "@/lib/get-session";
import { db } from "@/lib/db";

export async function GET() {
  try {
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

    if (!user) return Response.json({ error: "User not found" }, { status: 404 });

    return Response.json(user);
  } catch (e: any) {
    console.error("[Billing Status]", e);
    return Response.json({ error: e.message || "Failed to fetch status" }, { status: 500 });
  }
}
