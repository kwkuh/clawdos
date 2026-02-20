import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { getComposio, composioUserId } from "@/lib/composio";

// GET /api/composio/toolkits
// Returns all 800+ apps with per-user connection status
export async function GET(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const composio = getComposio();
    const userId = composioUserId(session.user.id);
    const composioSession = composio.createSession({ userId });

    // Get toolkits with connection status for this user
    const toolkits = await composioSession.toolkits();

    // Parse search/category query params
    const search = req.nextUrl.searchParams.get("search")?.toLowerCase();
    const category = req.nextUrl.searchParams.get("category")?.toLowerCase();

    let mapped = toolkits.map((tk: any) => ({
      name: tk.name,
      slug: tk.slug,
      description: tk.description,
      logo: tk.logo || null,
      isConnected: tk.isConnected || false,
      categories: tk.categories || [],
    }));

    if (search) {
      mapped = mapped.filter(
        (tk: any) =>
          tk.name.toLowerCase().includes(search) ||
          tk.slug.toLowerCase().includes(search) ||
          tk.description?.toLowerCase().includes(search)
      );
    }

    if (category) {
      mapped = mapped.filter((tk: any) =>
        tk.categories?.some((c: string) => c.toLowerCase().includes(category))
      );
    }

    return NextResponse.json({ toolkits: mapped, total: mapped.length });
  } catch (error: any) {
    console.error("[composio/toolkits]", error.message);
    return NextResponse.json({ error: "Failed to fetch toolkits" }, { status: 500 });
  }
}
