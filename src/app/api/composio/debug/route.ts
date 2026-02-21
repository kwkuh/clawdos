import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

const COMPOSIO_V3 = "https://backend.composio.dev/api/v3";

export async function GET(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const apiKey = process.env.COMPOSIO_API_KEY;
    if (!apiKey) {
      return NextResponse.json({ error: "COMPOSIO_API_KEY not set" }, { status: 500 });
    }

    const results: any = {
      apiKeyPrefix: apiKey.slice(0, 8) + "...",
      tests: {},
    };

    // Test 1: List first 3 toolkits and show their slug field
    try {
      const res = await fetch(`${COMPOSIO_V3}/toolkits?limit=3`, {
        headers: { "x-api-key": apiKey },
      });
      const data = await res.json();
      results.tests.toolkits = {
        status: res.status,
        totalItems: data?.items?.length || 0,
        sample: (data?.items || []).slice(0, 3).map((t: any) => ({
          slug: t.slug,
          name: t.name,
          slugType: typeof t.slug,
          slugRepr: JSON.stringify(t.slug),
        })),
      };
    } catch (e: any) {
      results.tests.toolkits = { error: e.message };
    }

    // Test 2: Get auth configs for "github" 
    try {
      const res = await fetch(
        `${COMPOSIO_V3}/auth_configs?toolkit_slug=github&is_composio_managed=true`,
        { headers: { "x-api-key": apiKey } }
      );
      const data = await res.json();
      results.tests.authConfigsGithubManaged = {
        status: res.status,
        totalItems: data?.items?.length || 0,
        sample: (data?.items || []).slice(0, 2).map((c: any) => ({
          id: c.id,
          status: c.status,
          auth_scheme: c.auth_scheme,
          toolkit_slug: c.toolkit?.slug || c.toolkit_slug,
        })),
        rawResponse: JSON.stringify(data).slice(0, 500),
      };
    } catch (e: any) {
      results.tests.authConfigsGithubManaged = { error: e.message };
    }

    // Test 3: Get auth configs for "github" WITHOUT managed filter
    try {
      const res = await fetch(
        `${COMPOSIO_V3}/auth_configs?toolkit_slug=github`,
        { headers: { "x-api-key": apiKey } }
      );
      const data = await res.json();
      results.tests.authConfigsGithubAll = {
        status: res.status,
        totalItems: data?.items?.length || 0,
        sample: (data?.items || []).slice(0, 2).map((c: any) => ({
          id: c.id,
          status: c.status,
          auth_scheme: c.auth_scheme,
          is_composio_managed: c.is_composio_managed,
        })),
      };
    } catch (e: any) {
      results.tests.authConfigsGithubAll = { error: e.message };
    }

    // Test 4: Get ALL auth configs (no filter)
    try {
      const res = await fetch(
        `${COMPOSIO_V3}/auth_configs?limit=5`,
        { headers: { "x-api-key": apiKey } }
      );
      const data = await res.json();
      results.tests.authConfigsAll = {
        status: res.status,
        totalItems: data?.items?.length || 0,
        sample: (data?.items || []).slice(0, 3).map((c: any) => ({
          id: c.id,
          status: c.status,
          toolkit_slug: c.toolkit?.slug,
          auth_scheme: c.auth_scheme,
          is_composio_managed: c.is_composio_managed,
        })),
      };
    } catch (e: any) {
      results.tests.authConfigsAll = { error: e.message };
    }

    // Test 5: NEXTAUTH_URL
    results.tests.nextAuthUrl = process.env.NEXTAUTH_URL || "(not set)";

    return NextResponse.json(results, { status: 200 });
  } catch (error: any) {
    return NextResponse.json({ error: error?.message }, { status: 500 });
  }
}
