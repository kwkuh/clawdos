import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin";
import { execSync } from "child_process";

function safeExec(cmd: string, timeout = 5000): string {
  try { return execSync(cmd, { timeout, encoding: "utf8" }).trim(); } catch { return ""; }
}

export async function GET() {
  try {
    await requireAdmin();
    // Fetch container info from orchestrator (has docker.sock)
    let running = false, containerStatus = "Stopped", memory = "—", cpu = "—";
    try {
      const metricsRes = await fetch("http://jarvis-orchestrator:3001/metrics", { signal: AbortSignal.timeout(4000) });
      if (metricsRes.ok) {
        const { containers } = await metricsRes.json();
        const oc = (containers || []).find((c: any) => c.name?.includes("openclaw") && !c.name?.includes("agent"));
        if (oc) { running = oc.status?.toLowerCase().includes("up"); containerStatus = oc.status || "Stopped"; memory = oc.mem || "—"; cpu = oc.cpu || "—"; }
      }
    } catch {}
    return NextResponse.json({
      running,
      containerStatus,
      memory,
      cpu,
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