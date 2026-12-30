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
    const data = await fetchOrch("/metrics");
    return NextResponse.json({
      containers: data.containers || [],
      disk: data.docker?.disk || [],
    });
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: e.message === "Forbidden" ? 403 : 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    await requireAdmin();
    const { action, container } = await req.json();

    if (action === "restart" && container) {
      const data = await fetchOrch(`/containers/${container}/restart`, { method: "POST" });
      return NextResponse.json(data);
    }
    if (action === "logs" && container) {
      const data = await fetchOrch(`/containers/${container}/logs?lines=100`);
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
