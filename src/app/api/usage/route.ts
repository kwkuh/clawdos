import { getSession } from "@/lib/get-session";
import { NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function GET() {
  const session = await getSession();
  if (!session?.user?.email) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const user = await db.user.findUnique({ where: { email: session.user.email } });
  if (!user) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const now = new Date();
  const thisMonth = new Date(now.getFullYear(), now.getMonth(), 1);
  const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);

  const [
    totalMessages, monthMessages, totalConversations,
    monthTokenAgg, recentTransactions, dailySpend,
  ] = await Promise.all([
    db.message.count({ where: { userId: user.id } }),
    db.message.count({ where: { userId: user.id, createdAt: { gte: thisMonth } } }),
    db.conversation.count({ where: { userId: user.id } }),
    db.message.aggregate({ where: { userId: user.id, createdAt: { gte: thisMonth } }, _sum: { tokensUsed: true } }),
    db.creditTransaction.findMany({
      where: { userId: user.id },
      orderBy: { createdAt: "desc" },
      take: 20,
      select: { id: true, type: true, amount: true, balance: true, description: true, createdAt: true },
    }),
    // Daily spend last 30 days from messages
    db.$queryRaw`
      SELECT
        DATE_TRUNC('day', "createdAt") AS day,
        SUM("creditCharged")::float     AS spent,
        COUNT(*)::int                   AS messages
      FROM "Message"
      WHERE "userId" = ${user.id}
        AND "createdAt" >= ${thirtyDaysAgo}
        AND "role" = 'assistant'
      GROUP BY 1
      ORDER BY 1 ASC
    ` as Promise<{ day: Date; spent: number; messages: number }[]>,
  ]);

  const monthTokens = monthTokenAgg._sum.tokensUsed || 0;
  const plan = (user as any).plan || "trial";
  const balance = Number((user as any).creditBalance) || 0;
  const trialUsed = (user as any).trialMessagesUsed || 0;
  const trialLimit = (user as any).trialMessagesLimit || 50;

  // Fill missing days with 0
  const dailyMap: Record<string, { spent: number; messages: number }> = {};
  (dailySpend as any[]).forEach((row) => {
    const key = new Date(row.day).toISOString().slice(0, 10);
    dailyMap[key] = { spent: Number(row.spent) || 0, messages: Number(row.messages) || 0 };
  });
  const daily: { date: string; spent: number; messages: number }[] = [];
  for (let i = 29; i >= 0; i--) {
    const d = new Date(Date.now() - i * 86400000);
    const key = d.toISOString().slice(0, 10);
    daily.push({ date: key, spent: dailyMap[key]?.spent || 0, messages: dailyMap[key]?.messages || 0 });
  }

  return NextResponse.json({
    plan,
    balance: balance.toFixed(4),
    trialUsed: plan === "trial" ? trialUsed : undefined,
    trialLimit: plan === "trial" ? trialLimit : undefined,
    tokensUsed: user.tokensUsed,
    tokensLimit: user.tokensLimit,
    totalMessages,
    monthMessages,
    totalConversations,
    monthTokens,
    monthCost: ((monthTokens / 1_000_000) * 3).toFixed(2),
    autoTopupEnabled: (user as any).autoTopupEnabled || false,
    autoTopupThreshold: Number((user as any).autoTopupThreshold) || 2,
    autoTopupAmount: (user as any).autoTopupAmount || "claw",
    daily,
    transactions: recentTransactions.map((t) => ({
      ...t,
      amount: Number(t.amount).toFixed(4),
      balance: Number(t.balance).toFixed(4),
    })),
  });
}
