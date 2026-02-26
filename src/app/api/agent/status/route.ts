import { getSession } from "@/lib/get-session";
import { NextRequest, NextResponse } from "next/server";
import { getAgentStatus } from "@/lib/provision";
import { db } from "@/lib/db";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const session = await getSession();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const userId = (session.user as any).id;

  // Get agent status from orchestrator
  const status = await getAgentStatus(userId);

  // Get agent name from DB
  let agentName = "your agent";
  try {
    const user = await db.user.findUnique({
      where: { id: userId },
      select: { agentName: true },
    });
    if (user?.agentName) agentName = user.agentName;
  } catch (_e) {}

  return NextResponse.json({
    ready: status.ready,
    status: status.status,
    wsUrl: status.wsUrl,
    agentName,
  });
}
