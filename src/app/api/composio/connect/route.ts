import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { getComposio, composioUserId } from "@/lib/composio";

// POST /api/composio/connect
// Body: { toolkit: "gmail" }
// Returns: { redirectUrl: "https://..." }
export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { toolkit } = await req.json();
    if (!toolkit) {
      return NextResponse.json({ error: "toolkit is required" }, { status: 400 });
    }

    const composio = getComposio();
    const userId = composioUserId(session.user.id);
    const composioSession = composio.createSession({ userId });

    const connectionRequest = await composioSession.initiateConnection({
      toolkit,
      redirectUrl: `${process.env.NEXTAUTH_URL}/connections?connected=${toolkit}`,
    });

    return NextResponse.json({
      redirectUrl: connectionRequest.redirectUrl,
      connectionId: connectionRequest.connectedAccountId,
    });
  } catch (error: any) {
    console.error("[composio/connect]", error.message);
    return NextResponse.json({ error: "Failed to initiate connection" }, { status: 500 });
  }
}
