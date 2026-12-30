import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin";

const ORCH_URL = process.env.ORCHESTRATOR_URL || "http://clawdos-orchestrator:3001";

async function fetchOrch(path: string, opts?: RequestInit) {
  const res = await fetch(`${ORCH_URL}${path}`, { ...opts, signal: AbortSignal.timeout(15000) });
  if (!res.ok) throw new Error(`Orchestrator ${path}: ${res.status}`);
  return res.json();
}

export async function GET() {
  try {
    await requireAdmin();

    // All system data comes from orchestrator (which has docker.sock + host access)
    const data = await fetchOrch("/metrics");

    return NextResponse.json({
      server: data.system,
      disk: {
        total: data.system?.diskTotal,
        used: data.system?.diskUsed,
        available: data.system?.diskFree,
        percent: parseInt(data.system?.diskPct) || 0,
        detailed: data.system?.diskDetailed || [],
      },
      containers: data.containers || [],
      dockerDisk: data.docker?.disk || [],
      dockerInfo: data.docker?.info || [],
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

    if (action === "restart" && target) {
      const data = await fetchOrch(`/containers/${target}/restart`, { method: "POST" });
      return NextResponse.json(data);
    }
    if (action === "prune") {
      const data = await fetchOrch("/containers/prune", { method: "POST" });
      return NextResponse.json(data);
    }

    return NextResponse.json({ error: "Unknown action" }, { status: 400 });
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: e.message === "Forbidden" ? 403 : 500 });
  }
}
