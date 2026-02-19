import { NextRequest } from "next/server";
import { getOpenClawClient } from "@/lib/openclaw/client";

export const runtime = "nodejs";

export async function POST(req: NextRequest) {
  try {
    const { userId } = await req.json();
    if (!userId) return Response.json({ error: "userId required" }, { status: 400 });
    const client = getOpenClawClient();
    const sessionId = await client.getOrCreateSession(userId);
    return Response.json({ sessionId });
  } catch (error) {
    return Response.json({ error: "Failed to create session" }, { status: 500 });
  }
}

export async function GET(req: NextRequest) {
  const sessionId = req.nextUrl.searchParams.get("sessionId");
  if (!sessionId) return Response.json({ error: "sessionId required" }, { status: 400 });
  try {
    const client = getOpenClawClient();
    const history = await client.getHistory(sessionId);
    return Response.json({ messages: history });
  } catch (error) {
    return Response.json({ error: "Failed to get history" }, { status: 500 });
  }
}
