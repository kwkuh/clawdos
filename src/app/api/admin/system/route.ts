import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin";
import { execSync } from "child_process";
import os from "os";

function safeExec(cmd: string, timeout = 8000): string {
  try { return execSync(cmd, { timeout, encoding: "utf8" }).trim(); } catch { return ""; }
}

export async function GET() {
  try {
    await requireAdmin();
    const cpus = os.cpus();
    const totalMem = os.totalmem();
    const freeMem = os.freemem();
    const uptime = os.uptime();

    // Real container stats via docker stats (one-shot, no-stream)
    const dockerStats = safeExec("docker stats --no-stream --format '{{.Name}}|{{.CPUPerc}}|{{.MemUsage}}|{{.MemPerc}}|{{.NetIO}}|{{.PIDs}}' 2>/dev/null");
    const containerStats: Record<string, any> = {};
    dockerStats.split("\n").filter(Boolean).forEach(line => {
      const parts = line.split("|");
      containerStats[parts[0]] = { cpu: parts[1], mem: parts[2], memPerc: parts[3], net: parts[4], pids: parts[5] };
    });

    // Container list with status
    const dockerPs = safeExec("docker ps -a --format '{{.Names}}|{{.Status}}|{{.Image}}|{{.CreatedAt}}' 2>/dev/null");
    const containers = dockerPs.split("\n").filter(Boolean).map(line => {
      const parts = line.split("|");
      const name = parts[0];
      const stats = containerStats[name] || {};
      return {
        name,
        status: parts[1],
        image: parts[2],
        created: parts[3],
        running: (parts[1] || "").includes("Up"),
        cpu: stats.cpu || "0%",
        mem: stats.mem || "0B / 0B",
        memPerc: stats.memPerc || "0%",
        net: stats.net || "0B / 0B",
        pids: stats.pids || "0",
      };
    });

    // Disk usage
    const diskDf = safeExec("df -h / | tail -1");
    const diskParts = diskDf.split(/\s+/);
    const disk = { total: diskParts[1] || "0", used: diskParts[2] || "0", available: diskParts[3] || "0", percent: parseInt(diskParts[4]) || 0 };

    // Docker disk usage
    const dockerDisk = safeExec("docker system df --format '{{.Type}}|{{.TotalCount}}|{{.Size}}|{{.Reclaimable}}' 2>/dev/null");
    const dockerDiskParsed = dockerDisk.split("\n").filter(Boolean).map(line => {
      const parts = line.split("|");
      return { type: parts[0], count: parts[1], size: parts[2], reclaimable: parts[3] };
    });

    // Logs
    const openclawLogs = safeExec("docker logs jarvis-openclaw --tail 20 2>&1");
    const appLogs = safeExec("docker logs jarvis-app --tail 10 2>&1");
    const loadavg = os.loadavg();

    return NextResponse.json({
      server: {
        platform: os.platform(), arch: os.arch(), hostname: os.hostname(),
        cpuCount: cpus.length, cpuModel: cpus[0]?.model || "Unknown",
        totalMemory: totalMem, freeMemory: freeMem, usedMemory: totalMem - freeMem,
        memoryPercent: Math.round(((totalMem - freeMem) / totalMem) * 100),
        uptime, nodeVersion: process.version,
        loadAvg: { "1m": loadavg[0].toFixed(2), "5m": loadavg[1].toFixed(2), "15m": loadavg[2].toFixed(2) },
      },
      disk, containers, dockerDisk: dockerDiskParsed,
      logs: { openclaw: openclawLogs, app: appLogs },
    });
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: e.message === "Forbidden" ? 403 : 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    await requireAdmin();
    const body = await req.json();
    const action = body.action;
    const target = body.target;

    const allowed = ["jarvis-app", "jarvis-openclaw", "jarvis-nginx", "jarvis-redis"];
    if (target && !allowed.includes(target)) return NextResponse.json({ error: "Invalid target" }, { status: 400 });

    if (action === "restart" && target) {
      const out = safeExec("docker restart " + target + " 2>&1", 30000);
      return NextResponse.json({ success: true, output: out });
    }
    if (action === "prune") {
      const out = safeExec("docker system prune -f 2>&1", 30000);
      return NextResponse.json({ success: true, output: out });
    }
    if (action === "logs" && target) {
      const out = safeExec("docker logs " + target + " --tail 50 2>&1");
      return NextResponse.json({ logs: out });
    }

    return NextResponse.json({ error: "Unknown action" }, { status: 400 });
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: e.message === "Forbidden" ? 403 : 500 });
  }
}
