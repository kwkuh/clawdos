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

    const composio = getComposio();
    const userId = composioUserId(session.user.id);

    const toolkitsResult = await composio.toolkits.list();
    const toolkits = toolkitsResult?.items || toolkitsResult || [];

    let connectedSlugs = new Set<string>();
    try {
      const accounts = await composio.connectedAccounts.list({ userId });
      const items = accounts?.items || accounts || [];
      for (const acc of items) {
        if (acc.status === "ACTIVE" && acc.toolkitSlug) {
          connectedSlugs.add(acc.toolkitSlug);
        }
      }
    } catch {}

    const search = req.nextUrl.searchParams.get("search")?.toLowerCase();

    let mapped = (Array.isArray(toolkits) ? toolkits : []).map((tk: any) => ({
      name: tk.name || tk.slug || "",
      slug: tk.slug || tk.key || "",
      description: tk.description || "",
      logo: tk.logo || tk.logoUrl || null,
      isConnected: connectedSlugs.has(tk.slug || tk.key || ""),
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

    return NextResponse.json({ toolkits: mapped, total: mapped.length });
  } catch (error: any) {
    console.error("[composio/toolkits]", error?.message || error);
    return NextResponse.json({ error: "Failed to fetch toolkits", detail: error?.message }, { status: 500 });
  }
}
