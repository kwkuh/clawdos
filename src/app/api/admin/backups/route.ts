
import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { execSync } from "child_process";
import { readdirSync, statSync, existsSync } from "fs";
import path from "path";

const ADMIN_EMAILS = ["kuhlaksana@gmail.com"];
const BACKUP_DIR = "/root/backups";

async function isAdmin() {
  const s = await getServerSession();
  return s?.user?.email && ADMIN_EMAILS.includes(s.user.email);
}

function safeExec(cmd: string): string {
  try { return execSync(cmd, { timeout: 30000 }).toString().trim(); } catch { return ""; }
}

export async function GET() {
  if (!(await isAdmin())) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const backups: any[] = [];
  if (existsSync(BACKUP_DIR)) {
    const dirs = readdirSync(BACKUP_DIR).filter(d => /^\d{8}$/.test(d)).sort().reverse();
    for (const dir of dirs) {
      const fullPath = path.join(BACKUP_DIR, dir);
      const stat = statSync(fullPath);
      const files = readdirSync(fullPath);
      let totalSize = 0;
      const fileList = files.map(f => {
        const s = statSync(path.join(fullPath, f));
        totalSize += s.size;
        return { name: f, size: s.size };
      });
      backups.push({
        date: dir,
        created: stat.mtime,
        files: fileList,
        totalSize,
        hasDb: files.some(f => f.includes(".sql")),
        hasOpenClaw: files.some(f => f.includes("openclaw")),
        hasSettings: files.some(f => f.includes("settings")),
      });
    }
  }

  // Check cron
  const cron = safeExec("crontab -l 2>/dev/null | grep backup");
  const lastBackup = backups[0];

  return NextResponse.json({ backups, cronActive: !!cron, cronLine: cron, lastBackup });
}

export async function POST(req: NextRequest) {
  if (!(await isAdmin())) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const { action } = await req.json();

  if (action === "backup_now") {
    const result = safeExec("bash /root/scripts/daily-backup.sh 2>&1");
    return NextResponse.json({ success: true, output: result });
  }

  return NextResponse.json({ error: "Unknown action" }, { status: 400 });
}
