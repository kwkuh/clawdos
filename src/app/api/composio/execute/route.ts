import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { getComposio, composioUserId } from "@/lib/composio";
import { prisma } from "@/lib/db";

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { toolSlug, params } = await req.json();
    if (!toolSlug) {
      return NextResponse.json({ error: "toolSlug is required" }, { status: 400 });
    }

    const TOOL_COST = 0.005;
    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
      select: { creditBalance: true, plan: true },
    });

    if (!user) return NextResponse.json({ error: "User not found" }, { status: 404 });
    if (user.creditBalance < TOOL_COST && user.plan !== "team") {
      return NextResponse.json({ error: "Insufficient credits", code: "INSUFFICIENT_CREDITS" }, { status: 402 });
    }

    const composio = getComposio();
    const userId = composioUserId(session.user.id);
    const result = await composio.tools.execute(toolSlug, { userId, input: params || {} });

    await prisma.$transaction([
      prisma.user.update({ where: { id: session.user.id }, data: { creditBalance: { decrement: TOOL_COST } } }),
      prisma.creditTransaction.create({ data: { userId: session.user.id, type: "deduction", amount: TOOL_COST, description: `Tool: ${toolSlug}` } }),
    ]);

    return NextResponse.json({ result });
  } catch (error: any) {
    console.error("[composio/execute]", error?.message || error);
    return NextResponse.json({ error: error?.message || "Tool execution failed" }, { status: 500 });
  }
}
