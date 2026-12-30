import { getSession } from "@/lib/get-session";
import { NextRequest } from "next/server";
import { db } from "@/lib/db";
import { provisionAgent } from "@/lib/provision";

export async function POST(req: NextRequest) {
  try {
    const session = await getSession();
    if (!session?.user?.email) return Response.json({ error: "Unauthorized" }, { status: 401 });

    const user = await db.user.findUnique({ where: { email: session.user.email } });
    if (!user) return Response.json({ error: "User not found" }, { status: 404 });

    // Check if already provisioned
    if ((user as any).containerStatus === "running") {
      return Response.json({ status: "already_running", wsUrl: (user as any).containerWsUrl });
    }

    // Mark as provisioning
    await db.user.update({
      where: { id: user.id },
      data: { containerStatus: "provisioning" } as any,
    });

    // Start provisioning (async but respond immediately)
    // Build a human-readable displayName for container naming: name > email prefix > fallback
    const emailPrefix = user.email?.split("@")[0] || "";
    const displayName = ((user as any).name || emailPrefix || "user")
      .replace(/[^a-zA-Z0-9]/g, "")
      .toLowerCase()
      .slice(0, 12);
    const result = await provisionAgent(user.id, {
      agentName: (user as any).agentName || "ClawdOS",
      personality: (user as any).agentPersonality || "friendly",
      useCase: (user as any).agentUseCase || "general",
      aiMode: (user as any).aiMode || "managed",
      displayName,
    });

    if (result.success) {
      await db.user.update({
        where: { id: user.id },
        data: {
          containerStatus: "running",
          containerWsUrl: result.wsUrl,
        } as any,
      });
      return Response.json({ status: "running", wsUrl: result.wsUrl });
    } else {
      await db.user.update({
        where: { id: user.id },
        data: { containerStatus: "error" } as any,
      });
      return Response.json({ status: "error", error: result.error }, { status: 500 });
    }
  } catch (err: any) {
    return Response.json({ error: err.message }, { status: 500 });
  }
}

export async function GET(req: NextRequest) {
  try {
    const session = await getSession();
    if (!session?.user?.email) return Response.json({ error: "Unauthorized" }, { status: 401 });

    const user = await db.user.findUnique({ where: { email: session.user.email } });
    if (!user) return Response.json({ error: "User not found" }, { status: 404 });

    const status = (user as any).containerStatus || "not_provisioned";
    const wsUrl = (user as any).containerWsUrl || null;

    return Response.json({ status, wsUrl, agentName: (user as any).agentName });
  } catch (err: any) {
    return Response.json({ error: err.message }, { status: 500 });
  }
}
