import { getSession } from "@/lib/get-session";
import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";

async function getUser() {
  const session = await getSession();
  if (!session?.user?.email) return null;
  return db.user.findUnique({ where: { email: session.user.email } });
}

export async function GET() {
  const user = await getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  return NextResponse.json({
    agentName: (user as any).agentName || "ClawdOS",
    agentPersonality: (user as any).agentPersonality || "friendly",
    agentUseCase: (user as any).agentUseCase || "general",
    channel: (user as any).channel || "web",
    telegramBotToken: (user as any).telegramBotToken || "",
    selectedModel: (user as any).selectedModel || "auto",
    tier: user.tier,
    tokensUsed: user.tokensUsed,
    tokensLimit: user.tokensLimit,
  });
}

export async function PUT(req: NextRequest) {
  const user = await getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const body = await req.json();
  const data: any = {};
  if (body.agentName !== undefined) data.agentName = body.agentName;
  if (body.agentPersonality !== undefined) data.agentPersonality = body.agentPersonality;
  if (body.agentUseCase !== undefined) data.agentUseCase = body.agentUseCase;
  if (body.channel !== undefined) data.channel = body.channel;
  if (body.telegramBotToken !== undefined) data.telegramBotToken = body.telegramBotToken || null;
  if (body.selectedModel !== undefined) data.selectedModel = body.selectedModel;

  await db.user.update({ where: { id: user.id }, data });
  return NextResponse.json({ success: true });
}

export async function DELETE() {
  const user = await getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  await db.user.delete({ where: { id: user.id } });
  return NextResponse.json({ success: true });
}
