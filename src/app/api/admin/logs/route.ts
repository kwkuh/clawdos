
import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { execSync } from "child_process";

const ADMIN_EMAILS = ["kuhlaksana@gmail.com"];

async function isAdmin() {
  const s = await getServerSession();
  return s?.user?.email && ADMIN_EMAILS.includes(s.user.email);
}

function safeExec(cmd: string): string {
  try { return execSync(cmd, { timeout: 10000 }).toString().trim(); } catch { return ""; }
}

export async function GET(req: NextRequest) {
  if (!(await isAdmin())) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const url = new URL(req.url);
  const service = url.searchParams.get("service") || "all";
  const lines = parseInt(url.searchParams.get("lines") || "100");
  const search = url.searchParams.get("search") || "";

  const containers = ["jarvis-app", "jarvis-openclaw", "jarvis-db", "jarvis-redis", "jarvis-nginx"];
  const target = service === "all" ? containers : containers.filter(c => c.includes(service));

  const logs: Record<string, string[]> = {};
  for (const c of target) {
    let raw = safeExec(`docker logs ${c} --tail ${lines} 2>&1`);
    if (search) {
      raw = raw.split("\n").filter(l => l.toLowerCase().includes(search.toLowerCase())).join("\n");
    }
    logs[c] = raw.split("\n").filter(Boolean);
  }

  // Error summary
  const errors: { service: string; line: string; time?: string }[] = [];
  for (const [svc, lines_arr] of Object.entries(logs)) {
    for (const line of lines_arr) {
      if (/error|ERR|FATAL|panic|crash/i.test(line) && !/no-cache|npm notice/i.test(line)) {
        errors.push({ service: svc, line: line.substring(0, 200) });
      }
    }
  }

  return NextResponse.json({ logs, errors, services: containers });
}
