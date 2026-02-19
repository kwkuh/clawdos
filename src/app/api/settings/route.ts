import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { db } from "@/lib/db";

async function getUser() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.email) return null;
  return db.user.findUnique({ where: { email: session.user.email } });
}

export async function GET() {
  const user = await getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  return NextResponse.json({
    agentName: (user as any).agentName || "Jarvis",
    agentPersonality: (user as any).agentPersonality || "friendly",
    agentUseCase: (user as any).agentUseCase || "general",
    selectedModel: "auto",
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

  await db.user.update({ where: { id: user.id }, data });
  return NextResponse.json({ success: true });
}

export async function DELETE() {
  const user = await getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  await db.user.delete({ where: { id: user.id } });
  return NextResponse.json({ success: true });
}
