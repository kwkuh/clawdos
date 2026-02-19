import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin";
import { db } from "@/lib/db";
import { execSync } from "child_process";

function safeExec(cmd: string, timeout = 5000): string {
  try { return execSync(cmd, { timeout, encoding: "utf8" }).trim(); } catch { return ""; }
}

function parseBytes(str: string): number {
  if (!str) return 0;
  const match = str.match(/([\.\d]+)\s*(B|KB|KiB|MB|MiB|GB|GiB|TB|TiB)/i);
  if (!match) return parseInt(str) || 0;
  const val = parseFloat(match[1]);
  const unit = match[2].toUpperCase();
  const multipliers: Record<string, number> = { B: 1, KB: 1024, KIB: 1024, MB: 1048576, MIB: 1048576, GB: 1073741824, GIB: 1073741824, TB: 1099511627776, TIB: 1099511627776 };
  return Math.round(val * (multipliers[unit] || 1));
}

function formatBytes(bytes: number): string {
  if (bytes === 0) return "0 B";
  const units = ["B", "KB", "MB", "GB", "TB"];
  const i = Math.floor(Math.log(bytes) / Math.log(1024));
  return (bytes / Math.pow(1024, i)).toFixed(i > 0 ? 1 : 0) + " " + units[i];
}

export async function GET() {
  try {
    await requireAdmin();

    const now = new Date();
    const thisMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const oneDayAgo = new Date(now.getTime() - 24 * 60 * 60 * 1000);
    const oneWeekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);

    const users = await db.user.findMany({
      select: {
        id: true, name: true, email: true, tier: true, tokensUsed: true, tokensLimit: true,
        suspended: true, onboarded: true, createdAt: true, updatedAt: true,
        agentName: true, agentPersonality: true, agentUseCase: true,
        _count: { select: { conversations: true, messages: true, apiKeys: true } },
      },
      orderBy: { createdAt: "desc" },
    });

    // Per-user DB storage: calculate actual bytes from message content
    const userDbStorage = await db.$queryRawUnsafe(
      'SELECT "userId", SUM(LENGTH("content")) as content_bytes, COUNT(*) as msg_count FROM "Message" GROUP BY "userId"'
    ) as Array<{ userId: string; content_bytes: bigint; msg_count: bigint }>;
    const dbStorageMap: Record<string, { contentBytes: number; msgCount: number }> = {};
    for (const row of userDbStorage) {
      dbStorageMap[row.userId] = { contentBytes: Number(row.content_bytes), msgCount: Number(row.msg_count) };
    }

    // Per-user conversation data size
    const convStorage = await db.$queryRawUnsafe(
      'SELECT "userId", SUM(LENGTH("title")) as title_bytes, COUNT(*) as conv_count FROM "Conversation" GROUP BY "userId"'
    ) as Array<{ userId: string; title_bytes: bigint; conv_count: bigint }>;
    const convStorageMap: Record<string, { titleBytes: number; convCount: number }> = {};
    for (const row of convStorage) {
      convStorageMap[row.userId] = { titleBytes: Number(row.title_bytes), convCount: Number(row.conv_count) };
    }

    // Per-user API key storage
    const keyStorage = await db.$queryRawUnsafe(
      'SELECT "userId", COUNT(*) as key_count, SUM(LENGTH("encryptedKey")) as key_bytes FROM "UserApiKey" GROUP BY "userId"'
    ) as Array<{ userId: string; key_count: bigint; key_bytes: bigint }>;
    const keyStorageMap: Record<string, { keyCount: number; keyBytes: number }> = {};
    for (const row of keyStorage) {
      keyStorageMap[row.userId] = { keyCount: Number(row.key_count), keyBytes: Number(row.key_bytes) };
    }

    // Workspace disk usage per user (agent dirs)
    const duOutput = safeExec("du -sb /root/.openclaw/agents/*/agent/ 2>/dev/null");
    const workspaceDiskMap: Record<string, number> = {};
    duOutput.split("\n").filter(Boolean).forEach(line => {
      const parts = line.split("\t");
      if (parts.length === 2) {
        const dirName = parts[1].split("/agents/")[1]?.split("/")[0] || "";
        workspaceDiskMap[dirName] = parseInt(parts[0]) || 0;
      }
    });

    // General workspace sizes
    const totalWorkspaceDisk = safeExec("du -sh /root/.openclaw/ 2>/dev/null | cut -f1");

    // Per-user monthly token breakdown
    const monthlyTokens = await db.$queryRawUnsafe(
      'SELECT "userId", SUM("tokensUsed") as month_tokens, COUNT(*) as month_msgs FROM "Message" WHERE "createdAt" >= $1 GROUP BY "userId"',
      thisMonth
    ) as Array<{ userId: string; month_tokens: bigint; month_msgs: bigint }>;
    const monthlyMap: Record<string, { tokens: number; msgs: number }> = {};
    for (const row of monthlyTokens) {
      monthlyMap[row.userId] = { tokens: Number(row.month_tokens), msgs: Number(row.month_msgs) };
    }

    // Weekly activity for sparkline
    const weeklyActivity = await db.$queryRawUnsafe(
      'SELECT "userId", DATE("createdAt") as day, COUNT(*) as msgs FROM "Message" WHERE "createdAt" >= $1 GROUP BY "userId", DATE("createdAt") ORDER BY day',
      oneWeekAgo
    ) as Array<{ userId: string; day: Date; msgs: bigint }>;
    const weeklyMap: Record<string, Array<{ day: string; msgs: number }>> = {};
    for (const row of weeklyActivity) {
      if (!weeklyMap[row.userId]) weeklyMap[row.userId] = [];
      weeklyMap[row.userId].push({ day: new Date(row.day).toISOString().split("T")[0], msgs: Number(row.msgs) });
    }

    // Build enriched instances
    const instances = await Promise.all(
      users.map(async (user) => {
        const lastMessage = await db.message.findFirst({
          where: { userId: user.id }, orderBy: { createdAt: "desc" },
          select: { createdAt: true },
        });
        const lastConversation = await db.conversation.findFirst({
          where: { userId: user.id }, orderBy: { updatedAt: "desc" },
          select: { updatedAt: true, title: true },
        });

        const lastActive = lastMessage?.createdAt || user.updatedAt;
        const isRecentlyActive = lastActive > oneDayAgo;

        const dbMsg = dbStorageMap[user.id] || { contentBytes: 0, msgCount: 0 };
        const dbConv = convStorageMap[user.id] || { titleBytes: 0, convCount: 0 };
        const dbKeys = keyStorageMap[user.id] || { keyCount: 0, keyBytes: 0 };
        const monthly = monthlyMap[user.id] || { tokens: 0, msgs: 0 };

        // Total DB storage for this user (message content + conv titles + key data + overhead)
        const dbRowOverhead = (dbMsg.msgCount * 200) + (dbConv.convCount * 150) + (dbKeys.keyCount * 100);
        const totalDbBytes = dbMsg.contentBytes + dbConv.titleBytes + dbKeys.keyBytes + dbRowOverhead;

        // Estimated memory: active sessions use ~2KB per message in context
        const estimatedContextMemory = Math.min(dbMsg.msgCount, 50) * 2048;
        const estimatedSessionMemory = isRecentlyActive ? estimatedContextMemory + 65536 : 0;

        // Workspace disk
        const workspaceBytes = workspaceDiskMap[user.id] || workspaceDiskMap["conv"] || 0;

        // Token cost estimation ($3 per 1M tokens average)
        const totalCost = (user.tokensUsed / 1000000) * 3;
        const monthCost = (monthly.tokens / 1000000) * 3;

        return {
          id: user.id,
          owner: { name: user.name, email: user.email },
          tier: user.tier,
          suspended: user.suspended,
          onboarded: user.onboarded,
          agent: {
            name: (user as any).agentName || "Jarvis",
            personality: (user as any).agentPersonality || "friendly",
            useCase: (user as any).agentUseCase || "general",
          },
          stats: {
            totalConversations: user._count.conversations,
            totalMessages: user._count.messages,
            totalTokens: user.tokensUsed,
            tokensLimit: user.tokensLimit,
            monthMessages: monthly.msgs,
            monthTokens: monthly.tokens,
            apiKeysCount: user._count.apiKeys,
          },
          resources: {
            db: {
              messageContent: formatBytes(dbMsg.contentBytes),
              messageContentBytes: dbMsg.contentBytes,
              conversationMeta: formatBytes(dbConv.titleBytes + (dbConv.convCount * 150)),
              keyStorage: formatBytes(dbKeys.keyBytes),
              totalEstimate: formatBytes(totalDbBytes),
              totalEstimateBytes: totalDbBytes,
            },
            memory: {
              estimatedActive: formatBytes(estimatedSessionMemory),
              estimatedActiveBytes: estimatedSessionMemory,
              contextWindow: formatBytes(estimatedContextMemory),
              contextWindowBytes: estimatedContextMemory,
              isActive: isRecentlyActive,
            },
            disk: {
              workspace: formatBytes(workspaceBytes),
              workspaceBytes,
            },
            cost: {
              totalAllTime: totalCost.toFixed(4),
              thisMonth: monthCost.toFixed(4),
              avgPerMessage: dbMsg.msgCount > 0 ? (totalCost / dbMsg.msgCount).toFixed(6) : "0",
            },
          },
          activity: {
            weekly: weeklyMap[user.id] || [],
          },
          status: user.suspended ? "suspended" : isRecentlyActive ? "active" : "idle",
          lastActive,
          lastConversation: lastConversation ? { title: lastConversation.title, at: lastConversation.updatedAt } : null,
          deployedAt: user.createdAt,
        };
      })
    );

    // Summary with resource totals
    const totalDbBytes = instances.reduce((s, i) => s + i.resources.db.totalEstimateBytes, 0);
    const totalMemBytes = instances.reduce((s, i) => s + i.resources.memory.estimatedActiveBytes, 0);
    const totalDiskBytes = instances.reduce((s, i) => s + i.resources.disk.workspaceBytes, 0);
    const totalCost = instances.reduce((s, i) => s + parseFloat(i.resources.cost.totalAllTime), 0);
    const monthCost = instances.reduce((s, i) => s + parseFloat(i.resources.cost.thisMonth), 0);

    const summary = {
      total: instances.length,
      active: instances.filter(i => i.status === "active").length,
      idle: instances.filter(i => i.status === "idle").length,
      suspended: instances.filter(i => i.status === "suspended").length,
      byTier: {
        free: instances.filter(i => i.tier === "FREE").length,
        pro: instances.filter(i => i.tier === "PRO").length,
        team: instances.filter(i => i.tier === "TEAM").length,
      },
      byPersonality: instances.reduce((acc, i) => { const p = i.agent.personality; acc[p] = (acc[p] || 0) + 1; return acc; }, {} as Record<string, number>),
      byUseCase: instances.reduce((acc, i) => { const u = i.agent.useCase; acc[u] = (acc[u] || 0) + 1; return acc; }, {} as Record<string, number>),
      resources: {
        totalDbStorage: formatBytes(totalDbBytes),
        totalActiveMemory: formatBytes(totalMemBytes),
        totalWorkspaceDisk: totalWorkspaceDisk || "0",
        totalCostAllTime: totalCost.toFixed(2),
        totalCostThisMonth: monthCost.toFixed(2),
      },
    };

    return NextResponse.json({ instances, summary });
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: e.message === "Forbidden" ? 403 : 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    await requireAdmin();
    const { action, userId, data } = await req.json();
    if (!userId) return NextResponse.json({ error: "Missing userId" }, { status: 400 });

    if (action === "suspend") { await db.user.update({ where: { id: userId }, data: { suspended: true } }); return NextResponse.json({ success: true }); }
    if (action === "unsuspend") { await db.user.update({ where: { id: userId }, data: { suspended: false } }); return NextResponse.json({ success: true }); }
    if (action === "changeTier") { if (!data?.tier) return NextResponse.json({ error: "Missing tier" }, { status: 400 }); await db.user.update({ where: { id: userId }, data: { tier: data.tier } }); return NextResponse.json({ success: true }); }
    if (action === "resetUsage") { await db.user.update({ where: { id: userId }, data: { tokensUsed: 0 } }); return NextResponse.json({ success: true }); }
    if (action === "delete") { await db.user.delete({ where: { id: userId } }); return NextResponse.json({ success: true }); }

    return NextResponse.json({ error: "Unknown action" }, { status: 400 });
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: e.message === "Forbidden" ? 403 : 500 });
  }
}
