import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { listApps, listConnectedAccounts, composioUserId } from "@/lib/composio";

export async function GET(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const search = req.nextUrl.searchParams.get("search") || undefined;

    let apps: any[] = [];
    try {
      apps = await listApps(search);
    } catch (e: any) {
      console.error("[composio/toolkits] listApps failed:", e.message);
    }

    let connectedSlugs = new Set<string>();
    try {
      const entityId = composioUserId(session.user.id);
      const accounts = await listConnectedAccounts(entityId);
      for (const acc of accounts) {
        if (acc.status === "ACTIVE" && (acc.appName || acc.appUniqueId)) {
          connectedSlugs.add((acc.appName || acc.appUniqueId).toLowerCase());
        }
      }
    } catch {}

    const mapped = apps.map((app: any) => ({
      name: app.name || app.key || "",
      slug: (app.key || app.name || "").toLowerCase(),
      description: app.description || "",
      logo: app.logo || app.logoUrl || null,
      isConnected: connectedSlugs.has((app.key || app.name || "").toLowerCase()),
      categories: app.categories || [],
    }));

    return NextResponse.json({ toolkits: mapped, total: mapped.length });
  } catch (error: any) {
    console.error("[composio/toolkits]", error?.message || error);
    return NextResponse.json({ error: "Failed to fetch toolkits", detail: error?.message }, { status: 500 });
  }
}
