import { NextRequest } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { db } from "@/lib/db";

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.email) return Response.json({ error: "Unauthorized" }, { status: 401 });
  const user = await db.user.findUnique({ where: { email: session.user.email }, select: { onboarded: true, agentName: true, agentPersonality: true, agentUseCase: true } });
  return Response.json(user);
}

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.email) return Response.json({ error: "Unauthorized" }, { status: 401 });
  const body = await req.json();
  const { agentName, agentPersonality, agentUseCase } = body;

  await db.user.update({
    where: { email: session.user.email },
    data: { onboarded: true, agentName, agentPersonality, agentUseCase },
  });

  return Response.json({ success: true });
}
