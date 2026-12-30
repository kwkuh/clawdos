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
    const rawToolkit = body?.toolkit;
    const toolkit = typeof rawToolkit === "string" ? rawToolkit.trim() : "";

    if (!toolkit) {
      return NextResponse.json(
        { error: `toolkit is required (received: ${JSON.stringify(rawToolkit)})` },
        { status: 400 }
      );
    }

    const entityId = composioUserId(session.user.id);
    const baseUrl = process.env.NEXTAUTH_URL || "https://clawdos.com";
    const callbackUrl = `${baseUrl}/connections?connected=${encodeURIComponent(toolkit)}`;

    console.log(`[composio/connect] toolkit="${toolkit}" entity=${entityId} callback=${callbackUrl}`);
    const result = await initiateConnection(entityId, toolkit, callbackUrl);

    return NextResponse.json(result);
  } catch (error: any) {
    console.error("[composio/connect] error:", error?.message);
    return NextResponse.json(
      { error: error?.message || "Failed to connect" },
      { status: 500 }
    );
  }
}
