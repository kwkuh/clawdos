import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { getComposio } from "@/lib/composio";

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { connectionId } = await req.json();
    if (!connectionId) {
      return NextResponse.json({ error: "connectionId is required" }, { status: 400 });
    }

    const composio = getComposio();
    await composio.connectedAccounts.delete(connectionId);

    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error("[composio/disconnect]", error?.message || error);
    return NextResponse.json({ error: "Failed to disconnect", detail: error?.message }, { status: 500 });
  }
}
