import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { getComposio, composioUserId } from "@/lib/composio";

// GET /api/composio/tools?toolkit=gmail
// Returns all tools for a connected toolkit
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
    const composioSession = composio.createSession({ userId, toolkits: [toolkit] });

    const tools = await composioSession.tools();

    const mapped = tools.map((tool: any) => ({
      name: tool.name,
      slug: tool.slug || tool.enum,
      description: tool.description,
      parameters: tool.parameters || tool.inputSchema || {},
    }));

    return NextResponse.json({ tools: mapped });
  } catch (error: any) {
    console.error("[composio/tools]", error.message);
    return NextResponse.json({ error: "Failed to fetch tools" }, { status: 500 });
  }
}
