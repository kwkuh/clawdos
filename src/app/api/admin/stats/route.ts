import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin";
import { db } from "@/lib/db";

export async function GET() {
  try {
    await requireAdmin();

    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());

    const [totalUsers, clawUsers, proUsers, teamUsers, totalConversations, totalMessages, todayUsers, todayMessages, recentUsers] = await Promise.all([
      db.user.count(),
      db.user.count({ where: { plan: "claw" } }),
      db.user.count({ where: { plan: "claw_pro" } }),
      db.user.count({ where: { plan: "claw_team" } }),
      db.conversation.count(),
      db.message.count(),
      db.user.count({ where: { createdAt: { gte: today } } }),
      db.message.count({ where: { createdAt: { gte: today } } }),
      db.user.findMany({
        orderBy: { createdAt: "desc" }, take: 10,
        select: {
          id: true, name: true, email: true, plan: true,
          creditBalance: true, trialMessagesUsed: true, suspended: true, createdAt: true,
          _count: { select: { conversations: true, messages: true } },
        },
      }),
    ]);

    // Revenue stats
    const creditStats = await db.user.aggregate({ _sum: { creditBalance: true, totalCreditsAdded: true } });

    return NextResponse.json({
      totalUsers, clawUsers, proUsers, teamUsers,
      payingUsers: clawUsers + proUsers + teamUsers,
      totalConversations, totalMessages, todayUsers, todayMessages,
      totalCreditsAdded: Number(creditStats._sum.totalCreditsAdded) || 0,
      totalCreditBalance: Number(creditStats._sum.creditBalance) || 0,
      recentUsers,
    });
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: e.message === "Forbidden" ? 403 : 500 });
  }
}
