import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { initiateConnection, composioUserId } from "@/lib/composio";

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const toolkit = body?.toolkit;
    if (!toolkit || typeof toolkit !== "string") {
      return NextResponse.json(
        { error: "toolkit slug is required" },
        { status: 400 }
      );
    }

    const entityId = composioUserId(session.user.id);
    const callbackUrl = `${process.env.NEXTAUTH_URL || "https://jarvis.md"}/connections?connected=${encodeURIComponent(toolkit)}`;

    console.log(`[composio/connect] toolkit=${toolkit}, entityId=${entityId}, callback=${callbackUrl}`);
    const result = await initiateConnection(entityId, toolkit, callbackUrl);

    if (!result.redirectUrl) {
      return NextResponse.json(
        { error: "No redirect URL returned from Composio" },
        { status: 502 }
      );
    }

    return NextResponse.json(result);
  } catch (error: any) {
    console.error("[composio/connect]", error?.message);
    return NextResponse.json(
      { error: "Failed to initiate connection", detail: error?.message },
      { status: 500 }
    );
  }
}
