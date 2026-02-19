import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin";
import { db } from "@/lib/db";

export async function GET() {
  try {
    await requireAdmin();

    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());

    const [totalUsers, proUsers, teamUsers, totalConversations, totalMessages, todayUsers, todayMessages, totalTokensAgg, recentUsers] = await Promise.all([
      db.user.count(),
      db.user.count({ where: { tier: "PRO" } }),
      db.user.count({ where: { tier: "TEAM" } }),
      db.conversation.count(),
      db.message.count(),
      db.user.count({ where: { createdAt: { gte: today } } }),
      db.message.count({ where: { createdAt: { gte: today } } }),
      db.user.aggregate({ _sum: { tokensUsed: true } }),
      db.user.findMany({ orderBy: { createdAt: "desc" }, take: 10, select: { id: true, name: true, email: true, tier: true, tokensUsed: true, createdAt: true, suspended: true, _count: { select: { conversations: true, messages: true } } } }),
    ]);

    return NextResponse.json({
      totalUsers, proUsers, teamUsers, totalConversations, totalMessages,
      todayUsers, todayMessages,
      totalTokens: totalTokensAgg._sum.tokensUsed || 0,
      recentUsers,
    });
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: e.message === "Forbidden" ? 403 : 500 });
  }
}
