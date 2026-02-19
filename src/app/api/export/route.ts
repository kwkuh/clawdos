import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { db } from "@/lib/db";

export async function GET(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.email) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const user = await db.user.findUnique({ where: { email: session.user.email }, include: {
    conversations: { include: { messages: { orderBy: { createdAt: "asc" } } } },
    apiKeys: { select: { provider: true, label: true, isActive: true, createdAt: true } },
  }});
  if (!user) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const type = req.nextUrl.searchParams.get("type") || "full";

  if (type === "conversations") {
    return NextResponse.json({ conversations: user.conversations.map(c => ({
      title: c.title, createdAt: c.createdAt, messages: c.messages.map(m => ({ role: m.role, content: m.content, createdAt: m.createdAt }))
    }))});
  }
  if (type === "config") {
    return NextResponse.json({ agentName: (user as any).agentName, agentPersonality: (user as any).agentPersonality, agentUseCase: (user as any).agentUseCase, tier: user.tier, apiKeys: user.apiKeys });
  }
  // Full export
  return NextResponse.json({
    profile: { name: user.name, email: user.email, tier: user.tier, createdAt: user.createdAt },
    agent: { name: (user as any).agentName, personality: (user as any).agentPersonality, useCase: (user as any).agentUseCase },
    conversations: user.conversations.map(c => ({
      title: c.title, createdAt: c.createdAt, messageCount: c.messages.length,
      messages: c.messages.map(m => ({ role: m.role, content: m.content, model: m.model, createdAt: m.createdAt }))
    })),
    apiKeys: user.apiKeys,
    exportedAt: new Date().toISOString(),
  });
}
