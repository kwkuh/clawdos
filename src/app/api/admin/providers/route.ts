import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin";
import { db } from "@/lib/db";

// GET: List all providers
export async function GET() {
  try {
    await requireAdmin();
    const providers = await db.$queryRaw`
      SELECT p.*,
        (SELECT COUNT(*) FROM "Model" m WHERE m."providerId" = p.id AND m."isActive" = true)::int as "modelCount"
      FROM "Provider" p
      ORDER BY p."createdAt"
    ` as any[];
    return NextResponse.json({ providers });
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: e.message === "Forbidden" ? 403 : 500 });
  }
}

// POST: Create new provider
export async function POST(req: NextRequest) {
  try {
    await requireAdmin();
    const body = await req.json();
    const { name, displayName, baseUrl, apiKey, apiType = "openai-completions" } = body;
    if (!name || !displayName || !baseUrl) {
      return NextResponse.json({ error: "name, displayName, baseUrl required" }, { status: 400 });
    }

    const id = `prov-${name.toLowerCase().replace(/[^a-z0-9]/g, "")}`;
    await db.$executeRaw`
      INSERT INTO "Provider" ("id", "name", "displayName", "baseUrl", "apiKey", "apiType")
      VALUES (${id}, ${name}, ${displayName}, ${baseUrl}, ${apiKey || null}, ${apiType})
    `;
    return NextResponse.json({ success: true, id });
  } catch (e: any) {
    if (e.message?.includes("unique")) return NextResponse.json({ error: "Provider name already exists" }, { status: 409 });
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}

// PUT: Update provider
export async function PUT(req: NextRequest) {
  try {
    await requireAdmin();
    const body = await req.json();
    const { id, displayName, baseUrl, apiKey, apiType, isActive } = body;
    if (!id) return NextResponse.json({ error: "id required" }, { status: 400 });

    await db.$executeRaw`
      UPDATE "Provider" SET
        "displayName" = COALESCE(${displayName || null}, "displayName"),
        "baseUrl" = COALESCE(${baseUrl || null}, "baseUrl"),
        "apiKey" = COALESCE(${apiKey || null}, "apiKey"),
        "apiType" = COALESCE(${apiType || null}, "apiType"),
        "isActive" = COALESCE(${isActive ?? null}, "isActive"),
        "updatedAt" = NOW()
      WHERE "id" = ${id}
    `;
    return NextResponse.json({ success: true });
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}

// DELETE: Remove provider (cascades to models)
export async function DELETE(req: NextRequest) {
  try {
    await requireAdmin();
    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");
    if (!id) return NextResponse.json({ error: "id required" }, { status: 400 });

    await db.$executeRaw`DELETE FROM "Provider" WHERE "id" = ${id}`;
    return NextResponse.json({ success: true });
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}

