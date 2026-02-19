import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { db } from "@/lib/db";

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.email) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const user = await db.user.findUnique({ where: { email: session.user.email } });
  if (!user) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const now = new Date();
  const thisMonth = new Date(now.getFullYear(), now.getMonth(), 1);

  const [totalMessages, monthMessages, totalConversations, monthTokens] = await Promise.all([
    db.message.count({ where: { userId: user.id } }),
    db.message.count({ where: { userId: user.id, createdAt: { gte: thisMonth } } }),
    db.conversation.count({ where: { userId: user.id } }),
    db.message.aggregate({ where: { userId: user.id, createdAt: { gte: thisMonth } }, _sum: { tokensUsed: true } }),
  ]);

  const tokenCost = ((monthTokens._sum.tokensUsed || 0) / 1000000) * 3;

  return NextResponse.json({
    tier: user.tier,
    tokensUsed: user.tokensUsed,
    tokensLimit: user.tokensLimit,
    totalMessages,
    monthMessages,
    totalConversations,
    monthTokens: monthTokens._sum.tokensUsed || 0,
    monthCost: tokenCost.toFixed(2),
    balance: user.tier === "FREE" ? "BYOK" : (10 - tokenCost).toFixed(2),
    daysRemaining: tokenCost > 0 ? Math.round((10 / tokenCost) * 30) : null,
  });
}
