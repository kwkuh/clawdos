import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin";
import { getOpenClawClient } from "@/lib/openclaw/client";
import http from "http";

const GATEWAY_URL = process.env.OPENCLAW_GATEWAY_URL || "ws://host.docker.internal:18790";
const ORCH_URL = process.env.ORCHESTRATOR_URL || "http://jarvis-orchestrator:3001";

function fetchOrch(path: string): Promise<any> {
  return new Promise((resolve) => {
    const url = new URL(path, ORCH_URL);
    const req = http.get(url.toString(), { timeout: 20000 }, (res) => {
      let data = "";
      res.on("data", (chunk: Buffer) => { data += chunk; });
      res.on("end", () => {
        try { resolve(JSON.parse(data)); } catch { resolve(null); }
      });
    });
    req.on("error", () => resolve(null));
    req.on("timeout", () => { req.destroy(); resolve(null); });
  });
}

export async function GET() {
  try {
    await requireAdmin();
    let running = false, memory = "—", cpu = "—", containerCount = 0;

    const metrics = await fetchOrch("/metrics");
    if (metrics?.containers) {
      containerCount = metrics.containers.length;
      const oc = metrics.containers.find((c: any) => c.name?.includes("openclaw") && !c.name?.includes("agent"));
      if (oc) {
        running = oc.status?.toLowerCase().includes("up") || false;
        memory = oc.mem || "—";
        cpu = oc.cpu || "—";
      }
    }

    return NextResponse.json({
      running,
      memory,
      cpu,
      containerCount,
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
      await fetchOrch("/agents/openclaw/restart");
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
