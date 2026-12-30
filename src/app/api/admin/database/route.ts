import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin";
import { db } from "@/lib/db";

const ORCH_URL = process.env.ORCHESTRATOR_URL || "http://clawdos-orchestrator:3001";

export async function GET() {
  try {
    await requireAdmin();

    // Get table info directly via Prisma (app has DB access)
    const tables = await db.$queryRaw`
      SELECT
        t.tablename as name,
        pg_size_pretty(pg_total_relation_size(quote_ident(t.tablename))) as size,
        pg_total_relation_size(quote_ident(t.tablename))::bigint as size_bytes,
        (SELECT count(*)::int FROM information_schema.columns c WHERE c.table_name = t.tablename) as columns
      FROM pg_tables t
      WHERE t.schemaname = 'public'
      ORDER BY pg_total_relation_size(quote_ident(t.tablename)) DESC
    ` as any[];

    for (const table of tables) {
      try {
        const count = await db.$queryRawUnsafe(`SELECT count(*)::int as c FROM "${table.name}"`);
        table.rows = (count as any[])[0]?.c || 0;
      } catch (_e) { table.rows = 0; }
    }

    const dbSize = await db.$queryRaw`
      SELECT pg_size_pretty(pg_database_size(current_database())) as size,
             pg_database_size(current_database())::bigint as size_bytes
    ` as any[];

    const connections = await db.$queryRaw`
      SELECT count(*)::int as total,
             count(*) FILTER (WHERE state = 'active')::int as active,
             count(*) FILTER (WHERE state = 'idle')::int as idle
      FROM pg_stat_activity WHERE datname = current_database()
    ` as any[];

    // Also get DB container stats from orchestrator
    let dbContainerStats = null;
    try {
      const res = await fetch(`${ORCH_URL}/metrics`, { signal: AbortSignal.timeout(5000) });
      if (res.ok) {
        const data = await res.json();
        dbContainerStats = (data.containers || []).find((c: any) => c.name === "clawdos-db");
      }
    } catch (_e) {}

    return NextResponse.json({
      tables,
      dbSize: dbSize[0],
      connections: connections[0],
      container: dbContainerStats,
    });
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: e.message === "Forbidden" ? 403 : 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    await requireAdmin();
    const { query } = await req.json();
    if (!query) return NextResponse.json({ error: "No query" }, { status: 400 });
    if (!/^\s*SELECT/i.test(query)) {
      return NextResponse.json({ error: "Only SELECT queries allowed" }, { status: 400 });
    }
    const result = await db.$queryRawUnsafe(query);
    return NextResponse.json({ result, rowCount: (result as any[]).length });
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: e.message === "Forbidden" ? 403 : 500 });
  }
}
