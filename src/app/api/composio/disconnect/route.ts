import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import {
  deleteConnection,
  listConnectedAccounts,
  composioUserId,
} from "@/lib/composio";

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { connectionId, toolkit } = await req.json();

    // Direct nanoid provided
    if (connectionId) {
      await deleteConnection(connectionId);
      return NextResponse.json({ success: true });
    }

    // Lookup by toolkit slug
    if (toolkit) {
      const entityId = composioUserId(session.user.id);
      const accounts = await listConnectedAccounts(entityId);
      const match = accounts.find((acc: any) => {
        const slug = (
          acc.toolkit?.slug ||
          acc.auth_config?.toolkit_slug ||
          acc.appName ||
          ""
        ).toLowerCase();
        return (
          slug === toolkit.toLowerCase() &&
          (acc.status || "").toUpperCase() === "ACTIVE"
        );
      });
      if (match?.id) {
        await deleteConnection(match.id);
        return NextResponse.json({ success: true });
      }
      return NextResponse.json(
        { error: "Connection not found" },
        { status: 404 }
      );
    }

    return NextResponse.json(
      { error: "connectionId or toolkit is required" },
      { status: 400 }
    );
  } catch (error: any) {
    console.error("[composio/disconnect]", error?.message);
    return NextResponse.json(
      { error: "Failed to disconnect", detail: error?.message },
      { status: 500 }
    );
  }
}
