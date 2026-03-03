import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { composioUserId } from "@/lib/composio";
import { db } from "@/lib/db";

const COMPOSIO_V3 = "https://backend.composio.dev/api/v3";

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { toolSlug, params } = await req.json();
    if (!toolSlug) {
      return NextResponse.json(
        { error: "toolSlug is required" },
        { status: 400 }
      );
    }

    const apiKey = process.env.COMPOSIO_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        { error: "COMPOSIO_API_KEY not set" },
        { status: 500 }
      );
    }

    const TOOL_COST = 0.005;
    const user = await db.user.findUnique({
      where: { id: session.user.id },
      select: { creditBalance: true, plan: true },
    });

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }
    if (Number(user.creditBalance) < TOOL_COST && user.plan !== "team") {
      return NextResponse.json(
        { error: "Insufficient credits", code: "INSUFFICIENT_CREDITS" },
        { status: 402 }
      );
    }

    const userId = composioUserId(session.user.id);

    const res = await fetch(
      `${COMPOSIO_V3}/tools/execute/${encodeURIComponent(toolSlug)}`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-api-key": apiKey,
        },
        body: JSON.stringify({
          user_id: userId,
          input: params || {},
        }),
      }
    );

    if (!res.ok) {
      const text = await res.text();
      console.error(
        `[composio/execute] ${res.status} ${text.slice(0, 300)}`
      );
      return NextResponse.json(
        { error: `Composio error ${res.status}`, detail: text.slice(0, 200) },
        { status: 502 }
      );
    }

    const result = await res.json();

    // Deduct credits
    await db.$transaction([
      db.user.update({
        where: { id: session.user.id },
        data: { creditBalance: { decrement: TOOL_COST } },
      }),
      db.creditTransaction.create({
        data: {
          userId: session.user.id,
          type: "deduction",
          amount: TOOL_COST,
          balance: Number(user.creditBalance) - TOOL_COST,
          description: `Tool: ${toolSlug}`,
        },
      }),
    ]);

    return NextResponse.json({ result });
  } catch (error: any) {
    console.error("[composio/execute]", error?.message || error);
    return NextResponse.json(
      { error: error?.message || "Tool execution failed" },
      { status: 500 }
    );
  }
}
