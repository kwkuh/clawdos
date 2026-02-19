import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin";
import { execSync } from "child_process";

function safeExec(cmd: string, timeout = 5000): string {
  try { return execSync(cmd, { timeout, encoding: "utf8" }).trim(); } catch { return ""; }
}

export async function GET() {
  try {
    await requireAdmin();
    // Master Claw uses the shared OpenClaw gateway — check that instead
    const ps = safeExec("docker ps --filter name=jarvis-openclaw --format '{{.Names}}|{{.Status}}'");
    const running = ps.includes("jarvis-openclaw");
    const statsRaw = safeExec("docker stats jarvis-openclaw --no-stream --format '{{.MemUsage}}|{{.CPUPerc}}' 2>/dev/null");
    const [mem, cpu] = statsRaw.split("|");
    return NextResponse.json({
      running,
      containerStatus: ps.split("|")[1] || "Stopped",
      memory: mem || "—",
      cpu: cpu || "—",
      sessionKey: "agent:admin:master-claw:main",
      note: "Master Claw uses shared OpenClaw gateway with dedicated SOUL.md",
    });
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: e.message === "Forbidden" ? 403 : 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    await requireAdmin();
    const { message, action } = await req.json();

    if (action === "restart") {
      safeExec("docker restart jarvis-openclaw 2>/dev/null");
      return NextResponse.json({ ok: true, message: "OpenClaw gateway restarted" });
    }

    if (!message) return NextResponse.json({ error: "No message provided" }, { status: 400 });

    // Proxy to shared OpenClaw gateway with admin session key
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
    return NextResponse.json({ error: `${e.message}` }, { status: 500 });
  }
}
