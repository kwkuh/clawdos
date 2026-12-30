import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin";

const ORCH_URL = process.env.ORCHESTRATOR_URL || "http://clawdos-orchestrator:3001";

async function fetchOrch(path: string) {
  const res = await fetch(`${ORCH_URL}${path}`, { signal: AbortSignal.timeout(15000) });
  if (!res.ok) throw new Error(`Orchestrator ${path}: ${res.status}`);
  return res.json();
}

export async function GET(req: NextRequest) {
  try {
    await requireAdmin();
    const url = new URL(req.url);
    const service = url.searchParams.get("service") || "all";
    const lines = url.searchParams.get("lines") || "100";
    const search = url.searchParams.get("search") || "";

    const params = new URLSearchParams({ service, lines, search });
    const data = await fetchOrch(`/logs?${params}`);
    return NextResponse.json(data);
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: e.message === "Forbidden" ? 403 : 500 });
  }
}
