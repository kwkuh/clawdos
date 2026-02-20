import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { getComposio, composioUserId } from "@/lib/composio";

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { toolkit, authConfigId } = await req.json();
    if (!toolkit) {
      return NextResponse.json({ error: "toolkit is required" }, { status: 400 });
    }

    const composio = getComposio();
    const userId = composioUserId(session.user.id);

    const connectionRequest = await composio.connectedAccounts.initiate(
      userId,
      authConfigId || toolkit,
      { callbackUrl: `${process.env.NEXTAUTH_URL}/connections?connected=${toolkit}` }
    );

    return NextResponse.json({
      redirectUrl: connectionRequest?.redirectUrl || connectionRequest?.connectionURL || null,
      connectionId: connectionRequest?.connectedAccountId || null,
    });
  } catch (error: any) {
    console.error("[composio/connect]", error?.message || error);
    return NextResponse.json({ error: "Failed to initiate connection", detail: error?.message }, { status: 500 });
  }
}
