import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin";
import { execSync } from "child_process";

function safeExec(cmd: string, timeout = 5000): string {
  try { return execSync(cmd, { timeout, encoding: "utf8" }).trim(); } catch { return ""; }
}

export async function GET() {
  try {
    await requireAdmin();
    const ps = safeExec("docker ps --filter name=jarvis-master --format '{{.Names}}|{{.Status}}'");
    const running = ps.includes("jarvis-master");
    const statsRaw = safeExec("docker stats jarvis-master --no-stream --format '{{.MemUsage}}|{{.CPUPerc}}' 2>/dev/null");
    const [mem, cpu] = statsRaw.split("|");
    return NextResponse.json({
      running,
      containerStatus: ps.split("|")[1] || "Stopped",
      memory: mem || "—",
      cpu: cpu || "—",
    });
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: e.message === "Forbidden" ? 403 : 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    await requireAdmin();
    const { message, action } = await req.json();

    // Handle control actions
    if (action === "start") {
      safeExec("docker start jarvis-master 2>/dev/null");
      return NextResponse.json({ ok: true, message: "Master Claw started" });
    }
    if (action === "restart") {
      safeExec("docker restart jarvis-master 2>/dev/null");
      return NextResponse.json({ ok: true, message: "Master Claw restarted" });
    }
    if (action === "stop") {
      safeExec("docker stop jarvis-master 2>/dev/null");
      return NextResponse.json({ ok: true, message: "Master Claw stopped" });
    }

    // Chat message — proxy to OpenClaw gateway via shared gateway
    if (!message) return NextResponse.json({ error: "No message provided" }, { status: 400 });

    // Use the main OpenClaw gateway (shared) with admin session key
    const { OpenClawClient } = await import("@/lib/openclaw/client");
    const gatewayUrl = process.env.OPENCLAW_GATEWAY_URL || "ws://host.docker.internal:18790";
    const client = await OpenClawClient.getInstance(gatewayUrl);

    let reply = "";
    await client.sendMessage({
      sessionKey: "agent:admin:master-claw:main",
      message,
      idempotencyKey: `master-${Date.now()}`,
      onChunk: (chunk: string) => { reply += chunk; },
    });

    return NextResponse.json({ reply: reply || "No response from Master Claw" });
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}
