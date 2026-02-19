import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { db } from "@/lib/db";

// Public model list — returns available models for the model selector
export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.email) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const user = await db.user.findUnique({
      where: { email: session.user.email },
      select: { id: true, plan: true },
    });

    // Get all active models from admin-configured providers
    const models = await db.$queryRaw`
      SELECT m."id", m."modelId", m."displayName", m."tier",
        m."costInput", m."costOutput", m."priceInput", m."priceOutput",
        m."contextWindow", m."maxTokens", m."reasoning", m."vision", m."tools",
        p."name" as "providerName", p."displayName" as "providerDisplayName"
      FROM "Model" m
      JOIN "Provider" p ON p.id = m."providerId"
      WHERE m."isActive" = true AND p."isActive" = true
      ORDER BY m."sortOrder"
    ` as any[];

    // Get available providers (for BYOK key setup)
    const providers = await db.$queryRaw`
      SELECT p."id", p."name", p."displayName", p."apiType",
        (SELECT COUNT(*) FROM "Model" m WHERE m."providerId" = p.id AND m."isActive" = true)::int as "modelCount"
      FROM "Provider" p
      WHERE p."isActive" = true
      ORDER BY p."name"
    ` as any[];

    // Get user's API keys (to show which providers they've configured)
    let userKeys: any[] = [];
    if (user) {
      userKeys = await db.userApiKey.findMany({
        where: { userId: user.id, isActive: true },
        select: { provider: true },
      });
    }

    // Get routing info
    const routing = await db.$queryRaw`
      SELECT r."isPrimary", m."modelId", m."displayName"
      FROM "RoutingRule" r
      JOIN "Model" m ON m.id = r."modelId"
      WHERE r."isActive" = true
      ORDER BY r.priority
    ` as any[];

    const primaryModel = routing.find((r: any) => r.isPrimary);

    return NextResponse.json({
      models: models.map((m: any) => ({
        id: m.modelId,
        name: m.displayName,
        tier: m.tier,
        provider: m.providerName,
        providerDisplay: m.providerDisplayName,
        priceInput: Number(m.priceInput),
        priceOutput: Number(m.priceOutput),
        contextWindow: m.contextWindow,
        maxTokens: m.maxTokens,
        reasoning: m.reasoning,
        vision: m.vision,
        tools: m.tools,
      })),
      providers: providers.map((p: any) => ({
        id: p.id,
        name: p.name,
        displayName: p.displayName,
        apiType: p.apiType,
        modelCount: p.modelCount,
        hasUserKey: userKeys.some(k => k.provider === p.name),
      })),
      routing: {
        primary: primaryModel?.modelId || null,
        primaryName: primaryModel?.displayName || null,
      },
      userPlan: user?.plan || "trial",
    });
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}

