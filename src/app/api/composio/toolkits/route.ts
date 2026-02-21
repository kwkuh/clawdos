import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import {
  listToolkits,
  listConnectedAccounts,
  composioUserId,
} from "@/lib/composio";

export async function GET(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const search = req.nextUrl.searchParams.get("search") || undefined;

    let apps: any[] = [];
    try {
      apps = await listToolkits(search);
    } catch (e: any) {
      console.error("[composio/toolkits] listToolkits failed:", e.message);
      return NextResponse.json(
        { error: "Failed to list toolkits", detail: e.message },
        { status: 502 }
      );
    }

    // Build connected-slugs set
    const connectedSlugs = new Set<string>();
    try {
      const entityId = composioUserId(session.user.id);
      const accounts = await listConnectedAccounts(entityId);
      for (const acc of accounts) {
        const status = (acc.status || "").toUpperCase();
        const slug = (
          acc.toolkit?.slug ||
          acc.auth_config?.toolkit_slug ||
          ""
        ).toLowerCase();
        if (status === "ACTIVE" && slug) {
          connectedSlugs.add(slug);
        }
      }
    } catch (e: any) {
      console.error("[composio/toolkits] listConnectedAccounts failed:", e.message);
    }

    // v3 shape: name, slug at top level; description + logo inside meta
    const mapped = apps
      .filter((app: any) => app.slug && app.name)  // skip broken entries
      .map((app: any) => ({
        name: app.name || app.slug,
        slug: app.slug.toLowerCase(),
        description: app.meta?.description || "",
        logo: app.meta?.logo || null,
        isConnected: connectedSlugs.has(app.slug.toLowerCase()),
        categories: app.categories || [],
      }));

    return NextResponse.json({ toolkits: mapped, total: mapped.length });
  } catch (error: any) {
    console.error("[composio/toolkits]", error?.message || error);
    return NextResponse.json(
      { error: "Failed to fetch toolkits", detail: error?.message },
      { status: 500 }
    );
  }
}
