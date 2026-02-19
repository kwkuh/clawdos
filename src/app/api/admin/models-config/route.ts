import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin";
import { db } from "@/lib/db";

// GET: List all models (optionally filtered by provider)
export async function GET(req: NextRequest) {
  try {
    await requireAdmin();
    const { searchParams } = new URL(req.url);
    const providerId = searchParams.get("providerId");

    let models;
    if (providerId) {
      models = await db.$queryRaw`
        SELECT m.*, p."name" as "providerName", p."displayName" as "providerDisplayName"
        FROM "Model" m
        JOIN "Provider" p ON p.id = m."providerId"
        WHERE m."providerId" = ${providerId}
        ORDER BY m."sortOrder"
      `;
    } else {
      models = await db.$queryRaw`
        SELECT m.*, p."name" as "providerName", p."displayName" as "providerDisplayName"
        FROM "Model" m
        JOIN "Provider" p ON p.id = m."providerId"
        ORDER BY p."name", m."sortOrder"
      `;
    }

    return NextResponse.json({ models });
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: e.message === "Forbidden" ? 403 : 500 });
  }
}

// POST: Create new model
export async function POST(req: NextRequest) {
  try {
    await requireAdmin();
    const body = await req.json();
    const { providerId, modelId, displayName, costInput = 0, costOutput = 0,
            priceInput = 0, priceOutput = 0, contextWindow = 128000, maxTokens = 32000,
            reasoning = false, vision = false, tools = false, tier = "standard", sortOrder = 0 } = body;

    if (!providerId || !modelId || !displayName) {
      return NextResponse.json({ error: "providerId, modelId, displayName required" }, { status: 400 });
    }

    // Auto-calculate price if not set (2.5× markup)
    const finalPriceIn = priceInput || costInput * 2.5;
    const finalPriceOut = priceOutput || costOutput * 2.5;

    const id = `m-${modelId.replace(/[^a-zA-Z0-9.-]/g, "-").substring(0, 40)}`;
    await db.$executeRaw`
      INSERT INTO "Model" ("id", "providerId", "modelId", "displayName", "costInput", "costOutput",
        "priceInput", "priceOutput", "contextWindow", "maxTokens", "reasoning", "vision", "tools",
        "tier", "sortOrder")
      VALUES (${id}, ${providerId}, ${modelId}, ${displayName}, ${costInput}, ${costOutput},
        ${finalPriceIn}, ${finalPriceOut}, ${contextWindow}, ${maxTokens}, ${reasoning}, ${vision},
        ${tools}, ${tier}, ${sortOrder})
    `;
    return NextResponse.json({ success: true, id });
  } catch (e: any) {
    if (e.message?.includes("unique")) return NextResponse.json({ error: "Model already exists for this provider" }, { status: 409 });
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}

// PUT: Update model
export async function PUT(req: NextRequest) {
  try {
    await requireAdmin();
    const body = await req.json();
    const { id, ...fields } = body;
    if (!id) return NextResponse.json({ error: "id required" }, { status: 400 });

    const sets: string[] = [];
    const vals: any[] = [];
    for (const [key, val] of Object.entries(fields)) {
      if (val !== undefined && val !== null) {
        sets.push(`"${key}" = $${vals.length + 2}`);
        vals.push(val);
      }
    }
    if (sets.length === 0) return NextResponse.json({ error: "No fields to update" }, { status: 400 });

    // Use raw query for dynamic updates
    const setClause = sets.join(", ");
    await db.$executeRawUnsafe(
      `UPDATE "Model" SET ${setClause}, "updatedAt" = NOW() WHERE "id" = $1`,
      id, ...vals
    );
    return NextResponse.json({ success: true });
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}

// DELETE: Remove model
export async function DELETE(req: NextRequest) {
  try {
    await requireAdmin();
    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");
    if (!id) return NextResponse.json({ error: "id required" }, { status: 400 });

    await db.$executeRaw`DELETE FROM "Model" WHERE "id" = ${id}`;
    return NextResponse.json({ success: true });
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}

