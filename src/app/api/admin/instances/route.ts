import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin";
import { db } from "@/lib/db";

const ORCH_URL = process.env.ORCHESTRATOR_URL || "http://clawdos-orchestrator:3001";

export async function GET() {
  try {
    await requireAdmin();

    const now = new Date();
    const thisMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const oneDayAgo = new Date(now.getTime() - 86400000);

    const users = await db.user.findMany({
      select: {
        id: true, name: true, email: true,
        plan: true, creditBalance: true, totalCreditsAdded: true,
        trialMessagesUsed: true, trialMessagesLimit: true,
        suspended: true, onboarded: true, createdAt: true, updatedAt: true,
        agentName: true, agentPersonality: true, agentUseCase: true,
        telegramChatId: true, telegramUsername: true,
        _count: { select: { conversations: true, messages: true, apiKeys: true } },
      },
      orderBy: { createdAt: "desc" },
    });

    // Per-user DB storage
    const userDbStorage = await db.$queryRawUnsafe(
      'SELECT "userId", SUM(LENGTH("content")) as content_bytes, COUNT(*) as msg_count FROM "Message" GROUP BY "userId"'
    ) as Array<{ userId: string; content_bytes: bigint; msg_count: bigint }>;
    const dbStorageMap: Record<string, { contentBytes: number; msgCount: number }> = {};
    for (const row of userDbStorage) {
      dbStorageMap[row.userId] = { contentBytes: Number(row.content_bytes), msgCount: Number(row.msg_count) };
    }

    // Monthly message counts
    const monthlyMsgs = await db.$queryRawUnsafe(
      `SELECT "userId", COUNT(*)::int as count FROM "Message" WHERE "createdAt" >= $1 GROUP BY "userId"`,
      thisMonth
    ) as Array<{ userId: string; count: number }>;
    const monthlyMap: Record<string, number> = {};
    for (const row of monthlyMsgs) monthlyMap[row.userId] = row.count;

    const instances = users.map((user) => {
      const dbStorage = dbStorageMap[user.id] || { contentBytes: 0, msgCount: 0 };
      const dbBytes = dbStorage.contentBytes + (user._count.messages * 40) + (user._count.conversations * 200);
      const lastActive = user.updatedAt;
      const isActive = lastActive > oneDayAgo;

      return {
        id: user.id,
        name: user.name, email: user.email,
        plan: user.plan || "trial",
        creditBalance: Number(user.creditBalance) || 0,
        totalCreditsAdded: Number(user.totalCreditsAdded) || 0,
        trialMessagesUsed: user.trialMessagesUsed,
        trialMessagesLimit: user.trialMessagesLimit,
        suspended: user.suspended,
        onboarded: user.onboarded,
        agentName: user.agentName || null,
        agentPersonality: user.agentPersonality || null,
        agentUseCase: user.agentUseCase || null,
        telegramUsername: user.telegramUsername || null,
        telegramLinked: !!user.telegramChatId,
        status: user.suspended ? "suspended" : (isActive ? "active" : "idle"),
        lastActive,
        deployedAt: user.createdAt,
        totalMessages: user._count.messages,
        totalConversations: user._count.conversations,
        totalApiKeys: user._count.apiKeys,
        monthlyMessages: monthlyMap[user.id] || 0,
        dbStorageBytes: dbBytes,
      };
    });

    // Aggregate stats
    const total = instances.length;
    const active = instances.filter(i => i.status === "active").length;
    const paying = instances.filter(i => i.plan !== "trial").length;
    const totalDbBytes = instances.reduce((a, i) => a + i.dbStorageBytes, 0);

    return NextResponse.json({ instances, stats: { total, active, paying, totalDbBytes } });
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: e.message === "Forbidden" ? 403 : 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    await requireAdmin();
    const { action, userId } = await req.json();
    if (!userId) return NextResponse.json({ error: "userId required" }, { status: 400 });

    if (action === "suspend") {
      await db.user.update({ where: { id: userId }, data: { suspended: true } });
      return NextResponse.json({ success: true });
    }
    if (action === "unsuspend") {
      await db.user.update({ where: { id: userId }, data: { suspended: false } });
      return NextResponse.json({ success: true });
    }
    if (action === "reset") {
      await db.user.update({ where: { id: userId }, data: { trialMessagesUsed: 0 } });
      return NextResponse.json({ success: true });
    }

    return NextResponse.json({ error: "Unknown action" }, { status: 400 });
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: e.message === "Forbidden" ? 403 : 500 });
  }
}
