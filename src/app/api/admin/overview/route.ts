import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin";
import { db } from "@/lib/db";
import { execSync } from "child_process";
import os from "os";

function safeExec(cmd: string, timeout = 8000): string {
  try { return execSync(cmd, { timeout, encoding: "utf8" }).trim(); } catch { return ""; }
}

export async function GET() {
  try {
    await requireAdmin();
    const now = new Date();
    const thisMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const oneDay = new Date(now.getTime() - 86400000);
    const sevenDays = new Date(now.getTime() - 7 * 86400000);

    // ===== SYSTEM =====
    const cpus = os.cpus();
    const totalMem = os.totalmem();
    const freeMem = os.freemem();
    const usedMem = totalMem - freeMem;
    const memPct = Math.round((usedMem / totalMem) * 100);
    const loadAvg = os.loadavg();

    const diskDf = safeExec("df -h / | tail -1");
    const dp = diskDf.split(/\s+/);
    const disk = { total: dp[1]||"0", used: dp[2]||"0", free: dp[3]||"0", pct: parseInt(dp[4])||0 };

    const dockerStats = safeExec("docker stats --no-stream --format '{{.Name}}|{{.CPUPerc}}|{{.MemUsage}}|{{.MemPerc}}|{{.NetIO}}|{{.PIDs}}' 2>/dev/null");
    const containers = dockerStats.split("\n").filter(Boolean).map(line => {
      const p = line.split("|");
      return { name: p[0], cpu: p[1], mem: p[2], memPct: p[3], net: p[4], pids: p[5] };
    });

    const dockerPs = safeExec("docker ps -a --format '{{.Names}}|{{.Status}}' 2>/dev/null");
    const containerStatus: Record<string, string> = {};
    dockerPs.split("\n").filter(Boolean).forEach(l => { const p = l.split("|"); containerStatus[p[0]] = p[1]; });

    const dbSizeRaw = safeExec("docker exec jarvis-db psql -U jarvis -d jarvismd -t -c \"SELECT pg_database_size('jarvismd')\"");
    const dbSize = parseInt(dbSizeRaw) || 0;
    const openclawDisk = parseInt(safeExec("du -sb /root/.openclaw/ 2>/dev/null | cut -f1")) || 0;

    // ===== INSTANCES =====
    const users = await db.user.findMany({
      select: {
        id: true, name: true, email: true, tier: true,
        tokensUsed: true, tokensLimit: true, suspended: true,
        createdAt: true, updatedAt: true,
        _count: { select: { conversations: true, messages: true, apiKeys: true } },
      },
      orderBy: { tokensUsed: "desc" },
    });

    const instances = await Promise.all(users.map(async (user) => {
      const [monthMsgs, monthToks, lastMsg, storage] = await Promise.all([
        db.message.count({ where: { userId: user.id, createdAt: { gte: thisMonth } } }),
        db.message.aggregate({ where: { userId: user.id, createdAt: { gte: thisMonth } }, _sum: { tokensUsed: true } }),
        db.message.findFirst({ where: { userId: user.id }, orderBy: { createdAt: "desc" }, select: { createdAt: true } }),
        db.$queryRawUnsafe('SELECT COALESCE(SUM(LENGTH(content)),0)::bigint as bytes FROM "Message" WHERE "userId"=$1', user.id) as Promise<any[]>,
      ]);
      const rawUser = await db.$queryRawUnsafe('SELECT "agentName","agentPersonality","agentUseCase","onboarded" FROM "User" WHERE id=$1', user.id) as any[];
      const agent = rawUser[0] || {};
      const lastActive = lastMsg?.createdAt || user.updatedAt;
      const contentBytes = Number(storage[0]?.bytes || 0);
      const dbBytes = contentBytes + (user._count.messages * 40) + (user._count.conversations * 200);
      const monthTokensVal = monthToks._sum.tokensUsed || 0;
      const totalTokens = user.tokensUsed || 0;

      return {
        id: user.id,
        name: user.name, email: user.email, tier: user.tier,
        suspended: user.suspended,
        agentName: agent.agentName || "Jarvis",
        personality: agent.agentPersonality || "—",
        useCase: agent.agentUseCase || "—",
        status: user.suspended ? "suspended" : (lastActive > oneDay ? "active" : "idle"),
        lastActive,
        deployedAt: user.createdAt,
        totalMessages: user._count.messages,
        totalConversations: user._count.conversations,
        totalTokens,
        tokensLimit: user.tokensLimit,
        monthMessages: monthMsgs,
        monthTokens: monthTokensVal,
        contentBytes,
        dbStorage: dbBytes,
        allTimeCost: Math.round((totalTokens / 1000000) * 3 * 1000) / 1000,
        monthCost: Math.round((monthTokensVal / 1000000) * 3 * 1000) / 1000,
        apiKeys: user._count.apiKeys,
        shareOfTokens: 0, // filled below
        shareOfStorage: 0,
      };
    }));

    // Calculate shares
    const totalTokensAll = instances.reduce((s, i) => s + i.totalTokens, 0) || 1;
    const totalStorageAll = instances.reduce((s, i) => s + i.dbStorage, 0) || 1;
    instances.forEach(i => {
      i.shareOfTokens = Math.round((i.totalTokens / totalTokensAll) * 100);
      i.shareOfStorage = Math.round((i.dbStorage / totalStorageAll) * 100);
    });

    // ===== TRENDS (7-day) =====
    const weekMsgs = await db.message.count({ where: { createdAt: { gte: sevenDays } } });
    const weekTokens = await db.message.aggregate({ where: { createdAt: { gte: sevenDays } }, _sum: { tokensUsed: true } });
    const weekNewUsers = await db.user.count({ where: { createdAt: { gte: sevenDays } } });

    // ===== ALERTS =====
    const alerts: { level: "critical"|"warning"|"info"; title: string; detail: string }[] = [];

    if (memPct >= 90) alerts.push({ level: "critical", title: "Memory critical", detail: memPct + "% used — risk of OOM. Consider upgrading or reducing load." });
    else if (memPct >= 75) alerts.push({ level: "warning", title: "Memory high", detail: memPct + "% used — monitor closely." });

    if (disk.pct >= 90) alerts.push({ level: "critical", title: "Disk critical", detail: disk.pct + "% used — " + disk.free + " remaining." });
    else if (disk.pct >= 75) alerts.push({ level: "warning", title: "Disk filling up", detail: disk.pct + "% used — " + disk.free + " remaining." });

    if (loadAvg[0] > cpus.length * 0.8) alerts.push({ level: "warning", title: "CPU load high", detail: "Load " + loadAvg[0].toFixed(1) + " on " + cpus.length + " cores." });

    const downContainers = Object.entries(containerStatus).filter(([,s]) => !s.includes("Up"));
    downContainers.forEach(([name, status]) => {
      alerts.push({ level: "critical", title: name + " is down", detail: "Status: " + status });
    });

    const heavyUsers = instances.filter(i => i.shareOfTokens > 60);
    heavyUsers.forEach(u => alerts.push({ level: "warning", title: "Heavy user: " + (u.name || u.email), detail: u.shareOfTokens + "% of total token usage." }));

    const nearLimit = instances.filter(i => i.tokensLimit > 0 && i.totalTokens > i.tokensLimit * 0.9);
    nearLimit.forEach(u => alerts.push({ level: "info", title: (u.name || u.email) + " nearing token limit", detail: u.totalTokens.toLocaleString() + " / " + u.tokensLimit.toLocaleString() }));

    const suspendedUsers = instances.filter(i => i.suspended);
    if (suspendedUsers.length > 0) alerts.push({ level: "info", title: suspendedUsers.length + " suspended user(s)", detail: suspendedUsers.map(u => u.email).join(", ") });

    // Capacity projection
    const daysSinceFirst = Math.max(1, Math.floor((now.getTime() - Math.min(...users.map(u => u.createdAt.getTime()))) / 86400000));
    const dbGrowthPerDay = dbSize / daysSinceFirst;
    const diskFreeBytes = parseInt(safeExec("df / | tail -1 | awk '{print $4}'")) * 1024 || 0;
    const daysUntilDiskFull = dbGrowthPerDay > 0 ? Math.floor(diskFreeBytes / dbGrowthPerDay) : 999999;
    if (daysUntilDiskFull < 30) alerts.push({ level: "warning", title: "Disk projected full in " + daysUntilDiskFull + " days", detail: "Based on current growth rate of ~" + Math.round(dbGrowthPerDay / 1024) + " KB/day." });

    // Max recommended instances for this server
    const maxInstances = Math.floor(totalMem / (512 * 1024 * 1024)); // ~512MB per instance overhead estimate
    if (instances.length >= maxInstances * 0.8) alerts.push({ level: "warning", title: "Approaching instance capacity", detail: instances.length + " / ~" + maxInstances + " recommended max for " + Math.round(totalMem / (1024*1024*1024)) + "GB RAM." });

    if (alerts.length === 0) alerts.push({ level: "info", title: "All systems healthy", detail: "No issues detected." });

    // Flatten for frontend compatibility
    const containerList = containers.map(c => ({ ...c, status: containerStatus[c.name] || "unknown" }));
    const activeInstances = instances.filter((i: any) => i.status === "active").length;
    const monthRevenue = (users.filter((u: any) => u.tier === "PRO").length * 19) + (users.filter((u: any) => u.tier === "TEAM").length * 39) + (users.filter((u: any) => u.tier === "STARTER").length * 9);
    const newUsersToday = users.filter((u: any) => new Date(u.createdAt) >= oneDay).length;
    const todayMsgCount = await db.message.count({ where: { createdAt: { gte: oneDay } } });
    const weekAgoMsg = await db.message.count({ where: { createdAt: { gte: sevenDays, lt: oneDay } } });
    const msgChangePercent = weekAgoMsg > 0 ? Math.round(((todayMsgCount - weekAgoMsg / 7) / (weekAgoMsg / 7)) * 100) : 0;

    return NextResponse.json({
      system: {
        cpu: { cores: cpus.length, model: cpus[0]?.model, load: { m1: +loadAvg[0].toFixed(2), m5: +loadAvg[1].toFixed(2), m15: +loadAvg[2].toFixed(2) } },
        memory: { total: totalMem, used: usedMem, free: freeMem, pct: memPct },
        disk,
        uptime: os.uptime(),
        containers: containerList,
      },
      containers: containerList,
      activeInstances,
      monthRevenue,
      newUsersToday,
      todayMessages: todayMsgCount,
      msgChangePercent,
      instances,
      totals: {
        users: users.length,
        active: instances.filter(i => i.status === "active").length,
        idle: instances.filter(i => i.status === "idle").length,
        suspended: instances.filter(i => i.suspended).length,
        totalTokens: totalTokensAll,
        totalStorage: totalStorageAll,
        dbSize, openclawDisk,
        monthCost: Math.round(instances.reduce((s, i) => s + i.monthCost, 0) * 100) / 100,
        allTimeCost: Math.round(instances.reduce((s, i) => s + i.allTimeCost, 0) * 100) / 100,
        byTier: { free: users.filter(u => u.tier === "FREE").length, pro: users.filter(u => u.tier === "PRO").length, team: users.filter(u => u.tier === "TEAM").length },
      },
      trends: {
        weekMessages: weekMsgs,
        weekTokens: weekTokens._sum.tokensUsed || 0,
        weekNewUsers: weekNewUsers,
        avgDailyMessages: Math.round(weekMsgs / 7),
        avgDailyCost: Math.round(((weekTokens._sum.tokensUsed || 0) / 1000000) * 3 / 7 * 100) / 100,
        dbGrowthPerDay: Math.round(dbGrowthPerDay),
        daysUntilDiskFull,
        maxRecommendedInstances: maxInstances,
      },
      alerts,
    });
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: e.message === "Forbidden" ? 403 : 500 });
  }
}