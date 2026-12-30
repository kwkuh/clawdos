import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin";

const ORCH = "http://clawdos-orchestrator:3001";

export async function GET() {
  try {
    await requireAdmin();
    const r = await fetch(`${ORCH}/prompts`, { signal: AbortSignal.timeout(5000) });
    const data = await r.json();
    return NextResponse.json(data);
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: e.message === "Forbidden" ? 403 : 500 });
  }
}

export async function PUT(req: NextRequest) {
  try {
    await requireAdmin();
    const body = await req.json();
    const { dir, content } = body;
    if (!dir || !content) return NextResponse.json({ error: "dir and content required" }, { status: 400 });
    const r = await fetch(`${ORCH}/prompts/${dir}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ content }),
      signal: AbortSignal.timeout(5000),
    });
    const data = await r.json();
    return NextResponse.json(data);
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: e.message === "Forbidden" ? 403 : 500 });
  }
}
