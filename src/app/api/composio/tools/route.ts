import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { getComposio, composioUserId } from "@/lib/composio";

export async function GET(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const toolkit = req.nextUrl.searchParams.get("toolkit");
    if (!toolkit) {
      return NextResponse.json({ error: "toolkit query param required" }, { status: 400 });
    }

    const composio = getComposio();
    const userId = composioUserId(session.user.id);

    const tools = await composio.tools.get(userId, { toolkits: [toolkit] });
    const items = Array.isArray(tools) ? tools : tools?.items || [];

    const mapped = items.map((tool: any) => ({
      name: tool.name || tool.slug || "",
      slug: tool.slug || tool.enum || "",
      description: tool.description || "",
      parameters: tool.parameters || tool.inputSchema || {},
    }));

    return NextResponse.json({ tools: mapped });
  } catch (error: any) {
    console.error("[composio/tools]", error?.message || error);
    return NextResponse.json({ error: "Failed to fetch tools", detail: error?.message }, { status: 500 });
  }
}
