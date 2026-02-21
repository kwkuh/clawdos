import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { composioUserId } from "@/lib/composio";

const COMPOSIO_V3 = "https://backend.composio.dev/api/v3";

export async function GET(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const toolkit = req.nextUrl.searchParams.get("toolkit");
    if (!toolkit) {
      return NextResponse.json(
        { error: "toolkit query param required" },
        { status: 400 }
      );
    }

    const apiKey = process.env.COMPOSIO_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        { error: "COMPOSIO_API_KEY not set" },
        { status: 500 }
      );
    }

    const params = new URLSearchParams({ toolkit_slug: toolkit, limit: "100" });
    const res = await fetch(`${COMPOSIO_V3}/tools?${params}`, {
      headers: {
        "Content-Type": "application/json",
        "x-api-key": apiKey,
      },
    });

    if (!res.ok) {
      const text = await res.text();
      console.error(`[composio/tools] ${res.status} ${text.slice(0, 300)}`);
      return NextResponse.json(
        { error: `Composio error ${res.status}` },
        { status: 502 }
      );
    }

    const data = await res.json();
    const items: any[] = data?.items || [];

    const mapped = items.map((tool: any) => ({
      name: tool.name || tool.slug || "",
      slug: tool.slug || "",
      description: tool.description || "",
      parameters: tool.input_schema || tool.parameters || {},
    }));

    return NextResponse.json({ tools: mapped });
  } catch (error: any) {
    console.error("[composio/tools]", error?.message || error);
    return NextResponse.json(
      { error: "Failed to fetch tools", detail: error?.message },
      { status: 500 }
    );
  }
}
