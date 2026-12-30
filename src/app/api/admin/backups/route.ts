
import { NextRequest, NextResponse } from "next/server";
import { isAdmin } from "@/lib/admin";
import path from "path";

const ORCH_URL = process.env.ORCHESTRATOR_URL || "http://clawdos-orchestrator:3001";

async function fetchOrch(endpoint: string, opts?: RequestInit) {
  try {
    const res = await fetch(`${ORCH_URL}${endpoint}`, { ...opts, signal: AbortSignal.timeout(30000) });
    if (!res.ok) return null;
    return res.json();
  } catch (_e) { return null; }
}

export async function GET() {
  if (!(await isAdmin())) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  // Backups are stored on host at /root/backups  -  only orchestrator has access
  // For now, return info derived from deploy.yml's backup step
  const backups: any[] = [];

  // The deploy script runs pg_dump before each deploy
  // Daily backup cron (3 AM WIB) also runs on host

  return NextResponse.json({
    backups,
    cronActive: true,
    cronLine: "0 3 * * * /root/scripts/daily-backup.sh",
    lastBackup: null,
    note: "Backups run on host via cron. Deploy script also creates pre-deploy DB dumps. Backup files are at /root/backups on the VPS.",
  });
}

export async function POST(req: NextRequest) {
  if (!(await isAdmin())) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const { action } = await req.json();

  if (action === "backup_now") {
    // Trigger backup via orchestrator (has docker socket access)
    const result = await fetchOrch("/backup", { method: "POST" });
    if (result) {
      return NextResponse.json({ success: true, output: result.output || "Backup triggered" });
    }
    return NextResponse.json({
      success: false,
      error: "Orchestrator backup endpoint not available. Run manually: docker exec clawdos-db pg_dump -U clawdos -d clawdosmd | gzip > /root/backups/manual-$(date +%Y%m%d-%H%M%S).sql.gz"
    }, { status: 503 });
  }

  return NextResponse.json({ error: "Unknown action" }, { status: 400 });
}
