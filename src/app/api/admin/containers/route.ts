
import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { execSync } from "child_process";

const ADMIN_EMAILS = ["kuhlaksana@gmail.com"];

async function isAdmin() {
  const s = await getServerSession();
  return s?.user?.email && ADMIN_EMAILS.includes(s.user.email);
}

function safeExec(cmd: string): string {
  try { return execSync(cmd, { timeout: 15000 }).toString().trim(); } catch { return ""; }
}

export async function GET() {
  if (!(await isAdmin())) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  // Container list with stats
  const ps = safeExec("docker ps -a --format '{{.Names}}|{{.Status}}|{{.Image}}|{{.Ports}}|{{.CreatedAt}}'");
  const stats = safeExec("docker stats --no-stream --format '{{.Name}}|{{.CPUPerc}}|{{.MemUsage}}|{{.NetIO}}|{{.PIDs}}'");

  const statsMap: Record<string, any> = {};
  for (const line of stats.split("\n").filter(Boolean)) {
    const [name, cpu, mem, net, pids] = line.split("|");
    statsMap[name] = { cpu, mem, net, pids };
  }

  const containers = ps.split("\n").filter(Boolean).map(line => {
    const [name, status, image, ports, created] = line.split("|");
    const s = statsMap[name] || {};
    return { name, status, image, ports, created, running: status?.includes("Up"), ...s };
  });

  // Docker disk usage
  const diskUsage = safeExec("docker system df --format '{{.Type}}|{{.TotalCount}}|{{.Size}}|{{.Reclaimable}}'");
  const disk = diskUsage.split("\n").filter(Boolean).map(l => {
    const [type, count, size, reclaimable] = l.split("|");
    return { type, count, size, reclaimable };
  });

  return NextResponse.json({ containers, disk });
}

export async function POST(req: NextRequest) {
  if (!(await isAdmin())) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const { action, container } = await req.json();

  if (action === "restart" && container) {
    const result = safeExec(`docker restart ${container} 2>&1`);
    return NextResponse.json({ success: true, result });
  }
  if (action === "logs" && container) {
    const logs = safeExec(`docker logs ${container} --tail 100 2>&1`);
    return NextResponse.json({ logs: logs.split("\n") });
  }
  if (action === "prune") {
    const result = safeExec("docker system prune -f 2>&1");
    return NextResponse.json({ success: true, result });
  }

  return NextResponse.json({ error: "Unknown action" }, { status: 400 });
}
