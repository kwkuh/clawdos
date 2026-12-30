import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin";
import { db } from "@/lib/db";
import os from "os";

const ORCH_URL = process.env.ORCHESTRATOR_URL || "http://clawdos-orchestrator:3001";

async function fetchOrch(path: string) {
  try {
    const res = await fetch(`${ORCH_URL}${path}`, { signal: AbortSignal.timeout(8000) });
    if (!res.ok) return null;
    return res.json();
  } catch (_e) { return null; }
}

export async function GET() {
  try {
    await requireAdmin();
    const now = new Date();
    const thisMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const oneDay = new Date(now.getTime() - 86400000);
    const sevenDays = new Date(now.getTime() - 7 * 86400000);

    // ===== SYSTEM (from orchestrator  -  has full host access) =====
    const metrics = await fetchOrch("/metrics");
    const sys = metrics?.system || {};
    const containers = metrics?.containers || [];

    // Fallback: basic system info from Node.js os module (always available in app container)
    const cpuCount = sys.cpuCount || os.cpus().length;
    const memTotal = sys.memTotal || os.totalmem();
    const memUsed = sys.memUsed || (os.totalmem() - os.freemem());
    const memPct = sys.memPercent || Math.round((memUsed / memTotal) * 100);
    const loadAvg = sys.cpuLoad || os.loadavg();

    const disk = {
      total: sys.diskTotal || "?",
      used: sys.diskUsed || "?",
      free: sys.diskFree || "?",
      pct: parseInt(sys.diskPct) || 0,
    };

    // ===== DATABASE (via Prisma  -  direct connection) =====
    let dbSize = 0;
    try {
      const result = await db.$queryRaw`SELECT pg_database_size(current_database())::bigint as size` as any[];
      dbSize = Number(result[0]?.size) || 0;
    } catch (_e) {}

    // OpenClaw disk  -  get from orchestrator
    let openclawDisk = 0;
    try {
      const dbInfo = await fetchOrch("/database");
      // Orchestrator can check this since it mounts /openclaw
    } catch (_e) {}

    // ===== INSTANCES (users with agent data) =====
    const users = await db.user.findMany({
      select: {
        id: true, name: true, email: true,
        plan: true, creditBalance: true, totalCreditsAdded: true,
        trialMessagesUsed: true, trialMessagesLimit: true,
        agentName: true, agentPersonality: true, agentUseCase: true,
        onboarded: true, suspended: true,
        createdAt: true, updatedAt: true,
        _count: { select: { conversations: true, messages: true } },
      },
      orderBy: { createdAt: "desc" },
    });

    const instances = await Promise.all(users.map(async (user) => {
      const [monthMsgs, lastMsg] = await Promise.all([
        db.message.count({ where: { userId: user.id, createdAt: { gte: thisMonth } } }),
        db.message.findFirst({ where: { userId: user.id }, orderBy: { createdAt: "desc" }, select: { createdAt: true } }),
      ]);
      const lastActive = lastMsg?.createdAt || user.updatedAt;

      return {
        id: user.id,
        name: user.name, email: user.email,
        plan: user.plan || "trial",
        creditBalance: Number(user.creditBalance) || 0,
        totalCreditsAdded: Number(user.totalCreditsAdded) || 0,
        trialMessagesUsed: user.trialMessagesUsed,
        trialMessagesLimit: user.trialMessagesLimit,
        suspended: user.suspended,
        agentName: user.agentName || " - ",
        personality: user.agentPersonality || " - ",
        useCase: user.agentUseCase || " - ",
        onboarded: user.onboarded || false,
        status: user.suspended ? "suspended" : (lastActive > oneDay ? "active" : "idle"),
        lastActive,
        deployedAt: user.createdAt,
        totalMessages: user._count.messages,
        totalConversations: user._count.conversations,
        monthlyMessages: monthMsgs,
      };
    }));

    // ===== AGGREGATE STATS =====
    const [totalConvos, totalMsgs, todayMsgs, weekMsgs, monthMsgs] = await Promise.all([
      db.conversation.count(),
      db.message.count(),
      db.message.count({ where: { createdAt: { gte: oneDay } } }),
      db.message.count({ where: { createdAt: { gte: sevenDays } } }),
      db.message.count({ where: { createdAt: { gte: thisMonth } } }),
    ]);

    const creditAgg = await db.user.aggregate({
      _sum: { creditBalance: true, totalCreditsAdded: true },
    });

    const runningContainers = containers.filter((c: any) => c.running || c.state === "running").length;

    return NextResponse.json({
      system: {
        cpu: {
          count: cpuCount,
          model: sys.cpuModel || os.cpus()[0]?.model || "Unknown",
          usage: sys.cpuUsagePercent || 0,
          load: {
            "1m": loadAvg[0]?.toFixed?.(2) || String(loadAvg[0]),
            "5m": loadAvg[1]?.toFixed?.(2) || String(loadAvg[1]),
            "15m": loadAvg[2]?.toFixed?.(2) || String(loadAvg[2]),
          },
          cores: sys.cpuCores || [],
        },
        memory: {
          total: memTotal,
          used: memUsed,
          free: memTotal - memUsed,
          percent: memPct,
          totalHuman: sys.memTotalHuman || ((memTotal / (1024**3)).toFixed(1) + " GB"),
          usedHuman: sys.memUsedHuman || ((memUsed / (1024**3)).toFixed(1) + " GB"),
          freeHuman: sys.memFreeHuman || (((memTotal - memUsed) / (1024**3)).toFixed(1) + " GB"),
        },
        disk,
        uptime: sys.uptimeHuman || Math.floor(os.uptime() / 3600) + "h",
        hostname: sys.hostname || os.hostname(),
        platform: sys.platform || os.platform(),
        arch: sys.arch || os.arch(),
        nodeVersion: sys.nodeVersion || process.version,
        network: sys.networkInterfaces || {},
      },
      containers: {
        list: containers,
        running: runningContainers,
        total: containers.length,
        dockerDisk: metrics?.docker?.disk || [],
      },
      database: {
        size: dbSize,
        sizeHuman: dbSize > 0 ? (dbSize > 1073741824 ? (dbSize / 1073741824).toFixed(2) + " GB" : (dbSize / 1048576).toFixed(1) + " MB") : " - ",
      },
      stats: {
        totalUsers: users.length,
        activeUsers: instances.filter(i => i.status === "active").length,
        payingUsers: users.filter(u => u.plan !== "trial").length,
        totalConversations: totalConvos,
        totalMessages: totalMsgs,
        todayMessages: todayMsgs,
        weekMessages: weekMsgs,
        monthMessages: monthMsgs,
        totalCreditsAdded: Number(creditAgg._sum.totalCreditsAdded) || 0,
        totalCreditBalance: Number(creditAgg._sum.creditBalance) || 0,
      },
      instances,
    });
  } catch (e: any) {
    console.error("[Admin Overview]", e);
    return NextResponse.json({ error: e.message }, { status: e.message === "Forbidden" ? 403 : 500 });
  }
}
