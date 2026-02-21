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

    const { toolkit } = await req.json();
    if (!toolkit) {
      return NextResponse.json(
        { error: "toolkit is required" },
        { status: 400 }
      );
    }

    const entityId = composioUserId(session.user.id);
    const callbackUrl = `${process.env.NEXTAUTH_URL}/connections?connected=${toolkit}`;
    const result = await initiateConnection(entityId, toolkit, callbackUrl);

    return NextResponse.json(result);
  } catch (error: any) {
    console.error("[composio/connect]", error?.message);
    return NextResponse.json(
      { error: "Failed to initiate connection", detail: error?.message },
      { status: 500 }
    );
  }
}
