
import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { db } from "@/lib/db";

const ADMIN_EMAILS = ["kuhlaksana@gmail.com"];

async function isAdmin() {
  const s = await getServerSession();
  return s?.user?.email && ADMIN_EMAILS.includes(s.user.email);
}

export async function GET(req: NextRequest) {
  if (!(await isAdmin())) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  // Get table info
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

  // Get row counts for each table
  for (const table of tables) {
    try {
      const count = await db.$queryRawUnsafe(`SELECT count(*)::int as c FROM "${table.name}"`);
      table.rows = (count as any[])[0]?.c || 0;
    } catch { table.rows = 0; }
  }

  // DB size
  const dbSize = await db.$queryRaw`
    SELECT pg_size_pretty(pg_database_size(current_database())) as size,
           pg_database_size(current_database())::bigint as size_bytes
  ` as any[];

  // Connection info
  const connections = await db.$queryRaw`
    SELECT count(*)::int as total,
           count(*) FILTER (WHERE state = 'active')::int as active,
           count(*) FILTER (WHERE state = 'idle')::int as idle
    FROM pg_stat_activity WHERE datname = current_database()
  ` as any[];

  return NextResponse.json({
    tables,
    dbSize: dbSize[0],
    connections: connections[0],
  });
}

export async function POST(req: NextRequest) {
  if (!(await isAdmin())) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const { query } = await req.json();
  if (!query) return NextResponse.json({ error: "No query" }, { status: 400 });

  // Safety: only allow SELECT
  if (!/^\s*SELECT/i.test(query)) {
    return NextResponse.json({ error: "Only SELECT queries allowed" }, { status: 400 });
  }

  try {
    const result = await db.$queryRawUnsafe(query);
    return NextResponse.json({ result, rowCount: (result as any[]).length });
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 400 });
  }
}
