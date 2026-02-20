import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin";
import { getOpenClawClient } from "@/lib/openclaw/client";

const GATEWAY_URL = process.env.OPENCLAW_GATEWAY_URL || "ws://host.docker.internal:18790";

export async function GET() {
  try {
    await requireAdmin();
    let running = false, memory = "—", cpu = "—";
    try {
      const metricsRes = await fetch("http://jarvis-orchestrator:3001/metrics", { cache: "no-store", signal: AbortSignal.timeout(4000) });
      if (metricsRes.ok) {
        const { containers } = await metricsRes.json();
        const oc = (containers || []).find((c: any) => c.name?.includes("openclaw") && !c.name?.includes("agent"));
        if (oc) { running = oc.status?.toLowerCase().includes("up"); memory = oc.mem || "—"; cpu = oc.cpu || "—"; }
      }
    } catch {}
    return NextResponse.json({
      running,
      memory,
      cpu,
      sessionKey: "agent:admin:master-claw:main",
      gatewayUrl: GATEWAY_URL,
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
      try {
        await fetch("http://jarvis-orchestrator:3001/agents/openclaw/restart", { method: "POST", signal: AbortSignal.timeout(10000) });
      } catch {}
      return NextResponse.json({ ok: true, message: "OpenClaw gateway restart requested" });
    }

    if (!message) return NextResponse.json({ error: "No message" }, { status: 400 });

    const client = getOpenClawClient(GATEWAY_URL);
    let reply = "";
    await client.sendMessage({
      sessionKey: "agent:admin:master-claw:main",
      message,
      idempotencyKey: `mc-${Date.now()}`,
      onChunk: (chunk: string) => { reply += chunk; },
    });

    return NextResponse.json({ reply: reply || "No response" });
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}
